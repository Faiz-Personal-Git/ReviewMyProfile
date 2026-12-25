import { useState } from "react";
import { apiRequest } from "../../api/client.js";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import TurnstileWidget from "../../components/TurnstileWidget.jsx";
import PhoneNumberInput from "../../components/common/PhoneNumberInput.jsx";
import "./PublicProfileContactForm.css";

const emptyFields = { name: "", phone: "", phoneCountryCode: "+91", email: "", message: "" };

export default function PublicProfileContactForm({ slug, profileName = "this profile" }) {
  const [fields, setFields] = useState(emptyFields);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    setFields((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    const lead = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]));
    if (!lead.name || !lead.phone || !lead.email || !lead.message) {
      notifyError("Please complete all contact form fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
      notifyError("Enter a valid email address.");
      return;
    }
    if (!captchaToken) {
      notifyError("Please complete the human verification check.");
      return;
    }

    setSubmitting(true);
    try {
      const tagParam = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("tag") || "" : "";
      const result = await apiRequest(`/public/digital-profile/${encodeURIComponent(slug)}/lead`, {
        method: "POST",
        body: { ...lead, eventTag: tagParam, turnstileToken: captchaToken },
      });
      notifySuccess(result.message || "Thanks — your message has been sent.");
      setFields(emptyFields);
      setCaptchaToken("");
      setCaptchaReset((key) => key + 1);
    } catch {
      // apiRequest already displays the shared error notification.
      setCaptchaToken("");
      setCaptchaReset((key) => key + 1);
    } finally {
      setSubmitting(false);
    }
  }

  const fieldId = `profile-contact-${slug.replace(/[^a-z0-9-]/gi, "-")}`;

  return (
    <section className="pdp-section pdp-contact-form-section" aria-labelledby={`${fieldId}-title`}>
      <div className="pdp-contact-form-heading">
        <span className="lead-popup-eyebrow">CONTACT</span>
        <h2 id={`${fieldId}-title`}>Get in touch with {profileName}</h2>
        <p>Send a message directly to this profile.</p>
      </div>
      <form className="pdp-contact-form" noValidate onSubmit={submit}>
        <label htmlFor={`${fieldId}-name`}>Name
          <input id={`${fieldId}-name`} name="name" autoComplete="name" maxLength={120} value={fields.name} onChange={updateField} required disabled={submitting} />
        </label>
        <label htmlFor={`${fieldId}-phone`}>Phone
          <PhoneNumberInput id={`${fieldId}-phone`} value={fields.phone} countryCode={fields.phoneCountryCode} onValueChange={(phone) => setFields((current) => ({ ...current, phone }))} onCountryCodeChange={(phoneCountryCode) => setFields((current) => ({ ...current, phoneCountryCode }))} autoComplete="tel-national" required disabled={submitting} />
        </label>
        <label htmlFor={`${fieldId}-email`}>Email
          <input id={`${fieldId}-email`} name="email" type="email" autoComplete="email" maxLength={254} value={fields.email} onChange={updateField} required disabled={submitting} />
        </label>
        <label className="pdp-contact-form__message" htmlFor={`${fieldId}-message`}>Message
          <textarea id={`${fieldId}-message`} name="message" rows={4} maxLength={2000} value={fields.message} onChange={updateField} required disabled={submitting} />
        </label>
        <TurnstileWidget key={captchaReset} onToken={setCaptchaToken} resetKey={captchaReset} />
        <button className="lead-popup-primary" type="submit" disabled={submitting || !captchaToken}>
          {submitting ? "Sending…" : "Send message"}
        </button>
      </form>
    </section>
  );
}
