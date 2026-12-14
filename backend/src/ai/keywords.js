import { cleanWishes } from "./vocabulary.js";

// Înțelegerea fără AI: caută cuvinte-cheie în română și engleză.
// Merge mereu, fără cheie API și fără internet; e și rezerva când AI-ul nu răspunde.
//   „o săptămână la mare în mai, liniște, fără petreceri, sub 500 de euro”
//   -> { tastes: ["sea", "quiet"], avoid: ["nightlife"], month: "5", budget: "under-500" }

// "Săptămână LA mare!" -> "saptamana la mare !": fără diacritice, litere mici,
// semnele de punctuație despărțite de cuvinte (ele închid o „propoziție”, vezi negatedBefore)
function simplify(text) {
  return ` ${text} `
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    // „1.200” și „1,5” rămân numere; restul punctuației se desparte de cuvinte
    .replace(/(?<!\d)([.,])|([.,])(?!\d)|([;:!?()])/g, " $1$2$3 ")
    .replace(/\s+/g, " ");
}

// Cuvintele care schimbă sensul: „fără petreceri”, „nu vreau frig”, „no crowds”.
const NEGATION = /\b(nu|fara|nici|evit\w*|departe de|no|not|without|avoid\w*|dont|away from)\b/;
// O negație ține până la virgulă, punct, „dar / ci / but” sau „și vreau”: în „nu munte, ci mare”,
// muntele e evitat, iar marea e dorită; în „fără petreceri și cluburi”, amândouă sunt evitate.
const CLAUSE_END =
  /[.,;:!?]|\b(?:dar|ci|insa|but|whereas)\b|\b(?:si|and) (?:vreau|want|prefer|as vrea|id like)\b/g;

function negatedBefore(text, index) {
  const before = text.slice(Math.max(0, index - 40), index);
  const parts = before.split(CLAUSE_END);
  return NEGATION.test(parts[parts.length - 1]);
}

// Pentru fiecare etichetă, expresiile care o anunță (fără diacritice, ca după simplify)
const TASTE_WORDS = {
  // „mare” singur poate însemna și „mare” ca mărime („un oraș mare”), deci doar „la mare”, „marea”...
  sea: [/\b(la|pe|langa|de|si|sau) mare\b/, /\bmar(ea|ii)\b/, /\bplaj\w*/, /\blitoral\w*/, /\bocean\w*/, /\bbeach\w*/, /\bsea(side)?\b/, /\bcoast\w*/, /\bsnorkel\w*/, /\binot\b/, /\bswim\w*/],
  islands: [/\binsul\w*/, /\bisland\w*/, /\bisle\w*/],
  mountains: [/\bmunt\w*/, /\bmontan\w*/, /\bdrumet\w*/, /\bhik\w*/, /\btrek\w*/, /\bmountain\w*/, /\balp(i|s|in\w*)\b/],
  city: [/\boras\w*/, /\bcity\b/, /\bcities\b/, /\bcity ?break\w*/, /\burban\w*/, /\bcapital\w*/],
  food: [/\bmanc(are|aruri|am)\b/, /\bmanan\w*/, /\bgastronom\w*/, /\brestaurant\w*/, /\bfood\w*/, /\bcuisine\b/, /\bculinar\w*/, /\bvin(uri)?\b/, /\bwine\w*/, /\beat(ing)?\b/],
  history: [/\bistori\w*/, /\bmuze\w*/, /\bmonument\w*/, /\bcultur\w*/, /\bcastel\w*/, /\bhistor\w*/, /\bmuseum\w*/, /\bruin\w*/, /\barhitectur\w*/, /\barchitect\w*/, /\bmanastir\w*/, /\bcatedral\w*/, /\bcathedral\w*/],
  nightlife: [/\bpetrec\w*/, /\bclub\w*/, /\bviata de noapte\b/, /\bpart(y|ies)\b/, /\bnightlife\b/, /\bbar(uri|s)?\b/, /\bfestival\w*/, /\bdistract\w*/],
  nature: [/\bnatur\w*/, /\bpadur\w*/, /\bparc(uri)? natural\w*/, /\bparc(uri)? national\w*/, /\blac(uri)?\b/, /\blake\w*/, /\bforest\w*/, /\bwildlife\b/, /\banimal\w*/, /\bpeisaj\w*/, /\blandscape\w*/, /\bcascad\w*/, /\bwaterfall\w*/],
  quiet: [/\blinist\w*/, /\brelax\w*/, /\bodihn\w*/, /\bcalm\w*/, /\bquiet\w*/, /\bpeace\w*/, /\bretras\w*/, /\bromantic\w*/, /\bspa\b/, /\bliber de griji\b/],
  adventure: [/\baventur\w*/, /\badrenalin\w*/, /\badventur\w*/, /\bsafari\w*/, /\bscufund\w*/, /\bdiv(e|ing)\b/, /\bsurf\w*/, /\braft\w*/, /\bexplor\w*/, /\bparapant\w*/],
  sun: [/\bsoare\w*/, /\bsoarel\w*/, /\bcald(a|e|ura|uros|uroasa)?\b/, /\btropic\w*/, /\bsun(ny|shine)?\b/, /\bwarm\w*/, /\bhot\b/, /\bvar(a|ii)\b/, /\bsummer\w*/],
  snow: [/\bzapad\w*/, /\b(ski|schi)\w*/, /\bsnowboard\w*/, /\bsnow\w*/, /\biarn(a|ii)\b/, /\bwinter\w*/, /\bfrig\w*/, /\bcold\b/]
};

