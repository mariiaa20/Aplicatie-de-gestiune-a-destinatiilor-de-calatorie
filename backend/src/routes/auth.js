import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { messagesFor } from "../messages.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX = 100;
const EMAIL_MAX = 255;
const PASSWORD_MIN = 8;
// bcrypt folosește doar primii 72 de octeți ai parolei; mai mult ar fi ignorat pe ascuns
const PASSWORD_MAX = 72;
// Costul: cu cât e mai mare, cu atât un hash se calculează mai încet, deci parola
// e mai greu de ghicit prin încercări. 10 e valoarea obișnuită.
const BCRYPT_COST = 10;

// Un hash bcrypt valid, folosit când emailul nu există: compararea durează la fel de mult
// ca pentru un cont adevărat, deci nici după timpul răspunsului nu se află ce conturi există
const DUMMY_HASH = "$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC";

// Token-ul: id-ul utilizatorului (sub) și emailul, semnate cu JWT_SECRET.
// Conținutul se poate citi de oricine, deci nu se pune nimic secret în el.
function createToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "2h"
  });
}

// Hash-ul parolei nu pleacă niciodată către client
function userPublic(user) {
  return { id: user.id, nume: user.nume, email: user.email };
}

// POST /auth/register { nume, email, parola } -> 201 { token, user }
router.post("/register", async (req, res) => {
  const t = messagesFor(req);
  const nume = String(req.body?.nume ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const parola = String(req.body?.parola ?? "");

  if (!nume) return res.status(400).json({ error: t.nameRequired });
  if (nume.length > NAME_MAX) return res.status(400).json({ error: t.nameTooLong(NAME_MAX) });
  if (email.length > EMAIL_MAX || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: t.emailInvalid });
  }
  if (parola.length < PASSWORD_MIN) {
    return res.status(400).json({ error: t.passwordTooShort(PASSWORD_MIN) });
  }
  if (Buffer.byteLength(parola) > PASSWORD_MAX) {
    return res.status(400).json({ error: t.passwordTooLong(PASSWORD_MAX) });
  }

  // bcrypt adaugă singur o valoare aleatoare (salt): aceeași parolă dă alt hash la fiecare cont
  const parolaHash = await bcrypt.hash(parola, BCRYPT_COST);
  try {
    const [result] = await pool.query(
      "INSERT INTO users (nume, email, parola_hash) VALUES (?, ?, ?)",
      [nume, email, parolaHash]
    );
    const user = { id: result.insertId, nume, email };
    res.status(201).json({ token: createToken(user), user: userPublic(user) });
  } catch (err) {
    // emailul e UNIQUE în tabel: un al doilea cont cu același email e o coliziune (409), nu o eroare de server
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: t.emailTaken });
    }
    throw err;
  }
});

// POST /auth/login { email, parola } -> 200 { token, user }
router.post("/login", async (req, res) => {
  const t = messagesFor(req);
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const parola = String(req.body?.parola ?? "");

  const [rows] = await pool.query(
    "SELECT id, nume, email, parola_hash FROM users WHERE email = ?",
    [email]
  );
  const user = rows[0];
  // Nu se decriptează nimic: bcrypt calculează hash-ul parolei primite și îl compară
  const ok = await bcrypt.compare(parola, user ? user.parola_hash : DUMMY_HASH);
  // Același mesaj pentru email inexistent și pentru parolă greșită,
  // ca să nu se poată afla ce conturi există
  if (!user || !ok) {
    return res.status(401).json({ error: t.wrongLogin });
  }
  res.json({ token: createToken(user), user: userPublic(user) });
});

// GET /auth/me: verifică token-ul și întoarce utilizatorul curent.
// Site-ul îl cere la pornire, ca după o reîncărcare a paginii să rămână în cont.
router.get("/me", requireAuth, async (req, res) => {
  const [rows] = await pool.query("SELECT id, nume, email FROM users WHERE id = ?", [req.user.id]);
  if (rows.length === 0) {
    return res.status(401).json({ error: messagesFor(req).userGone });
  }
  res.json(rows[0]);
});

export default router;
