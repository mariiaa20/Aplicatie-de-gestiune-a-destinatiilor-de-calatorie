import { useLanguage } from "../i18n/LanguageContext.js";

// Mesajul arătat când serverul din backend/ nu răspunde, același pe toate paginile.
// Etapa 10: serverul are nevoie și de baza de date, deci mesajul amintește ambele comenzi.
// data-testid="error" e ce caută verificarea automată.
export default function ServerError({ error, className = "error page-status" }) {
  const { t } = useLanguage();
  return (
    <p className={className} data-testid="error">
      {t.common.serverError(error)}
      <code>docker compose up -d</code>
      {t.common.serverErrorMiddle}
      <code>npm run dev</code>
      {t.common.serverErrorEnd}
    </p>
  );
}
