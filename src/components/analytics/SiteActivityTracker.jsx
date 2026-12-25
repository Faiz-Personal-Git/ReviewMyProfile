import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";

const VISITOR_KEY = "blinq-visitor-id";
const SESSION_KEY = "blinq-activity-session-id";
const FLUSH_INTERVAL_MS = 15_000;
const MAX_QUEUE_SIZE = 25;

const configuredApiUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1")
  .trim()
  .replace(/\/+$/, "");
const API_BASE_URL = /\/api\/v1$/i.test(configuredApiUrl)
  ? configuredApiUrl
  : `${configuredApiUrl}/api/v1`;
const TRACK_ENDPOINT = `${API_BASE_URL}/activity/track`;

function makeId(prefix) {
  const rand = globalThis.crypto?.randomUUID?.()
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  return `${prefix}_${rand}`;
}

function getOrCreateStorageId(storage, key, prefix) {
  try {
    let val = storage.getItem(key);
    if (!val) {
      val = makeId(prefix);
      storage.setItem(key, val);
    }
    return val;
  } catch {
    return makeId(prefix);
  }
}

function inferSection(pathname) {
  if (pathname.startsWith("/dashboard")) return "dashboard";
  if (pathname.startsWith("/products") || pathname.startsWith("/cart") || pathname.startsWith("/payment")) return "store";
  if (pathname.startsWith("/signin") || pathname.startsWith("/signup") || pathname.startsWith("/forgot-password") || pathname.startsWith("/reset-password")) return "auth";
  if (pathname.startsWith("/blogs")) return "blogs";
  if (pathname === "/" || pathname.startsWith("/collections") || pathname.startsWith("/contact")) return "marketing";
  return "public-profile";
}

function inferScreenName(pathname, dashboardTab = "") {
  if (pathname.startsWith("/dashboard")) {
    const seg = pathname.split("/")[2] || "master";
    const nice = seg.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    return dashboardTab ? `${nice} Dashboard · ${dashboardTab}` : `${nice} Dashboard`;
  }
  if (pathname === "/") return "Home";
  return pathname
    .replace(/^\/+/, "")
    .split("/")
    .map((p) => p.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()))
    .join(" / ")
    .slice(0, 140);
}

function safeActionLabel(el) {
  if (!el) return "";
  const explicit = el.getAttribute("data-track") || el.getAttribute("aria-label");
  if (explicit) return explicit.trim().slice(0, 120);
  // Avoid capturing huge text blocks or sensitive input values
  const text = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
  if (!text || text.length > 60) return "";
  return text.slice(0, 60);
}

