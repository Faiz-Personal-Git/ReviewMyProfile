import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import "./Auth.css";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { session, setSession } = useAuth();
  const notice = location.state?.notice;
  const fromPath = location.state?.from?.pathname;
  const postLoginPath = fromPath?.startsWith("/payment")
    ? fromPath
    : fromPath?.startsWith("/dashboard") || !fromPath
      ? "/dashboard"
      : fromPath;

  useEffect(() => {
    if (location.state?.email) setEmail(location.state.email);
  }, [location.state?.email]);

  useEffect(() => {
    if (!session?.accessToken) return;
    let cancelled = false;
    async function continueToAccount() {
      let destination = postLoginPath;
      try {
        const { data: dashboards } = await apiRequest("/users/dashboards", { token: session.accessToken });
        const selectedSlug = destination.startsWith("/payment")
          ? new URLSearchParams(destination.split("?")[1] || "").get("product")
          : null;
        const selectedOwnedDashboard = dashboards?.find((item) => item.slug === selectedSlug);
        if (selectedOwnedDashboard) destination = "/dashboard";
        else if (dashboards?.length && (!selectedSlug || fromPath?.startsWith("/dashboard") || fromPath === "/")) destination = "/dashboard";
      } catch { /* Keep the requested destination if dashboard lookup is unavailable. */
      }
      if (!cancelled) navigate(destination, { replace: true });
    }
    void continueToAccount();
    return () => { cancelled = true; };
  }, [session?.accessToken, navigate, postLoginPath]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError("Enter your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest("/auth/signin", {
        method: "POST",
        body: { email: normalizedEmail, password },
      });

      if (!result?.data?.accessToken || !result?.data?.user) {
        throw new Error("The API response was missing your sign-in session. Please try again.");
      }

      setSession(result.data);
    } catch (requestError) {
      setError(requestError.message || "Sign-in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="signin-title">
        <p className="auth-card__eyebrow">Your ReviewMyProfile account</p>
        <h1 id="signin-title">Welcome back</h1>
        <p className="auth-card__intro">Sign in to view your purchases and access the features included with your cards.</p>
        {notice && <p className="auth-message auth-message--success" role="status">{notice}</p>}
        {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="signin-email">Email address</label>
            <input id="signin-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={isSubmitting} />
          </div>
          <div className="auth-field">
            <label htmlFor="signin-password">Password</label>
            <div className="auth-password-control">
              <input id="signin-password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={isSubmitting} />
              <button
                className="auth-password-toggle"
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                disabled={isSubmitting}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.9 10.9 0 0112 5c5.2 0 8.8 4.6 9.8 6.2a1.5 1.5 0 010 1.6 16 16 0 01-3.1 3.4M6.2 6.2A16.5 16.5 0 002.2 11.2a1.5 1.5 0 000 1.6C3.2 14.4 6.8 19 12 19c1 0 2-.2 2.9-.5" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.2 12s3.6-7 9.8-7 9.8 7 9.8 7-3.6 7-9.8 7-9.8-7-9.8-7z" /><circle cx="12" cy="12" r="3" /></svg>
                )}
              </button>
            </div>
          </div>
          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="auth-card__switch">New to ReviewMyProfile? <Link to="/signup">Create an account</Link></p>
      </section>
    </main>
  );
}
