// Cele două rânduri de la baza paginii de pașaport (zona citibilă automat, MRZ):
// doar litere mari, cifre și "<" în loc de spații, 44 de semne pe rând.
// Paginile de intrare în cont le scriu din ce tastează omul, ca pe un pașaport adevărat.
const WIDTH = 44;

// "Ștefan-Ana" -> "STEFAN<ANA": fără diacritice, orice altceva devine "<"
function clean(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "<")
    .replace(/^<+|<+$/g, "");
}

const fill = (line) => line.padEnd(WIDTH, "<").slice(0, WIDTH);

// name: numele complet ("Ana Maria Pop"); fără nume, se ia partea din email dinainte de @
export function mrzLines(name, email) {
  const holder = name.trim() || email.split("@")[0].replace(/[._-]+/g, " ");
  const words = holder.split(/\s+/).filter(Boolean);
  // pe pașaport: întâi numele de familie (ultimul cuvânt), apoi prenumele
  const surname = words.length > 1 ? words.at(-1) : words[0] || "";
  const given = words.length > 1 ? words.slice(0, -1).join(" ") : "";
  return [
    fill(`P<TDM${clean(surname)}<<${clean(given)}`),
    fill(clean(email.replace("@", " AT ")))
  ];
}

// Inițialele din chenarul fotografiei: "Ana Demo" -> "AD"
export function initials(name, email) {
  const holder = name.trim() || email.split("@")[0].replace(/[._-]+/g, " ");
  const letters = holder
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase());
  return letters.length > 1 ? letters[0] + letters.at(-1) : letters[0] || "";
}
