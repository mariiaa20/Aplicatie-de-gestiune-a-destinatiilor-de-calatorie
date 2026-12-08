import { initials, mrzLines } from "../utils/mrz.js";
import { useLanguage } from "../i18n/LanguageContext.js";
import styles from "../pages/AuthForm.module.css";

// Bucățile de pașaport din paginile de intrare și de cont nou.
// Se schimbă pe măsură ce omul scrie: inițialele în chenarul pozei, numele și emailul în MRZ.

// Chenarul fotografiei, cu inițialele titularului (sau un semn de întrebare, cât e gol)
export function HolderPhoto({ name = "", email = "" }) {
  const { t } = useLanguage();
  const letters = initials(name, email);
  return (
    <figure className={styles.photo} aria-hidden="true">
      <span className={styles.photoFace}>{letters || "?"}</span>
      <figcaption>{t.auth.photo}</figcaption>
    </figure>
  );
}

// Cele două rânduri MRZ de la baza paginii
export function MachineZone({ name = "", email = "" }) {
  const { t } = useLanguage();
  const [first, second] = mrzLines(name, email);
  return (
    <p className={styles.mrz} aria-label={t.auth.mrz}>
      <span>{first}</span>
      <span>{second}</span>
    </p>
  );
}

// Ștampila roșie cu mesajul de eroare. data-testid e pe text, ca verificarea să-l citească curat.
export function DeniedStamp({ message, testId }) {
  const { t } = useLanguage();
  return (
    <p className={styles.denied} role="alert">
      <span className={styles.deniedStamp}>{t.auth.denied}</span>
      <span data-testid={testId}>{message}</span>
    </p>
  );
}
