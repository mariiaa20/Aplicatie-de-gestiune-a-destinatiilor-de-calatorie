# Stage 10: AI log

## Tools
- Claude

## Conversations
- https://claude.ai/code/session_012W8eU67niV8s7Tn6Qd34D4 (the MariaDB database, the SQL routes, Docker Compose, editing on the detail page)

## Key requests

### 1. The tables for my destinations
- Asked: To move the destinations from the JSON file into MariaDB, following the guide, with tables that match the data model in my README.
- Got: `database/schema.sql` with `users`, `categorii` and `destinations`. `destinations` has foreign keys to both (ON DELETE CASCADE for the user, ON DELETE SET NULL for the category), ENUMs for the type and the budget, a CHECK for the rating from 0 to 5 and an index on `user_id`. The two categories, one demo traveler and the six sample destinations are inserted at the end. `docker-compose.yml` runs MariaDB 11.4 with a volume and a healthcheck, and the passwords are in `.env`.
- Changed or rejected: `users` and `categorii` keep the names of the guide (`nume`, `parola_hash`), because stage 11 uses them as they are. The category names stay in English (`Vacation`, `Business`), like `constants.js`, and the site translates them. The photo column is MEDIUMTEXT and not TEXT, because a TEXT column holds only 64 KB and an uploaded photo is bigger.

### 2. The same API, now with SQL
- Asked: To rewrite the five routes with SQL and keep my React app working.
- Got: `routes/destinations.js` with `pool.query` and `?` for every value, and `SELECT_DESTINATION` with `LEFT JOIN categorii`, used after every insert and update too. It renames the columns back to the names of the API (`period_from AS periodFrom`), so the pages did not need new field names. `GET /categorii` is in its own file, and a `categorie_id` that does not exist gives 400 instead of 500.
- Changed or rejected: Get inspired and Where next? add destinations with `"category": "Vacation"`. Instead of hard-coding the id 1 in the frontend, the server also accepts the name and finds the id with a subquery. MariaDB sends `visited` as 0 or 1, so `mapDestination` turns it back into `true` or `false`.

### 3. Editing on the detail page
- Asked: The missing part of CRUD, editing, on the detail page, with the same form as the add form.
- Got: `DestinationForm` now takes `initial`, `onSubmit`, `submitLabel`, `resetAfterSave` and `showStatus`, and has a select with the categories from the database. The detail page has Edit (the form filled in with the destination, plus the Visited checkbox) and Cancel, and Delete asks for a confirmation. The list and the cards show the category, and the detail page shows the date it was added.
- Changed or rejected: When editing, the check against two destinations with the same name skips the destination itself, or saving without changing the name would be refused.
