# Stage 9: AI log

## Tools
- Claude

## Conversations
- https://claude.ai/code/session_012W8eU67niV8s7Tn6Qd34D4 (the Express server, validation, error messages in two languages, removing json-server)

## Key requests

### 1. The server, adapted to my destinations
- Asked: To replace json-server with my own Express server, following the guide, but for my destinations instead of tasks.
- Got: `backend/` with `package.json` (`"type": "module"`, `npm start`, `npm run dev` with `node --watch`), `.env.example`, `.gitignore`, and in `src/`: `server.js`, `app.js`, `validation.js` and `routes/destinations.js` with the five routes. The six sample destinations that were in `db.json` are now an array in the routes file, kept in memory until stage 10. `app.js` has CORS, `express.json()`, `/health`, the router on `/destinations`, a 404 for unknown routes and the error handler at the end.
- Changed or rejected: The guide keeps the code names in Romanian (`valideazaTask`, `gasesteIndex`). I kept English names, like in my frontend (`validateDestination`, `findIndex`), and wrote the comments in Romanian. In the sample data, Tokyo and Banff are planned again, as in my README, because in `db.json` they had stayed ticked from my own tests.

### 2. Validation and the list of allowed fields
- Asked: What the server should check for a destination, since my form already checks the name.
- Got: `validateDestination` checks every field the app uses: the name (required, at most 100 characters, at least one letter, the same rules as the form), `visited`, the fixed values for type, category and budget (copied from `constants.js` and `travelOptions.js`), the rating from 0 to 5, the months, the description and the photo. It returns only the known fields, so an `id` or anything else sent by the client is dropped. For PATCH it checks only the fields that were sent.
- Changed or rejected: The first version would have refused every photo I upload, because `express.json()` accepts only 100 KB by default and a photo travels as text. I raised the limit to 2 MB and limited the photo to 1.5 MB in the validation. I did not add a check against two destinations with the same name on the server, because the automatic test may send the same title more than once.

### 3. Error messages in the language of the site
- Asked: My site is in English and Romanian, so the messages from the server should not always be in Romanian.
- Got: `messages.js` has every message in both languages. `api.js` sends the language of the site in the `Accept-Language` header, and the server picks the message with `req.acceptsLanguages("ro", "en")`. Without the header, as with curl, the answer is in Romanian. `request()` in `api.js` now reads `body.error`, so the page shows "Destinația nu există" instead of "Server error: 404".
- Changed or rejected: The messages have no full stop at the end, because the page already puts them inside a sentence and there were two full stops.

### 4. Removing json-server and testing
- Asked: What to delete from the frontend and how to test the routes on Windows.
- Got: `db.json`, the `api` script and the `json-server` package were removed from `frontend/`. For testing, `backend/requests.http` has every request for the REST Client extension of VS Code, and the README has the curl commands for Git Bash. The message for a stopped server now says to start `npm run dev` in `backend/`, and About has the stamp for stage 9.

### 5. Keeping the destinations after a restart
- Asked: Why my destinations disappeared every time the server restarted, and if they should not stay.
- Got: The guide keeps the data only in memory for this stage, and MariaDB comes in stage 10. Because I did not want to add everything again every time, `src/store.js` now writes the list to `backend/data/destinations.json` after every change and reads it when the server starts. If the file is missing, the server starts from the six sample destinations.
- Changed or rejected: The file is not on GitHub, so the automatic check and anyone who clones the project start from the same six destinations. In stage 10 the file is replaced by the database.

## What I learned / what did not work
I understood that the validation in the form only protects people who use the form: with curl anyone can send an empty name or a rating of 9, so the server has to check everything again and keep only the fields it knows. I learned what the status codes mean in practice (201 for something created, 204 for a delete with no body, 400 when the client sent something wrong, 404 when it does not exist) and why all errors should have the same shape, so the frontend can read them in one place. CORS was the most confusing part: it is not an error in my code, it is the browser protecting the page, and only the server can say which origins are allowed. Opening the site from 127.0.0.1 instead of localhost was enough to see the error. I also saw that with `npm run dev` the server restarts every time I save a file, and the data in memory was gone each time; saving it to a file fixed that. What did not work at first was the photo upload, refused because of the size limit of `express.json()`, and the Undo button, which now brings a destination back with a new id because the server never accepts an id from the client.
