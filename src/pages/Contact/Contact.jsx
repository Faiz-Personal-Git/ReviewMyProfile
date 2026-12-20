import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CircleHelp,
  Mail,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import PhoneNumberInput from "../../components/common/PhoneNumberInput.jsx";
import DirectoryCardGrid from "../../components/common/DirectoryCardGrid.jsx";
import TurnstileWidget from "../../components/TurnstileWidget.jsx";
import SEO from "../../components/common/SEO.jsx";
import "./Contact.css";

const emptyFields = { name: "", email: "", phone: "", phoneCountryCode: "+91", message: "" };
const contactEmail = "hello@blinq.com";

const pageSections = [
  ["contact-help", "How we can help"],
  ["contact-orders", "Orders & products"],
  ["contact-account", "Account & privacy"],
  ["contact-business", "Business enquiries"],
  ["contact-form", "Send a message"],
];

export default function Contact({ embedded = false }) {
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
    if (!lead.name || !lead.email || !lead.phone || !lead.message) {
      notifyError("Please complete every field before sending your message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
      notifyError("Enter a valid email address.");
      return;
    }
    if (!/^\d{4,15}$/.test(lead.phone.replace(/\D/g, ""))) {
      notifyError("Enter a valid phone number.");
      return;
    }
    if (!captchaToken) {
      notifyError("Please complete the human verification check.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiRequest("/contact/submit", { method: "POST", body: { ...lead, turnstileToken: captchaToken } });
      notifySuccess(result.message || "Thanks for contacting Blinq. We’ll get back to you soon.");
      setFields(emptyFields);
      setCaptchaToken("");
      setCaptchaReset((current) => current + 1);
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Your message could not be sent. Please try again.");
      setCaptchaToken("");
      setCaptchaReset((current) => current + 1);
    } finally { setSubmitting(false); }
  }

  const PageContainer = embedded ? "section" : "main";

  const contactForm = (
    <section className="blinq-contact-page__card" id={embedded ? undefined : "contact-form"} aria-labelledby="blinq-contact-title">
      <header>
        <span>YOUR MESSAGE GOES TO OUR TEAM</span>
        <h2 id="blinq-contact-title">Send us a message</h2>
        <p>Share a few details and we’ll get back to you.</p>
      </header>
      <form onSubmit={submit} noValidate>
        <label className="blinq-contact-page__field" htmlFor="contact-name">Name<input id="contact-name" name="name" autoComplete="name" maxLength={120} value={fields.name} onChange={updateField} disabled={submitting} required placeholder="Your full name" /></label>
        <label className="blinq-contact-page__field" htmlFor="contact-email">Email<input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} value={fields.email} onChange={updateField} disabled={submitting} required placeholder="you@example.com" /></label>
        <div className="blinq-contact-page__field blinq-contact-page__field--wide"><label htmlFor="contact-phone">Phone</label><PhoneNumberInput id="contact-phone" value={fields.phone} countryCode={fields.phoneCountryCode} onValueChange={(phone) => setFields((current) => ({ ...current, phone }))} onCountryCodeChange={(phoneCountryCode) => setFields((current) => ({ ...current, phoneCountryCode }))} required disabled={submitting} autoComplete="tel-national" placeholder="Enter your phone number" /></div>
        <label className="blinq-contact-page__field blinq-contact-page__field--wide" htmlFor="contact-message">How can we help?<textarea id="contact-message" name="message" rows={5} maxLength={3000} value={fields.message} onChange={updateField} disabled={submitting} required placeholder="Tell us what you need help with. For an order question, include your order number." /></label>
        <div className="blinq-contact-page__captcha"><TurnstileWidget key={captchaReset} onToken={setCaptchaToken} resetKey={captchaReset} /></div>
        <button className="blinq-contact-page__submit" type="submit" disabled={submitting || !captchaToken}>{submitting ? "Sending message…" : "Send message"}<ArrowUpRight size={17} /></button>
        <p className="blinq-contact-page__form-note">Your details are used to respond to this enquiry.</p>
      </form>
    </section>
  );

  return (
    <PageContainer id={embedded ? "contact" : undefined} className={`blinq-contact-page${embedded ? " blinq-contact-page--embedded" : ""}`}>
      {!embedded && <SEO title="Contact Blinq" description="Contact the Blinq team for help choosing cards, profiles or safety tags." path="/contact" />}

      {embedded ? (
        <div className="blinq-contact-page__wrap">
          <div className="blinq-contact-page__intro">
            <span className="blinq-contact-page__eyebrow">WE’RE HERE TO HELP</span>
            <h2>Let’s make your next connection <em>count.</em></h2>
            <p>Tell us what you need. Our team will review your message and get back to you.</p>
            <div className="blinq-contact-page__direct">
              <a href={`mailto:${contactEmail}`}><Mail size={17} /><span><small>EMAIL US</small><b>{contactEmail}</b></span><ArrowUpRight size={15} /></a>
              <div><MessageCircle size={17} /><span><small>WHAT TO EXPECT</small><b>A personal reply from our team</b></span></div>
            </div>
          </div>
          {contactForm}
        </div>
      ) : (
        <>
          <section className="blinq-contact-page__hero">
            <div className="blinq-contact-page__hero-copy">
              <span className="blinq-contact-page__eyebrow"><i /> CONTACT THE BLINQ TEAM</span>
              <h1>Let’s get you to the <em>right answer.</em></h1>
              <p>Questions about an order, a product, or setting up your profile? Tell us what you need and our team will help you take the next step.</p>
              <div className="blinq-contact-page__hero-actions">
                <a href="#contact-form" className="blinq-contact-page__primary-link">Send a message <ArrowRight size={16} /></a>
                <a href={`mailto:${contactEmail}`} className="blinq-contact-page__secondary-link"><Mail size={16} /> Email us directly</a>
              </div>
              <div className="blinq-contact-page__hero-note"><span /> A real person from our team will read your message.</div>
            </div>
            <div className="blinq-contact-page__hero-visual">
              <img src="https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782903489276-legalcontact.webp" alt="Blinq products and digital profile support" fetchPriority="high" />
              <div className="blinq-contact-page__visual-stamp"><MessageCircle size={18} /><span>HERE TO HELP<small>One message starts the conversation.</small></span></div>
              <span className="blinq-contact-page__visual-index">01 / LET’S CONNECT</span>
            </div>
          </section>

          <nav className="blinq-contact-page__contents" aria-label="On this page">
            <span>ON THIS PAGE</span>
            {pageSections.map(([id, title], index) => <a href={`#${id}`} key={id}><small>0{index + 1}</small>{title}<ArrowUpRight size={14} /></a>)}
          </nav>

          <div className="blinq-contact-page__body">
            <div className="blinq-contact-page__information">
              <section className="blinq-contact-page__info-section" id="contact-help">
                <span className="blinq-contact-page__number">01</span>
                <div><span className="blinq-contact-page__eyebrow">GET IN TOUCH</span><h2>What can we help you <em>with?</em></h2><p>Use the form or email us directly. A little context helps us route your question to the right person, so you can get a useful answer without extra back and forth.</p></div>
              </section>

              <section className="blinq-contact-page__info-section" id="contact-orders">
                <span className="blinq-contact-page__number">02</span>
                <div className="blinq-contact-page__info-copy"><span className="blinq-contact-page__eyebrow">CUSTOMER SUPPORT</span><h2>Orders, products <em>& delivery.</em></h2><p>Need help choosing a card, checking an order, or understanding how a profile works? Include your order number when you write about an existing purchase.</p>
                  <div className="blinq-contact-page__topic-grid">
                    <article><span><PackageCheck size={17} /></span><h3>Order help</h3><p>Order status, shipping, or a purchase question.</p></article>
                    <article><span><ShoppingBag size={17} /></span><h3>Product advice</h3><p>Find a card or tag that fits what you need.</p></article>
                  </div>
                </div>
              </section>

              <section className="blinq-contact-page__info-section" id="contact-account">
                <span className="blinq-contact-page__number">03</span>
                <div><span className="blinq-contact-page__eyebrow">ACCOUNT & PRIVACY</span><h2>Your profile, your <em>information.</em></h2><p>For help with your Blinq profile or a question about your personal information, email us from the address linked to your account when possible. We may ask you to verify the account before making changes.</p><a className="blinq-contact-page__text-link" href={`mailto:${contactEmail}?subject=${encodeURIComponent("Blinq account or privacy request")}`}>Contact us about an account or privacy request <ArrowUpRight size={15} /></a></div>
              </section>

              <section className="blinq-contact-page__info-section" id="contact-business">
                <span className="blinq-contact-page__number">04</span>
                <div><span className="blinq-contact-page__eyebrow">BUSINESS & TEAMS</span><h2>Planning something <em>for your team?</em></h2><p>Tell us about bulk cards, multiple locations, team profiles, or a business partnership. Share the quantity and what you’re looking to set up so we can point you in the right direction.</p><a className="blinq-contact-page__text-link" href={`mailto:${contactEmail}?subject=${encodeURIComponent("Blinq business enquiry")}`}><BriefcaseBusiness size={15} /> Talk to us about a business enquiry <ArrowUpRight size={15} /></a></div>
              </section>

              <section className="blinq-contact-page__email-card">
                <span className="blinq-contact-page__email-icon"><Mail size={18} /></span>
                <div><span className="blinq-contact-page__eyebrow">DIRECT EMAIL</span><h2>Prefer to write to us?</h2><p>Send your question to our support inbox.</p></div>
                <a href={`mailto:${contactEmail}`}>{contactEmail}<ArrowUpRight size={15} /></a>
              </section>

            </div>

            <aside className="blinq-contact-page__form-column">
              {contactForm}
              <div className="blinq-contact-page__privacy-note"><ShieldCheck size={17} /><p><strong>A note about your details</strong><br />We use the information in your message to respond to your enquiry.</p></div>
            </aside>
          </div>
          <DirectoryCardGrid
            eyebrow="KEEP EXPLORING"
            title="Already know what you need?"
            className="blinq-contact-page__directory"
            items={[
              { title: "Browse products", description: "Shop Blinq cards and safety tags.", href: "/products", icon: ShoppingBag },
              { title: "Explore collections", description: "Find a range for your needs.", href: "/collections", icon: CircleHelp },
              { title: "Sign in to your account", description: "Manage your profile and orders.", href: "/signin", icon: UserRound },
            ]}
          />
        </>
      )}
    </PageContainer>
  );
}
