import { notifyError, notifyInfo, notifySuccess } from '../../common/notifications.js';

import { useEffect, useState } from "react";
import { LockKeyhole, Mail, Phone, Smartphone } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import PhoneNumberInput from "../../components/common/PhoneNumberInput.jsx";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton.jsx";
import SEO from "../../components/common/SEO.jsx";
import "./Auth.css";

export function AuthBrandPanel() {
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
  const [identifierType, setIdentifierType] = useState("email");
  const [phoneCountryCode, setPhoneCountryCode] = useState("+91");
  const [signInMethod, setSignInMethod] = useState("password");
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaChallengeToken, setMfaChallengeToken] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [resendSeconds, setResendSeconds] = useState(0);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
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
  const autoCheckout = new URLSearchParams(location.search).get("autoCheckout") === "1";

  const postLoginPath = purchaseToken
    ? `/payment?purchaseToken=${encodeURIComponent(purchaseToken)}${purchaseSource === "cart" ? "&source=cart" : ""}${autoCheckout ? "&autoCheckout=1" : ""}`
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
    if (resendSeconds <= 0) return undefined;
    const timer = window.setTimeout(() => setResendSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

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
    const isEmail = identifierType === "email";
    const normalizedPhone = `${phoneCountryCode}${normalizedIdentifier.replace(/\D/g, "")}`;

    if (!mfaRequired && !normalizedIdentifier) {
      notifyError("Enter your email address or phone number.");
      return;
    }
    if (!mfaRequired && signInMethod === "password" && !password) {
      notifyError("Enter your password.");
      return;
    }
    if (!mfaRequired && signInMethod === "otp" && otpRequested && !/^\d{6}$/.test(otpCode)) {
      notifyError("Enter the six-digit code from your email.");
      return;
    }
    if (!mfaRequired && isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedIdentifier.toLowerCase())) {
      notifyError("Enter a valid email address or phone number.");
      return;
    }
    if (!mfaRequired && !isEmail && !/^\+\d{7,15}$/.test(normalizedPhone)) {
      notifyError("Enter a valid email address or phone number.");
      return;
    }
    if (mfaRequired && !mfaCode.trim()) {
      notifyError("Enter the code from your authenticator app or a recovery code.");
      return;
    }

    setIsSubmitting(true);
    try {
      const signInIdentifier = isEmail ? normalizedIdentifier.toLowerCase() : normalizedPhone;
      if (mfaRequired) {
        const result = await apiRequest("/auth/signin/totp/verify", {
          method: "POST",
          body: { challengeToken: mfaChallengeToken, code: mfaCode.trim() },
        });
        if (!result?.data?.accessToken || !result?.data?.user) {
          throw new Error("The API response was missing your sign-in session. Please try again.");
        }
        notifySuccess("Signed in successfully.");
        setSession(result.data);
        return;
      }
      if (signInMethod === "otp" && !otpRequested) {
        const result = await apiRequest("/auth/signin/otp/request", {
          method: "POST",
          body: { identifier: signInIdentifier },
        });
        setOtpRequested(true);
        setOtpCode("");
        setResendSeconds(60);
        notifyInfo(result.message || "A one-time sign-in code was sent to your email.");
        return;
      }

      const result = signInMethod === "otp"
        ? await apiRequest("/auth/signin/otp/verify", {
            method: "POST",
            body: { identifier: signInIdentifier, code: otpCode, rememberMe },
          })
        : await apiRequest("/auth/signin", {
            method: "POST",
            body: { identifier: signInIdentifier, password, rememberMe },
          });

      if (result?.data?.mfaRequired && result?.data?.challengeToken) {
        setMfaChallengeToken(result.data.challengeToken);
        setMfaRequired(true);
        setMfaCode("");
        notifyInfo("Enter your authenticator code to finish signing in.");
        return;
      }

      if (!result?.data?.accessToken || !result?.data?.user) {
        throw new Error(
          "The API response was missing your sign-in session. Please try again."
        );
      }

      notifySuccess("Signed in successfully.");
      setSession(result.data);
    } catch (requestError) {
      if (!requestError.notificationShown) notifyError(requestError.message || "Sign-in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resendSignInCode() {
    if (resendSeconds > 0 || isSubmitting) return;
    const signInIdentifier = identifierType === "email"
      ? identifier.trim().toLowerCase()
      : `${phoneCountryCode}${identifier.replace(/\D/g, "")}`;
    setIsSubmitting(true);
    try {
      const result = await apiRequest("/auth/signin/otp/request", {
        method: "POST",
        body: { identifier: signInIdentifier },
      });
      setResendSeconds(60);
      notifyInfo(result.message || "A one-time sign-in code was sent to your email.");
    } catch (requestError) {
      if (!requestError.notificationShown) notifyError(requestError.message || "Could not resend the sign-in code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <SEO
        title="Sign In"
        description="Sign in to your Blinq account to manage smart NFC cards, digital profiles, analytics, and orders."
        path="/signin"
        robots="noindex, nofollow"
      />
      <div className="auth-layout">
        <AuthBrandPanel />

        <section className="auth-main" aria-labelledby="signin-title">
          <div className="auth-card">
            <div className="auth-card__heading">
              <span className="auth-card__eyebrow">YOUR BLINQ ACCOUNT</span>
              <h1 id="signin-title">{mfaRequired ? <>Verify it’s you<span>.</span></> : <>Welcome back<span>.</span></>}</h1>
              <p className="auth-card__intro">
                {mfaRequired
                  ? "Enter the code from your authenticator app or use one of your recovery codes."
                  : "Sign in to view your purchases and access the features included with your cards."}
              </p>
            </div>

            <form className="auth-form" noValidate onSubmit={handleSubmit}>
              {!mfaRequired && <div className="auth-method-toggle" role="group" aria-label="Sign-in method">
                <button type="button" aria-pressed={signInMethod === "password"} onClick={() => { setSignInMethod("password"); setOtpRequested(false); setOtpCode(""); setResendSeconds(0); }} disabled={isSubmitting}>
                  <LockKeyhole size={17} aria-hidden="true" /><span>Password</span>
                </button>
                <button type="button" aria-pressed={signInMethod === "otp"} onClick={() => { setSignInMethod("otp"); setIdentifierType("email"); setIdentifier(""); setOtpRequested(false); setOtpCode(""); setResendSeconds(0); }} disabled={isSubmitting}>
                  <Smartphone size={17} aria-hidden="true" /><span>One-time password</span>
                </button>
              </div>}

              {!mfaRequired && <><div className="auth-field">
                {signInMethod === "password" && <div className="auth-signin-method" role="group" aria-label="Sign in using">
                  <span className="auth-signin-method__label">Sign in with</span>
                  <div className="auth-signin-method__options">
                    <button type="button" aria-pressed={identifierType === "email"} onClick={() => { setIdentifierType("email"); setIdentifier(""); setOtpRequested(false); setOtpCode(""); setResendSeconds(0); }} disabled={isSubmitting}><Mail size={15} aria-hidden="true" />Email</button>
                    <button type="button" aria-pressed={identifierType === "phone"} onClick={() => { setIdentifierType("phone"); setIdentifier(""); setOtpRequested(false); setOtpCode(""); setResendSeconds(0); }} disabled={isSubmitting}><Phone size={15} aria-hidden="true" />Phone</button>
                  </div>
                </div>}
                {identifierType === "email" ? (
                  <>
                    <label htmlFor="signin-email">Email address</label>
                    <input
                      id="signin-email"
                      type="email"
                      autoComplete="username"
                      inputMode="email"
                      placeholder="you@example.com"
                      value={identifier}
                      onChange={(event) => { setIdentifier(event.target.value); setOtpRequested(false); setOtpCode(""); setResendSeconds(0); }}
                      required
                      disabled={isSubmitting}
                    />
                  </>
                ) : (
                  <>
                    <label htmlFor="signin-phone">Phone number</label>
                    <PhoneNumberInput
                      id="signin-phone"
                      value={identifier}
                      countryCode={phoneCountryCode}
                      onValueChange={(value) => { setIdentifier(value); setOtpRequested(false); setOtpCode(""); setResendSeconds(0); }}
                      onCountryCodeChange={setPhoneCountryCode}
                      required
                      disabled={isSubmitting}
                    />
                  </>
                )}
              </div>

              {signInMethod === "password" ? (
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
              ) : (
                <div className="auth-field">
                  {otpRequested ? (
                    <>
                      <label htmlFor="signin-otp">One-time password</label>
                      <input
                        id="signin-otp"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        autoComplete="one-time-code"
                        maxLength={6}
                        placeholder="Enter 6-digit code"
                        value={otpCode}
                        onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                        disabled={isSubmitting}
                      />
                      <p className="auth-otp-help">A one-time code was sent to your email. It expires in 10 minutes.</p>
                      <button className="auth-otp-resend" type="button" onClick={resendSignInCode} disabled={isSubmitting || resendSeconds > 0}>
                        {resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : "Resend code"}
                      </button>
                    </>
                  ) : (
                    <p className="auth-otp-help">We’ll email a one-time code to the address registered with your account.</p>
                  )}
                </div>
              )}</>}

              {mfaRequired && (
                <div className="auth-field">
                  <label htmlFor="signin-mfa-code">Authenticator or recovery code</label>
                  <input
                    id="signin-mfa-code"
                    type="text"
                    inputMode="text"
                    autoComplete="one-time-code"
                    maxLength={32}
                    placeholder="6-digit code or recovery code"
                    value={mfaCode}
                    onChange={(event) => setMfaCode(event.target.value.replace(/\s/g, "").slice(0, 32))}
                    required
                    disabled={isSubmitting}
                    autoFocus
                  />
                  <p className="auth-otp-help">Authenticator codes refresh every 30 seconds. Recovery codes work once.</p>
                </div>
              )}

              {!mfaRequired && <div className="auth-signin-options">
                <label className="auth-consent auth-remember-me">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    disabled={isSubmitting}
                  />
                  <span>Remember me for 30 days</span>
                </label>
                {signInMethod === "password" && <div className="auth-forgot-link"><Link to="/forgot-password">Forgot password?</Link></div>}
              </div>}

              <button
                className="auth-submit"
                type="submit"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? (signInMethod === "otp" && !otpRequested && !mfaRequired ? "Sending code..." : "Verifying...") : mfaRequired ? "Verify & sign in" : signInMethod === "password" ? "Sign in" : otpRequested ? "Verify & sign in" : "Send one-time code"}</span>
                {!isSubmitting && <span aria-hidden="true">↗</span>}
              </button>
              {mfaRequired && (
                <button
                  type="button"
                  className="auth-otp-resend"
                  onClick={() => { setMfaRequired(false); setMfaChallengeToken(""); setMfaCode(""); setPassword(""); setOtpCode(""); setOtpRequested(false); }}
                  disabled={isSubmitting}
                >
                  Back to sign in
                </button>
              )}
            </form>

            {!mfaRequired && (
              <GoogleSignInButton
                text="continue_with"
                rememberMe={rememberMe}
                disabled={isSubmitting}
                onSuccess={(sessionData) => {
                  setSession(sessionData);
                  navigate(postLoginPath, { replace: true });
                }}
              />
            )}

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
