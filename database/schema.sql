-- Baza de date a aplicației Travel Destinations Manager (MariaDB), etapa 10.
-- Rulează singură la prima pornire a containerului (docker compose up -d), cât timp volumul e gol.
-- Ca să ruleze din nou (și ca să revii la datele de test): docker compose down -v, apoi docker compose up -d.

-- Prima linie: fără ea, diacriticele (ă, î, ș, ț) se pot salva greșit
SET NAMES utf8mb4;

-- Rularea din nou pornește de la zero
DROP TABLE IF EXISTS destinations;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

-- Călătorii: fiecare destinație are un proprietar. Parolele vin la etapa 11.
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- A doua tabelă: categoriile călătoriei (relația „Trip Category” din README).
-- Numele rămân în engleză, ca în constants.js; site-ul le traduce la afișare.
CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela entității. API-ul trimite câmpurile cu numele de până acum (periodFrom, category...),
-- iar routes/destinations.js face legătura cu coloanele de aici.
CREATE TABLE destinations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  title VARCHAR(100) NOT NULL,
  visited BOOLEAN NOT NULL DEFAULT FALSE,
  -- aceleași valori ca în validation.js și în frontend/src/constants.js
  type ENUM('city-break', 'beach', 'mountain') NOT NULL DEFAULT 'city-break',
  rating TINYINT UNSIGNED NOT NULL DEFAULT 0,
  -- luna cea mai bună, "1" ... "12", sau "" când nu e aleasă
  period_from VARCHAR(2) NOT NULL DEFAULT '',
  period_to VARCHAR(2) NOT NULL DEFAULT '',
  budget ENUM('', 'under-500', '500-1000', '1000-2000', 'over-2000') NOT NULL DEFAULT '',
  highlight VARCHAR(140) NOT NULL DEFAULT '',
  -- o poză încărcată din formular e text (data:image/...;base64); TEXT ar ține doar 64 KB
  photo MEDIUMTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- utilizatorul șters își ia și destinațiile cu el
  CONSTRAINT fk_destinations_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  -- o categorie ștearsă nu șterge destinațiile, doar le lasă fără categorie
  CONSTRAINT fk_destinations_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  CONSTRAINT chk_rating CHECK (rating BETWEEN 0 AND 5),
  -- fiecare cerere caută după proprietar
  INDEX idx_destinations_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Date inițiale
INSERT INTO categorii (id, nume) VALUES
  (1, 'Vacation'),
  (2, 'Business');

-- Etapa 11: doi călători demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10).
-- În tabel nu e parola, ci doar hash-ul ei, din care parola nu se poate reconstrui.
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@travel.local',
   '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC'),
  (2, 'Bogdan Demo', 'bogdan@travel.local',
   '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC');

-- Cele șase destinații de exemplu (Tokyo și Banff planificate, ca în README),
-- împărțite între cei doi, ca să se vadă că fiecare are lista lui:
-- primele patru sunt ale Anei, ultimele două ale lui Bogdan.
INSERT INTO destinations
  (user_id, categorie_id, title, visited, type, rating, period_from, period_to, budget, highlight, photo)
VALUES
  (1, 1, 'Tokyo, Japan', FALSE, 'city-break', 0, '4', '', 'over-2000',
   'Temples, street food and neon nights, with cherry blossoms in spring.', ''),
  (1, 1, 'Santorini, Greece', TRUE, 'beach', 4, '', '', '500-1000',
   'Whitewashed villages and caldera sunsets in Oia.', ''),
  (1, 1, 'Banff National Park', FALSE, 'mountain', 0, '6', '8', '1000-2000',
   'Turquoise lakes and Rocky Mountain trails, with skiing in winter.', ''),
  (1, 1, 'Lisbon, Portugal', TRUE, 'city-break', 5, '9', '10', '500-1000',
   'Tiled streets, tram rides and sunset viewpoints.', ''),
  (2, 1, 'Dolomites, Italy', FALSE, 'mountain', 0, '7', '9', '500-1000',
   'Jagged peaks, mountain huts and alpine lakes.', ''),
  (2, 2, 'Brussels, Belgium', FALSE, 'city-break', 0, '3', '', 'under-500',
   'EU institutions, Art Nouveau facades and a long lunch at the Grand-Place.', '');
