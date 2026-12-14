import mysql from "mysql2/promise";

// Legătura cu MariaDB. Pool-ul ține câteva conexiuni deschise și le împrumută pe rând
// cererilor, în loc să deschidă una nouă la fiecare cerere (ar fi lent).
// Valorile vin din backend/.env (vezi .env.example).
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "travel",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "travel",
  charset: "utf8mb4",
  waitForConnections: true,
  connectionLimit: 10
});

// La pornire: verifică legătura cu baza de date. Prima pornire a containerului durează
// câteva secunde (creează tabelele), așa că se încearcă de mai multe ori înainte de a renunța.
// Etapa 12: în Docker, backendul pornește după healthcheck-ul bazei, dar se reîncearcă
// oricum, pentru că un calculator mai lent poate avea nevoie de câteva secunde în plus.
export async function waitForDatabase({ tries = 15, delayMs = 2000 } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      await pool.query("SELECT 1");
      return;
    } catch (err) {
      if (attempt >= tries) throw err;
      console.log(`Baza de date indisponibilă (${attempt}/${tries}): ${err.code || err.message}`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}
