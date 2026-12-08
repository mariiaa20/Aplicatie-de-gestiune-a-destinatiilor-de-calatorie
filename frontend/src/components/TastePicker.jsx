import { TASTES } from "../data/tastes.js";
import { useLanguage } from "../i18n/LanguageContext.js";
import styles from "./TastePicker.module.css";

// „Ce fel de loc cauți?”: un loc în care ai fost și/sau ce îți place.
// Componenta doar arată alegerile; ce se potrivește calculează WhereNextPage (utils/tastes.js).
// likeText: ce e scris în câmp; liked: locul recunoscut (sau null); places: toate locurile
// recunoscute, pentru sugestiile câmpului; tastes: etichetele bifate; matching: câte locuri se potrivesc.
export default function TastePicker({ likeText, liked, places, tastes, matching, onLikeChange, onToggleTaste, onClear }) {
  const { t } = useLanguage();
  const text = t.next.taste;
  const unknown = likeText.trim().length >= 3 && !liked;

  return (
    <section className={styles.panel} aria-labelledby="taste-title">
      <h3 id="taste-title" className={styles.title}>
        <span className="step-number">2</span>
        {text.title}
      </h3>

      <label className={styles.like}>
        <span>{text.likeLabel}</span>
        <input
          type="text"
          list="been-places"
          value={likeText}
          placeholder={text.likePlaceholder}
          onChange={(e) => onLikeChange(e.target.value)}
        />
        {/* sugestiile care apar sub câmp, cât scrii */}
        <datalist id="been-places">
          {places.map((place) => (
            <option key={place.title} value={place.shown} />
          ))}
        </datalist>
      </label>

      {liked && (
        <p className={styles.hint}>
          {text.known(liked.shown, liked.tastes.map((taste) => t.tastes[taste].toLowerCase()).join(", "))}
        </p>
      )}
      {unknown && <p className={styles.hint}>{text.unknown}</p>}

      <div className={styles.chips} role="group" aria-label={text.orPick}>
        <span className={styles.chipsLabel}>{liked ? text.adjust : text.orPick}</span>
        {TASTES.map((taste) => (
          <button
            key={taste}
            type="button"
            className={styles.chip}
            aria-pressed={tastes.includes(taste)}
            onClick={() => onToggleTaste(taste)}
          >
            {t.tastes[taste]}
          </button>
        ))}
      </div>

      {(tastes.length > 0 || likeText) && (
        <p className={styles.result}>
          {tastes.length > 0 && <span aria-live="polite">{text.matching(matching)}</span>}
          <button type="button" className={styles.clear} onClick={onClear}>
            {text.clear}
          </button>
        </p>
      )}
    </section>
  );
}
