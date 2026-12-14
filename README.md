# Aplicatie-de-gestiune-a-destinatiilor-de-calatorie
# Travel Destinations Manager
An application that helps users manage and organize their travel destinations.

## Data model
| Field | Type | Notes |
|---|---|---|
| Destination Name | text | required, max 100 chars |
| Visited | boolean | toggled from the list, default false |
| Location Type | fixed values | Beach, Mountain, City Break |
| Trip Category | relation | Vacation, Business |
| Traveler | relation | the owner of the item |

Sample data used across all stages:
1. Tokyo, Japan — planned, City Break
2. Santorini, Greece — visited, Beach
3. Banff National Park — planned, Mountain

Stage 6 added Lisbon, the Dolomites and Brussels in `frontend/db.json`. Since stage 9 the destinations are kept by the Express server in `backend/`, and since stage 10 they live in a MariaDB database (`database/schema.sql`), with the six sample destinations inserted at the first start.

## How to run
The whole app runs in Docker (Docker Desktop on Windows), with one command, from the project folder:
```bash
cp .env.example .env          # once; then change the passwords and JWT_SECRET
docker compose up --build     # the database, the API and the site
```
Site: http://localhost:8080 · API: http://localhost:3001. Demo accounts: `ana@travel.local` (four destinations) and `bogdan@travel.local` (two), both with the password `parola123`.

The destinations and the accounts are saved in the database, so they stay after `docker compose down` and `up`. To start again from the sample data: `docker compose down -v`, then `docker compose up --build`.

For development, with instant reload, only the database runs in Docker, and the server and the site run with `npm run dev` in two terminals:
```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db   # the database, with port 3306 open
cd backend && cp .env.example .env && npm install && npm run dev          # terminal 1, the API on http://localhost:3001
cd frontend && npm install && npm run dev                                 # terminal 2, the site on http://localhost:5173
```
In `backend/.env`, put your own `JWT_SECRET` (the command is in `.env.example`).

## AI usage
| Tool | Used for |
|---|---|
| ChatGPT / Gemini | README structure, data model, stages 1-4 |
| Claude | Stage 5: state, delete, light and dark theme. Stage 6: loading data from json-server. Stage 7: form, validation, saving to the API, plus the pages, the travel globe and the passport look. Stage 8: layout and routes, detail page, CSS Modules. Stage 9: the Express server, validation, error messages. Stage 10: the MariaDB schema, the SQL routes, Docker Compose. Stage 11: accounts with bcrypt and JWT, private pages, the passport control page. Stage 12: the Dockerfiles, nginx, the full Docker Compose |

Details per stage: see the `ai-log/` folder.

## Status
- [x] Stage 1: static mockup
- [x] Stage 2: data logic in JavaScript
- [x] Stage 3: Vite and React project
- [x] Stage 4: components rendered from data
- [x] Stage 5: local state and events
- [x] Stage 6: data from a mock API
- [x] Stage 7: form and validation
- [x] Stage 8: routing and detail page
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [x] Stage 11: authentication with JWT
- [x] Stage 12: Docker Compose
- [ ] Stage 13: final presentation

## Stage 2: data logic
Plain JavaScript, no DOM. `destinations.js` holds the array and the functions that read and change it. Results are printed in the browser console (F12).

| ID | Requirement | Where (permalink) | How to check |
|---|---|---|---|
| S2-R1 | JS file linked, logs on page load | index.html#L.. | open page, F12 |
| S2-R2 | 3+ items with id, name, state, tag | destinations.js#L..-L.. | read |
| S2-R3 | list, count, search, add, toggle, delete | destinations.js#L..-L.. | console output |
| S2-R4 | add rejects empty name and invalid tag | destinations.js#L..-L.. | last 2 console lines |
| S2-R5 | original array unchanged after add | destinations.js#L.. | console line |
| S2-R6 | README Stage 2 section + AI log | README.md, ai-log/etapa-02.md | read |
| S2-R7 | commit "Stage 2" pushed | link to the commit | commit history |

## Stage 3: Vite and React project
The app now lives in `frontend/`, built with Vite and React. The destination data from stage 2 has been moved into the main component (`App.jsx`), and the destination list is temporarily rendered in raw JSON format.

### Checklist

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S3-R1 | npm run dev starts without errors | frontend/package.json | `npm install`, `npm run dev` |
| S3-R2 | app name and counter computed from data | frontend/src/App.jsx | edit data, save |
| S3-R3 | data from README, not from the example | frontend/src/App.jsx | compare with README |
| S3-R4 | stage 1 styles reused | frontend/src/App.css | look at the page |
| S3-R5 | node_modules ignored, build passes | frontend/.gitignore | `npm run build` |
| S3-R6 | README Stage 3 section + AI log | README.md, ai-log/etapa-03.md | read |
| S3-R7 | commit "Stage 3" pushed | https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/commit/e92830a | commit history |

## Stage 4: components rendered from data
The raw JSON view was replaced with reusable React components rendering data:
- `DestinationList` receives the destinations array and maps it to cards, handling the empty state message.
- `DestinationCard` receives an individual destination object through props and formats title, category, type badge, and visit status.

### Checklist

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S4-R1 | 2+ components in src/components/ | frontend/src/components/ | open folder |
| S4-R2 | card receives data through props | frontend/src/components/DestinationCard.jsx | read code |
| S4-R3 | map + key={id}, no console warnings | frontend/src/components/DestinationList.jsx | F12, Console |
| S4-R4 | message for empty list | frontend/src/components/DestinationList.jsx | pass `[]` as prop |
| S4-R5 | state changes the card look | frontend/src/components/DestinationCard.jsx | toggle `visited` boolean |
| S4-R6 | README Stage 4 section + AI log | README.md, ai-log/etapa-04.md | read |
| S4-R7 | commit "Stage 4" pushed | https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/commit/8de328b | commit history |

## Stage 5: local state and events
The destination list lives in React state, inside `App`. Ticking and deleting now work straight from the page, and the counters in the header follow on their own, because they are recalculated from the list on every render instead of being stored. A button in the top right corner of the page switches between light and dark mode.