export default function SiteActivityTracker() {
  const location = useLocation();
  const { session } = useAuth();
  const tokenRef = useRef(session?.accessToken || "");
  const ownerUserIdRef = useRef(session?.user?.id || session?.user?._id || "");
  const queueRef = useRef([]);
  const activeTabRef = useRef("");
  const currentScreenRef = useRef({ path: "", tab: "", enteredAt: Date.now() });
  const lastActiveTickRef = useRef(Date.now());
  const sessionIdRef = useRef("");
  const visitorIdRef = useRef("");
  const metaRef = useRef(null);

  useEffect(() => {
    const nextToken = session?.accessToken || "";
    const nextOwner = String(session?.user?.id || session?.user?._id || "");
    const prevOwner = String(ownerUserIdRef.current || "");

    // Flush any queued events under the previous user before changing identity
    if (prevOwner && prevOwner !== nextOwner && queueRef.current.length > 0) {
      flush(false);
    }

    // If logging out OR switching from user A to user B in the same browser tab,
    // rotate sessionId so user A's session is preserved and never overwritten!
    if (prevOwner && prevOwner !== nextOwner) {
      const freshId = makeId("sess");
      sessionIdRef.current = freshId;
      try {
        window.sessionStorage.setItem(SESSION_KEY, freshId);
      } catch {
        // ignore storage errors
      }
      currentScreenRef.current = { path: "", tab: "", enteredAt: Date.now() };
      lastActiveTickRef.current = Date.now();
    }

    tokenRef.current = nextToken;
    ownerUserIdRef.current = nextOwner;
  }, [session?.accessToken, session?.user?.id, session?.user?._id]);

  useEffect(() => {
    if (!sessionIdRef.current) {
      sessionIdRef.current = getOrCreateStorageId(window.sessionStorage, SESSION_KEY, "sess");
    }
    if (!visitorIdRef.current) {
      visitorIdRef.current = getOrCreateStorageId(window.localStorage, VISITOR_KEY, "vis");
    }
    if (!metaRef.current) {
      const qs = new URLSearchParams(window.location.search);
      metaRef.current = {
        screen: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
        language: navigator.language || "en",
        appVersion: "web-1.0",
        referrer: document.referrer || "",
        utmSource: qs.get("utm_source") || "",
        utmMedium: qs.get("utm_medium") || "",
        utmCampaign: qs.get("utm_campaign") || "",
      };
    }
  }, []);

  const flush = (useBeacon = false) => {
    try {
      const events = queueRef.current;
      if (!events.length) return;
      const batch = events.splice(0, MAX_QUEUE_SIZE);
      const payload = JSON.stringify({
        sessionId: sessionIdRef.current,
        visitorId: visitorIdRef.current,
        meta: metaRef.current,
        events: batch,
      });

      const token = tokenRef.current;
      if (useBeacon && !token && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "text/plain" });
        navigator.sendBeacon(TRACK_ENDPOINT, blob);
        return;
      }

      const headers = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      fetch(TRACK_ENDPOINT, {
        method: "POST",
        headers,
        body: payload,
        keepalive: Boolean(useBeacon),
      }).catch(() => {});
    } catch {
      // Never interrupt app UX
    }
  };

  const enqueue = (event) => {
    queueRef.current.push({
      ...event,
      occurredAt: new Date().toISOString(),
    });
    if (queueRef.current.length >= MAX_QUEUE_SIZE) {
      flush(false);
    }
  };

  // Track route changes
  useEffect(() => {
    const pathname = location.pathname || "/";
    const now = Date.now();
    const prev = currentScreenRef.current;
    const isDashboard = pathname.startsWith("/dashboard");
    const tab = isDashboard ? activeTabRef.current : "";

    if (prev.path === pathname && prev.tab === tab) return;

    const spentSeconds = prev.path
      ? Math.max(0, Math.min(1800, Math.round((now - prev.enteredAt) / 1000)))
      : 0;

    if (!isDashboard) activeTabRef.current = "";

    currentScreenRef.current = { path: pathname, tab, enteredAt: now };
    lastActiveTickRef.current = now;

    enqueue({
      type: "screen",
      path: pathname,
      screenName: inferScreenName(pathname, tab),
      section: inferSection(pathname),
      dashboardTab: tab,
      durationSeconds: spentSeconds,
    });
  }, [location.pathname]);

  // Listen to DashboardShell tab switches, button clicks, and search submits
  useEffect(() => {
    const onDashboardTab = (e) => {
      const tab = String(e.detail?.tab || "").trim();
      if (!tab) return;
      const pathname = window.location.pathname || "/";
      if (!pathname.startsWith("/dashboard")) return;
      const now = Date.now();
      const prev = currentScreenRef.current;
      if (prev.path === pathname && prev.tab === tab) return;

      const spentSeconds = Math.max(0, Math.min(1800, Math.round((now - prev.enteredAt) / 1000)));
      activeTabRef.current = tab;
      currentScreenRef.current = { path: pathname, tab, enteredAt: now };
      lastActiveTickRef.current = now;

      enqueue({
        type: "screen",
        path: pathname,
        screenName: inferScreenName(pathname, tab),
        section: "dashboard",
        dashboardTab: tab,
        durationSeconds: spentSeconds,
      });
    };

    const onClick = (e) => {
      const target = e.target?.closest?.("button, a[data-track], [data-track]");
      if (!target) return;
      const label = safeActionLabel(target);
      if (!label) return;
      const pathname = window.location.pathname || "/";
      enqueue({
        type: "action",
        path: pathname,
        screenName: inferScreenName(pathname, activeTabRef.current),
        section: inferSection(pathname),
        dashboardTab: pathname.startsWith("/dashboard") ? activeTabRef.current : "",
        label,
      });
    };

    const onKeyDown = (e) => {
      if (e.key !== "Enter") return;
      const input = e.target;
      if (!(input instanceof HTMLInputElement)) return;
      const isSearch =
        input.type === "search" ||
        /search/i.test(input.placeholder || "") ||
        /search/i.test(input.name || "");
      if (!isSearch) return;
      const query = String(input.value || "").trim().slice(0, 100);
      if (query.length < 2) return;
      const pathname = window.location.pathname || "/";
      enqueue({
        type: "search",
        path: pathname,
        screenName: inferScreenName(pathname, activeTabRef.current),
        section: inferSection(pathname),
        dashboardTab: pathname.startsWith("/dashboard") ? activeTabRef.current : "",
        label: query,
      });
    };

    const interval = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      const delta = Math.max(1, Math.min(60, Math.round((now - lastActiveTickRef.current) / 1000)));
      lastActiveTickRef.current = now;
      const pathname = window.location.pathname || "/";
      enqueue({
        type: "heartbeat",
        path: pathname,
        screenName: inferScreenName(pathname, activeTabRef.current),
        section: inferSection(pathname),
        dashboardTab: pathname.startsWith("/dashboard") ? activeTabRef.current : "",
        durationSeconds: delta,
      });
      flush(false);
    }, FLUSH_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        const now = Date.now();
        const delta = Math.max(0, Math.min(60, Math.round((now - lastActiveTickRef.current) / 1000)));
        if (delta > 0) {
          const pathname = window.location.pathname || "/";
          enqueue({
            type: "heartbeat",
            path: pathname,
            section: inferSection(pathname),
            dashboardTab: pathname.startsWith("/dashboard") ? activeTabRef.current : "",
            durationSeconds: delta,
          });
        }
        flush(true);
      } else {
        lastActiveTickRef.current = Date.now();
      }
    };

    const onPageHide = () => flush(true);

    window.addEventListener("blinq:dashboard-tab", onDashboardTab);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("blinq:dashboard-tab", onDashboardTab);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      flush(true);
    };
  }, []);

  return null;
}
