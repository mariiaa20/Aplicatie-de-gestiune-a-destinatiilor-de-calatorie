// Validarea pe server: datele de la client nu sunt niciodată de încredere.
// Formularul din React verifică și el, dar oricine poate trimite orice cu curl sau Postman.

// Valorile fixe trebuie să fie identice cu cele din frontend:
// frontend/src/constants.js (tipuri, categorii) și frontend/src/utils/travelOptions.js (bugete).
// Dacă diferă, formularul ar trimite valori pe care serverul le refuză.
export const LOCATION_TYPES = ["city-break", "beach", "mountain"];
export const TRIP_CATEGORIES = ["Vacation", "Business"];
export const BUDGETS = ["under-500", "500-1000", "1000-2000", "over-2000"];

// Aceleași limite ca în formular (frontend/src/components/DestinationForm.jsx)
const TITLE_MAX = 100;
const HIGHLIGHT_MAX = 140;
// O poză încărcată e trimisă ca text (data:image/jpeg;base64,...), micșorată la 800 px
const PHOTO_MAX = 1_500_000;

// O lună: "1" ... "12", sau "" când nu e aleasă. Se acceptă și numărul 4, păstrat ca "4".
function readMonth(value) {
  if (value === "" || value === null) return "";
  const month = Number(value);
  return Number.isInteger(month) && month >= 1 && month <= 12 ? String(month) : undefined;
}

// Verifică o destinație trimisă de client.
// partial = true pentru PATCH: se verifică doar câmpurile trimise.
// t = mesajele în limba cererii (messages.js).
// Întoarce erorile și "date": doar câmpurile cunoscute, deja curățate. Orice altceva
// (id, user_id, ...) e ignorat: e lista albă de câmpuri.
export function validateDestination(body, { partial = false, t }) {
  const errors = [];
  const data = {};

  // un tablou, un text sau null nu sunt o destinație
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { errors: [t.notObject], data };
  }

  // title: obligatoriu, cu cel puțin o literă, cel mult 100 de caractere
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim() === "") {
      errors.push(t.titleRequired);
    } else if (body.title.trim().length > TITLE_MAX) {
      errors.push(t.titleTooLong(TITLE_MAX));
    } else if (!/\p{L}/u.test(body.title)) {
      errors.push(t.titleNoLetter);
    } else {
      data.title = body.title.trim();
    }
  }

  // visited: true sau false; o destinație nouă pornește nevizitată
  if (body.visited !== undefined) {
    if (typeof body.visited !== "boolean") errors.push(t.boolean("visited"));
    else data.visited = body.visited;
  } else if (!partial) {
    data.visited = false;
  }

  // type, budget: doar valorile fixe de mai sus (aceleași ca ENUM-urile din schema.sql)
  const fixed = [
    ["type", LOCATION_TYPES, "city-break"],
    ["budget", ["", ...BUDGETS], ""]
  ];
  for (const [field, values, fallback] of fixed) {
    if (body[field] !== undefined) {
      if (!values.includes(body[field])) errors.push(t.oneOf(field, values.filter(Boolean)));
      else data[field] = body[field];
    } else if (!partial) {
      data[field] = fallback;
    }
  }

  // rating: numărul de stele, de la 0 (fără notă) la 5
  if (body.rating !== undefined) {
    if (!Number.isInteger(body.rating) || body.rating < 0 || body.rating > 5) errors.push(t.rating);
    else data.rating = body.rating;
  } else if (!partial) {
    data.rating = 0;
  }

  // periodFrom, periodTo: cea mai bună perioadă, ca număr de lună în text
  for (const field of ["periodFrom", "periodTo"]) {
    if (body[field] !== undefined) {
      const month = readMonth(body[field]);
      if (month === undefined) errors.push(t.month(field));
      else data[field] = month;
    } else if (!partial) {
      data[field] = "";
    }
  }

  // highlight: de ce merită să mergi acolo, opțional
  if (body.highlight !== undefined) {
    if (typeof body.highlight !== "string") errors.push(t.text("highlight"));
    else if (body.highlight.trim().length > HIGHLIGHT_MAX) errors.push(t.highlightTooLong(HIGHLIGHT_MAX));
    else data.highlight = body.highlight.trim();
  } else if (!partial) {
    data.highlight = "";
  }

  // photo: "" (poza vine de pe Wikipedia), o poză încărcată sau o adresă https
  if (body.photo !== undefined) {
    const photo = body.photo;
    if (typeof photo !== "string" || !(photo === "" || /^data:image\/(jpeg|png|webp|gif);base64,/.test(photo) || photo.startsWith("https://"))) {
      errors.push(t.photoInvalid);
    } else if (photo.length > PHOTO_MAX) {
      errors.push(t.photoTooLarge);
    } else {
      data.photo = photo;
    }
  } else if (!partial) {
    data.photo = "";
  }

  // Etapa 10: categoria e un rând din tabela categorii.
  // categorie_id: id-ul ei, sau null pentru „fără categorie”. Dacă id-ul nu există,
  // baza de date refuză (cheia străină), iar app.js transformă eroarea în 400.
  // Se acceptă și numele ("Vacation"), cum trimit Inspirație și Unde mergem?; atunci
  // routes/destinations.js îi caută id-ul în tabelă.
  if (body.categorie_id !== undefined) {
    const id = body.categorie_id;
    if (id !== null && (!Number.isInteger(id) || id <= 0)) errors.push(t.categoryId);
    else data.categorie_id = id;
  } else if (body.category !== undefined) {
    if (!TRIP_CATEGORIES.includes(body.category)) errors.push(t.oneOf("category", TRIP_CATEGORIES));
    else data.categoryName = body.category;
  } else if (!partial) {
    data.categorie_id = null;
  }

  // un PATCH fără niciun câmp cunoscut nu are ce schimba
  if (partial && errors.length === 0 && Object.keys(data).length === 0) {
    errors.push(t.nothingToChange);
  }

  return { errors, data };
}

// Id-ul din adresă vine ca text ("3"); se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
