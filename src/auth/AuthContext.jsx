import { createContext, useCallback, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);
const SESSION_KEY = "blinq.session";

function omitContactData(value) {
  if (Array.isArray(value)) return value.map(omitContactData);
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => !/(email|e-?mail|phone|mobile|telephone|tel)/i.test(key))
    .map(([key, child]) => [key, omitContactData(child)]));
}

function readSession() {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    const session = JSON.parse(stored);
    const safeSession = omitContactData(session);
    if (JSON.stringify(session) !== JSON.stringify(safeSession)) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeSession));
    }
    return safeSession;
  } catch {
    try { sessionStorage.removeItem(SESSION_KEY); } catch { /* Storage can be unavailable in restricted browser contexts. */ }
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(readSession);

  const setSession = useCallback((nextSession) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(omitContactData(nextSession)));
    setSessionState(nextSession);
  }, []);

  const signOut = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setSessionState(null);
  }, []);

  const value = useMemo(() => ({ session, setSession, signOut }), [session, setSession, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
