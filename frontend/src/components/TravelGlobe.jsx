import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import {
  geoBounds,
  geoContains,
  geoDistance,
  geoGraticule10,
  geoOrthographic,
  geoPath
} from "d3-geo";
import { feature } from "topojson-client";
import world110 from "world-atlas/countries-110m.json";
import world50 from "world-atlas/countries-50m.json";
import { useWikiCoordinates } from "../hooks/useWikiPhoto.js";
import { BookPage } from "./PassportBook.jsx";
import { useLanguage } from "../i18n/LanguageContext.js";
import { countryName } from "../i18n/countries.js";
import { placeName } from "../i18n/places.js";
import styles from "./TravelGlobe.module.css";

const SIZE = 440;
const RADIUS = SIZE / 2 - 6;
const SPIN_SPEED = 5;   // degrees per second
const FLY_MS = 1400;    // how long the globe takes to fly to a place
const DRAG_SPEED = 0.35;
const MAX_TILT = 70;
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;
const FOCUS_ZOOM = 2.4; // zoom used when flying to a place
const DETAIL_ZOOM = 2;  // from here on, the detailed map is drawn

// Light map for the land, drawn on every frame while the globe turns.
// Detailed map for finding and hatching countries, and for the land when zoomed in:
// it also has small islands, like the Maldives.
const LAND = feature(world110, world110.objects.countries).features;
const DETAILED = feature(world50, world50.objects.countries).features.map((country) => ({
  country,
  bounds: geoBounds(country)
}));
const DETAILED_LAND = DETAILED.map((d) => d.country);
const GRATICULE = geoGraticule10();
const SPHERE = { type: "Sphere" };

const countryKey = (country) => country.id ?? country.properties.name;
const clampTilt = (phi) => Math.max(-MAX_TILT, Math.min(MAX_TILT, phi));
const clampZoom = (z) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// the shortest way round, so the globe never spins almost a full turn
const shortestTurn = (delta) => ((((delta + 180) % 360) + 360) % 360) - 180;

// Quick test before the exact one: is the point inside the country's bounding box?
function inBounds([[west, south], [east, north]], [lon, lat]) {
  if (lat < south || lat > north) return false;
  // a country that crosses the 180° line has west > east
  return west <= east ? lon >= west && lon <= east : lon >= west || lon <= east;
}

// The place itself, then points around it: the map draws islands and coasts
// a little simplified, so a harbour can fall just outside its country
function pointsAround([lon, lat]) {
  const points = [[lon, lat]];
  for (const r of [0.3, 0.7]) {
    for (let angle = 0; angle < 360; angle += 45) {
      const rad = (angle * Math.PI) / 180;
      points.push([lon + r * Math.cos(rad), lat + r * Math.sin(rad)]);
    }
  }
  return points;
}

const countryCache = new Map();

function findCountry(point) {
  const key = point.join(",");
  if (countryCache.has(key)) return countryCache.get(key);

  let found = null;
  for (const p of pointsAround(point)) {
    const hit = DETAILED.find(({ country, bounds }) => inBounds(bounds, p) && geoContains(country, p));
    if (hit) {
      found = hit.country;
      break;
    }
  }
  countryCache.set(key, found);
  return found;
}