What the stage added:
- `App` owns the list and both update functions. `handleToggleVisited` uses `map` and `handleDeleteDestination` uses `filter`, so a new array is built every time and nothing in state is changed in place.
- `DestinationList` and `DestinationsTable` do not change anything; they only pass the functions down to the cards and the rows, which call them.
- Each card and each table row has a controlled checkbox (`checked` + `onChange`) and a delete button. `DeleteButton` is a small shared component, so the icon and the `aria-label` are written once.
- The theme is kept in state for the button label, while the `data-theme` attribute on `<html>` is what the CSS reacts to. The button sits outside `<header>`: the header has `backdrop-filter`, which makes it the containing block for a `position: fixed` child, so inside it the button stayed glued to the header instead of the page.
- Every colour in `App.css` moved into a CSS variable. The dark theme only redefines those variables, in two blocks (the system preference and the explicit choice), with no duplicated rules per component.

### Checklist

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S5-R1 | list kept in useState, in App | frontend/src/App.jsx#L.. | read |
| S5-R2 | toggling changes state and card look | frontend/src/App.jsx#L..-L.., frontend/src/components/DestinationCard.jsx#L.. | click a checkbox |
| S5-R3 | delete removes the item | frontend/src/App.jsx#L.., frontend/src/components/DeleteButton.jsx#L.. | click the bin icon |
| S5-R4 | header counter derived, not in state | frontend/src/App.jsx#L.. | toggle, watch header |
| S5-R5 | immutable updates (no push, splice, assignment) | frontend/src/App.jsx#L..-L.. | read |
| S5-R6 | light / dark toggle: state + data-theme on html | frontend/src/App.jsx#L..-L.., frontend/src/App.css#L..-L.. | click the button, both system themes |
| S5-R7 | no console warnings; README + AI log | README.md, ai-log/etapa-05.md | F12, Console |
| S5-R8 | commit "Stage 5" pushed | https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/commit/2961b6c | commit history |

## Stage 6: data from a mock API
The destinations no longer live in the React code. They are served by json-server from `frontend/db.json`, and the app asks for them when the page opens. Every load now has three possible outcomes, and each one shows something on screen: a "Loading destinations…" message while waiting, the list when the answer arrives, and an error message that says what to do when the server does not answer.

What the stage added:
- `db.json` holds six destinations, varied by type, category and status. json-server turns the `destinations` key into the `/destinations` route.
- `src/api.js` is the only file that calls `fetch`. It checks `res.ok`, because `fetch` does not throw on a 404 or 500, only when it cannot reach the server at all. The address comes from `VITE_API_URL`, documented in `.env.example`, with `http://localhost:3001` as fallback.
- In `App.jsx`, the list starts as an empty array, next to two new states, `loading` and `error`. A `useEffect` with an empty dependency list loads the data once, after the first render. The `ignore` flag cleans up the effect, so no state is set if the component is gone by the time the answer arrives.
- The loading and error messages reuse the theme variables from stage 5, so they look right in dark mode too.

Ticking and deleting still change only the state, so they are lost on refresh. They reach the server in stage 7.

### Checklist

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S6-R1 | npm run api starts, route shows JSON | frontend/package.json#L.., frontend/db.json | open localhost:3001/destinations |
| S6-R2 | data no longer in React code | frontend/src/App.jsx#L.. (useState([])) | read |
| S6-R3 | loading message while waiting | frontend/src/App.jsx#L.. | `--delay 4000` |
| S6-R4 | error message when API is down | frontend/src/App.jsx#L..-L.. | stop npm run api, refresh |
| S6-R5 | fetch only in api.js, URL from env | frontend/src/api.js#L..-L.., frontend/.env.example | search for fetch |
| S6-R6 | README Stage 6 section + AI log | README.md, ai-log/etapa-06.md | read |
| S6-R7 | commit "Stage 6" pushed | https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/commit/e4d2949 | commit history |

## Stage 7: form and validation
Destinations can be added from the page. The form is controlled and validated, and every change (add, tick, rate, delete) goes to the API before it shows up in the list, so nothing is lost on refresh.

What the stage added:
- `DestinationForm.jsx` is a controlled form: every field has `value` and `onChange`, and `noValidate` turns off the browser's own bubbles, so the messages come from the app. `validate()` checks that the name is not empty, has at most 100 characters, contains at least one letter and is not already in the list. If something is wrong, the message appears under the fields and no request is sent.
- While saving, the button is disabled and says "Saving…". The form is cleared only after the server confirms the save; if the save fails, the text stays in the fields and the error says what happened.
- `api.js` has three new functions, `createDestination` (POST), `updateDestination` (PATCH) and `deleteDestination` (DELETE), all going through the shared `request()`. `App` updates the list only after the server answers, with the object the server sends back.
- `tw.json`, in the root of the repository, tells the automated check where the data is. The rows of My Travel List and the form have the `data-testid` attributes it looks for. The form and the list stay together on the home page, because the check adds a destination and looks for it on the same page.

Extra work in the same stage:
- Three pages with `react-router-dom`: My Travel List (`/`), Travel Globe (`/globe`) and Get inspired (`/inspiration`). An unknown address shows a "Page not found" page.
- Travel Globe: a globe drawn with `d3-geo` and the `world-atlas` map. Ticking a destination hatches its country. The globe can be dragged and zoomed, and a click on a name flies there. The coordinates come from Wikipedia, and the places I have visited get a stamp and a rating on the next pages.
- A passport look: leather cover, paper pages with a guilloché pattern, visited places shown as ink stamps, and page numbers from 2 onwards. On the globe page and on Get inspired, the pages turn with an animation (a simple fade on phones).
- Get inspired is the visa section of the passport, with 40 ideas, filters (type, region, budget, month, search) and a "Surprise me" button. An idea is added with its best season already set as the period.

### Checklist

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S7-R1 | controlled form: value + onChange on every field | frontend/src/components/DestinationForm.jsx#L152-L347 | read |
| S7-R2 | empty name shows an error, nothing is sent | frontend/src/components/DestinationForm.jsx#L64-L79 (validate), #L95-L102 | submit empty, watch Network |
| S7-R3 | added item shows in the list and survives refresh | frontend/src/App.jsx#L61-L65 (handleAddDestination), frontend/src/api.js#L23-L29 | add, refresh |
| S7-R4 | toggle and delete survive refresh | frontend/src/App.jsx#L77-L104 | toggle/delete, refresh |
| S7-R5 | button disabled while sending, form cleared only on success | frontend/src/components/DestinationForm.jsx#L105-L123, #L338-L345 | `--delay 3000`; stop API and submit |
| S7-R6 | tw.json and the data-testid attributes | tw.json, frontend/src/components/DestinationsTable.jsx#L139-L185 | querySelectorAll in the console |
| S7-R7 | README Stage 7 section + AI log | README.md, ai-log/etapa-07.md | read |
| S7-R8 | commit "Stage 7" pushed | https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/commit/5d817a2 | commit history |

