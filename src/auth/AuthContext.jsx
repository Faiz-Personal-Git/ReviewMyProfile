import { createContext, useCallback, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);
const SESSION_KEY = "reviewmyprofile.session";

function readSession() {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    try { sessionStorage.removeItem(SESSION_KEY); } catch { /* Storage can be unavailable in restricted browser contexts. */ }
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(readSession);

  const setSession = useCallback((nextSession) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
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
