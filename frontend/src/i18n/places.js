// Numele locurilor și descrierile lor, în limba aleasă.
// În date (pe server) ele rămân în engleză, pentru că după nume se caută poza pe Wikipedia
// și aeroportul. Aici se traduc doar când sunt afișate: "Lisbon, Portugal" -> "Lisabona, Portugalia".
import { SUGGESTIONS } from "../data/suggestions.js";
import { countryName } from "./countries.js";
import ro from "./ro.js";

// placeName("Lisbon, Portugal", "ro") -> "Lisabona, Portugalia"
// Partea dinainte de virgulă vine din ro.places (doar numele care diferă în română),
// țara de după virgulă o traduce browserul (countries.js). Un nume necunoscut rămâne cum e.
export function placeName(title, lang) {
  if (!title || lang !== "ro") return title;
  const [place, ...rest] = title.split(",").map((part) => part.trim());
  // un nume fără virgulă poate fi chiar o țară: "Maldives" -> "Maldive"
  const placeRo = ro.places[place] ?? countryName(place, lang);
  if (rest.length === 0) return placeRo;
  const country = rest.join(", ");
  return `${placeRo}, ${ro.countryNames[country] ?? countryName(country, lang)}`;
}

// perechile [engleză, română] ale descrierilor: cele 40 de idei și cele 6 destinații de start
let pairs = null;
function highlightPairs() {
  if (!pairs) {
    pairs = [
      ...SUGGESTIONS.filter((s) => ro.highlights[s.title]).map((s) => [s.highlight, ro.highlights[s.title]]),
      ...Object.entries(ro.sampleHighlights)
    ];
  }
  return pairs;
}

// O descriere cunoscută, în limba aleasă, oricare ar fi limba în care a fost salvată.
// Ce a scris utilizatorul singur rămâne exact cum a scris.
export function highlightText(text, lang) {
  if (!text) return text;
  const pair = highlightPairs().find(([en, roText]) => text === en || text === roText);
  if (!pair) return text;
  return lang === "ro" ? pair[1] : pair[0];
}