// Unique countries, in the order of the destinations
function uniqueCountries(places) {
  const seen = new Map();
  for (const place of places) {
    if (place.country) seen.set(countryKey(place.country), place.country);
  }
  return [...seen.values()];
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// firstPage: the number printed on the globe page; the notes page gets the next one
// every flight leaves from Bucharest, Henri Coandă airport: [longitude, latitude]
const HOME_POINT = [26.085, 44.571];

export default function TravelGlobe({ destinations, onToggle, firstPage = 4 }) {
  const [rotation, setRotation] = useState([-15, -30]);
  const [zoom, setZoom] = useState(1);
  const [newKey, setNewKey] = useState(null); // the country that glows for a moment
  const { t, lang } = useLanguage();
  // the map writes the countries in English; this gives the name in the chosen language
  const nameOf = (country) => countryName(country.properties.name, lang);

  const svgRef = useRef(null);
  const rotationRef = useRef(rotation);
  const zoomRef = useRef(zoom);
  const holdRef = useRef({ hover: false, drag: false, fly: false }); // reasons to stop spinning
  const pointersRef = useRef(new Map()); // fingers or mouse currently pressed on the globe
  const dragRef = useRef(null);
  const pinchRef = useRef(null);
  const flyRef = useRef({ frame: 0, timer: 0, glow: 0 });
  const prevVisitedRef = useRef(null);

  const reducedMotion = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  useEffect(() => {
    rotationRef.current = rotation;
    zoomRef.current = zoom;
  }, [rotation, zoom]);

  const coords = useWikiCoordinates(destinations.map((d) => d.title));

  // Every destination that has a location: its point [lon, lat] and its country.
  // lat and lon sent by the server (if a destination has them) win over the ones found on Wikipedia.
  const placed = useMemo(
    () =>
      destinations
        .map((d) => {
          const own = typeof d.lat === "number" && typeof d.lon === "number";
          const where = own ? { lat: d.lat, lon: d.lon } : coords[d.title.trim()];
          if (!where) return null;
          const point = [where.lon, where.lat];
          return { ...d, point, country: findCountry(point) };
        })
        .filter(Boolean),
    [destinations, coords]
  );
  const placeById = new Map(placed.map((p) => [p.id, p]));

  const visitedCountries = uniqueCountries(placed.filter((p) => p.visited));
  const visitedKeys = new Set(visitedCountries.map(countryKey));
  const plannedCountries = uniqueCountries(placed.filter((p) => !p.visited)).filter(
    (c) => !visitedKeys.has(countryKey(c))
  );
  // destinations for which Wikipedia answered, but without a location
  const notFound = destinations.filter(
    (d) => typeof d.lat !== "number" && coords[d.title.trim()] === null
  ).length;

  // Slow spin, only at normal size, and paused while the pointer is on the globe,
  // while dragging and while flying
  useEffect(() => {
    if (reducedMotion) return;
    let frame;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const hold = holdRef.current;
      if (!hold.hover && !hold.drag && !hold.fly && zoomRef.current <= 1.01) {
        // Stage 8: a transition, so the spin never holds up a page change.
        // React Router changes pages in a transition too, and a transition
        // is not interrupted by another one, so a click in the menu wins.
        startTransition(() => {
          setRotation(([lambda, phi]) => [lambda + SPIN_SPEED * dt, phi]);
        });
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  function stopFlight() {
    cancelAnimationFrame(flyRef.current.frame);
    clearTimeout(flyRef.current.timer);
    holdRef.current.fly = false;
  }

  // Moves the globe smoothly to a rotation and a zoom
  function animateView([toL, toP], toZoom, duration, onDone) {
    stopFlight();
    const [startL, startP] = rotationRef.current;
    const startZ = zoomRef.current;
    const deltaL = shortestTurn(toL - startL);

    if (reducedMotion) {
      setRotation([startL + deltaL, toP]);
      setZoom(toZoom);
      onDone?.();
      return;
    }

    holdRef.current.fly = true;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const e = easeInOut(t);
      setRotation([startL + deltaL * e, startP + (toP - startP) * e]);
      setZoom(startZ + (toZoom - startZ) * e);
      if (t < 1) {
        flyRef.current.frame = requestAnimationFrame(step);
      } else if (onDone) {
        onDone();
      } else {
        holdRef.current.fly = false;
      }
    };
    flyRef.current.frame = requestAnimationFrame(step);
  }

  // Flies to a place and zooms in, then makes its country glow
  function flyTo(place) {
    const key = place.country ? countryKey(place.country) : null;
    clearTimeout(flyRef.current.glow);
    setNewKey(key);
    flyRef.current.glow = setTimeout(() => setNewKey(null), 3600);

    const [lon, lat] = place.point;
    animateView([-lon, clampTilt(-lat)], Math.max(zoomRef.current, FOCUS_ZOOM), FLY_MS, () => {
      // stay still a moment on the place
      flyRef.current.timer = setTimeout(() => {
        holdRef.current.fly = false;
      }, 2500);
    });
  }

  function resetView() {
    animateView([rotationRef.current[0], -30], 1, 700);
  }

  function zoomBy(factor) {
    stopFlight();
    setZoom((z) => clampZoom(z * factor));
  }

  // When a destination becomes visited, fly to it. Not on the first render,
  // so opening the page does not jump to a country.
  const visitedIds = destinations
    .filter((d) => d.visited)
    .map((d) => String(d.id))
    .join(",");

  useEffect(() => {
    const now = new Set(visitedIds ? visitedIds.split(",") : []);
    const before = prevVisitedRef.current;
    prevVisitedRef.current = now;
    if (!before) return;

    const newId = [...now].find((id) => !before.has(id));
    const place = newId && placed.find((p) => String(p.id) === newId);
    if (place) flyTo(place);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visitedIds]);

  // Mouse wheel zoom. Added by hand, because React's onWheel cannot stop
  // the page from scrolling at the same time.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e) => {
      e.preventDefault();
      stopFlight();
      setZoom((z) => clampZoom(z * Math.exp(-e.deltaY * 0.0015)));
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clean up the timers if the page changes in the middle of a flight
  useEffect(() => {
    const fly = flyRef.current;
    return () => {
      cancelAnimationFrame(fly.frame);
      clearTimeout(fly.timer);
      clearTimeout(fly.glow);
    };
  }, []);

  // One pointer drags the globe, two fingers pinch to zoom
  function handlePointerDown(e) {
    stopFlight();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pointers = pointersRef.current;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    holdRef.current.drag = true;

    if (pointers.size === 1) {
      dragRef.current = { x: e.clientX, y: e.clientY, rotation: rotationRef.current };
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchRef.current = { distance: distance(a, b), zoom: zoomRef.current };
      dragRef.current = null;
    }
  }

  function handlePointerMove(e) {
    const pointers = pointersRef.current;
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pinchRef.current && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const pinch = pinchRef.current;
      setZoom(clampZoom((pinch.zoom * distance(a, b)) / pinch.distance));
      return;
    }

    const drag = dragRef.current;
    if (!drag) return;
    const speed = DRAG_SPEED / zoomRef.current; // slower when zoomed in, so the map follows the finger
    const [lambda, phi] = drag.rotation;
    setRotation([
      lambda + (e.clientX - drag.x) * speed,
      clampTilt(phi - (e.clientY - drag.y) * speed)
    ]);
  }

  function handlePointerUp(e) {
    const pointers = pointersRef.current;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchRef.current = null;
    if (pointers.size === 1) {
      // one finger left after a pinch: go on dragging from where it is
      const [p] = [...pointers.values()];
      dragRef.current = { x: p.x, y: p.y, rotation: rotationRef.current };
    }
    if (pointers.size === 0) {
      dragRef.current = null;
      holdRef.current.drag = false;
    }
  }

  const projection = geoOrthographic()
    .scale(RADIUS * zoom)
    .translate([SIZE / 2, SIZE / 2])
    .rotate(rotation);
  const path = geoPath(projection);
  const center = [-rotation[0], -rotation[1]];
  const land = zoom >= DETAIL_ZOOM ? DETAILED_LAND : LAND;

  // two pages of the passport: the globe on the left, its notes on the right
  return (
    <>
      <BookPage number={firstPage} className={styles.globePageStage}>
        <div className={styles.globeStage}>
          <svg
            ref={svgRef}
            className={styles.globeSvg}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            role="img"
            aria-label={t.globe.svgLabel(visitedCountries.length)}
            onPointerEnter={() => (holdRef.current.hover = true)}
            onPointerLeave={() => (holdRef.current.hover = false)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <defs>
              {/* the hatching: thin diagonal stripes */}
              <pattern
                id="globe-hatch"
                width="5"
                height="5"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="5" height="5" className={styles.globeHatchBg} />
                <rect width="2" height="5" className={styles.globeHatchLine} />
              </pattern>
              <radialGradient id="globe-shine" cx="35%" cy="28%" r="75%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </radialGradient>
            </defs>

            <path d={path(SPHERE)} className={styles.globeOcean} />
            <path d={path(GRATICULE)} className={styles.globeGraticule} />

            {land.map((country) => (
              <path key={countryKey(country)} d={path(country)} className={styles.globeLand} />
            ))}

            {plannedCountries.map((country) => (
              <path key={countryKey(country)} d={path(country)} className={styles.globePlanned} />
            ))}

            {visitedCountries.map((country) => {
              const key = countryKey(country);
              return (
                <path
                  key={key}
                  d={path(country)}
                  className={key === newKey ? `${styles.globeVisited} ${styles.isNew}` : styles.globeVisited}
                  fill="url(#globe-hatch)"
                >
                  <title>{nameOf(country)}</title>
                </path>
              );
            })}

            {/* flight routes from home: d3 draws them along the great circle, the
                shortest way on a sphere, and cuts the part behind the globe */}
            <g>
              {placed.map((place) => (
                <path
                  key={place.id}
                  d={path({ type: "LineString", coordinates: [HOME_POINT, place.point] }) || ""}
                  className={place.visited ? `${styles.route} ${styles.routeVisited}` : styles.route}
                />
              ))}
            </g>

            {geoDistance(HOME_POINT, center) < Math.PI / 2 - 0.04 && (
              <g className={styles.homePin} transform={`translate(${projection(HOME_POINT).join(" ")})`}>
                <circle r="4.5" />
                <text x="8" y="4">OTP</text>
                <title>{t.globe.home}</title>
              </g>
            )}

            {placed.map((place) => {
              // a place on the far side of the globe is not drawn
              if (geoDistance(place.point, center) > Math.PI / 2 - 0.04) return null;
              const [x, y] = projection(place.point);
              return (
                <g
                  key={place.id}
                  className={place.visited ? `${styles.globePin} ${styles.isVisited}` : styles.globePin}
                  transform={`translate(${x} ${y})`}
                >
                  {place.visited && <circle r="9" className={styles.globePinHalo} />}
                  <circle r="5" className={styles.globePinDot} />
                  <title>{placeName(place.title, lang)}</title>
                </g>
              );
            })}

            <path d={path(SPHERE)} className={styles.globeShine} fill="url(#globe-shine)" />
            <path d={path(SPHERE)} className={styles.globeOutline} />
          </svg>

          <div className={styles.globeControls}>
            <button
              type="button"
              className={styles.globeControl}
              onClick={() => zoomBy(1.4)}
              disabled={zoom >= MAX_ZOOM}
              aria-label={t.globe.zoomIn}
            >
              +
            </button>
            <button
              type="button"
              className={styles.globeControl}
              onClick={() => zoomBy(1 / 1.4)}
              disabled={zoom <= MIN_ZOOM}
              aria-label={t.globe.zoomOut}
            >
              −
            </button>
            <button
              type="button"
              className={styles.globeControl}
              onClick={resetView}
              aria-label={t.globe.reset}
              title={t.globe.reset}
            >
              ⟲
            </button>
          </div>
        </div>
      </BookPage>

      <BookPage number={firstPage + 1}>
        <div>
          <h2 className="card-title">{t.globe.title}</h2>
          <p className={styles.globeLead}>{t.globe.lead}</p>

          <div className={styles.globeStats}>
            <div className={styles.globeStat}>
              <span className={styles.globeStatValue}>{visitedCountries.length}</span>
              <span className={styles.globeStatLabel}>
                {t.globe.countriesVisited(visitedCountries.length)}
              </span>
            </div>
            <div className={styles.globeStat}>
              <span className={styles.globeStatValue}>{plannedCountries.length}</span>
              <span className={styles.globeStatLabel}>{t.globe.wishList}</span>
            </div>
          </div>

          {visitedCountries.length > 0 && (
            <ul className={styles.globeChips} aria-label={t.globe.visitedCountries}>
              {visitedCountries.map((country) => {
                const key = countryKey(country);
                return (
                  <li key={key} className={key === newKey ? `${styles.chip} ${styles.globeChip} ${styles.isNew}` : `${styles.chip} ${styles.globeChip}`}>
                    {nameOf(country)}
                  </li>
                );
              })}
            </ul>
          )}

          {destinations.length > 0 && (
            <ul className={styles.globePlaces} aria-label={t.globe.yourDestinations}>
              {destinations.map((d) => {
                const place = placeById.get(d.id);
                const lookedUp = typeof d.lat === "number" || coords[d.title.trim()] !== undefined;
                const where = place?.country ? nameOf(place.country) : lookedUp ? t.globe.notFound : t.globe.looking;
                return (
                  <li key={d.id} className={d.visited ? `${styles.globePlace} ${styles.isVisited}` : styles.globePlace}>
                    <input
                      type="checkbox"
                      className="card-check"
                      checked={d.visited}
                      onChange={() => onToggle(d.id)}
                      aria-label={t.common.markVisited(d.title)}
                    />
                    <button
                      type="button"
                      className={styles.globePlaceButton}
                      onClick={() => place && flyTo(place)}
                      disabled={!place}
                    >
                      <span className={styles.globePlaceName}>{placeName(d.title, lang)}</span>
                      <span className={styles.globePlaceCountry}>{where}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <ul className={styles.globeLegend}>
            <li>
              <span className={`${styles.legendSwatch} ${styles.swatchVisited}`} aria-hidden="true" />
              {t.globe.legend.visitedCountry}
            </li>
            <li>
              <span className={`${styles.legendSwatch} ${styles.swatchPlanned}`} aria-hidden="true" />
              {t.globe.legend.plannedCountry}
            </li>
            <li>
              <span className={`${styles.legendDot} ${styles.dotVisited}`} aria-hidden="true" />
              {t.globe.legend.visitedPlace}
            </li>
            <li>
              <span className={`${styles.legendDot} ${styles.dotPlanned}`} aria-hidden="true" />
              {t.globe.legend.plannedPlace}
            </li>
            <li>
              <span className={styles.legendRoute} aria-hidden="true" />
              {t.globe.legend.route}
            </li>
          </ul>

          {notFound > 0 && (
            <p className={styles.globeNote}>{t.globe.missing(notFound)}</p>
          )}
        </div>
      </BookPage>
    </>
  );
}
