import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client.js";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import "./LeadCapturePopup.css";

const emptyLead = { name: "", phone: "", email: "", message: "" };

export default function LeadCapturePopup({ slug, profileName }) {
  const [step, setStep] = useState("waiting");
  const [lead, setLead] = useState(emptyLead);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (step !== "waiting") return undefined;
    const timer = window.setTimeout(() => setStep("intro"), 10_000);
    return () => window.clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    if (step === "closed" || step === "waiting") return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) setStep("closed");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step, submitting]);

  async function submitLead(event) {
    event.preventDefault();
    const normalizedLead = Object.fromEntries(Object.entries(lead).map(([key, value]) => [key, value.trim()]));
    if (!normalizedLead.name || !normalizedLead.phone || !normalizedLead.email || !normalizedLead.message) {
      notifyError("Enter your name, phone, email, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedLead.email)) {
      notifyError("Enter a valid email address.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await apiRequest(`/public/digital-profile/${encodeURIComponent(slug)}/lead`, {
        method: "POST",
        body: normalizedLead,
      });
      notifySuccess(result.message || "Thanks! Your details have been sent.");
      setLead(emptyLead);
    } catch (error) {
      notifyError(error.message || "We could not send your details. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "closed" || step === "waiting") return null;

  return (
    <div className="lead-popup-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) setStep("closed"); }}>
      <section className="lead-popup" role="dialog" aria-modal="true" aria-labelledby="lead-popup-title">
        <button className="lead-popup-close" type="button" aria-label="Close" disabled={submitting} onClick={() => setStep("closed")}>×</button>
        {step === "intro" ? (
          <>
            <span className="lead-popup-eyebrow">Let’s connect</span>
            <h2 id="lead-popup-title">Interested in {profileName}?</h2>
            <p>Share your details and a message. {profileName} can get back to you directly.</p>
            <button className="lead-popup-primary" type="button" onClick={() => setStep("form")}>Send an enquiry</button>
            <button className="lead-popup-dismiss" type="button" onClick={() => setStep("closed")}>Maybe later</button>
          </>
        ) : (
          <>
            <span className="lead-popup-eyebrow">Your enquiry</span>
            <h2 id="lead-popup-title">Get in touch</h2>
            <form className="lead-popup-form" noValidate onSubmit={submitLead}>
              <label>Name<input autoFocus required maxLength={120} autoComplete="name" value={lead.name} onChange={(event) => setLead({ ...lead, name: event.target.value })} /></label>
              <label>Phone<input required type="tel" maxLength={30} autoComplete="tel" value={lead.phone} onChange={(event) => setLead({ ...lead, phone: event.target.value })} /></label>
              <label>Email<input required type="email" maxLength={254} autoComplete="email" value={lead.email} onChange={(event) => setLead({ ...lead, email: event.target.value })} /></label>
              <label>Message<textarea required maxLength={2000} rows={3} value={lead.message} onChange={(event) => setLead({ ...lead, message: event.target.value })} /></label>
              <button className="lead-popup-primary" type="submit" disabled={submitting}>{submitting ? "Sending…" : "Submit enquiry"}</button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
