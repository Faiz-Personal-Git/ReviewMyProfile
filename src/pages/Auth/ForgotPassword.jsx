import { useState } from "react";
import { Link } from "react-router-dom";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import { apiRequest } from "../../api/client.js";
import { AuthBrandPanel } from "./SignIn.jsx";
import SEO from "../../components/common/SEO.jsx";
import "./Auth.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      notifyError("Enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: { email: normalizedEmail },
      });
      notifySuccess(result.message || "If an account uses that email, a reset link has been sent.");
    } catch {
      // apiRequest shows the shared error notification.
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <SEO
        title="Forgot Password"
        description="Reset your Blinq account password securely."
        path="/forgot-password"
        robots="noindex, nofollow"
      />
      <div className="auth-layout">
        <AuthBrandPanel />
        <section className="auth-main" aria-labelledby="forgot-password-title">
          <div className="auth-card">
            <div className="auth-card__heading">
              <span className="auth-card__eyebrow">ACCOUNT RECOVERY</span>
              <h1 id="forgot-password-title">Forgot password<span>.</span></h1>
              <p className="auth-card__intro">Enter the email address on your account and we’ll send a secure reset link.</p>
            </div>

            <form className="auth-form" noValidate onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="forgot-password-email">Email address</label>
                <input
                  id="forgot-password-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>
              <button className="auth-submit" type="submit" disabled={isSubmitting}>
                <span>{isSubmitting ? "Sending link…" : "Send reset link"}</span>
                {!isSubmitting && <span aria-hidden="true">↗</span>}
              </button>
            </form>

            <p className="auth-card__switch"><Link to="/signin">Back to sign in</Link></p>
            <div className="auth-card__bottom"><span>SECURE ACCOUNT ACCESS</span><span>BLINQ.</span></div>
          </div>
        </section>
      </div>
    </main>
  );
}
