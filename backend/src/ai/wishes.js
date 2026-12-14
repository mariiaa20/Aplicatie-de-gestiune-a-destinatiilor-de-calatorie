import { askGemini } from "./gemini.js";
import { understandWithKeywords } from "./keywords.js";
import { cleanWishes } from "./vocabulary.js";

// Ce vrea omul de la vacanță -> filtrele din „Unde mergem?”.
// Cu GEMINI_API_KEY în backend/.env: întâi AI-ul. Fără cheie, sau dacă AI-ul nu răspunde
// la timp ori răspunde ceva ce nu se poate citi: cuvintele-cheie. Pagina merge în orice caz.
// source spune cine a înțeles textul ("ai" sau "keywords"); fallback, de ce nu AI-ul.
export async function understandWishes(text, lang) {
  if (!process.env.GEMINI_API_KEY) {
    return { ...understandWithKeywords(text), source: "keywords", fallback: "no-key" };
  }
  try {
    const wishes = cleanWishes(await askGemini(text, lang));
    return { ...wishes, source: "ai", fallback: null };
  } catch (err) {
    // în terminalul serverului se vede motivul: cheie greșită, model inexistent, limită atinsă...
    console.warn("AI indisponibil, folosesc cuvintele-cheie:", err.message);
    return { ...understandWithKeywords(text), source: "keywords", fallback: "ai-error" };
  }
}
