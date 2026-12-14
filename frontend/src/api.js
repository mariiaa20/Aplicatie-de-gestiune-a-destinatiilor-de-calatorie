// All HTTP requests live here; the components never call fetch directly.
// Etapa 9: serverul e acum cel din backend/ (Express), pe aceeași adresă ca json-server.
// Etapa 11: fiecare cerere trimite token-ul celui din cont (vezi request()).
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

// Limba site-ului, trimisă serverului ca să răspundă cu mesaje de eroare în aceeași limbă.
// O setează LanguageProvider (i18n/LanguageProvider.jsx) de fiecare dată când se schimbă.
let language = "en";
export function setApiLanguage(lang) {
  language = lang;
}

// ---------- Etapa 11: token-ul de autentificare ----------
// Token-ul primit la intrarea în cont stă în localStorage, ca să rămână după o reîncărcare.
// Orice script care rulează în pagină îl poate citi; aplicațiile mari folosesc de aceea
// cookie-uri httpOnly. Pentru proiect e acceptabil, dar compromisul trebuie știut.
const TOKEN_KEY = "tdm-token";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null; // modul privat cu localStorage blocat: nimeni nu e în cont
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // fără localStorage, contul ține doar până la reîncărcarea paginii
  }
}

// AuthProvider înregistrează aici funcția de ieșire din cont, chemată la un 401
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// Shared function: sends JSON and throws if the answer is not 2xx.
// Etapa 11: dacă există token, pleacă automat în antetul Authorization.
async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "Accept-Language": language,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    // API-ul propriu răspunde cu { error: "..." }; dacă răspunsul nu are corp JSON,
    // rămâne mesajul general cu codul HTTP
    const body = await res.json().catch(() => ({}));
    // Token expirat sau invalid pe o rută protejată: ieșire din cont, fără ecran de eroare.
    // La /auth/login un 401 înseamnă doar date greșite, deci acolo nu se iese din nimic.
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(body.error || `Server error: ${res.status}`);
  }
  // 204 No Content has no body, and res.json() would throw on it
  return res.status === 204 ? null : res.json();
}

// ---------- Etapa 11: conturile ----------
// Numele câmpurilor (nume, email, parola) sunt cele cerute de ghid, la fel pentru toate temele
export function login(email, parola) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola }),
  });
}

export function register(nume, email, parola) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola }),
  });
}

// Cine e în cont, după token-ul salvat; cerut la pornirea site-ului
export function fetchMe() {
  return request("/auth/me");
}

// ---------- Destinațiile (doar ale celui din cont) ----------
export function fetchDestinations() {
  return request("/destinations");
}

// Stage 8: one destination, for its detail page. A missing id answers 404 with
// { error: "Destinația nu există" }, and request() turns that into an error the page shows.
export function fetchDestination(id) {
  return request(`/destinations/${id}`);
}

// The new destination goes without an id: the server gives it one
export function createDestination(destination) {
  return request("/destinations", {
    method: "POST",
    body: JSON.stringify(destination),
  });
}

// PATCH sends only the fields that changed
export function updateDestination(id, changes) {
  return request(`/destinations/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteDestination(id) {
  return request(`/destinations/${id}`, { method: "DELETE" });
}

// Biroul de informații din „Unde mergem?”: textul scris liber -> filtre
// { tastes, avoid, month, budget, like, note, source }, înțelese de AI sau după cuvinte-cheie
export function understandWishes(text) {
  return request("/ai/wishes", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

// Etapa 10: categoriile din baza de date (tabela categorii), pentru select-ul din formular
export function fetchCategories() {
  return request("/categorii");
}

// Wikipedia, for the destination photos. It is another server, so these two
// skip request(): a JSON header on a plain GET would add an extra CORS check.
const WIKI_SUMMARY_URL = "https://en.wikipedia.org/api/rest_v1/page/summary/";
const WIKI_SEARCH_URL =
  "https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrlimit=5" +
  "&prop=pageimages&piprop=thumbnail&pithumbsize=500&format=json&origin=*&gsrsearch=";

export function fetchWikiSummary(name) {
  return fetch(WIKI_SUMMARY_URL + encodeURIComponent(name.replace(/ /g, "_")));
}

export function searchWikiArticles(name) {
  return fetch(WIKI_SEARCH_URL + encodeURIComponent(name));
}

// Same search, but asking for the coordinates of each article (for the globe)
const WIKI_PLACES_URL =
  "https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrlimit=5" +
  "&prop=coordinates&colimit=max&format=json&origin=*&gsrsearch=";

export function searchWikiPlaces(name) {
  return fetch(WIKI_PLACES_URL + encodeURIComponent(name));
}

// ---------- Weather (Open-Meteo, free, no key needed) ----------
// The real weather of one whole month, the last time that month happened:
// daily highs, lows and rain, turned into averages for the detail page.
export async function fetchMonthWeather(lat, lon, month, today = new Date()) {
  const m = Number(month); // 1-12
  // a month that is already over: this year if it is behind us, otherwise last year
  const year = m < today.getMonth() + 1 ? today.getFullYear() : today.getFullYear() - 1;
  const last = new Date(year, m, 0).getDate(); // day 0 of the next month = last day of this one
  const pad = (n) => String(n).padStart(2, "0");
  const params = new URLSearchParams({
    latitude: lat.toFixed(3),
    longitude: lon.toFixed(3),
    start_date: `${year}-${pad(m)}-01`,
    end_date: `${year}-${pad(m)}-${pad(last)}`,
    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum",
    timezone: "auto"
  });
  const res = await fetch(`https://archive-api.open-meteo.com/v1/archive?${params}`);
  if (!res.ok) throw new Error(`Weather error: ${res.status}`);
  const { daily } = await res.json();
  const average = (values) => {
    const known = values.filter((v) => typeof v === "number");
    return known.length ? Math.round(known.reduce((sum, v) => sum + v, 0) / known.length) : null;
  };
  return {
    month: m,
    year,
    high: average(daily.temperature_2m_max),
    low: average(daily.temperature_2m_min),
    rainyDays: daily.precipitation_sum.filter((mm) => mm >= 1).length
  };
}

