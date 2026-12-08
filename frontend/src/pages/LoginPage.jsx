import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { useLanguage } from "../i18n/LanguageContext.js";
import { DeniedStamp, HolderPhoto, MachineZone } from "../components/PassportParts.jsx";
import styles from "./AuthForm.module.css";

// Conturile din database/schema.sql, cu un clic pentru prezentare
const DEMO_ACCOUNTS = [
  { name: "Ana", email: "ana@travel.local" },
  { name: "Bogdan", email: "bogdan@travel.local" }
];
const DEMO_PASSWORD = "parola123";

// Etapa 11: „Control pașapoarte”, intrarea în cont.
// Formular controlat, ca în etapa 7: validează, trimite, arată eroarea.
// data-testid login-email, login-password, login-submit și login-error sunt cele cerute de
// ghid: verificarea automată intră în cont din pagină, ca un om.
export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [error, setError] = useState("");
  // a câta încercare greșită: o eroare nouă apasă ștampila din nou, chiar cu același text
  const [attempt, setAttempt] = useState(0);
  const [sending, setSending] = useState(false);

  // Pagina pe care omul a vrut s-o deschidă înainte să fie trimis aici (vezi ProtectedRoute)
  const destination = location.state?.from?.pathname || "/";

  // Intrat în cont (chiar acum sau de mai devreme): mergem la pagina cerută
  if (user) return <Navigate to={destination} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !parola) {
      setError(t.auth.missing);
      setAttempt((n) => n + 1);
      return;
    }
    setSending(true);
    setError("");
    try {
      // după login, user se schimbă și <Navigate> de mai sus face trecerea
      await login(email, parola);
    } catch (err) {
      setError(err.message);
      setAttempt((n) => n + 1);
      setSending(false);
    }
  }

  function fillDemo(account) {
    setEmail(account.email);
    setParola(DEMO_PASSWORD);
    setError("");
  }

  return (
    <div className={styles.wrap}>
      <section className={`card-box ${styles.sheet}`}>
        <h2 className="card-title">{t.auth.loginTitle}</h2>
        <p className={styles.intro}>{t.auth.loginIntro}</p>

        <div className={styles.body}>
          <HolderPhoto email={email} />

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <label className={styles.field}>
              {t.auth.email}
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                aria-invalid={Boolean(error)}
                data-testid="login-email"
              />
            </label>
            <label className={styles.field}>
              {t.auth.password}
              <input
                type="password"
                value={parola}
                onChange={(e) => setParola(e.target.value)}
                autoComplete="current-password"
                aria-invalid={Boolean(error)}
                data-testid="login-password"
              />
            </label>

            {error && <DeniedStamp key={attempt} message={error} testId="login-error" />}

            <button type="submit" className="btn btn-primary" disabled={sending} data-testid="login-submit">
              {sending ? t.auth.submitting : t.auth.submit}
            </button>
          </form>
        </div>

        <MachineZone email={email} />

        <div className={styles.foot}>
          <p>
            {t.auth.noAccount} <Link to="/register">{t.auth.toRegister}</Link>
          </p>
          <p className={styles.demo}>
            {t.auth.demo}
            {DEMO_ACCOUNTS.map((account) => (
              <button key={account.email} type="button" className={styles.demoButton} onClick={() => fillDemo(account)}>
                {account.email}
              </button>
            ))}
          </p>
        </div>
      </section>
    </div>
  );
}
