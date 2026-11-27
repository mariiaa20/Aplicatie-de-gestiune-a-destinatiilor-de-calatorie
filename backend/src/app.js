import express from "express";
import cors from "cors";
import destinationsRouter from "./routes/destinations.js";
import { messagesFor } from "./messages.js";

const app = express();

// CORS: frontendul rulează pe :5173, API-ul pe :3001. Porturi diferite înseamnă origini
// diferite, iar browserul blochează răspunsul dacă serverul nu spune că o permite.
// CORS_ORIGIN poate avea mai multe adrese, despărțite prin virgulă.
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());
app.use(cors({ origin: allowedOrigins }));

// Transformă corpul JSON al cererii în req.body. Limita e 2 MB, pentru pozele încărcate
// din formular (implicit ar fi 100 KB și o poză ar fi refuzată).
app.use(express.json({ limit: "2mb" }));

// Verificare rapidă că serverul merge: http://localhost:3001/health
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/destinations", destinationsRouter);

// Orice altă adresă: 404, în același format { error: "..." }
app.use((req, res) => {
  res.status(404).json({ error: messagesFor(req).routeNotFound });
});

// Tratarea centralizată a erorilor (Express 5 trimite aici și erorile din funcțiile async).
// Express o recunoaște după cei patru parametri, de aceea next rămâne, chiar nefolosit.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const t = messagesFor(req);
  // JSON stricat sau cerere prea mare: e vina cererii, nu a serverului
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: t.invalidJson });
  if (err.type === "entity.too.large") return res.status(413).json({ error: t.tooLarge });
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? t.internal : err.message });
});

export default app;
