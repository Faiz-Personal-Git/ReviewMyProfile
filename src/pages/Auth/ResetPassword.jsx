import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { notifyError } from "../../common/notifications.js";
import { apiRequest } from "../../api/client.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import { AuthBrandPanel } from "./SignIn.jsx";
import "./Auth.css";

export default function ResetPassword() {
  const { token = "" } = useParams();
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(true);
  const [isValid, setIsValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiRequest("/auth/reset-password/validate", { method: "POST", body: { token } })
      .then(() => { if (!cancelled) setIsValid(true); })
      .catch(() => { if (!cancelled) setIsValid(false); })
      .finally(() => { if (!cancelled) setIsChecking(false); });
    return () => { cancelled = true; };
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (password.length < 8) {
      notifyError("Your password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      notifyError("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest("/auth/reset-password", {
        method: "POST",
        body: { token, password },
      });
      navigate("/signin", { replace: true, state: { notice: result.message || "Password updated. Sign in with your new password." } });
    } catch {
      setIsValid(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isChecking) return <main className="auth-page"><Loader label="Validating password reset link…" /></main>;

  return (
    <main className="auth-page">
      <SEO
        title="Reset Password"
        description="Set a new password for your Blinq account."
        path="/reset-password"
        robots="noindex, nofollow"
      />
      <div className="auth-layout">
        <AuthBrandPanel />
        <section className="auth-main" aria-labelledby="reset-password-title">
          <div className="auth-card">
            {isValid ? (
              <>
                <div className="auth-card__heading">
                  <span className="auth-card__eyebrow">ACCOUNT RECOVERY</span>
                  <h1 id="reset-password-title">Choose a new password<span>.</span></h1>
                  <p className="auth-card__intro">Use at least 8 characters for your new password.</p>
                </div>
                <form className="auth-form" noValidate onSubmit={handleSubmit}>
                  <div className="auth-field">
                    <label htmlFor="reset-password-new">New password</label>
                    <input id="reset-password-new" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required disabled={isSubmitting} />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="reset-password-confirm">Confirm new password</label>
                    <input id="reset-password-confirm" type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required disabled={isSubmitting} />
                  </div>
                  <button className="auth-submit" type="submit" disabled={isSubmitting}>
                    <span>{isSubmitting ? "Updating password…" : "Update password"}</span>
                    {!isSubmitting && <span aria-hidden="true">↗</span>}
                  </button>
                </form>
              </>
            ) : (
              <div className="auth-card__heading">
                <span className="auth-card__eyebrow">ACCOUNT RECOVERY</span>
                <h1 id="reset-password-title">Link expired<span>.</span></h1>
                <p className="auth-card__intro">This reset link is invalid, expired, or already used. Request a new one to continue.</p>
                <p className="auth-card__switch"><Link to="/forgot-password">Request another reset link</Link></p>
              </div>
            )}
            <div className="auth-card__bottom"><span>SECURE ACCOUNT ACCESS</span><span>BLINQ.</span></div>
          </div>
        </section>
      </div>
    </main>
  );
}
