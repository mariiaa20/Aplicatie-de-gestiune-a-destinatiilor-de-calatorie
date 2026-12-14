import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import DepartureBoard from "../components/DepartureBoard.jsx";
import BoardingPass from "../components/BoardingPass.jsx";
import { SUGGESTIONS } from "../data/suggestions.js";
import { ROMANIAN_AIRPORTS, airportFor, airportLabel, departureOf, isAbroad } from "../data/airports.js";
import { BUDGET_OPTIONS, periodIncludesMonth } from "../utils/travelOptions.js";
import { boardText, gateOf, pickOne, someOthers, timeFromNow } from "../utils/departures.js";
import { unlockFlapSound } from "../utils/flapSound.js";
import ServerError from "../components/ServerError.jsx";
import { useLanguage } from "../i18n/LanguageContext.js";
import { placeName } from "../i18n/places.js";
import TastePicker from "../components/TastePicker.jsx";
import WishDesk from "../components/WishDesk.jsx";
import { understandWishes } from "../api.js";
import { findPlace, knownPlaces, rankByTaste, sharedTastes, withoutAvoided } from "../utils/tastes.js";
import styles from "./WhereNextPage.module.css";
import { useAuth } from "../auth/AuthContext.jsx";

const LINES = 6;
// the remarks are kept as keys; the text, in the chosen language, is in t.next.remarks
const OTHER_REMARKS = ["onTime", "onTime", "delayed", "gateOpen", "scheduled", "onTime"];

// one line of the board for a trip: the board shows the place itself,
// the boarding pass says which airport you fly to and how you get there
// (place: the name saved in English; the board shows it in the chosen language)
function rowFor(trip, line, remark) {
  return {
    time: timeFromNow(20 + line * 15),
    place: trip.title,
    gate: gateOf(trip.title),
    remark
  };
}

// The places the board can choose from, with the same fields for both sources.
// A plain function (not only a useMemo), because the information desk needs it too,
// with the filters it has just understood, before they are on the page.
function buildPool(destinations, { source, month, budget, avoid = [] }) {
  const inList = (title) => destinations.find((d) => d.title.toLowerCase() === title.toLowerCase());
  const planned = destinations
    .filter((d) => !d.visited)
    .map((d) => ({ ...d, from: d.periodFrom, to: d.periodTo }));
  // "Anywhere": the places still to visit from the list, plus every idea not in it yet
  const ideas = SUGGESTIONS.filter((s) => !inList(s.title));
  const trips = source === "list" ? planned : [...planned, ...ideas];
  const fitting = trips
    // only places abroad that we can fly to: each one gets its airport
    .map((t) => ({ ...t, airport: airportFor(t.title) }))
    .filter((t) => isAbroad(t.airport))
    // places without a period can go any month
    .filter((t) => !month || !t.from || periodIncludesMonth(t.from, t.to, month))
    .filter((t) => !budget || t.budget === budget);
  // what the traveler does not want (from the information desk)
  return withoutAvoided(fitting, avoid);
}

