import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import "./PublicFeedbackPage.css";

function createSessionId() {
  const key = "reviewmyprofile.scan-session";
  let value = sessionStorage.getItem(key);
  if (!value) {
    value = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    sessionStorage.setItem(key, value);
  }
  return value;
}

export default function PublicFeedbackPage() {
  const { publicCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const scanSession = useMemo(createSessionId, []);
  const source = new URLSearchParams(location.search).get("source") === "nfc" ? "nfc" : "qr";
  const [business, setBusiness] = useState(null);
  const [subscriptionEnded, setSubscriptionEnded] = useState(false);
  const [trackingId, setTrackingId] = useState("");
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiRequest(`/public/google-review/${encodeURIComponent(publicCode)}?source=${source}&sessionId=${encodeURIComponent(scanSession)}`)
      .then((result) => {
        if (cancelled) return;
        if (result.data.state === "subscription_ended") {
          setSubscriptionEnded(true);
          return;
        }
        setBusiness(result.data.business);
        setTrackingId(result.data.trackingId);
      })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || "This review card is unavailable."); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [publicCode, scanSession, source]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!rating) { setError("Choose a star rating before continuing."); return; }
    const message = feedback.trim();
    if (message.length < 3) { setError("Please write a little more about your experience."); return; }

    // Open synchronously during the tap so popup blockers allow the review destination.
    const reviewTab = window.open("about:blank", "_blank");
    const copyPromise = navigator.clipboard?.writeText(message).then(() => true).catch(() => false) || Promise.resolve(false);
    setIsSubmitting(true);
    try {
      const copyStatus = await copyPromise;
      const result = await apiRequest(`/public/google-review/${encodeURIComponent(publicCode)}/feedback`, {
        method: "POST",
        body: { rating, feedback: message, trackingId, copyStatus: copyStatus ? "success" : "failed" },
      });
      const googleReviewUrl = result.data.googleReviewUrl;
      let googleOpened = false;
      try {
        const destination = new URL(googleReviewUrl);
        if (reviewTab && !reviewTab.closed && ["https:", "http:"].includes(destination.protocol)) {
          reviewTab.location.href = destination.href;
          googleOpened = true;
          try { reviewTab.opener = null; } catch { /* Some browsers prevent opener changes after navigation. */ }
        }
      } catch {
        if (reviewTab && !reviewTab.closed) reviewTab.close();
      }
      navigate("/thank-you", {
        replace: true,
        state: {
          businessName: result.data.businessName,
          feedback: result.data.feedback,
          googleReviewUrl,
          googleOpened,
          copied: copyStatus,
        },
      });
    } catch (requestError) {
      if (reviewTab && !reviewTab.closed) reviewTab.close();
      if (requestError.message?.toLowerCase().includes("subscription has ended")) setSubscriptionEnded(true);
      else setError(requestError.message || "We couldn’t save your feedback. Please try again.");
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <main className="public-review"><section className="public-review__card public-review__card--loading">Loading feedback form…</section></main>;
  if (subscriptionEnded) return <main className="public-review"><section className="public-review__card public-review__ended"><div className="public-review__brand">ReviewMyProfile <span>· Card status</span></div><div className="public-review__ended-icon" aria-hidden="true">i</div><p className="public-review__eyebrow">CARD TEMPORARILY UNAVAILABLE</p><h1>This review card is no longer active.</h1><p className="public-review__intro">The business’s ReviewMyProfile subscription has ended, so this QR/NFC card can’t open the feedback form right now. Please contact the business directly.</p><Link className="public-review__home" to="/">Go to ReviewMyProfile</Link></section></main>;
  if (!business) return <main className="public-review"><section className="public-review__card"><div className="public-review__brand">ReviewMyProfile</div><h1>This card isn’t available</h1><p>{error || "Please ask the business for help."}</p><Link className="public-review__home" to="/">Go to ReviewMyProfile</Link></section></main>;

  return (
    <main className="public-review">
      <section className="public-review__card" aria-labelledby="feedback-title">
        <div className="public-review__brand">ReviewMyProfile <span>· {source === "nfc" ? "NFC tap" : "QR scan"}</span></div>
        <div className="public-review__business">
          {business.logo ? <img src={apiAssetUrl(business.logo)} alt={`${business.name} logo`} /> : <div className="public-review__monogram">{business.name?.slice(0, 1)?.toUpperCase()}</div>}
          <div><p>{business.category || "We value your visit"}</p><h1>{business.name}</h1></div>
        </div>
        <p className="public-review__intro">How was your experience? Your feedback helps this business serve you better.</p>
        {error && <p className="public-review__error" role="alert">{error}</p>}
        <form onSubmit={handleSubmit}>
          <fieldset className="public-review__rating">
            <legend>Your rating</legend>
            <div role="radiogroup" aria-label="Choose a star rating">
              {[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} role="radio" aria-checked={rating === value} aria-label={`${value} ${value === 1 ? "star" : "stars"}`} onClick={() => setRating(value)} className={value <= rating ? "is-active" : ""}>★</button>)}
            </div>
            <small>{rating ? ["Poor", "Fair", "Good", "Very good", "Excellent"][rating - 1] : "Tap a star to rate"}</small>
          </fieldset>
          <label className="public-review__message"><span>Tell us about it</span><textarea value={feedback} onChange={(event) => setFeedback(event.target.value)} maxLength={2000} minLength={3} rows={5} placeholder="What did you enjoy? What could be better?" required /></label>
          <p className="public-review__privacy">Your private feedback is saved for the business. You can choose whether to post a review on Google next.</p>
          <button className="public-review__submit" type="submit" disabled={isSubmitting || !trackingId}>{isSubmitting ? "Saving your feedback…" : "Save & continue to Google"}<span>→</span></button>
        </form>
        <footer>Powered by <b>ReviewMyProfile</b></footer>
      </section>
    </main>
  );
}
