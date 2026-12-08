import { useNotificationMessage } from '../../../common/notifications.js';
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./PublicFeedbackPage.css";

export default function ThankYouPage() {
  const { state } = useLocation();
  const [copied, setCopied] = useState(Boolean(state?.copied));
  const [copyError, setCopyError] = useNotificationMessage('error');

  async function copyFeedback() {
    if (!state?.feedback) return;
    try {
      await navigator.clipboard.writeText(state.feedback);
      setCopied(true);
      setCopyError("");
    } catch {
      setCopyError("Copy wasn’t available here. Select and copy the feedback text below.");
    }
  }

  return (
    <main className="public-review">
      <section className="public-review__card public-review__thanks">
        <div className="public-review__brand">Blinq</div>
        <div className="public-review__thanks-icon">✓</div>
        <p className="public-review__eyebrow">FEEDBACK SAVED</p>
        <h1>Thank you{state?.businessName ? ` for sharing your experience with ${state.businessName}` : " for your feedback"}.</h1>
        <p className="public-review__intro">{state?.rating > 0 && state.rating < 3 ? "Your feedback has been shared privately with the business." : state?.googleOpened ? "Google Reviews opened in another tab. After you post your review there, come back to this tab." : "Your feedback has been saved. You can still share it as a Google review."}</p>
        {state?.feedback && <div className="public-review__copied"><div><b>{copied ? "Your feedback is copied" : "Copy your feedback"}</b><p>{state.feedback}</p></div><button type="button" onClick={copyFeedback}>{copied ? "Copy again" : "Copy"}</button></div>}
        {copyError && <p className="public-review__error">{copyError}</p>}
        {state?.googleReviewUrl && <a className="public-review__submit public-review__google-link" href={state.googleReviewUrl} target="_blank" rel="noreferrer">Open Google Reviews<span>↗</span></a>}
        <Link className="public-review__home" to="/">Done</Link>
        <footer>Powered by <b>Blinq</b></footer>
      </section>
    </main>
  );
}
