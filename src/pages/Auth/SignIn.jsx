import { notifyError, notifySuccess } from '../../common/notifications.js';

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import "./Auth.css";

function AuthBrandPanel() {
  return (
    <aside className="auth-aside">
      <div className="auth-aside__top">
        <Link to="/" className="auth-brand" aria-label="Blinq home">
          blinq<span>.</span>
        </Link>
        <span className="auth-aside__label">YOUR DIGITAL IDENTITY</span>
      </div>

      <div className="auth-aside__content">
        <span className="auth-kicker">
          <span className="auth-kicker__line" />
          CONNECT. SHARE. GROW.
        </span>

        <h2>
          One identity.
          <br />
          <em>More possibilities.</em>
        </h2>

        <p>
          Bring your cards, connections and digital presence together.
          Everything you need, in one place.
        </p>

        <div className="auth-visual" aria-hidden="true">
          <div className="auth-visual__back">
            <span className="auth-visual__back-mark">b.</span>
            <span className="auth-visual__back-line" />
            <span className="auth-visual__back-caption">DIGITAL IDENTITY</span>
          </div>

          <div className="auth-visual__card">
            <div className="auth-visual__card-top">
              <span className="auth-visual__logo">blinq.</span>
              <span className="auth-visual__chip">NFC</span>
            </div>
            <div className="auth-visual__card-bottom">
              <span>MAKE EVERY CONNECTION COUNT.</span>
              <span className="auth-visual__card-mark">↗</span>
            </div>
          </div>

          <span className="auth-visual__dot auth-visual__dot--one" />
          <span className="auth-visual__dot auth-visual__dot--two" />
        </div>
      </div>

      <div className="auth-aside__footer">
        <span>DESIGNED FOR REAL CONNECTIONS</span>
        <span>© BLINQ</span>
      </div>
    </aside>
  );
}