## Stage 8: routing and detail page
The app is split into pages with React Router, all drawn inside one shared layout, and every destination has its own detail page at `/destinations/:id`. The styles moved from one big `App.css` into a `.module.css` file next to each component.

Pages:
| Address | Page | What it shows |
|---|---|---|
| `/` | `DestinationsPage` | the add form and My Travel List (pages 2–3 of the passport) |
| `/destinations/:id` | `DestinationDetailPage` | the data page of one destination |
| `/globe` | `GlobePage` | the travel globe, then the visited places (pages 4–7) |
| `/inspiration` | `InspirationPage` | Get inspired, the visa pages (from page 8 on) |
| `/where-next` | `WhereNextPage` | a departure board that picks the next trip |
| `/about` | `AboutPage` | pages i–ii: contents, the journey so far, a stamp for every stage |
| anything else | `NotFoundPage` | "Page not found", with a link back to the list |

What the stage added:
- `App.jsx` holds only the map of the routes. The route without a path renders `Layout`, so every page is drawn inside it, where `<Outlet />` is.
- `Layout.jsx` has the cover with the title, the navigation and the theme button, written once for all pages. The links are `NavLink`s, which add `aria-current="page"` to the open page by themselves, and `end` on the first one stops `/` from matching every address.
- The list and the functions that change it moved from `App` into a custom hook, `hooks/useDestinations.js`. `Layout` calls it once and passes it to the pages through `<Outlet context>`, so the list, the globe and Get inspired always show the same data and the list is loaded only once. The counter moved from the header into the My Travel List sheet.
- In My Travel List, the name of each destination is a `Link` to `/destinations/<id>`. `stopPropagation` keeps that click from also ticking the row.
- `DestinationDetailPage` reads the id with `useParams()` and asks the server for that destination only (`fetchDestination(id)` in `api.js`), so a refresh or a typed address works too. The effect depends on `[id]`, so it runs again when the id in the address changes. It shows the fields that do not fit in the list: the description, the period, the budget, the rating and the number. An id that is not on the server (for example `/destinations/999`) shows an error message and a way back, not an empty screen.
- `constants.js` holds the fixed values and their labels (location types, trip categories), used by the form, the list, the cards, the detail page and Get inspired.
- CSS Modules: `index.css` keeps only what every page uses (the colour variables for both themes, the page, the passport sheet `.card-box`, titles, buttons, badges, loading and error messages). Every component and every page has its own `.module.css`, imported as `styles` and used as `className={styles.name}`, so class names never clash between components.
- New `data-testid` attributes: `nav`, `item-link` (instead of `item-title`), `detail`, `detail-title`, and `loading` / `error` on the detail page, `not-found` on the 404 page. The ones from stage 7 stay where they were.

Extra work in the same stage:
- About is now pages i and ii of the passport: the table of contents with links, live numbers from the list, and every stage of the project as an entry stamp.
- Where next? (`/where-next`): a split-flap departure board, like the old ones in airports, picks the next trip at random, either from My Travel List or from anywhere in the world (the list plus the 40 ideas), filtered by month and budget. Only places with a real airport can be picked: `data/airports.js` gives each one its airport code, and how to get there when the place has no airport of its own (Vama Veche: fly to Constanța, then 1 h by road). The letters turn one by one with a clack made with the Web Audio API (it can be turned off). When the board stops, a boarding pass is printed with the airport, gate, seat, a date in the best season and the class from the budget, a link that opens the flight search on Skyscanner for that day, and a button to add the place or open its page.

### Checklist

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S8-R1 | header navigation changes page without reload | frontend/src/App.jsx#L15-L27, frontend/src/components/Layout.jsx#L49-L67 | click links, watch Network |
| S8-R2 | click on an item opens its detail page | frontend/src/components/DestinationsTable.jsx#L157-L164, frontend/src/pages/DestinationDetailPage.jsx | click a title |
| S8-R3 | refresh on the detail URL works; missing id shows an error | frontend/src/pages/DestinationDetailPage.jsx#L36-L87 | refresh /destinations/1, open /destinations/999 |
| S8-R4 | unknown URL shows the app 404 page | frontend/src/App.jsx#L25 (path="*"), frontend/src/pages/NotFoundPage.jsx | open /ceva |
| S8-R5 | each component has its .module.css; index.css only shared styles | frontend/src/components, frontend/src/pages, frontend/src/index.css | read |
| S8-R6 | data-testid attributes from tables 7.3 and 8.2; detail route /destinations/:id | Layout.jsx, DestinationsTable.jsx, DestinationDetailPage.jsx, NotFoundPage.jsx | querySelector in the console |
| S8-R7 | README Stage 8 section + AI log | README.md, ai-log/etapa-08.md | read |
| S8-R8 | commit "Stage 8" pushed | https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/commit/b6d70e5 | commit history |

