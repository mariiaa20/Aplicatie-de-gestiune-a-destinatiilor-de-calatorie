import { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as api from "../api.js";

const AuthContext = createContext(null);

// Ține utilizatorul din cont și îl dă oricărei componente (antetul, rutele private,
// paginile de intrare), fără să fie trimis prin props din pagină în pagină.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // cât timp se verifică token-ul salvat, rutele private așteaptă, nu trimit la /login
  const [checking, setChecking] = useState(() => Boolean(api.getToken()));

  const logout = useCallback(() => {
    api.setToken(null);
    setUser(null);
  }, []);

  // La pornire (și după o reîncărcare): dacă e un token salvat, serverul spune dacă mai e bun.
  // Unul expirat scoate omul din cont liniștit, fără pagini de eroare.
  useEffect(() => {
    api.setUnauthorizedHandler(logout);
    if (!api.getToken()) return;
    api
      .fetchMe()
      .then(setUser)
      .catch(logout)
      .finally(() => setChecking(false));
  }, [logout]);

  async function login(email, parola) {
    const { token, user } = await api.login(email, parola);
    api.setToken(token);
    setUser(user);
  }

  async function register(nume, email, parola) {
    const { token, user } = await api.register(nume, email, parola);
    api.setToken(token);
    setUser(user);
  }

  return (
    <AuthContext value={{ user, checking, login, register, logout }}>{children}</AuthContext>
  );
}

// Hook-ul stă lângă context; regula de lint de mai jos privește doar Fast Refresh
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth trebuie folosit în interiorul <AuthProvider>");
  return ctx;
}
