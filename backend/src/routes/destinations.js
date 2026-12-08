import { Router } from "express";
import { pool } from "../db.js";
import { parseId, validateDestination } from "../validation.js";
import { messagesFor } from "../messages.js";

const router = Router();

// Regula de proprietate (etapa 11): fiecare interogare filtrează după req.user.id,
// adică după id-ul din token, niciodată după un user_id trimis de client.
// O destinație a altcuiva răspunde 404, la fel ca una care nu există: nici măcar
// existența ei nu se confirmă.

// LEFT JOIN cu categorii, ca răspunsul să aibă și numele categoriei ("Vacation"); LEFT
// păstrează și destinațiile fără categorie (cu null). Interogarea e refolosită la listă, la
// detaliu și după inserare sau modificare, deci răspunsul are mereu numele categoriei.
// Coloanele cu două cuvinte primesc numele din API (periodFrom), ca frontendul să le găsească.
const SELECT_DESTINATION = `
  SELECT d.id, d.title, d.visited, d.type, d.categorie_id, c.nume AS category, d.rating,
         d.period_from AS periodFrom, d.period_to AS periodTo,
         d.budget, d.highlight, d.photo, d.created_at AS createdAt
  FROM destinations d
  LEFT JOIN categorii c ON c.id = d.categorie_id
`;

// Câmpul din API -> coloana din tabel
const COLUMNS = {
  title: "title",
  categorie_id: "categorie_id",
  visited: "visited",
  type: "type",
  rating: "rating",
  periodFrom: "period_from",
  periodTo: "period_to",
  budget: "budget",
  highlight: "highlight",
  photo: "photo"
};

// Categoria trimisă după nume ("Vacation"): baza de date îi găsește id-ul
const CATEGORY_BY_NAME = "(SELECT id FROM categorii WHERE nume = ?)";

// MariaDB întoarce BOOLEAN ca 0 sau 1; frontendul așteaptă true sau false
function mapDestination(row) {
  return { ...row, visited: Boolean(row.visited), rating: Number(row.rating) };
}

async function getDestination(id, userId) {
  const [rows] = await pool.query(`${SELECT_DESTINATION} WHERE d.id = ? AND d.user_id = ?`, [
    id,
    userId
  ]);
  return rows.length ? mapDestination(rows[0]) : null;
}

// Validează :id și încarcă destinația, sau răspunde cu 400 / 404 și întoarce null
async function loadDestination(req, res) {
  const t = messagesFor(req);
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: t.invalidId });
    return null;
  }
  const destination = await getDestination(id, req.user.id);
  if (!destination) {
    res.status(404).json({ error: t.notFound });
    return null;
  }
  return destination;
}

// GET /destinations: toate destinațiile, în ordinea în care au fost adăugate
router.get("/", async (req, res) => {
  const [rows] = await pool.query(`${SELECT_DESTINATION} WHERE d.user_id = ? ORDER BY d.id`, [
    req.user.id
  ]);
  res.json(rows.map(mapDestination));
});

// GET /destinations/:id: una singură, pentru pagina ei
router.get("/:id", async (req, res) => {
  const destination = await loadDestination(req, res);
  if (destination) res.json(destination);
});

// POST /destinations: o destinație nouă; id-ul îl dă baza de date (AUTO_INCREMENT)
router.post("/", async (req, res) => {
  const { errors, data } = validateDestination(req.body ?? {}, { t: messagesFor(req) });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection.
  // Singurul text adăugat în SQL e CATEGORY_BY_NAME, scris de noi, nu venit din cerere.
  const byName = data.categoryName !== undefined;
  const [result] = await pool.query(
    `INSERT INTO destinations
       (user_id, categorie_id, title, visited, type, rating, period_from, period_to, budget, highlight, photo)
     VALUES (?, ${byName ? CATEGORY_BY_NAME : "?"}, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      byName ? data.categoryName : data.categorie_id,
      data.title,
      data.visited,
      data.type,
      data.rating,
      data.periodFrom,
      data.periodTo,
      data.budget,
      data.highlight,
      data.photo
    ]
  );
  res.status(201).json(await getDestination(result.insertId, req.user.id));
});

// PATCH /destinations/:id: modificare parțială (bifat, notă, perioadă, buget...)
router.patch("/:id", async (req, res) => {
  const destination = await loadDestination(req, res);
  if (!destination) return;
  const { errors, data } = validateDestination(req.body ?? {}, { partial: true, t: messagesFor(req) });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  // Doar câmpurile acceptate de validateDestination ajung în SQL. Numele coloanelor vin
  // din COLUMNS, scris de noi, niciodată din cerere; valorile merg tot prin semne de întrebare.
  const sets = [];
  const values = [];
  for (const [field, value] of Object.entries(data)) {
    if (field === "categoryName") {
      sets.push(`categorie_id = ${CATEGORY_BY_NAME}`);
    } else {
      sets.push(`${COLUMNS[field]} = ?`);
    }
    values.push(value);
  }
  await pool.query(`UPDATE destinations SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`, [
    ...values,
    destination.id,
    req.user.id
  ]);
  res.json(await getDestination(destination.id, req.user.id));
});

// DELETE /destinations/:id: 204, fără corp în răspuns
router.delete("/:id", async (req, res) => {
  const destination = await loadDestination(req, res);
  if (!destination) return;
  await pool.query("DELETE FROM destinations WHERE id = ? AND user_id = ?", [
    destination.id,
    req.user.id
  ]);
  res.status(204).end();
});

export default router;
