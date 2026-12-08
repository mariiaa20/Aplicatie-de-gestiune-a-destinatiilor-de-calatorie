import jwt from "jsonwebtoken";
import { messagesFor } from "../messages.js";

// Protejează rutele: cere antetul "Authorization: Bearer <token>".
// Fără token sau cu un token stricat, expirat ori semnat cu alt secret: 401.
export function requireAuth(req, res, next) {
  const t = messagesFor(req);
  const header = req.headers.authorization || "";
  const [kind, token] = header.split(" ");
  if (kind !== "Bearer" || !token) {
    return res.status(401).json({ error: t.authRequired });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // Singura sursă de încredere pentru id-ul utilizatorului: token-ul semnat de server
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: t.tokenInvalid });
  }
}
