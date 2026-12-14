// „Ce fel de loc cauți?”: recunoaște un loc în care ai fost și caută locuri asemănătoare.
import { BEEN_PLACES, PLACE_TASTES, TYPE_TASTES } from "../data/tastes.js";
import { SUGGESTIONS } from "../data/suggestions.js";
import { placeName } from "../i18n/places.js";

// "Málaga " -> "malaga": fără diacritice, litere mici, fără spații la capete
export const simplify = (text) =>
  (text || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

// ce fel de loc e o destinație; un loc necunoscut primește etichetele tipului său
export function tastesOf(trip) {
  return PLACE_TASTES[trip.title] ?? TYPE_TASTES[trip.type] ?? [];
}

// Toate locurile pe care le recunoaște căutarea: cele în care ai putut fi, ideile din
// pașaport și destinațiile tale vizitate. Fiecare cu numele afișat în limba aleasă.
export function knownPlaces(lang, visited = []) {
  const been = BEEN_PLACES.map((place) => ({
    title: place.names[0],
    shown: lang === "ro" && place.ro ? place.ro : place.names[0],
    names: place.names,
    tastes: place.tastes
  }));
  const fromTitles = [...SUGGESTIONS, ...visited].map((trip) => ({
    title: trip.title,
    shown: placeName(trip.title, lang),
    // "Lisbon, Portugal", "Lisbon", "Lisabona, Portugalia", "Lisabona"
    names: [trip.title, trip.title.split(",")[0], placeName(trip.title, "ro"), placeName(trip.title, "ro").split(",")[0]],
    tastes: tastesOf(trip)
  }));
  return [...been, ...fromTitles];
}

// Locul scris de utilizator, dacă îl recunoaștem: întâi numele exact, apoi începutul lui
export function findPlace(text, places) {
  const wanted = simplify(text);
  if (wanted.length < 3) return null;
  return (
    places.find((place) => place.names.some((name) => simplify(name) === wanted)) ??
    places.find((place) => place.names.some((name) => simplify(name).startsWith(wanted))) ??
    null
  );
}

// Etichetele care spun ce fel de loc e (mare, munte, oraș, climă) contează dublu:
// fără ele, Malaga ar semăna la fel de mult cu Tokyo (oraș, mâncare) ca și cu Dubrovnik.
const WEIGHT = { sea: 2, mountains: 2, city: 2, sun: 2, snow: 2 };
const scoreOf = (trip, wanted) =>
  tastesOf(trip)
    .filter((taste) => wanted.includes(taste))
    .reduce((sum, taste) => sum + (WEIGHT[taste] ?? 1), 0);

// Locurile care seamănă cel mai mult: cele cu cele mai multe etichete în comun.
// Întoarce top: cele cu scorul cel mai mare (plus cele cu un punct mai puțin, dacă sunt
// mai puțin de 3), din care se alege, și matches: toate locurile care au măcar ceva în comun.
// skip: locul de referință (nu-ți propune chiar Malaga când ai fost în Malaga).
export function rankByTaste(trips, wanted, skip) {
  const scored = trips
    .filter((trip) => trip.title !== skip)
    .map((trip) => ({ trip, score: scoreOf(trip, wanted) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  if (scored.length === 0) return { top: [], matches: [] };
  const best = scored[0].score;
  let top = scored.filter((item) => item.score === best);
  if (top.length < 3) top = scored.filter((item) => item.score >= best - 1);
  return { top: top.map((item) => item.trip), matches: scored.map((item) => item.trip) };
}

// Fără locurile care au ceva ce omul nu vrea („fără petreceri” scoate locurile cu viață de noapte)
export const withoutAvoided = (trips, avoid) =>
  avoid.length === 0 ? trips : trips.filter((trip) => !tastesOf(trip).some((taste) => avoid.includes(taste)));

// ce are locul ales din ce îți place, pentru rândul de pe bilet (întâi cele mai importante)
export const sharedTastes = (trip, wanted) =>
  tastesOf(trip)
    .filter((taste) => wanted.includes(taste))
    .sort((a, b) => (WEIGHT[b] ?? 1) - (WEIGHT[a] ?? 1));