// Where next? A departure board picks the next trip at random,
// then prints a boarding pass for it.
export default function WhereNextPage() {
  const { destinations, loading, error, addSuggestion } = useOutletContext();
  const { t, lang } = useLanguage();
  // pe bilet apare numele celui din cont, dacă nu scrie altul în câmpul „Pasager”
  const { user } = useAuth();

  const [source, setSource] = useState("list"); // "list" or "anywhere"
  const [month, setMonth] = useState("");
  const [budget, setBudget] = useState("");
  const [passenger, setPassenger] = useState("");
  // the airport the trip starts from, remembered for the next visit
  const [homeCode, setHomeCode] = useState(() => {
    try {
      return localStorage.getItem("tdm-home-airport") || "OTP";
    } catch {
      return "OTP";
    }
  });
  const home = ROMANIAN_AIRPORTS.find((a) => a.code === homeCode) || ROMANIAN_AIRPORTS[0];
  // the airport the flight leaves from: Timișoara when you leave from Arad
  const departure = departureOf(home);
  const [sound, setSound] = useState(true);
  const [pick, setPick] = useState(null); // the trip the board stops on
  const [rows, setRows] = useState([]); // what the board should show
  const [phase, setPhase] = useState("idle"); // "idle", "rolling", "landed"
  const [saving, setSaving] = useState(false);
  const [rolls, setRolls] = useState(0); // how many times the board was asked to pick
  // „Ce fel de loc cauți?”: ce e scris în câmpul „Ca un loc în care am fost” și etichetele bifate
  const [likeText, setLikeText] = useState("");
  const [tastes, setTastes] = useState([]);
  const [reason, setReason] = useState(null); // de ce a ales panoul locul de pe bilet
  // biroul de informații: ce nu vrea omul („fără petreceri”), scos din locurile posibile
  const [avoid, setAvoid] = useState([]);

  const pool = useMemo(
    () => buildPool(destinations, { source, month, budget, avoid }),
    [destinations, source, month, budget, avoid]
  );

  // the places the field "Like a place I have been to" knows: ideas, places people often
  // visit (Malaga, Barcelona...) and the places ticked in My Travel List
  const places = useMemo(
    () => knownPlaces(lang, destinations.filter((d) => d.visited)),
    [lang, destinations]
  );
  const liked = findPlace(likeText, places);
  // with tastes chosen, the board picks only among the places that look the most alike
  const ranked = useMemo(
    () => (tastes.length > 0 ? rankByTaste(pool, tastes, liked?.title) : null),
    [pool, tastes, liked?.title]
  );
  const choices = ranked ? ranked.top : pool; // where the pick comes from
  const onBoard = ranked ? ranked.matches : pool; // what the other lines of the board show

  // looking for something new: the list alone is usually too small, so search the world
  function startTasting() {
    if (source === "list") changeSource("anywhere");
  }

  function handleLikeChange(value) {
    setLikeText(value);
    const found = findPlace(value, places);
    if (found) {
      setTastes(found.tastes);
      startTasting();
    }
  }

  function toggleTaste(taste) {
    if (tastes.length === 0) startTasting();
    setTastes(tastes.includes(taste) ? tastes.filter((x) => x !== taste) : [...tastes, taste]);
  }

  function clearTastes() {
    setLikeText("");
    setTastes([]);
    setAvoid([]);
  }

  // places from the list that the board leaves out, because we do not know their airport
  const noAirport = destinations.filter((d) => !d.visited && !airportFor(d.title));
  // places from the list in Romania: no flight needed
  const inRomania = destinations.filter((d) => {
    const airport = airportFor(d.title);
    return !d.visited && airport && !isAbroad(airport);
  });

  // before the first pick, the board shows a few scheduled departures
  const idleRows = useMemo(
    () => someOthers(onBoard, null, LINES).map((trip, line) => rowFor(trip, line, "scheduled")),
    [onBoard]
  );
  // the remark keys become text in the chosen language
  const boardRows = (phase === "idle" ? idleRows : rows).map((row) => ({
    ...row,
    destination: boardText(placeName(row.place, lang)),
    remark: t.next.remarks[row.remark]
  }));

  // the trip on the boarding pass, with its id if it is (now) in My Travel List
  const listed = pick && destinations.find((d) => d.title.toLowerCase() === pick.title.toLowerCase());
  const trip = pick && (listed ? { ...pick, id: listed.id } : pick);

  // Starts the board: picks one of choices, fills the other lines from onBoard.
  // wanted / likeTitle: what the traveler likes, for the line on the pass (or nothing)
  function roll(fromChoices, fromBoard, wanted, likeTitle) {
    unlockFlapSound(); // a click: the browser now lets the board make a sound
    const chosen = pickOne(fromChoices, pick?.title);
    if (!chosen) return;
    const others = someOthers(fromBoard, chosen, LINES - 1);
    setPick(chosen);
    // what the chosen place has from what you like, for the line on the pass
    setReason(wanted.length > 0 ? { like: likeTitle ?? null, tastes: sharedTastes(chosen, wanted) } : null);
    setRows([
      rowFor(chosen, 0, "boarding"),
      ...others.map((trip, i) => rowFor(trip, i + 1, OTHER_REMARKS[i % OTHER_REMARKS.length]))
    ]);
    setPhase("rolling");
    setRolls(rolls + 1);
  }

  function handlePick() {
    roll(choices, onBoard, ranked ? tastes : [], liked?.title);
  }

  // Biroul de informații: serverul transformă textul în filtre, iar aici filtrele ajung în
  // fișă și panoul pornește singur. Dacă nimic nu bifează tot, lasă deoparte întâi bugetul,
  // apoi luna (ce fel de loc e contează cel mai mult). Întoarce ce s-a întâmplat, pentru birou.
  async function handleWish(text) {
    const wishes = await understandWishes(text);
    const likedPlace = wishes.like ? findPlace(wishes.like, places) : null;
    // ce vrea omul, plus ce are locul de referință („ca Malaga”), fără ce nu vrea
    const wanted = [...new Set([...wishes.tastes, ...(likedPlace?.tastes ?? [])])].filter(
      (taste) => !wishes.avoid.includes(taste)
    );
    const understoodSomething =
      wanted.length > 0 || wishes.avoid.length > 0 || wishes.month || wishes.budget;
    if (!understoodSomething) return { wishes, likedPlace, status: "nothing" };

    const attempts = [
      { month: wishes.month, budget: wishes.budget, dropped: [] },
      { month: wishes.month, budget: "", dropped: ["budget"] },
      { month: "", budget: wishes.budget, dropped: ["month"] },
      { month: "", budget: "", dropped: ["month", "budget"] }
    ].filter(
      // o încercare care lasă deoparte ceva ce nici nu fusese cerut ar fi aceeași ca una de dinainte
      (attempt) =>
        (!attempt.dropped.includes("budget") || wishes.budget) &&
        (!attempt.dropped.includes("month") || wishes.month)
    );

    for (const attempt of attempts) {
      const nextPool = buildPool(destinations, { source: "anywhere", ...attempt, avoid: wishes.avoid });
      const nextRanked = wanted.length > 0 ? rankByTaste(nextPool, wanted, likedPlace?.title) : null;
      const nextChoices = nextRanked ? nextRanked.top : nextPool;
      if (nextChoices.length === 0) continue;

      // fișa din stânga arată ce s-a înțeles, ca omul să poată schimba de acolo
      setSource("anywhere");
      setMonth(attempt.month);
      setBudget(attempt.budget);
      setTastes(wanted);
      setAvoid(wishes.avoid);
      setLikeText(likedPlace ? likedPlace.shown : "");
      roll(nextChoices, nextRanked ? nextRanked.matches : nextPool, wanted, likedPlace?.title);
      return { wishes, likedPlace, status: "picked", dropped: attempt.dropped };
    }
    return { wishes, likedPlace, status: "noMatch" };
  }

  // "Like Malaga: sea and beaches, sun." in the chosen language, or nothing
  function reasonText() {
    if (!reason || reason.tastes.length === 0) return "";
    const list = reason.tastes.map((taste) => t.tastes[taste].toLowerCase()).join(", ");
    const likedPlace = reason.like && places.find((place) => place.title === reason.like);
    return likedPlace ? t.next.taste.reasonLike(likedPlace.shown, list) : t.next.taste.reasonTaste(list);
  }

  function changeSource(next) {
    setSource(next);
    setPhase("idle");
    setPick(null);
  }

  async function handleAdd() {
    setSaving(true);
    try {
      // true when it was saved: the pass then gets its stamp
      return await addSuggestion({
        title: pick.title,
        type: pick.type,
        category: "Vacation",
        periodFrom: pick.from || "",
        periodTo: pick.to || "",
        budget: pick.budget || "",
        highlight: pick.highlight || "",
        photo: ""
      });
    } finally {
      setSaving(false);
    }
  }

  // how many places each button can pick from (only places with an airport)
  const planned = destinations.filter((d) => !d.visited && isAbroad(airportFor(d.title))).length;
  const ideasLeft = SUGGESTIONS.filter(
    (s) => isAbroad(airportFor(s.title)) && !destinations.some((d) => d.title.toLowerCase() === s.title.toLowerCase())
  ).length;

  return (
    <div className={`page-wide ${styles.page}`}>
      <div className={styles.intro}>
        <h2 className={styles.title}>{t.next.title}</h2>
        <p className={styles.lead}>{t.next.lead}</p>
      </div>

      {loading && (
        <p className="info page-status" data-testid="loading">
          {t.common.loadingList}
        </p>
      )}
      {error && <ServerError error={error} />}

      {/* left: the check-in sheet (1. your trip, 2. what kind of place); right: the board */}
      <div className={styles.layout}>
        <section className={`card-box ${styles.checkin}`} aria-label={t.next.title}>
          <div className={styles.columns}>
            <div className={styles.column}>
              <h3 className={styles.step}>
                <span className="step-number">1</span>
                {t.next.yourTrip}
              </h3>

              <div className={styles.source}>
                <span className={styles.label} id="pick-from">
                  {t.next.pickFrom}
                </span>
                <div className={styles.segment} role="group" aria-labelledby="pick-from">
                  <button
                    type="button"
                    className={styles.segmentButton}
                    aria-pressed={source === "list"}
                    onClick={() => changeSource("list")}
                  >
                    {t.next.fromList} <span className={styles.count}>{planned}</span>
                  </button>
                  <button
                    type="button"
                    className={styles.segmentButton}
                    aria-pressed={source === "anywhere"}
                    onClick={() => changeSource("anywhere")}
                  >
                    {t.next.anywhere} <span className={styles.count}>{planned + ideasLeft}</span>
                  </button>
                </div>
              </div>

              <div className={styles.fields}>
                <label className={`${styles.field} ${styles.wide}`}>
                  <span className={styles.label}>{t.next.leavingFrom}</span>
                  <select
                    value={home.code}
                    onChange={(e) => {
                      setHomeCode(e.target.value);
                      try {
                        localStorage.setItem("tdm-home-airport", e.target.value);
                      } catch {
                        // private mode: the choice is just not remembered
                      }
                    }}
                  >
                    {ROMANIAN_AIRPORTS.map((airport) => (
                      <option key={airport.code} value={airport.code}>
                        {airport.via
                          ? t.next.viaOption(
                              airportLabel(airport, t.airports),
                              airportLabel(departureOf(airport), t.airports)
                            )
                          : `${airportLabel(airport, t.airports)} (${airport.code})`}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>{t.next.when}</span>
                  <select value={month} onChange={(e) => setMonth(e.target.value)}>
                    <option value="">{t.common.anyMonth}</option>
                    {t.months.map((name, index) => (
                      <option key={index} value={String(index + 1)}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>{t.common.budget}</span>
                  <select value={budget} onChange={(e) => setBudget(e.target.value)}>
                    <option value="">{t.common.anyBudget}</option>
                    {BUDGET_OPTIONS.map((option) => (
                      <option key={option.key} value={option.key}>
                        {t.budgets[option.key].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={`${styles.field} ${styles.wide}`}>
                  <span className={styles.label}>{t.next.passenger}</span>
                  <input
                    type="text"
                    value={passenger}
                    maxLength={24}
                    placeholder={user?.nume || t.next.passengerPlaceholder}
                    onChange={(e) => setPassenger(e.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className={styles.column}>
              <TastePicker
                likeText={likeText}
                liked={liked}
                places={places}
                tastes={tastes}
                matching={ranked ? ranked.matches.length : pool.length}
                onLikeChange={handleLikeChange}
                onToggleTaste={toggleTaste}
                onClear={clearTastes}
              />
            </div>
          </div>
        </section>

        {/* right: the information desk, the departure board, the button and the pass */}
        <div className={styles.stage}>
          {!loading && (
            <>
              <WishDesk onWish={handleWish} busy={phase === "rolling"} />

              <DepartureBoard
                rows={boardRows}
                lines={LINES}
                airport={`${airportLabel(departure, t.airports)} ${departure.code}`}
                highlight={phase === "landed"}
                rollKey={rolls}
                sound={sound && phase === "rolling"}
                onSettled={() => phase === "rolling" && setPhase("landed")}
              />

              {/* under the board: the sound and the big button */}
              <div className={styles.pickBar}>
                <button
                  type="button"
                  className={styles.soundToggle}
                  aria-pressed={sound}
                  onClick={() => setSound(!sound)}
                >
                  {sound ? t.next.soundOn : t.next.soundOff}
                </button>
                {pool.length > 0 && ranked && ranked.matches.length === 0 ? (
                  <p className={styles.empty}>{t.next.taste.noMatch}</p>
                ) : pool.length === 0 ? (
                  <p className={styles.empty}>
                    {source === "list" ? t.next.emptyList : t.next.emptyAnywhere}
                    {source === "list" && (
                      <button type="button" className={styles.switch} onClick={() => changeSource("anywhere")}>
                        {t.next.switchAnywhere}
                      </button>
                    )}
                  </p>
                ) : (
                  <button
                    type="button"
                    className={styles.pickButton}
                    onClick={handlePick}
                    disabled={phase === "rolling"}
                  >
                    {phase === "rolling" ? t.next.picking : phase === "landed" ? t.next.again : t.next.pick}
                  </button>
                )}
              </div>

              {noAirport.length > 0 && (
                <p className={styles.note}>
                  {t.next.noAirport}
                  {noAirport.map((d) => placeName(d.title, lang)).join(", ")}.
                </p>
              )}
              {inRomania.length > 0 && (
                <p className={styles.note}>
                  {t.next.inRomania}
                  {inRomania.map((d) => placeName(d.title, lang)).join(", ")}.
                </p>
              )}

              {/* the pass comes out of the slot under the board once it has stopped */}
              {phase === "landed" && trip && (
                <div className={styles.slot} key={trip.title}>
                  <BoardingPass
                    trip={trip}
                    passenger={passenger.trim() || user?.nume || ""}
                    boardingTime={rows[0]?.time}
                    onAdd={handleAdd}
                    saving={saving}
                    home={home}
                    reason={reasonText()}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
