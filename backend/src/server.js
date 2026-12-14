// încarcă backend/.env în process.env, înaintea celorlalte fișiere (dezvoltare locală).
// În Docker nu există .env în imagine: valorile vin din docker-compose.yml.
import "dotenv/config";
import app from "./app.js";
import { waitForDatabase } from "./db.js";

// Pornește serverul. Aplicația (rutele, middleware-urile) e construită în app.js,
// separat, ca să poată fi folosită și fără să ocupe un port (de exemplu în teste).
const PORT = Number(process.env.PORT) || 3001;

// Etapa 11: fără secret, token-urile ar putea fi falsificate, deci serverul refuză să pornească
// (nu are un secret de rezervă scris în cod, care ar fi ușor de ghicit)
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET lipsește sau e prea scurt (minimum 32 de caractere).");
  console.error("Copiază backend/.env.example în backend/.env sau pune un JWT_SECRET al tău.");
  process.exit(1);
}

// Verifică legătura cu baza de date înainte de a primi cereri: fără ea, mai bine
// un mesaj clar acum decât erori la fiecare cerere
try {
  await waitForDatabase();
  console.log("Conectat la MariaDB");
} catch (err) {
  console.error("Nu mă pot conecta la baza de date:", err.message);
  console.error("Pornește baza de date din folderul proiectului (vezi README, How to run).");
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`);
});
