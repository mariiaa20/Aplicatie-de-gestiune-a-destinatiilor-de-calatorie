# Stage 11: AI log

## Tools
- Claude

## Conversations
- https://claude.ai/code/session_012W8eU67niV8s7Tn6Qd34D4 (accounts with bcrypt and JWT, private pages, the login and register pages)

## Key requests

### 1. Accounts on the server
- Asked: To add register, login and protected routes, following the guide, for my destinations.
- Got: `routes/auth.js` with `/auth/register`, `/auth/login` and `/auth/me`, `middleware/auth.js` with `requireAuth`, and in `app.js` the `/auth` routes plus `requireAuth` in front of `/destinations`. Passwords are hashed with bcrypt, the token holds only the id and the email, and `server.js` stops if `JWT_SECRET` is missing or shorter than 32 characters.
- Changed or rejected: The field names stay `nume`, `email`, `parola`, as the guide asks for every theme. The error messages go through `messages.js`, so they are in Romanian or English like the rest of the API. When the email does not exist, the password is still compared with a dummy hash, so the login does not answer faster for unknown emails.

### 2. Each traveler sees only their own list
- Asked: How to make sure Bogdan cannot read or delete Ana's destinations.
- Got: `DEMO_USER_ID` was replaced by `req.user.id` in all the queries of `routes/destinations.js` (the list, the read by id, the insert, the update and the delete). A `user_id` sent by the client is dropped by the validation. Another traveler's destination answers 404, like one that does not exist. The schema has two demo travelers: Ana with four of the sample destinations and Bogdan with the other two.
- Changed or rejected: Nothing removed. The check with curl (and in `requests.http`): Ana's token on Bogdan's destination gives 404 for GET, PATCH and DELETE.

### 3. Login in the site
- Asked: The login and register pages, but in the passport look of the site, not a plain form.
- Got: "Passport control" and "Passport application": a passport data page with a photo box that shows the initials, the fields written on lines, two MRZ lines at the bottom written from the name and the email, and a red "Denied" stamp for a wrong login. `AuthContext.jsx`, `ProtectedRoute.jsx` and the token in `api.js` follow the guide. The header shows the holder's name and a Log out button; visitors see only About, Log in and Create account.
- Changed or rejected: The first version broke the pages after login, because the private routes did not pass the list from `Layout` further down (`useOutletContext` came back empty). `ProtectedRoute` now gives the same context to its `<Outlet />`.

### 4. Switching accounts
- Asked: What happens to the list on the screen when one traveler logs out and another logs in.
- Got: `Layout` gives the part with the list a `key` with the user id, so after Log out or a new login the list and the Undo bar start from zero and nothing of the previous traveler stays on screen. A token that expired logs out quietly at the next request.
