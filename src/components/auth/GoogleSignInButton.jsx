import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../../api/client.js";
import { notifyError, notifyInfo, notifySuccess } from "../../common/notifications.js";

const GSI_SCRIPT_ID = "google-identity-services-script";

function loadGoogleScript() {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.google?.accounts?.id) return Promise.resolve(true);

  const existing = document.getElementById(GSI_SCRIPT_ID);
  if (existing) {
    return new Promise((resolve) => {
      existing.addEventListener("load", () => resolve(Boolean(window.google?.accounts?.id)), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
    });
  }

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.id = GSI_SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.accounts?.id));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function GoogleSignInButton({
  onSuccess,
  rememberMe = false,
  disabled = false,
  text = "continue_with",
  endpoint = "/auth/google",
  token = "",
  showDivider = true,
}) {
  const clientId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
  const btnRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [gsiReady, setGsiReady] = useState(false);
  const onSuccessRef = useRef(onSuccess);
  const rememberRef = useRef(rememberMe);
  const endpointRef = useRef(endpoint);
  const tokenRef = useRef(token);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    rememberRef.current = rememberMe;
  }, [rememberMe]);

  useEffect(() => {
    endpointRef.current = endpoint;
  }, [endpoint]);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  useEffect(() => {
    if (!clientId) return undefined;
    let cancelled = false;

    loadGoogleScript().then((loaded) => {
      if (cancelled || !loaded || !btnRef.current || !window.google?.accounts?.id) return;
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            const credential = response?.credential;
            if (!credential) {
              notifyError("Google sign-in was cancelled. Please try again.");
              return;
            }
            setBusy(true);
            try {
              const res = await apiRequest(endpointRef.current, {
                method: "POST",
                token: tokenRef.current || undefined,
                body: { credential, rememberMe: rememberRef.current },
              });
              if (res?.data) {
                notifySuccess(res.message || "Signed in with Google.");
                onSuccessRef.current?.(res.data);
              }
            } catch (error) {
              if (!error?.notificationShown) {
                notifyError(error?.message || "Could not sign in with Google.");
              }
            } finally {
              setBusy(false);
            }
          },
        });
        btnRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(btnRef.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text,
          width: Math.min(360, Math.max(240, btnRef.current.parentElement?.clientWidth || 320)),
        });
        setGsiReady(true);
      } catch {
        setGsiReady(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [clientId, text]);

  return (
    <div style={{ marginTop: showDivider ? 14 : 0 }}>
      {showDivider && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 12,
            color: "#8a8272",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <span style={{ flex: 1, height: 1, background: "#e5decb" }} />
          <span>or</span>
          <span style={{ flex: 1, height: 1, background: "#e5decb" }} />
        </div>
      )}

      {clientId ? (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            opacity: disabled || busy ? 0.6 : 1,
            pointerEvents: disabled || busy ? "none" : "auto",
            minHeight: 42,
          }}
        >
          <div ref={btnRef} style={{ display: "flex", justifyContent: "center", width: "100%" }} />
          {!gsiReady && (
            <button
              type="button"
              disabled
              style={{
                width: "100%",
                height: 44,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                borderRadius: 999,
                border: "1px solid #dfd7c5",
                background: "#ffffff",
                color: "#1e1d1a",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              <GoogleGlyph />
              <span>Loading Google Sign-In…</span>
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            notifyInfo(
              "Google Sign-In is ready! Add VITE_GOOGLE_CLIENT_ID in frontend .env and GOOGLE_CLIENT_ID in backend .env to activate."
            )
          }
          style={{
            width: "100%",
            height: 44,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            borderRadius: 999,
            border: "1px solid #dfd7c5",
            background: "#ffffff",
            color: "#1e1d1a",
            fontSize: 14,
            fontWeight: 600,
            cursor: disabled ? "not-allowed" : "pointer",
            transition: "background 140ms ease, border-color 140ms ease",
          }}
        >
          <GoogleGlyph />
          <span>{text === "signup_with" ? "Sign up with Google" : "Continue with Google"}</span>
        </button>
      )}
    </div>
  );
}
