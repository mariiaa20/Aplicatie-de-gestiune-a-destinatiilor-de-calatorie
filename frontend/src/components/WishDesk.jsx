import { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext.js";
import styles from "./WishDesk.module.css";

const MAX = 400; // la fel ca pe server (backend/src/ai/vocabulary.js)

// Biroul de informații din „Unde mergem?”: omul scrie liber ce vrea de la vacanță.
// Serverul înțelege textul (cu AI sau după cuvinte-cheie), iar WhereNextPage pune filtrele
// în fișă și pornește panoul. Aici se vede doar ce s-a înțeles.
//   onWish(text): face toată treaba și întoarce { wishes, likedPlace, status, dropped }
//   busy: panoul încă se învârte, deci butonul așteaptă
export default function WishDesk({ onWish, busy }) {
  const { t } = useLanguage();
  const text = t.next.wish;
  const [wish, setWish] = useState("");
  const [thinking, setThinking] = useState(false);
  const [outcome, setOutcome] = useState(null);
  const [error, setError] = useState("");

  async function send(value) {
    const clean = value.trim();
    if (!clean || thinking) return;
    setThinking(true);
    setError("");
    try {
      setOutcome(await onWish(clean));
    } catch (err) {
      setOutcome(null);
      setError(err.message);
    } finally {
      setThinking(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(wish);
  }

  // un exemplu apăsat: scris în câmp și trimis imediat
  function tryExample(example) {
    setWish(example);
    send(example);
  }

  // Ctrl + Enter trimite, Enter singur trece pe rândul următor
  function handleKeyDown(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      send(wish);
    }
  }

  return (
    <section className={styles.desk} aria-labelledby="wish-title">
      <div className={styles.head}>
        {/* semnul „i” de la ghișeele de informații din aeroport */}
        <span className={styles.sign} aria-hidden="true">
          i
        </span>
        <div>
          <h3 id="wish-title" className={styles.title}>
            {text.title}
          </h3>
          <p className={styles.lead}>{text.lead}</p>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <textarea
          id="wish-text"
          aria-label={text.label}
          className={styles.input}
          rows={2}
          maxLength={MAX}
          value={wish}
          placeholder={text.placeholder}
          onChange={(e) => setWish(e.target.value)}
          onKeyDown={handleKeyDown}
          data-testid="wish-text"
        />
        <div className={styles.actions}>
          <span className={styles.shortcut}>{text.shortcut}</span>
          <button
            type="submit"
            className={styles.submit}
            disabled={!wish.trim() || thinking || busy}
            data-testid="wish-submit"
          >
            {thinking ? text.thinking : text.submit}
          </button>
        </div>
      </form>

      {!outcome && !error && (
        <div className={styles.examples}>
          <span>{text.tryOne}</span>
          {text.examples.map((example) => (
            <button
              key={example}
              type="button"
              className={styles.example}
              disabled={thinking || busy}
              onClick={() => tryExample(example)}
            >
              {example}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className={styles.problem} role="alert">
          {error}
        </p>
      )}

      {outcome && <Understood outcome={outcome} />}
    </section>
  );
}

// „Am înțeles: mare și plajă · liniște · fără viață de noapte · în mai · sub 500 €”
function Understood({ outcome }) {
  const { t } = useLanguage();
  const text = t.next.wish;
  const { wishes, likedPlace, status, dropped = [] } = outcome;

  const chips = [
    ...(likedPlace ? [{ key: "like", label: text.likePlace(likedPlace.shown) }] : []),
    ...wishes.tastes.map((taste) => ({ key: taste, label: t.tastes[taste] })),
    ...wishes.avoid.map((taste) => ({ key: `no-${taste}`, label: text.without(t.tastes[taste]), avoid: true })),
    ...(wishes.month
      ? [{ key: "month", label: text.inMonth(t.monthInText(Number(wishes.month) - 1)), off: dropped.includes("month") }]
      : []),
    ...(wishes.budget
      ? [{ key: "budget", label: t.budgets[wishes.budget].label, off: dropped.includes("budget") }]
      : [])
  ];

  return (
    <div className={styles.understood} aria-live="polite" data-testid="wish-result">
      {status === "nothing" ? (
        <p className={styles.problem}>{text.nothing}</p>
      ) : (
        <>
          <p className={styles.chips}>
            <span className={styles.chipsLabel}>{text.understood}</span>
            {chips.map((chip) => (
              <span
                key={chip.key}
                className={`${styles.chip} ${chip.avoid ? styles.avoid : ""} ${chip.off ? styles.off : ""}`}
              >
                {chip.label}
              </span>
            ))}
          </p>
          {wishes.note && <p className={styles.note}>{wishes.note}</p>}
          {status === "noMatch" && <p className={styles.problem}>{text.noMatch}</p>}
          {status === "picked" && dropped.length > 0 && (
            <p className={styles.relaxed}>{text.relaxed(dropped.map((part) => text.dropped[part]).join(", "))}</p>
          )}
        </>
      )}
      <p className={styles.source}>
        <span className={wishes.source === "ai" ? styles.aiDot : styles.keyDot} aria-hidden="true" />
        {wishes.source === "ai" ? text.byAi : text.byKeywords}
        {wishes.fallback === "ai-error" && ` · ${text.aiDown}`}
      </p>
    </div>
  );
}
