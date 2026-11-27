import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Salvarea destinațiilor într-un fișier, ca să rămână și după repornirea serverului.
// Fișierul e backend/data/destinations.json: nu urcă pe GitHub (vezi .gitignore),
// iar dacă lipsește, serverul pornește de la destinațiile de start.
// La etapa 10, fișierul e înlocuit de baza de date MariaDB.
const FILE = fileURLToPath(new URL("../data/destinations.json", import.meta.url));

// Citește lista salvată; dacă nu există sau e stricată, o copie a celor de start
export function loadDestinations(start) {
  try {
    const saved = JSON.parse(readFileSync(FILE, "utf8"));
    if (Array.isArray(saved)) return saved;
  } catch {
    // prima pornire sau fișier șters: se folosesc destinațiile de start
  }
  return structuredClone(start);
}

// Scrie toată lista după fiecare schimbare. Întâi într-un fișier temporar, apoi îl
// redenumește peste cel vechi, ca o oprire în timpul scrierii să nu lase un fișier pe jumătate.
export function saveDestinations(list) {
  mkdirSync(dirname(FILE), { recursive: true });
  writeFileSync(`${FILE}.tmp`, JSON.stringify(list, null, 2));
  renameSync(`${FILE}.tmp`, FILE);
}
