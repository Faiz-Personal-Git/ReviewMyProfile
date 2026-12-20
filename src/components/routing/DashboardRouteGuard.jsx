import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import Loader from "../common/Loader.jsx";

function tokenIsExpired(token) {
  try {
    const payloadPart = String(token || "").split(".")[1];
    if (!payloadPart) return false;
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")));
    return Number.isFinite(payload.exp) && payload.exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

export default function DashboardRouteGuard() {
  const { session, refreshSession, isSigningOutToHome } = useAuth();
  const location = useLocation();
  const [refreshFailed, setRefreshFailed] = useState(false);
  const expired = Boolean(session?.accessToken && tokenIsExpired(session.accessToken));

  if (isSigningOutToHome) return <Navigate to="/" replace />;

  useEffect(() => {
    if (!expired) {
      setRefreshFailed(false);
      return undefined;
    }
    let cancelled = false;
    void refreshSession().then((refreshed) => {
      if (!cancelled && !refreshed) setRefreshFailed(true);
    });
    return () => { cancelled = true; };
  }, [expired, refreshSession]);

  if (!session?.accessToken) {
    return <Navigate to="/error/401" replace state={{ from: { pathname: location.pathname } }} />;
  }
  if (expired && !refreshFailed) return <Loader variant="page" label="Restoring your session" />;
  if (expired && refreshFailed) {
    return <Navigate to="/error/session-expired" replace state={{ from: { pathname: location.pathname } }} />;
  }

  return <Outlet />;
}
