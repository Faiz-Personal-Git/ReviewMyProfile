import { notifyError, notifySuccess } from '../../common/notifications.js';

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import PhoneNumberInput from "../../components/common/PhoneNumberInput.jsx";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton.jsx";
import SEO from "../../components/common/SEO.jsx";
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
}) {
  return (
    <div className="auth-password-control">
      <input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete="new-password"
        value={value}
        onChange={onChange}
        minLength={8}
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

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("+91");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const purchaseToken = new URLSearchParams(location.search).get("purchaseToken") || "";
  const purchaseSource = new URLSearchParams(location.search).get("source") || "";
  const autoCheckout = new URLSearchParams(location.search).get("autoCheckout") === "1";
  const paymentPath = purchaseToken ? `/payment?purchaseToken=${encodeURIComponent(purchaseToken)}${purchaseSource === "cart" ? "&source=cart" : ""}${autoCheckout ? "&autoCheckout=1" : ""}` : "/dashboard";
  const { session, setSession } = useAuth();

  useEffect(() => {
    if (!session) return;
    if (!purchaseToken) {
      navigate("/dashboard", { replace: true });
      return;
    }
    let cancelled = false;
    apiRequest("/catalog/purchase-intents/claim", {
      method: "POST",
      token: session.accessToken,
      body: { token: purchaseToken },
    }).then(() => {
      if (!cancelled) navigate(paymentPath, { replace: true });
    }).catch((claimError) => {
      if (!cancelled) navigate("/dashboard", { replace: true, state: { purchaseError: claimError.message } });
    });
    return () => { cancelled = true; };
  }, [session, purchaseToken, paymentPath, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!acceptedPolicies) {
      notifyError("Accept the Privacy Policy and Terms & Conditions to create your account.");
      return;
    }
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();
    const digitsOnlyPhone = normalizedPhone.replace(/\D/g, "");

    if (!normalizedName || !normalizedEmail || !normalizedPhone) {
      notifyError("Enter your name, email address and phone number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      notifyError("Enter a valid email address.");
      return;
    }
    if (!/^\d{4,15}$/.test(digitsOnlyPhone)) {
      notifyError("Enter a valid phone number with 7 to 15 digits.");
      return;
    }

    if (password.length < 8) {
      notifyError("Your password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      notifyError("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest("/users/signup", {
        method: "POST",
        body: {
          name: normalizedName,
          email: normalizedEmail,
          phone: normalizedPhone,
          phoneCountryCode,
          password,
          acceptedPolicies: true,
          ...(purchaseToken ? { purchaseToken } : {}),
        },
      });
      notifySuccess("Your account was created successfully.");

      try {
        const result = await apiRequest("/auth/signin", {
          method: "POST",
          body: {
            identifier: normalizedEmail,
            password,
          },
        });

        if (!result?.data?.accessToken || !result?.data?.user) {
          throw new Error("Sign in did not return an access token.");
        }

        setSession(result.data);
        navigate(paymentPath, { replace: true });
      } catch {
        navigate("/signin", {
          replace: true,
          state: {
            notice: "Your account was created. Sign in to continue.",
            email: normalizedEmail,
            from: { pathname: paymentPath },
          },
        });
      }
    } catch (requestError) {
      notifyError(
        requestError.message || "Account creation failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <SEO
        title="Create Account"
        description="Create your Blinq account to launch digital profiles, Google review cards, and smart safety tags."
        path="/signup"
        robots="noindex, nofollow"
      />
      <div className="auth-layout">
        <AuthBrandPanel />

        <section className="auth-main" aria-labelledby="signup-title">
          <div className="auth-card">
            <div className="auth-card__heading">
              <span className="auth-card__eyebrow">START WITH BLINQ</span>
              <h1 id="signup-title">Create your account<span>.</span></h1>
              <p className="auth-card__intro">
                One account for your cards, orders and eligible product
                features. Let's get you started.
              </p>
            </div>

            <form className="auth-form" noValidate onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="signup-name">Full name</label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  maxLength={100}
                  disabled={isSubmitting}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="signup-email">Email address</label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="signup-phone">Phone number</label>
                <PhoneNumberInput
                  id="signup-phone"
                  value={phone}
                  countryCode={phoneCountryCode}
                  onValueChange={setPhone}
                  onCountryCodeChange={setPhoneCountryCode}
                  required
                  disabled={isSubmitting}
                  autoComplete="tel-national"
                  placeholder="Enter your mobile number"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="signup-password">
                  Password <span>At least 8 characters</span>
                </label>
                <PasswordField
                  id="signup-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  visible={showPassword}
                  onToggle={() => setShowPassword((current) => !current)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="signup-confirm-password">
                  Confirm password
                </label>
                <PasswordField
                  id="signup-confirm-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  visible={showConfirmPassword}
                  onToggle={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                  disabled={isSubmitting}
                />
              </div>

              <label className="auth-consent">
                <input type="checkbox" checked={acceptedPolicies} onChange={(event) => setAcceptedPolicies(event.target.checked)} disabled={isSubmitting} />
                <span>I accept the Privacy Policy and Terms &amp; Conditions.</span>
              </label>

              <button
                className="auth-submit"
                type="submit"
                disabled={isSubmitting || !acceptedPolicies}
              >
                <span>
                  {isSubmitting ? "Creating account..." : "Create account"}
                </span>
                {!isSubmitting && <span aria-hidden="true">↗</span>}
              </button>
            </form>

            <GoogleSignInButton
              text="signup_with"
              disabled={isSubmitting}
              onSuccess={(sessionData) => {
                setSession(sessionData);
              }}
            />

            <p className="auth-card__switch">
              Already have an account? <Link to={purchaseToken ? `/signin?purchaseToken=${encodeURIComponent(purchaseToken)}${purchaseSource === "cart" ? "&source=cart" : ""}${autoCheckout ? "&autoCheckout=1" : ""}` : "/signin"}>Sign in</Link>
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
