import "dotenv/config"; // încarcă backend/.env în process.env, înaintea celorlalte fișiere
import app from "./app.js";
import { waitForDatabase } from "./db.js";

// Pornește serverul. Aplicația (rutele, middleware-urile) e construită în app.js,
// separat, ca să poată fi folosită și fără să ocupe un port (de exemplu în teste).
const PORT = Number(process.env.PORT) || 3001;

// Verifică legătura cu baza de date înainte de a primi cereri: fără ea, mai bine
// un mesaj clar acum decât erori la fiecare cerere
try {
  await waitForDatabase();
  console.log("Conectat la MariaDB");
} catch (err) {
  console.error("Nu mă pot conecta la baza de date:", err.message);
  console.error("Pornește baza de date din folderul proiectului: docker compose up -d");
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`);
});
