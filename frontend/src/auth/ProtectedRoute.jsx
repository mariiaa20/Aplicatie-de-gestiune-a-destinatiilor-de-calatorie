import { Navigate, Outlet, useLocation, useOutletContext } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { useLanguage } from "../i18n/LanguageContext.js";

// Învelește rutele private: cine nu e în cont ajunge la /login, iar pagina cerută
// e ținută minte (state.from), ca după intrare să se deschidă exact ea.
export default function ProtectedRoute() {
  const { user, checking } = useAuth();
  const location = useLocation();
  const { t } = useLanguage();
  // lista din Layout (useDestinations), dată mai departe paginilor private
  const travel = useOutletContext();

  if (checking) return <p className="info page-status">{t.common.checkingSession}</p>;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet context={travel} />;
}
