import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { useLanguage } from "../i18n/LanguageContext.js";
import { DeniedStamp, HolderPhoto, MachineZone } from "../components/PassportParts.jsx";
import styles from "./AuthForm.module.css";

// Aceleași limite ca pe server (backend/src/routes/auth.js)
const PASSWORD_MIN = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Etapa 11: „Cerere de pașaport”, contul nou. După creare, omul e deja în cont.
export default function RegisterPage() {
  const { user, register } = useAuth();
  const { t } = useLanguage();
  const [nume, setNume] = useState("");
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  // a câta încercare greșită: o eroare nouă apasă ștampila din nou, chiar cu același text
  const [attempt, setAttempt] = useState(0);
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to="/" replace />;

  // Verificarea din pagină, înainte de server; serverul verifică oricum din nou
  function validate() {
    if (!nume.trim()) return t.auth.nameRequired;
    if (!EMAIL_RE.test(email.trim())) return t.auth.emailInvalid;
    if (parola.length < PASSWORD_MIN) return t.auth.passwordShort(PASSWORD_MIN);
    if (parola !== confirm) return t.auth.passwordsDiffer;
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate();
    if (message) {
      setError(message);
      setAttempt((n) => n + 1);
      return;
    }
    setSending(true);
    setError("");
    try {
      await register(nume.trim(), email.trim(), parola);
    } catch (err) {
      // de exemplu 409: „Există deja un cont cu acest email”, venit de la server
      setError(err.message);
      setAttempt((n) => n + 1);
      setSending(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <section className={`card-box ${styles.sheet}`}>
        <h2 className="card-title">{t.auth.registerTitle}</h2>
        <p className={styles.intro}>{t.auth.registerIntro}</p>

        <div className={styles.body}>
          <HolderPhoto name={nume} email={email} />

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <label className={styles.field}>
              {t.auth.name}
              <input
                type="text"
                value={nume}
                onChange={(e) => setNume(e.target.value)}
                autoComplete="name"
                maxLength={100}
                data-testid="register-name"
              />
            </label>
            <label className={styles.field}>
              {t.auth.email}
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                data-testid="register-email"
              />
            </label>
            <div className={styles.pair}>
              <label className={styles.field}>
                {t.auth.password}
                <input
                  type="password"
                  value={parola}
                  onChange={(e) => setParola(e.target.value)}
                  autoComplete="new-password"
                  aria-describedby="password-hint"
                  data-testid="register-password"
                />
              </label>
              <label className={styles.field}>
                {t.auth.confirm}
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  data-testid="register-confirm"
                />
              </label>
            </div>
            <p id="password-hint" className={styles.hint}>
              {t.auth.passwordHint(PASSWORD_MIN)}
            </p>

            {error && <DeniedStamp key={attempt} message={error} testId="register-error" />}

            <button type="submit" className="btn btn-primary" disabled={sending} data-testid="register-submit">
              {sending ? t.auth.creating : t.auth.create}
            </button>
          </form>
        </div>

        <MachineZone name={nume} email={email} />

        <div className={styles.foot}>
          <p>
            {t.auth.haveAccount} <Link to="/login">{t.auth.toLogin}</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