## After stage 8: extra features
- **Faster first page.** The globe, Where next? and Stats are loaded with `React.lazy` only when they are opened, so the world map and d3-geo are no longer in the first file the browser downloads.
- **Delete with Undo.** After a delete, a message stays at the bottom of the page for 7 seconds with an Undo button. The delete happens on the server at once; Undo sends the same destination back, with the same id, so its links still work.
- **Search and sort in My Travel List**: by name, and in the order added, by name, by budget or by the season that starts soonest.
- **Every stamp is pressed on the page.** All the stamps of the passport come down big and tilted, hit the paper and bounce back a little: Visited on the cards and on the detail page, Added on the visas and on the boarding pass, the stage stamps on About, the continents and the countries in Stats. When there are several, they land one after another. When the stamp comes from a click (ticking a place as visited, adding an idea or a trip from the pass), it lands at once, the sheet takes the blow and you hear a thud made with the Web Audio API. A page that is turning shows its stamps already down, and people who asked their system for less motion see the stamps in place, without the animation.
- **The detail page can change things**: mark as visited or planned, the stars, the period, the budget, and delete. It also says how many days are left until the best season starts, and shows the weather of that month (highs, lows and rainy days) from the free Open-Meteo archive API.
- **Flight routes on the globe**: a line from Bucharest to every place, along the great circle; solid for visited places, dashed and moving for planned ones.
- **Passport stats** (`/stats`): places, countries and continents visited, trips by kind, the months with the most places in season, and what the planned trips would cost together. Every bar uses one ink and is named in text, so colour never has to tell them apart.
- **Download the boarding pass**: Where next? draws the pass on a `<canvas>` and saves it as a PNG, with the colours of the theme that is on.
- **The passport opens.** On the first visit in a browser tab, the app starts with the passport closed on the leather; the light slides over the gold, the cover turns on its hinge and the app appears as the first page. It is skipped with a click or Escape, it is not shown to people who asked their system for less motion, and `?intro` at the end of the address shows it again.
- **What kind of place?** On Where next?, you can write a place you have been to ("Malaga") or tick what you like (sea and beaches, mountains, city, good food, history, nightlife, nature, peace and quiet, adventure, sun, snow, islands), and the board picks only among the places that look the most alike. Every idea and sample destination has these labels (`data/tastes.js`), together with about 45 places people often visit (Malaga, Barcelona, Rome, Corfu, Antalya...), so they can be recognised; a place you ticked as visited in My Travel List is recognised too. The labels that say what kind of place it is (sea, mountains, city, sun, snow) count double, so Malaga leads to Dubrovnik, Crete or Istanbul and not to Tokyo. The pass then says why: "Like Malaga: city, sea and beaches, history and museums". The matching is in `utils/tastes.js` and the panel in `components/TastePicker.jsx`. The choices of the page are gathered on one check-in sheet, on the paper of the passport: 1. your trip (where from, where to pick from, when, budget, passenger), 2. what kind of place, and under the perforation the button that starts the board; the dark departure board stays the one big thing on the page.
- **Information desk (AI).** On Where next?, above the board, you can write freely what you want from your holiday ("a quiet week by the sea in May, no parties, under €500", "something like Malaga, but not too expensive"). The server turns the text into the filters the page already has: what kind of place, what to avoid, the month, the budget and a place it should be like. The sheet on the left is filled in with them, and the board picks only among the places that fit. If nothing fits everything, it leaves out the budget first, then the month, and says so. The desk shows what it understood and who understood it.
  - With `GEMINI_API_KEY` in `backend/.env` (a key from Google AI Studio), the text goes to Gemini, which answers with JSON. The key stays on the server; the browser never sees it.
  - Without a key, or when the AI does not answer in 12 seconds or answers something that cannot be read, the server finds keywords in Romanian and English itself: "la mare", "fără petreceri", "în mai" (but not "mai ieftin"), "sub 500 de euro", "3000 lei", "ca în Malaga". So the page works the same for the automatic check, which has no key.
  - Whatever the AI answers is kept only if it is one of the known values (`cleanWishes` in `backend/src/ai/vocabulary.js`), so a text that tries to give the AI other instructions cannot change anything else. The route is `POST /ai/wishes`, only for logged-in users, at most 8 requests a minute for each user.
  - Files: `backend/src/routes/ai.js`, `backend/src/ai/` (`wishes.js` decides AI or keywords, `gemini.js`, `keywords.js`, `vocabulary.js`), `frontend/src/components/WishDesk.jsx`, and `handleWish` in `WhereNextPage.jsx`.
- **Leaving from any city in Romania, on a flight that really exists.** Where next? lets you choose where you leave from: Bucharest, Cluj-Napoca, Timișoara, Iași and Sibiu fly from their own airport, because from there you can reach the whole world with one or two connections (Sibiu has Lufthansa through Munich and Austrian through Vienna). The other cities drive first to the nearest of them, and the pass says so: "Arad (flying from Timișoara)", with "1 h by road from Arad" under the airport. This is on purpose: the airport in Arad has had no regular flights since 2015, and from the small airports only a few routes leave, so a search from there often found nothing. The date on the pass is also one that can be booked, between two weeks and 300 days from today, because airlines sell tickets about 11 months ahead. Places in Romania (Sibiu, Vama Veche, the Făgăraș Mountains) are left off the board, since you do not take a plane to them. The choice is remembered, and it shows on the board, on the pass and in the Skyscanner search.
- **English and Romanian.** The EN / RO buttons next to the theme switch change the language of the whole site, without reloading the page. All the texts are in two files with the same keys, `src/i18n/en.js` and `src/i18n/ro.js`. A small React context (`i18n/LanguageContext.js` and `i18n/LanguageProvider.jsx`) gives every component the texts of the chosen language through `useLanguage()`, for example `t.form.submit`. The choice is remembered in the browser; on a first visit the site follows the language of the browser. Months, budgets, the departure board, the boarding pass, the stats and the 40 ideas are translated too (Romanian plurals included: 1 destinație, 5 destinații, 20 de destinații), and the country names on the globe and in Stats come from the browser itself, with `Intl.DisplayNames`. The names of the places and their descriptions are saved in English, because the photo on Wikipedia and the airport are looked up by the name, and are translated only when they are shown (`i18n/places.js`): "Lisbon, Portugal" becomes "Lisabona, Portugalia", "Banff National Park" becomes "Parcul Național Banff". The search in My Travel List finds a place by both names, and a description written by the user stays exactly as it was written. What is saved on the server does not depend on the language (`"Vacation"`, `"city-break"`, `"500-1000"`), so the data and the automated check stay the same.
- **A broken page does not take the site down.** The pages loaded later (the globe, Where next?, Stats) are wrapped in an error boundary (`components/PageErrorBoundary.jsx`). If one cannot load, for example after the files changed while the site was open, or if it breaks, the menu still works and the page shows a short message, the technical reason and a Reload button, instead of a white screen.
- **Pages of different heights turn cleanly.** The globe spread is much taller than the visited places. While a page turns, both spreads are as tall as the taller one, so nothing sticks out of the book; when the leaf has landed, the book slides to its new height. The back of the turning leaf is copied again halfway through, so it shows the finished page and not one that is still loading.

## Stage 9: own backend
json-server is gone. The API is an Express 5 server in `backend/`, with REST routes, server side validation, the right HTTP codes and CORS. The list is kept in the server's memory and, after every change, also written to `backend/data/destinations.json` (`src/store.js`), so nothing is lost when the server restarts; stage 10 moves it to MariaDB. The React app works as before: all its requests were already in `frontend/src/api.js`, so the components did not change.

