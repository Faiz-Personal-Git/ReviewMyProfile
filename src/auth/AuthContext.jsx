import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearRefreshSession, refreshAuthSession } from "../api/client.js";
import Loader from "../components/common/Loader.jsx";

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

function tokenIsUsable(token) {
  try {
    const payloadPart = String(token || "").split(".")[1];
    if (!payloadPart) return false;
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")));
    return Number.isFinite(payload.exp) && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(readSession);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isSigningOutToHome, setIsSigningOutToHome] = useState(false);

  const setSession = useCallback((nextSession) => {
    const safeSession = nextSession ? omitContactData(nextSession) : null;
    if (safeSession) sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeSession));
    else sessionStorage.removeItem(SESSION_KEY);
    setSessionState(nextSession || null);
    setIsSigningOut(false);
    setIsSigningOutToHome(false);
  }, []);

  const signOut = useCallback(async ({ clearInMemorySession = true, redirectToHome = false } = {}) => {
    setIsSigningOut(true);
    setIsSigningOutToHome(redirectToHome);
    await clearRefreshSession();
    sessionStorage.removeItem(SESSION_KEY);
    if (clearInMemorySession) setSessionState(null);
    setIsSigningOut(false);
    setIsSigningOutToHome(false);
  }, []);

  const refreshSession = useCallback(async () => {
    const refreshed = await refreshAuthSession();
    if (refreshed) setSession(refreshed);
    return refreshed;
  }, [setSession]);

  useEffect(() => {
    const onSessionRefreshed = (event) => setSession(event.detail);
    window.addEventListener("blinq:session-refreshed", onSessionRefreshed);
    return () => window.removeEventListener("blinq:session-refreshed", onSessionRefreshed);
  }, [setSession]);

  useEffect(() => {
    let cancelled = false;
    async function restoreSession() {
      try {
        if (session?.accessToken && tokenIsUsable(session.accessToken)) return;
        const refreshed = await refreshAuthSession();
        if (cancelled) return;
        if (refreshed) setSession(refreshed);
        else if (session) setSession(null);
      } finally {
        if (!cancelled) setIsAuthReady(true);
      }
    }
    void restoreSession();
    return () => { cancelled = true; };
  }, []);

  const value = useMemo(() => ({ session, setSession, signOut, refreshSession, isAuthReady, isSigningOut, isSigningOutToHome }), [session, setSession, signOut, refreshSession, isAuthReady, isSigningOut, isSigningOutToHome]);

  if (!isAuthReady) return <Loader variant="page" label="Restoring your session" />;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
