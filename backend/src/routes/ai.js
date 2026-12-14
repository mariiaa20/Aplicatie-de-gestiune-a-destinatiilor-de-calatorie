import { Router } from "express";
import { understandWishes } from "../ai/wishes.js";
import { WISH_MAX } from "../ai/vocabulary.js";
import { messagesFor } from "../messages.js";

const router = Router();

// Cel mult atâtea cereri pe minut de la același utilizator: cheia AI are o limită de
// folosire, iar un buton apăsat în buclă ar consuma-o pentru toți.
const PER_MINUTE = 8;
const recent = new Map(); // id utilizator -> momentele ultimelor cereri

function tooMany(userId) {
  const now = Date.now();
  const times = (recent.get(userId) ?? []).filter((time) => now - time < 60_000);
  times.push(now);
  recent.set(userId, times);
  return times.length > PER_MINUTE;
}

// POST /ai/wishes { text } -> { tastes, avoid, month, budget, like, note, source, fallback }
// Doar pentru cine e în cont (requireAuth în app.js). Răspunsul conține doar filtre;
// alegerea locului o face pagina, dintre locurile pe care le are deja.
router.post("/wishes", async (req, res) => {
  const t = messagesFor(req);
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) return res.status(400).json({ error: t.wishRequired });
  if (text.length > WISH_MAX) return res.status(400).json({ error: t.wishTooLong(WISH_MAX) });
  if (tooMany(req.user.id)) return res.status(429).json({ error: t.tooManyWishes });

  const lang = req.get("Accept-Language")?.startsWith("ro") ? "ro" : "en";
  res.json(await understandWishes(text, lang));
});

export default router;
