import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// The shared styles go first, so the .module.css files of the components,
// loaded after them, win when two rules are equally specific
import "./index.css";
import App from "./App.jsx";
import LanguageProvider from "./i18n/LanguageProvider.jsx";
import { AuthProvider } from "./auth/AuthContext.jsx";

// BrowserRouter lets the app read the address bar and show the matching page.
// LanguageProvider ține limba aleasă (engleză sau română) pentru toate paginile.
// AuthProvider (etapa 11) ține cine e în cont; stă în LanguageProvider, ca paginile
// de intrare să aibă textele în limba aleasă.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>
);