```
backend/
  .env.example         PORT=3001, CORS_ORIGIN=http://localhost:5173
  .gitignore           node_modules, .env
  package.json         "type": "module", npm start / npm run dev (node --watch)
  requests.http        every request, ready to send with the REST Client extension of VS Code
  src/
    server.js          starts the server on PORT (3001)
    store.js           reads and writes data/destinations.json
    app.js             CORS, express.json(), /health, the routes, 404, the error handler
    validation.js      what a destination may contain
    messages.js        the error messages, in Romanian and in English
    routes/
      destinations.js  the five routes and the sample data
```

The routes:
| Method and address | What it does | Answer |
|---|---|---|
| `GET /destinations` | all destinations | 200 |
| `GET /destinations/:id` | one destination | 200, 400 if the id is not a number, 404 if it does not exist |
| `POST /destinations` | adds a destination; the server gives the id | 201 with the new destination, 400 if the data is not valid |
| `PATCH /destinations/:id` | changes only the fields sent (ticked, rating, period, budget...) | 200 with the whole destination, 400, 404 |
| `DELETE /destinations/:id` | deletes it | 204 without a body, 404 |
| `GET /health` | checks that the server is up | 200 `{ "status": "ok" }` |
| anything else | | 404 `{ "error": "Ruta nu există" }` |

Every error has the same shape, `{ "error": "..." }`, and the site shows that text: on `/destinations/999` the page says "The destination does not exist" instead of "Server error: 404".

What the server checks (`validation.js`), because anyone can send anything with curl, without the form:
- `title` is required, has at most 100 characters and at least one letter;
- `visited` is `true` or `false`; `rating` is a whole number from 0 to 5;
- `type`, `category` and `budget` only take the fixed values of the frontend (`constants.js` and `utils/travelOptions.js`): `city-break`, `beach`, `mountain`; `Vacation`, `Business`; `under-500`, `500-1000`, `1000-2000`, `over-2000` or nothing;
- `periodFrom` and `periodTo` are months from `"1"` to `"12"`, or `""`;
- `highlight` has at most 140 characters; `photo` is empty, an uploaded image (`data:image/...`) or an `https://` address, at most 1.5 MB;
- everything else the client sends (an `id`, a `user_id`...) is ignored: only the known fields are kept, already cleaned. On POST, the missing optional fields get their default value (`visited: false`, `rating: 0`, `type: city-break`...). A PATCH with no known field is refused.
- All the errors of a request are sent together, joined by `; `.

Other details:
- The error messages are in the language of the site. `api.js` sends the language in the `Accept-Language` header, and `messages.js` answers in Romanian or English; curl, which sends no language, gets Romanian.
- `express.json()` accepts up to 2 MB, because a photo uploaded from the form travels as text; the default 100 KB would refuse it. A body that is not valid JSON gets 400, and one that is too big gets 413, in the same `{ "error": "..." }` format.
- CORS: the site runs on port 5173 and the API on 3001, which for the browser are two different origins. `cors()` in `app.js` allows the address in `CORS_ORIGIN` (by default `http://localhost:5173`; more addresses can be separated by commas). Opened from `http://127.0.0.1:5173`, the browser blocks the answers, because that is another origin.
- `app.js` builds the app and `server.js` only starts it, so the app can also be used without taking a port.
- The file `backend/data/destinations.json` is created at the first change and is not on GitHub (`backend/.gitignore`), so whoever clones the project starts from the six sample destinations. It is written to a temporary file first and then renamed over the old one, so a server stopped in the middle of a save does not leave a broken file. `node --watch` does not restart the server when the file changes, because it watches only the code.
- In the frontend: `api.js` reads `body.error` from the answer and sends the language, `LanguageProvider` tells `api.js` the language, the message for a stopped server says to start `npm run dev` in `backend/`, and the About page has the stage 9 stamp. `db.json`, the `api` script and the `json-server` package were removed from `frontend/`.
- Undo after a delete now adds the destination back with a new id, because the server never takes an id from the client.

Checking the routes with curl (from Git Bash or WSL; in VS Code, `backend/requests.http` does the same with one click per request):
```bash
curl -s -w '  => %{http_code}\n' http://localhost:3001/destinations
curl -s -w '  => %{http_code}\n' -X POST http://localhost:3001/destinations \
  -H "Content-Type: application/json" \
  -d '{"title":"Milos, Greece","type":"beach","category":"Business","budget":"1000-2000"}'
curl -s -w '  => %{http_code}\n' -X PATCH http://localhost:3001/destinations/7 \
  -H "Content-Type: application/json" -d '{"visited":true,"rating":5}'
curl -s -w '  => %{http_code}\n' -X POST http://localhost:3001/destinations \
  -H "Content-Type: application/json" -d '{"title":""}'
curl -s -w '  => %{http_code}\n' http://localhost:3001/destinations/999
curl -s -w '  => %{http_code}\n' -X DELETE http://localhost:3001/destinations/7
```
Expected codes: 200, 201, 200, 400 with `{"error":"title (numele destinației) este obligatoriu"}`, 404 with `{"error":"Destinația nu există"}`, 204.

