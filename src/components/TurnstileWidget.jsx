import { useEffect, useRef, useState } from "react";

const TEST_SITE_KEY = "1x00000000000000000000AA";
let scriptPromise;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.dataset.blinqTurnstile = "true";
    script.onload = resolve;
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Could not load human verification."));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export default function TurnstileWidget({ onToken, resetKey = 0 }) {
  const containerRef = useRef(null);
  const onTokenRef = useRef(onToken);
  const [loadError, setLoadError] = useState(false);
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || (import.meta.env.DEV ? TEST_SITE_KEY : "");
  onTokenRef.current = onToken;

  useEffect(() => {
    let disposed = false;
    let widgetId;
    setLoadError(false);

    if (!siteKey) {
      setLoadError(true);
      onTokenRef.current("");
      return undefined;
    }

    loadTurnstile()
      .then(() => {
        if (disposed || !containerRef.current) return;
        widgetId = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          callback: (token) => onTokenRef.current(token),
          "expired-callback": () => onTokenRef.current(""),
          "error-callback": () => {
            onTokenRef.current("");
            setLoadError(true);
            return true;
          },
        });
      })
      .catch(() => {
        if (!disposed) {
          setLoadError(true);
          onTokenRef.current("");
        }
      });

    return () => {
      disposed = true;
      if (widgetId !== undefined) window.turnstile?.remove(widgetId);
    };
  }, [resetKey, siteKey]);

  return (
    <div className="turnstile-field">
      <div ref={containerRef} />
      {loadError && <p role="status">Human verification is unavailable. Please refresh and try again.</p>}
    </div>
  );
}