// „fără aglomerație”, „departe de turiști”, „no crowds”: negat, înseamnă liniște
const CROWDS = /\b(aglomer\w*|crowd\w*|turist\w*|tourist\w*|zgomot\w*|nois\w*|agitat\w*)/g;

const MONTH_WORDS = [
  [/\bianuarie\b|\bjanuary\b/, "1"],
  [/\bfebruarie\b|\bfebruary\b/, "2"],
  [/\bmartie\b|\bmarch\b/, "3"],
  [/\baprilie\b|\bapril\b|\bpaste\b|\beaster\b/, "4"],
  // „mai” e și „mai ieftin”, „may” e și „poate”: doar în expresii ca „în mai”, „in May”
  [/\b(in|prin|luna|din|pe|inceputul lui|sfarsitul lui) mai\b|\b(in|during|early|late|mid) may\b/, "5"],
  [/\biunie\b|\bjune\b/, "6"],
  [/\biulie\b|\bjuly\b/, "7"],
  [/\baugust\b/, "8"],
  [/\bseptembrie\b|\bseptember\b/, "9"],
  [/\boctombrie\b|\boctober\b/, "10"],
  [/\bnoiembrie\b|\bnovember\b/, "11"],
  [/\bdecembrie\b|\bdecember\b|\bcraciun\w*|\bchristmas\b|\brevelion\w*/, "12"]
];

// Suma -> categoria de buget a aplicației (în euro, de persoană)
function budgetFor(euros) {
  if (euros <= 500) return "under-500";
  if (euros <= 1000) return "500-1000";
  if (euros <= 2000) return "1000-2000";
  return "over-2000";
}

// „800 de euro”, „€1.500”, „2k eur”, „3000 lei”
const AMOUNT =
  /(?:€|\$)\s*(\d[\d.]*)\s*(k)?\b|\b(\d[\d.]*)\s*(k)?\s*(?:de )?(€|euro|eur|lei|ron|\$|usd|dolari|dollars?)/;

function findBudget(text) {
  const money = AMOUNT.exec(text);
  if (money) {
    const number = Number((money[1] || money[3]).replace(/\./g, ""));
    const thousands = money[2] || money[4] ? 1000 : 1;
    const lei = /lei|ron/.test(money[5] || "");
    const euros = (number * thousands) / (lei ? 5 : 1);
    if (!Number.isFinite(euros)) return "";
    // „peste 2000 €” e deasupra sumei, „sub 500 €” sub ea
    if (/\b(peste|over|more than|minim|at least)\s*$/.test(text.slice(0, money.index))) {
      return budgetFor(euros + 1);
    }
    return budgetFor(euros);
  }
  if (/\bnu (foarte|prea|chiar) scump\w*|\bnot (too|very) expensive\b|\baccesibil\w*|\baffordable\b|\bbuget (mediu|moderat)|\bmoderat\w*|\bmid[- ]?range\b/.test(text)) {
    return "500-1000";
  }
  // „scump” negat („nu vreau ceva scump”) înseamnă ieftin; altfel, lux
  const pricey = /\bscump\w*|\bexpensive\b/.exec(text);
  if (pricey) return negatedBefore(text, pricey.index) ? "under-500" : "over-2000";
  if (/\blux\w*|\bpremium\b|\bfara limita\b|\bno (budget )?limit\b/.test(text)) {
    return "over-2000";
  }
  if (/\bieftin\w*|\bbuget (mic|redus|limitat|de student)|\bcheap\w*|\blow[- ]?cost\b|\bon a budget\b|\btight budget\b|\beconomic\w*/.test(text)) {
    return "under-500";
  }
  return "";
}

// „ca în Malaga”, „asemănător cu Bali”, „like Lisbon”: locul de referință, dacă e scris
const LIKE = /\b(?:ca|precum|asemanator cu|similar cu|like|similar to)\s+(?:in|la|at)?\s*([a-z][a-z-]+(?: [a-z][a-z-]+)?)/g;
const NOT_A_PLACE = /^(sa|si|un|o|ceva|acolo|acasa|mine|tine|asta|that|this|to|a|an|the|something|before)\b/;

function findLike(text) {
  for (const match of text.matchAll(LIKE)) {
    const words = match[1].replace(/\b(si|dar|unde|cu|and|but|with|where)\b.*$/, "").trim();
    if (words.length >= 3 && !NOT_A_PLACE.test(words)) return words;
  }
  return "";
}

export function understandWithKeywords(raw) {
  const text = simplify(raw);
  const tastes = [];
  const avoid = [];

  for (const [taste, patterns] of Object.entries(TASTE_WORDS)) {
    for (const pattern of patterns) {
      const global = new RegExp(pattern.source, "g");
      for (const match of text.matchAll(global)) {
        (negatedBefore(text, match.index) ? avoid : tastes).push(taste);
      }
    }
  }
  for (const match of text.matchAll(CROWDS)) {
    if (negatedBefore(text, match.index)) tastes.push("quiet");
  }

  const month = MONTH_WORDS.find(([pattern]) => pattern.test(text))?.[1] ?? "";

  return cleanWishes({
    tastes,
    avoid,
    month,
    budget: findBudget(text),
    like: findLike(text),
    note: ""
  });
}
