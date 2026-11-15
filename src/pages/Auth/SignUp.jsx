import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import "./Auth.css";

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { session, setSession } = useAuth();

  useEffect(() => {
    if (session) navigate("/dashboard", { replace: true });
  }, [session, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedName || !normalizedEmail) {
      setError("Enter your name and email address.");
      return;
    }
    if (password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest("/users/signup", {
        method: "POST",
        body: { name: normalizedName, email: normalizedEmail, password },
      });

      try {
        const result = await apiRequest("/auth/signin", {
          method: "POST",
          body: { email: normalizedEmail, password },
        });

        if (!result?.data?.accessToken || !result?.data?.user) {
          throw new Error("Sign in did not return an access token.");
        }

        setSession(result.data);
        navigate("/dashboard", { replace: true });
      } catch {
        navigate("/signin", {
          replace: true,
          state: {
            notice: "Your account was created. Sign in to continue.",
            email: normalizedEmail,
            from: { pathname: "/dashboard" },
          },
        });
      }
    } catch (requestError) {
      setError(requestError.message || "Account creation failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="signup-title">
        <p className="auth-card__eyebrow">Create your account</p>
        <h1>Get started</h1>
        <p className="auth-card__intro">Create one account to keep your cards, orders, and eligible product features together.</p>
        {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="signup-name">Full name</label>
            <input id="signup-name" type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} disabled={isSubmitting} />
          </div>
          <div className="auth-field">
            <label htmlFor="signup-email">Email address</label>
            <input id="signup-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={isSubmitting} />
          </div>
          <div className="auth-field">
            <label htmlFor="signup-password">Password <span>(at least 8 characters)</span></label>
            <div className="auth-password-control">
              <input id="signup-password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required disabled={isSubmitting} />
              <button className="auth-password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} disabled={isSubmitting}>
                {showPassword ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.9 10.9 0 0112 5c5.2 0 8.8 4.6 9.8 6.2a1.5 1.5 0 010 1.6 16 16 0 01-3.1 3.4M6.2 6.2A16.5 16.5 0 012.2 11.2a1.5 1.5 0 000 1.6C3.2 14.4 6.8 19 12 19c1 0 2-.2 2.9-.5" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.2 12s3.6-7 9.8-7 9.8 7 9.8 7-3.6 7-9.8 7-9.8-7-9.8-7z" /><circle cx="12" cy="12" r="3" /></svg>}
              </button>
            </div>
          </div>
          <div className="auth-field">
            <label htmlFor="signup-confirm-password">Confirm password</label>
            <div className="auth-password-control">
              <input id="signup-confirm-password" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} required disabled={isSubmitting} />
              <button className="auth-password-toggle" type="button" onClick={() => setShowConfirmPassword((current) => !current)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} aria-pressed={showConfirmPassword} disabled={isSubmitting}>
                {showConfirmPassword ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.9 10.9 0 0112 5c5.2 0 8.8 4.6 9.8 6.2a1.5 1.5 0 010 1.6 16 16 0 01-3.1 3.4M6.2 6.2A16.5 16.5 0 012.2 11.2a1.5 1.5 0 000 1.6C3.2 14.4 6.8 19 12 19c1 0 2-.2 2.9-.5" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.2 12s3.6-7 9.8-7 9.8 7 9.8 7-3.6 7-9.8 7-9.8-7-9.8-7z" /><circle cx="12" cy="12" r="3" /></svg>}
              </button>
            </div>
          </div>
          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="auth-card__switch">Already have an account? <Link to="/signin">Sign in</Link></p>
      </section>
    </main>
  );
}
