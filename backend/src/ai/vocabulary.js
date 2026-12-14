// Ce poate înțelege biroul de informații din „Unde mergem?”: aceleași etichete, luni și
// bugete ca filtrele din pagină (frontend/src/data/tastes.js și utils/travelOptions.js).
// Orice răspuns, de la AI sau de la cuvintele-cheie, e păstrat doar dacă e una din aceste valori.

export const TASTES = [
  "sea", "islands", "mountains", "city", "food", "history",
  "nightlife", "nature", "quiet", "adventure", "sun", "snow"
];

export const BUDGETS = ["under-500", "500-1000", "1000-2000", "over-2000"];

export const MONTHS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

// Cel mult atâtea caractere în textul trimis
export const WISH_MAX = 400;

// Curăță ce a întors AI-ul (sau parserul): doar valori cunoscute, fără dubluri, texte scurte.
// AI-ul primește textul omului, iar textul poate conține orice; de aceea nu ne încredem în
// răspunsul lui, ci îl trecem prin aceeași listă de valori permise.
export function cleanWishes(raw) {
  const list = (value) =>
    Array.isArray(value) ? [...new Set(value.filter((x) => TASTES.includes(x)))] : [];
  const tastes = list(raw?.tastes);
  // ce vrea omul are prioritate: o etichetă nu poate fi și dorită, și evitată
  const avoid = list(raw?.avoid).filter((x) => !tastes.includes(x));
  const text = (value, max) =>
    typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
  return {
    tastes,
    avoid,
    month: MONTHS.includes(String(raw?.month)) ? String(raw.month) : "",
    budget: BUDGETS.includes(raw?.budget) ? raw.budget : "",
    like: text(raw?.like, 40),
    note: text(raw?.note, 160)
  };
}
