// Mesajele de eroare ale API-ului, în română și în engleză.
// Site-ul trimite limba aleasă în antetul Accept-Language, așa că mesajul afișat în pagină
// e în aceeași limbă cu restul paginii. Fără antet (curl, Postman) răspunsul e în română.
// Mesajele nu au punct la final, pentru că frontendul le pune într-o propoziție.

const ro = {
  notObject: "Corpul cererii trebuie să fie un obiect JSON",
  invalidJson: "Corpul cererii nu este JSON valid",
  tooLarge: "Cererea este prea mare (cel mult 2 MB)",
  nothingToChange: "Cererea nu conține niciun câmp care se poate modifica",
  invalidId: "Id invalid: trebuie să fie un număr întreg pozitiv",
  notFound: "Destinația nu există",
  routeNotFound: "Ruta nu există",
  internal: "Eroare internă a serverului",
  titleRequired: "title (numele destinației) este obligatoriu",
  titleTooLong: (max) => `title are cel mult ${max} de caractere`,
  titleNoLetter: "title trebuie să conțină cel puțin o literă",
  oneOf: (field, values) => `${field} trebuie să fie una dintre valorile: ${values.join(", ")}`,
  boolean: (field) => `${field} trebuie să fie true sau false`,
  rating: "rating trebuie să fie un număr întreg de la 0 la 5",
  month: (field) => `${field} trebuie să fie o lună de la "1" la "12", sau "" pentru nicio lună`,
  text: (field) => `${field} trebuie să fie text`,
  highlightTooLong: (max) => `highlight are cel mult ${max} de caractere`,
  photoInvalid: "photo trebuie să fie o imagine (data:image/...) sau o adresă https://",
  photoTooLarge: "photo este prea mare (cel mult 1,5 MB)",
  // Etapa 10
  categoryId: "categorie_id trebuie să fie un id valid sau null",
  categoryMissing: "Categoria nu există",
  databaseDown: "Baza de date nu răspunde. Pornește-o cu docker compose up -d",
  // Etapa 11: conturile
  nameRequired: "Numele este obligatoriu",
  nameTooLong: (max) => `Numele are cel mult ${max} de caractere`,
  emailInvalid: "Email invalid",
  passwordTooShort: (min) => `Parola trebuie să aibă minimum ${min} caractere`,
  passwordTooLong: (max) => `Parola are cel mult ${max} de caractere`,
  emailTaken: "Există deja un cont cu acest email",
  wrongLogin: "Email sau parolă greșită",
  authRequired: "Autentificare necesară",
  tokenInvalid: "Token invalid sau expirat",
  userGone: "Utilizatorul nu mai există",
  // biroul de informații din „Unde mergem?”
  wishRequired: "Scrie ce îți dorești de la vacanță",
  wishTooLong: (max) => `Textul are cel mult ${max} de caractere`,
  tooManyWishes: "Prea multe cereri într-un minut. Mai încearcă puțin mai târziu"
};

const en = {
  notObject: "The request body must be a JSON object",
  invalidJson: "The request body is not valid JSON",
  tooLarge: "The request is too large (2 MB at most)",
  nothingToChange: "The request has no field that can be changed",
  invalidId: "Invalid id: it must be a positive whole number",
  notFound: "The destination does not exist",
  routeNotFound: "The route does not exist",
  internal: "Internal server error",
  titleRequired: "title (the name of the destination) is required",
  titleTooLong: (max) => `title has at most ${max} characters`,
  titleNoLetter: "title must contain at least one letter",
  oneOf: (field, values) => `${field} must be one of: ${values.join(", ")}`,
  boolean: (field) => `${field} must be true or false`,
  rating: "rating must be a whole number from 0 to 5",
  month: (field) => `${field} must be a month from "1" to "12", or "" for no month`,
  text: (field) => `${field} must be text`,
  highlightTooLong: (max) => `highlight has at most ${max} characters`,
  photoInvalid: "photo must be an image (data:image/...) or an https:// address",
  photoTooLarge: "photo is too large (1.5 MB at most)",
  // Stage 10
  categoryId: "categorie_id must be a valid id or null",
  categoryMissing: "The category does not exist",
  databaseDown: "The database is not answering. Start it with docker compose up -d",
  // Stage 11: the accounts
  nameRequired: "The name is required",
  nameTooLong: (max) => `The name has at most ${max} characters`,
  emailInvalid: "Invalid email",
  passwordTooShort: (min) => `The password must have at least ${min} characters`,
  passwordTooLong: (max) => `The password has at most ${max} characters`,
  emailTaken: "There is already an account with this email",
  wrongLogin: "Wrong email or password",
  authRequired: "You need to log in",
  tokenInvalid: "Invalid or expired token",
  userGone: "The user no longer exists",
  // the information desk in Where next?
  wishRequired: "Write what you want from your holiday",
  wishTooLong: (max) => `The text has at most ${max} characters`,
  tooManyWishes: "Too many requests in one minute. Try again a little later"
};

const MESSAGES = { ro, en };

// Alege limba după antetul Accept-Language; "ro" e prima, deci și cea implicită
export function messagesFor(req) {
  return MESSAGES[req.acceptsLanguages("ro", "en")] || ro;
}