function PasswordField({
  id,
  value,
  onChange,
  visible,
  onToggle,
  disabled,
  autoComplete = "current-password",
}) {
  return (
    <div className="auth-password-control">
      <input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        required
        disabled={disabled}
      />

      <button
        className="auth-password-toggle"
        type="button"
        onClick={onToggle}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        disabled={disabled}
      >
        {visible ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.9 10.9 0 0112 5c5.2 0 8.8 4.6 9.8 6.2a1.5 1.5 0 010 1.6 16 16 0 01-3.1 3.4M6.2 6.2A16.5 16.5 0 002.2 11.2a1.5 1.5 0 000 1.6C3.2 14.4 6.8 19 12 19c1 0 2-.2 2.9-.5" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2.2 12s3.6-7 9.8-7 9.8 7 9.8 7-3.6 7-9.8 7-9.8-7-9.8-7z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default function SignIn() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { session, setSession } = useAuth();

  const notice = location.state?.notice;

  useEffect(() => {
    if (notice) notifySuccess(notice);
  }, [notice]);
  const fromPath = location.state?.from?.pathname;
  const purchaseToken = new URLSearchParams(location.search).get("purchaseToken") || "";
  const purchaseSource = new URLSearchParams(location.search).get("source") || "";

  const postLoginPath = purchaseToken
    ? `/payment?purchaseToken=${encodeURIComponent(purchaseToken)}${purchaseSource === "cart" ? "&source=cart" : ""}`
    : fromPath?.startsWith("/payment")
    ? fromPath
    : fromPath?.startsWith("/dashboard") || !fromPath
      ? "/dashboard"
      : fromPath;

  useEffect(() => {
    if (location.state?.email) {
      setIdentifier(location.state.email);
    }
  }, [location.state?.email]);

  useEffect(() => {
    if (!session?.accessToken) return;

    let cancelled = false;

    async function continueToAccount() {
      let destination = postLoginPath;

      if (session.user?.role === "superadmin") {
        navigate("/dashboard/superadmin", { replace: true });
        return;
      }

      const selectedPurchaseToken = destination.startsWith("/payment")
        ? new URLSearchParams(destination.split("?")[1] || "").get("purchaseToken")
        : null;

      if (selectedPurchaseToken) {
        try {
          await apiRequest("/catalog/purchase-intents/claim", {
            method: "POST",
            token: session.accessToken,
            body: { token: selectedPurchaseToken },
          });
        } catch {
          destination = "/dashboard";
        }
      }

      try {
        const { data: dashboards } = await apiRequest("/users/dashboards", {
          token: session.accessToken,
        });

        const selectedSlug = destination.startsWith("/payment")
          ? new URLSearchParams(destination.split("?")[1] || "").get("product")
          : null;
        const selectedPurchaseTokenInDestination = destination.startsWith("/payment")
          ? new URLSearchParams(destination.split("?")[1] || "").get("purchaseToken")
          : null;

        const selectedOwnedDashboard = dashboards?.find(
          (item) => item.slug === selectedSlug
        );

        if (selectedOwnedDashboard) {
          destination = "/dashboard";
        } else if (!selectedPurchaseTokenInDestination && (
          dashboards?.length &&
          (!selectedSlug ||
            fromPath?.startsWith("/dashboard") ||
            fromPath === "/")
        )) {
          destination = "/dashboard";
        }
      } catch {
        // Keep the requested destination if dashboard lookup is unavailable.
      }

      if (!cancelled) {
        navigate(destination, { replace: true });
      }
    }

    void continueToAccount();

    return () => {
      cancelled = true;
    };
  }, [session?.accessToken, navigate, postLoginPath, fromPath]);

  async function handleSubmit(event) {
    event.preventDefault();
    const normalizedIdentifier = identifier.trim();
    const isEmail = normalizedIdentifier.includes("@");
    const normalizedPhone = normalizedIdentifier.replace(/[\s().-]/g, "");

    if (!normalizedIdentifier || !password) {
      notifyError("Enter your email or phone number and password.");
      return;
    }
    if (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedIdentifier.toLowerCase())) {
      notifyError("Enter a valid email address or phone number.");
      return;
    }
    if (!isEmail && !/^\+?\d{7,15}$/.test(normalizedPhone)) {
      notifyError("Enter a valid email address or phone number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await apiRequest("/auth/signin", {
        method: "POST",
        body: { identifier: isEmail ? normalizedIdentifier.toLowerCase() : normalizedPhone, password },
      });

      if (!result?.data?.accessToken || !result?.data?.user) {
        throw new Error(
          "The API response was missing your sign-in session. Please try again."
        );
      }

      notifySuccess("Signed in successfully.");
      setSession(result.data);
    } catch (requestError) {
      notifyError(requestError.message || "Sign-in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <AuthBrandPanel />

        <section className="auth-main" aria-labelledby="signin-title">
          <div className="auth-card">
            <div className="auth-card__heading">
              <span className="auth-card__eyebrow">YOUR BLINQ ACCOUNT</span>
              <h1 id="signin-title">Welcome back<span>.</span></h1>
              <p className="auth-card__intro">
                Sign in to view your purchases and access the features
                included with your cards.
              </p>
            </div>

            <form className="auth-form" noValidate onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="signin-email">Email address or phone number</label>
                <input
                  id="signin-email"
                  type="text"
                  autoComplete="username"
                  inputMode="text"
                  placeholder="you@example.com or +91 98765 43210"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="signin-password">Password</label>
                <PasswordField
                  id="signin-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  visible={showPassword}
                  onToggle={() => setShowPassword((current) => !current)}
                  disabled={isSubmitting}
                />
              </div>

              <button
                className="auth-submit"
                type="submit"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? "Signing in..." : "Sign in"}</span>
                {!isSubmitting && <span aria-hidden="true">↗</span>}
              </button>
            </form>

            <p className="auth-card__switch">
              New to Blinq? <Link to="/signup">Create an account</Link>
            </p>

            <div className="auth-card__bottom">
              <span>SECURE ACCOUNT ACCESS</span>
              <span>BLINQ.</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
