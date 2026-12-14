# Stage 12: AI log

## Tools
- Claude

## Conversations
- https://claude.ai/code/session_012W8eU67niV8s7Tn6Qd34D4 (the Dockerfiles, nginx, the full Docker Compose)

## Key requests

### 1. The whole app in Docker
- Asked: To package the frontend, the backend and the database so they start with `docker compose up --build`, following the guide.
- Got: `backend/Dockerfile` (node:22-alpine, `npm ci --omit=dev`, the user `node`), `frontend/Dockerfile` in two steps (Node builds, nginx serves), `frontend/nginx.conf` with `try_files`, the two `.dockerignore` files, and `docker-compose.yml` with the services `db`, `backend` and `frontend`. The backend starts after the database is healthy and gets `DB_HOST: db`; the site is built with `VITE_API_URL=http://localhost:3001`, and `CORS_ORIGIN` is the address of the site on port 8080.
- Changed or rejected: The compose file of stage 10 had default passwords after `:-`. Now the passwords and `JWT_SECRET` are required with `:?`, so an old `.env` stops compose with a clear message. The Gemini key of the information desk is passed to the backend too, but it stays optional.

### 2. Keeping npm run dev
- Asked: To keep working with `npm run dev`, as the guide recommends for development, now that the database port is no longer open.
- Got: `docker-compose.dev.yml`, which only opens port 3306 of the database. With `docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db` the database runs in Docker and the server and the site run from the computer, as before.
- Changed or rejected: Opening 3306 in the main file would have been simpler, but then the full stack would fail on a computer where port 3306 is already taken, so it stays in the separate file.

### 3. Small changes in the code
- Asked: The change in the server that the guide asks for (retrying the connection to the database).
- Got: The server already waited for the database since stage 10; it now tries 15 times, 2 seconds apart, and prints the attempt number. The comments explain that `.env` is not in the image and that the values come from compose. The About page got the stamp for stage 12.