### Checklist

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S9-R1 | `npm run dev` in `backend/` starts the API on 3001 | [package.json#L7-L10](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/backend/package.json#L7-L10), [server.js#L5-L9](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/backend/src/server.js#L5-L9), [app.js#L21-L23](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/backend/src/app.js#L21-L23) (`/health`) | `cd backend && npm install && npm run dev`, open http://localhost:3001/health |
| S9-R2 | all five routes answer with the right codes | [destinations.js#L113-L156](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/backend/src/routes/destinations.js#L113-L156) | the curl commands in the Stage 9 section, or `backend/requests.http` |
| S9-R3 | invalid data returns 400 with a clear message | [validation.js#L29-L122](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/backend/src/validation.js#L29-L122), [destinations.js#L125-L134](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/backend/src/routes/destinations.js#L125-L134) | POST with `{}` and with `{"title":""}` |
| S9-R4 | React app works with json-server removed | [package.json](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/frontend/package.json), [api.js#L14-L27](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/frontend/src/api.js#L14-L27) | stop everything but `backend`, then add, tick and delete in the app |
| S9-R5 | no CORS errors in the browser console | [app.js#L8-L14](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/backend/src/app.js#L8-L14) (cors) | open the console (F12) on http://localhost:5173 |
| S9-R6 | README Stage 9 section + AI log | [README.md](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/README.md), [etapa-09.md](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/e2e3d6b8ddf7985bae379670f52712339096cccf/ai-log/etapa-09.md) | read |
| S9-R7 | commit "Stage 9" pushed | [e2e3d6b](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/commit/e2e3d6b8ddf7985bae379670f52712339096cccf) | commit history |

## Stage 10: MariaDB and full CRUD
MariaDB runs in Docker. Data lives in three tables, with foreign keys, parameterized queries and a JOIN that brings the category name with every destination. Editing is done on the detail page, so the CRUD is complete: add, list, edit, delete.

```bash
cp .env.example .env                  # next to docker-compose.yml, then change the passwords
docker compose up -d                  # the database; the first start creates the tables
cd backend && cp .env.example .env    # the same DB_* values as the .env above
npm install && npm run dev
```

```
docker-compose.yml     the db service (mariadb:11.4), port 3306, the data in the db_data volume, a healthcheck
.env.example           DB_ROOT_PASSWORD, DB_NAME, DB_USER, DB_PASSWORD, DB_PORT for docker compose
database/
  schema.sql           the three tables, the two categories, the demo traveler and the six sample destinations
backend/
  .env.example         PORT, CORS_ORIGIN and DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
  src/
    db.js              the mysql2 connection pool
    server.js          loads .env (dotenv), checks the database, then starts the API
    validation.js      + categorie_id (an id or null)
    routes/
      destinations.js  the five routes, now with SQL and the JOIN
      categorii.js     GET /categorii
frontend/src/
  api.js               + fetchCategories()
  hooks/useDestinations.js   loads the destinations and the categories in parallel; + editDestination
  components/DestinationForm.jsx   one form for adding and editing, with the categories from the database
  pages/DestinationDetailPage.jsx  Edit (the same form, filled in) and Delete with a confirmation
```

The tables (`database/schema.sql`):
| Table | Columns | Keys |
|---|---|---|
| `users` | id, nume, email, parola_hash, created_at | one demo traveler until stage 11 |
| `categorii` | id, nume | Vacation, Business (the "Trip Category" relation of the data model) |
| `destinations` | id, user_id, categorie_id, title, visited, type, rating, period_from, period_to, budget, highlight, photo, created_at | `user_id` → users (ON DELETE CASCADE), `categorie_id` → categorii (ON DELETE SET NULL) |

`type` and `budget` are ENUMs with the same values as `validation.js` and `constants.js`, so the database itself refuses any other value. `visited` is a BOOLEAN, which MariaDB keeps as 0 or 1, so `mapDestination` turns it back into `true` or `false`. `photo` is MEDIUMTEXT, because an uploaded photo is bigger than the 64 KB of TEXT.

How it works:
- `docker-compose.yml` mounts the schema in `/docker-entrypoint-initdb.d/`, so it runs by itself on the first start, while the volume is empty. To run it again, and to go back to the test data: `docker compose down -v`, then `docker compose up -d`.
- The app connects with its own user (`travel`), never with root. The passwords are in the two `.env` files, which are not on GitHub (`.gitignore`); only the `.env.example` files are.
- Every query uses `?` for the values, so whatever the user writes stays text and never becomes a command (no SQL injection). In PATCH the column names come from a fixed list in the code (`COLUMNS`), never from the request.
- `SELECT_DESTINATION` is the query with `LEFT JOIN categorii`, used for the list, the detail page and after every insert or update, so the answer always has the name of the category. LEFT keeps the destinations without a category.
- The API keeps the field names of stage 9 (`periodFrom`, `visited`...) and adds `categorie_id`, `category` (the name, from the JOIN) and `createdAt`. A new destination can also be sent with `"category": "Vacation"`, as Get inspired and Where next? do; the server finds the id in `categorii`.
- An id that does not exist in `categorii` breaks the foreign key; `app.js` turns that error (`ER_NO_REFERENCED_ROW_2`) into 400 "Categoria nu există", not 500.
- At start the server checks the database (`SELECT 1`), with a few tries while the container is still starting. If it cannot connect, it stops with "Nu mă pot conecta la baza de date" and the command to start it. If the database stops later, the API answers 503.
- Every query already has `AND user_id = ?`, with `DEMO_USER_ID = 1` for now. In stage 11 the id comes from the login token, so only that value changes.

In the site:
- The list and the cards show the category under each destination.
- The add form has a select with the categories from `GET /categorii`, plus "No category". The values of a select are text, so `""` becomes `null` and the rest become numbers.
- The detail page has Edit: the same form as on the list page, filled in with the destination, plus the Visited checkbox. Save sends a PATCH and the page shows what the server returned; Cancel goes back without sending anything. Delete asks for a confirmation, then goes back to the list, where Undo still works.
- The detail page also shows the date the destination was added (`created_at`).
- `data-testid`: `form-categorie_id` and `form-visited` in the form, `detail-edit` and `detail-delete` on the detail page. `tw.json` has `"categories": "categorii"` and `categorie_id` in the sample.

Checking:
```bash
docker compose ps                                     # db should be "healthy"
docker compose exec db mariadb -u travel -p travel -t \
  -e "SELECT d.id, d.title, d.visited, c.nume AS categorie FROM destinations d LEFT JOIN categorii c ON c.id = d.categorie_id"
curl -s -w '  -> %{http_code}\n' http://localhost:3001/categorii
curl -s -w '  -> %{http_code}\n' -X POST http://localhost:3001/destinations \
  -H "Content-Type: application/json" -d '{"title":"Lab","categorie_id":99}'                 # 400, Categoria nu există
curl -s -w '  -> %{http_code}\n' -X POST http://localhost:3001/destinations \
  -H "Content-Type: application/json" -d "{\"title\":\"x'); DROP TABLE destinations; --\"}"  # 201, saved as text
curl -s -w '  -> %{http_code}\n' "http://localhost:3001/destinations/1%20OR%201=1"         # 400
```
Persistence: add a destination, stop the server (Ctrl + C) and start it again, then `docker compose down` and `docker compose up -d`: it is still there. After `docker compose down -v` and `up -d`, only the six sample destinations are back.

### Checklist

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S10-R1 | three tables with primary and foreign keys | [schema.sql#L14-L57](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/database/schema.sql#L14-L57) | read, or `docker compose exec db mariadb -u travel -p travel -e "SHOW TABLES"` |
| S10-R2 | data survives server and container restart | [docker-compose.yml#L21-L25](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/docker-compose.yml#L21-L25) (volume `db_data`) | add a destination, restart the server, `docker compose down` and `up -d`, refresh |
| S10-R3 | list shows the category name via JOIN | [destinations.js#L16-L22](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/backend/src/routes/destinations.js#L16-L22) (`SELECT_DESTINATION`), [categorii.js#L7-L10](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/backend/src/routes/categorii.js#L7-L10) | open the list: the category is under every destination |
| S10-R4 | add, edit, toggle, delete from the UI | [DestinationDetailPage.jsx#L132-L186](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/frontend/src/pages/DestinationDetailPage.jsx#L132-L186), [DestinationForm.jsx#L60-L82](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/frontend/src/components/DestinationForm.jsx#L60-L82) | try each; Edit and Delete are on the detail page |
| S10-R5 | no SQL built from client values | [destinations.js#L47-L151](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/backend/src/routes/destinations.js#L47-L151) (all queries use `?`) | search for `${` in the queries: only `SELECT_DESTINATION`, `CATEGORY_BY_NAME` and the column names from `COLUMNS` |
| S10-R6 | .env not on GitHub, app user is not root | [.gitignore](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/.gitignore), [.env.example](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/backend/.env.example), [docker-compose.yml#L12-L18](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/docker-compose.yml#L12-L18) | repo file list |
| S10-R7 | compose up starts the DB, down -v resets it | [docker-compose.yml](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/docker-compose.yml) | `docker compose up -d`, then `docker compose down -v` and `up -d` |
| S10-R8 | README Stage 10 section + AI log | [README.md](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/README.md), [etapa-10.md](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5/ai-log/etapa-10.md) | read |
| S10-R9 | commit "Stage 10" pushed | [43f1c2a](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/commit/43f1c2aac229d2ea3049924cf1db1d92bcdc38a5) | commit history |

## Stage 11: authentication
Register and login with hashed passwords and JWT. Every destination belongs to a traveler, and the traveler's id always comes from the token, never from the request body. Demo accounts: `ana@travel.local` and `bogdan@travel.local`, password `parola123`.

```
backend/
  .env.example         + JWT_SECRET (at least 32 characters) and JWT_EXPIRES_IN=2h
  src/
    server.js          refuses to start without a JWT_SECRET of at least 32 characters
    app.js             /auth (public) and requireAuth in front of /destinations
    middleware/
      auth.js          requireAuth: reads "Authorization: Bearer <token>", sets req.user
    routes/
      auth.js          POST /auth/register, POST /auth/login, GET /auth/me
      destinations.js  DEMO_USER_ID is gone: every query uses req.user.id
database/schema.sql    two demo travelers with bcrypt hashes; Ana has four destinations, Bogdan two
frontend/src/
  api.js               saves the token, sends it on every request, logs out on a 401
  auth/
    AuthContext.jsx    the traveler in the account: login, register, logout, the check at start
    ProtectedRoute.jsx sends visitors to /login and remembers the page they wanted
  pages/
    LoginPage.jsx      "Passport control", the login page
    RegisterPage.jsx   "Passport application", the new account page
    AuthForm.module.css
  components/
    PassportParts.jsx  the photo box, the MRZ lines and the red "Denied" stamp of the two pages
    Layout.jsx         the holder's name and Log out; visitors see Log in, Create account, About
  utils/mrz.js         writes the two MRZ lines from the name and the email
```

The routes:
| Method and address | Body | Answer |
|---|---|---|
| `POST /auth/register` | `{ nume, email, parola }` | 201 `{ token, user }`; 400 for a missing name, a bad email or a password under 8 characters; 409 if the email is taken |
| `POST /auth/login` | `{ email, parola }` | 200 `{ token, user }`; 401 `{ "error": "Email sau parolă greșită" }` for a wrong password and for an unknown email alike |
| `GET /auth/me` | | 200 `{ id, nume, email }` with a valid token, 401 without |
| `/destinations...` | | the five routes of stage 9, now only with a token (401 without) and only on the traveler's own destinations |

Security rules:
- Passwords are saved with bcrypt (cost 10), never as text. bcrypt adds a random salt, so two accounts with the same password get different hashes. The hash never leaves the server (`userPublic`).
- The token holds only the user id (`sub`) and the email, signed with `JWT_SECRET`. Anyone can read it, nobody can change it without the secret. It expires after 2 hours.
- The server does not start without `JWT_SECRET`, so it never falls back to a secret that is easy to guess.
- A wrong login says "Email sau parolă greșită" in both cases, so nobody can find out which emails have accounts. When the email does not exist, bcrypt still compares the password with a dummy hash, so the answer takes as long as for a real account.
- Ownership: every SELECT, UPDATE and DELETE has `AND user_id = ?` with `req.user.id`. A `user_id` sent in the body is ignored by the validation. Another traveler's destination answers 404, not 403, so the server does not even confirm that it exists.
- The token is kept in `localStorage`, to stay after a reload. Any script running in the page could read it; big apps use httpOnly cookies for that reason. For this project it is accepted, and it is the trade-off to explain.

In the site:
- Visitors see only About, Log in and Create account. Any other page sends them to `/login`, and after the login they land on the page they asked for (`state.from`), not on the first page.
- The login page is a passport data page: the photo box shows the initials, the two MRZ lines at the bottom are written from what is typed, and a wrong login gets a red "Denied" stamp with the server's message. The two demo accounts fill in with one click.
- After a reload, `AuthContext` asks `/auth/me`: a valid token keeps the session, an expired one logs out quietly, without an error page.
- Log out removes the token. `Layout` gives the list a `key` with the user id, so the list and the Undo bar of one traveler are gone before the next one logs in.

Checking with curl (Git Bash):
```bash
TOKEN=$(curl -s -X POST localhost:3001/auth/login -H "Content-Type: application/json" \
  -d '{"email":"ana@travel.local","parola":"parola123"}' \
  | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
curl -s -w '  -> %{http_code}\n' localhost:3001/destinations                                     # 401
curl -s -w '  -> %{http_code}\n' -H "Authorization: Bearer $TOKEN" localhost:3001/destinations   # Ana's four
curl -s -w '  -> %{http_code}\n' -H "Authorization: Bearer $TOKEN" localhost:3001/destinations/5 # Bogdan's: 404
curl -s -w '  -> %{http_code}\n' -X DELETE -H "Authorization: Bearer $TOKEN" localhost:3001/destinations/5  # 404
curl -s -w '  -> %{http_code}\n' -X POST localhost:3001/auth/login -H "Content-Type: application/json" \
  -d '{"email":"ana@travel.local","parola":"gresita"}'                                           # 401
curl -s -w '  -> %{http_code}\n' -X POST localhost:3001/auth/login -H "Content-Type: application/json" \
  -d '{"email":"nimeni@travel.local","parola":"parola123"}'                                      # 401, same message
docker compose exec db mariadb -u travel -ptravel_schimba_ma travel -t -e "SELECT id, email, parola_hash FROM users"
```

### Checklist

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S11-R1 | register creates an account; password stored only as a bcrypt hash | [auth.js#L38-L72](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/backend/src/routes/auth.js#L38-L72), [schema.sql#L64-L70](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/database/schema.sql#L64-L70) | `docker compose exec db mariadb -u travel -p travel -e "SELECT email, parola_hash FROM users"` |
| S11-R2 | wrong login returns 401 with a message that does not say what was wrong | [auth.js#L75-L93](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/backend/src/routes/auth.js#L75-L93) | wrong password, unknown email: both "Email sau parolă greșită" |
| S11-R3 | protected route returns 401 without token | [app.js#L29-L32](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/backend/src/app.js#L29-L32), [auth.js#L6-L21](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/backend/src/middleware/auth.js#L6-L21) | `curl localhost:3001/destinations` without the header |
| S11-R4 | two users see different lists | [destinations.js#L71-L76](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/backend/src/routes/destinations.js#L71-L76) (`req.user.id`) | log in as Ana (4 destinations), then as Bogdan (2) |
| S11-R5 | another user's item gives 404 on read, update and delete | [destinations.js#L56-L69](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/backend/src/routes/destinations.js#L56-L69) (`loadDestination`) | curl with Ana's token on Bogdan's id 5 |
| S11-R6 | user_id comes only from req.user.id | [destinations.js](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/backend/src/routes/destinations.js) | search for `DEMO_USER_ID` and `req.body.user_id`: none |
| S11-R7 | refresh keeps the session, logout closes it | [AuthContext.jsx#L13-L28](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/frontend/src/auth/AuthContext.jsx#L13-L28), [Layout.jsx#L85-L88](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/frontend/src/components/Layout.jsx#L85-L88) | refresh, then Log out |
| S11-R8 | README Stage 11 section + AI log | [README.md](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/README.md), [etapa-11.md](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/blob/65cdb3209bd2833db9863bae83a0f2e4d02b82fc/ai-log/etapa-11.md) | read |
| S11-R9 | commit "Stage 11" pushed | [65cdb32](https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie/commit/65cdb3209bd2833db9863bae83a0f2e4d02b82fc) | commit history |

## Stage 12: Docker Compose
The whole app runs with one command: nginx serves the built frontend, Node runs the API, MariaDB keeps the data.
```bash
cp .env.example .env
docker compose up --build
```
App: http://localhost:8080 · API: http://localhost:3001

```
docker-compose.yml        three services: db (MariaDB), backend (the API), frontend (nginx)
docker-compose.dev.yml    for npm run dev only: opens port 3306 of the database
.env.example              passwords, JWT_SECRET, ports and the optional Gemini key, for docker compose
backend/
  Dockerfile              node:22-alpine, npm ci --omit=dev, runs as the user node, not root
  .dockerignore           node_modules, .env, .git stay out of the image
  src/db.js, server.js    the server tries the database 15 times, 2 seconds apart, before giving up
frontend/
  Dockerfile              two steps: Node builds the site (npm run build), nginx serves the files
  nginx.conf              try_files: any address of the app gets index.html, so React Router draws the page
  .dockerignore           node_modules, dist, .env stay out of the image
```

How it works:
- In the compose network the name of a service is its address, so the backend reaches the database at `db:3306` (`DB_HOST: db`), not at `localhost`. Port 3306 is not opened to the computer: only the backend uses the database.
- The React code runs in the browser, not in the container. So the site is built with `VITE_API_URL=http://localhost:3001`, the address seen from the computer; `http://backend:3001` would mean nothing to the browser. Vite writes this value into the JavaScript files at build time, which is why it is a build argument (`args` in compose, `ARG` in the Dockerfile) and not a variable given when the container starts.
- The site is now opened from port 8080, so the backend accepts requests from there: `CORS_ORIGIN: http://localhost:8080` (and `127.0.0.1:8080`).
- The frontend image is built in two steps: the first has Node and builds the files, the second has only nginx and the files from `dist`. The final image has no Node and no development tools.
- `nginx.conf` sends `index.html` for every address that is not a file on disk. Without it, refreshing `/destinations/3` would give nginx's own 404, because only React Router knows that page; the Vite dev server did this by itself.
- The backend starts only when the database reports it is healthy (`depends_on` with `condition: service_healthy`, using the healthcheck from stage 10), and it still retries the connection, in case the computer is slower.
- The secrets are required: `${JWT_SECRET:?...}`, `${DB_PASSWORD:?...}` and `${DB_ROOT_PASSWORD:?...}` stop compose with a clear message when `.env` is missing or old, instead of starting with a default secret. The values in `.env.example` are test values that start the app as they are; in `.env` you put your own.
- `.env` is never copied into an image (`.dockerignore`); the values come from compose. `dotenv` stays in the server for development, and in the container it simply finds no file.
- `npm ci` in the Dockerfiles installs exactly the versions in `package-lock.json`, so both lock files are on GitHub.
- The Gemini key of the information desk (`GEMINI_API_KEY`) is optional here too: without it, the desk uses the keywords.

Commands:
| Command | What it does |
|---|---|
| `docker compose up --build` | builds the images and starts everything |
| `docker compose up -d` | starts in the background, without building again |
| `docker compose ps` | shows the state of the three services |
| `docker compose logs -f backend` | follows what the backend writes |
| `docker compose down` | stops everything, keeps the data |
| `docker compose down -v` | stops and deletes the database, so `schema.sql` runs again |

The test from zero, like someone who has just cloned the repository:
```bash
docker compose down -v
git clone https://github.com/mariiaa20/Aplicatie-de-gestiune-a-destinatiilor-de-calatorie.git test-final
cd test-final
cp .env.example .env
docker compose up --build
```
Then: the app opens on http://localhost:8080, the login works and the list loads, refreshing a detail page is not a 404, the data is still there after `docker compose down` and `up`, and the repository has `.env.example` but not `.env`.
