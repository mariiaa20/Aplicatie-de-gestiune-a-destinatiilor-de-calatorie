import { Router } from "express";
import { parseId, validateDestination } from "../validation.js";
import { messagesFor } from "../messages.js";
import { loadDestinations, saveDestinations } from "../store.js";

const router = Router();

// Destinațiile de start: cele 6 de exemplu care stăteau până acum în frontend/db.json
// (Tokyo și Banff planificate, ca în README).
const START = [
  {
    id: 1,
    title: "Tokyo, Japan",
    visited: false,
    type: "city-break",
    category: "Vacation",
    rating: 0,
    periodFrom: "4",
    periodTo: "",
    budget: "over-2000",
    highlight: "Temples, street food and neon nights, with cherry blossoms in spring.",
    photo: ""
  },
  {
    id: 2,
    title: "Santorini, Greece",
    visited: true,
    type: "beach",
    category: "Vacation",
    rating: 4,
    periodFrom: "",
    periodTo: "",
    budget: "500-1000",
    highlight: "Whitewashed villages and caldera sunsets in Oia.",
    photo: ""
  },
  {
    id: 3,
    title: "Banff National Park",
    visited: false,
    type: "mountain",
    category: "Vacation",
    rating: 0,
    periodFrom: "6",
    periodTo: "8",
    budget: "1000-2000",
    highlight: "Turquoise lakes and Rocky Mountain trails, with skiing in winter.",
    photo: ""
  },
  {
    id: 4,
    title: "Lisbon, Portugal",
    visited: true,
    type: "city-break",
    category: "Vacation",
    rating: 5,
    periodFrom: "9",
    periodTo: "10",
    budget: "500-1000",
    highlight: "Tiled streets, tram rides and sunset viewpoints.",
    photo: ""
  },
  {
    id: 5,
    title: "Dolomites, Italy",
    visited: false,
    type: "mountain",
    category: "Vacation",
    rating: 0,
    periodFrom: "7",
    periodTo: "9",
    budget: "500-1000",
    highlight: "Jagged peaks, mountain huts and alpine lakes.",
    photo: ""
  },
  {
    id: 6,
    title: "Brussels, Belgium",
    visited: false,
    type: "city-break",
    category: "Business",
    rating: 0,
    periodFrom: "3",
    periodTo: "",
    budget: "under-500",
    highlight: "EU institutions, Art Nouveau facades and a long lunch at the Grand-Place.",
    photo: ""
  }
];

// Etapa 9: lista stă în memoria serverului, iar după fiecare schimbare e scrisă și în
// backend/data/destinations.json (store.js), ca să nu se piardă la repornire.
// Etapa 10 le mută în MariaDB.
const destinations = loadDestinations(START);
let nextId = Math.max(0, ...destinations.map((d) => d.id)) + 1;

// Validează :id și găsește destinația, sau răspunde cu 400 / 404 și întoarce -1
function findIndex(req, res) {
  const t = messagesFor(req);
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: t.invalidId });
    return -1;
  }
  const index = destinations.findIndex((d) => d.id === id);
  if (index === -1) {
    res.status(404).json({ error: t.notFound });
  }
  return index;
}

// GET /destinations: toate destinațiile
router.get("/", (req, res) => {
  res.json(destinations);
});

// GET /destinations/:id: una singură, pentru pagina ei
router.get("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  res.json(destinations[index]);
});

// POST /destinations: o destinație nouă; id-ul îl dă serverul
router.post("/", (req, res) => {
  const { errors, data } = validateDestination(req.body ?? {}, { t: messagesFor(req) });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  const destination = { id: nextId++, ...data };
  destinations.push(destination);
  saveDestinations(destinations);
  res.status(201).json(destination);
});

// PATCH /destinations/:id: modificare parțială (bifat, notă, perioadă, buget...)
router.patch("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  const { errors, data } = validateDestination(req.body ?? {}, { partial: true, t: messagesFor(req) });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  destinations[index] = { ...destinations[index], ...data };
  saveDestinations(destinations);
  res.json(destinations[index]);
});

// DELETE /destinations/:id: 204, fără corp în răspuns
router.delete("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  destinations.splice(index, 1);
  saveDestinations(destinations);
  res.status(204).end();
});

export default router;
