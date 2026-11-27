import { useLanguage } from "../i18n/LanguageContext.js";

// Mesajul arătat când serverul din backend/ nu răspunde, același pe toate paginile.
// data-testid="error" e ce caută verificarea automată.
export default function ServerError({ error, className = "error page-status" }) {
  const { t } = useLanguage();
  return (
    <p className={className} data-testid="error">
      {t.common.serverError(error)}
      <code>npm run dev</code>
      {t.common.serverErrorEnd}
    </p>
  );
}
