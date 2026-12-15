import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, UserRound, Package, Truck, Check, MessageCircle, RefreshCw, Smartphone, ShieldCheck, BriefcaseBusiness } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./Physiotherapists.css";

const ASSET = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const images = {
  hero: `${ASSET}1785409554664-hero.heroimage.webp`,
  clinic: `${ASSET}1785409045535-usecasescenarios.cards.webp`,
  referral: `${ASSET}1785409931483-uc-referral.webp`,
  homeVisit: `${ASSET}1785409911487-uc-home-visit.webp`,
  pvc: `${ASSET}1785585282771-chatgpt-image-aug-1-2026-05_22_42-pm-1-.webp`,
  metal: `${ASSET}1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp`,
  wooden: `${ASSET}1784199692470-product-images-1-1-.webp`,
  profile: `${ASSET}1781950482880-digital-business-card-with-qr-at-its-core-.webp`
};

const products = [
  { name: "PVC NFC Business Card", price: "₹999", oldPrice: "₹1,299", saving: "₹300", image: images.pvc, href: "/products/pvc-nfc-business-card", label: "BESTSELLER" },
  { name: "Metal NFC Business Card", price: "₹1,999", oldPrice: "₹2,499", saving: "₹500", image: images.metal, href: "/products/metal-nfc-business-card", label: "PREMIUM" },
  { name: "Wooden NFC Business Card", price: "₹1,299", oldPrice: "₹1,799", saving: "₹500", image: images.wooden, href: "/products/wooden-nfc-business-card", label: "ECO-FRIENDLY" }
];

const benefits = [
  { title: "Keep the next session easy to book", text: "Give patients a direct route to your WhatsApp so they can confirm, reschedule or ask a quick question without searching for your number." },
  { title: "Show clinic and home-visit details", text: "Keep your clinic address, timings and home-visit areas together in one patient-friendly profile." },
  { title: "Make your specialities clear", text: "List sports rehabilitation, post-surgical recovery, orthopaedic, neurological or geriatric services for patients and referrers." },
  { title: "Keep every shared detail current", text: "Update your clinic, timings or contact number once. Your card and saved profile reflect the latest details." }
];

const features = [
  ["01", "NFC tap + QR share", "Newer phones tap; older phones scan. Both open the same profile in the phone browser."],
  ["02", "WhatsApp session booking", "Patients can confirm slots, reschedule and ask quick recovery questions with one tap."],
  ["03", "Clinic + home-visit details", "Show your clinic address, timings and home-visit areas together in one place."],
  ["04", "Specialities & services listed", "Make your treatment focus clear, from sports rehab and orthopaedics to neuro and geriatric care."],
  ["05", "Always-current details", "Update your clinic, timings or number once without reprinting the physical card."],
  ["06", "Tap & click analytics", "See how many patients and referrers opened your profile and interacted with it."]
];

const useCases = [
  { tag: "AT THE CLINIC", title: "First consult & session plans", text: "A new patient taps your card after the assessment. Clinic details, timings and WhatsApp are saved before they leave, making the next session easier to arrange.", image: images.clinic },
  { tag: "REFERRALS", title: "Doctor & hospital referrals", text: "Orthopaedic surgeons and physicians can forward your profile link with your specialities visible, so referred patients know how to reach you.", image: images.referral },
  { tag: "HOME VISITS", title: "Home visits & family bookings", text: "After a home session, a patient or family member can save your details and book future visits through one WhatsApp message.", image: images.homeVisit }
];

const comparisonFeatures = [
  { name: "One-tap NFC sharing", values: ["yes", "no", "no", "partial"] },
  { name: "QR sharing", values: ["yes", "no", "yes", "yes"] },
  { name: "Save to phone contacts", values: ["yes", "no", "partial", "partial"] },
  { name: "One-tap WhatsApp booking", values: ["yes", "no", "partial", "partial"] },
  { name: "Live tap analytics", values: ["yes", "no", "partial", "yes"] },
  { name: "Update without reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "Multi-language support", values: ["yes", "no", "partial", "partial"] },
  { name: "One-time price option", values: ["yes", "no", "partial", "partial"] }
];

const faqs = [
  ["What is the best digital visiting card for physiotherapists in India?", "Look for an NFC + QR card connected to a patient-friendly profile with clinic and home-visit details, specialities, one-tap WhatsApp booking and Save Contact. The card offer described here includes a one-time card price and 7 years of Pro."],
  ["Will a digital card help patients complete their treatment plan?", "It makes rebooking easier. When your WhatsApp and timings are one tap away on a saved profile, patients can confirm the next session without searching for your contact details."],
  ["Do patients need an app?", "No. A patient taps the NFC card or scans the QR code and your profile opens in their phone browser, with Save Contact, Call and WhatsApp options ready."],
  ["What happens if my clinic or timings change?", "Update your clinic address, timings or number in your dashboard. Your card and shared profile show the updated information without reprinting."],
  ["Which card suits a physiotherapist — PVC or metal?", "PVC is a practical everyday option for clinic reception and home visits. A metal card can suit meetings with hospitals, doctors and corporate partners."],
  ["Is there a free plan before I buy a card?", "Yes. The source page offers a free digital profile with QR and link sharing. The physical NFC card is an optional one-time purchase and includes 7 years of Pro."],
  ["Can my profile be shown in Hindi or my patient's language?", "Yes. Profiles support multiple languages, helping patients and family members understand your services in a language they are comfortable with."],
  ["Do I get a physiotherapist visiting card design with it?", "The physical card is personalised with your name, qualification and clinic branding. The profile behind it can continue to hold editable clinic details and consulting hours."]
];

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setStarted(true);
    }, { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return undefined;
    const duration = 1800;
    const startTime = performance.now();
    let frameId;
    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounts([Math.round(1000 * eased), Math.round(750 * eased), Math.round(7 * eased)]);
      if (progress < 1) frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [started]);

  const milestones = [
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Profiles created" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Cards delivered" },
    { icon: Truck, value: `${counts[2]}–10`, label: "Days to deliver" }
  ];

  return (
    <section className={`rp-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="rp-traction__container">
        <div className="rp-traction__heading"><span className="rp-eyebrow">OUR JOURNEY SO FAR</span><h2>Early Traction</h2><p>Small steps. Meaningful connections.</p></div>
        <div className="rp-traction__timeline">
          {milestones.map(({ icon: Icon, value, label }, index) => (
            <article className={`rp-traction__item rp-traction__item--${index + 1}`} key={label}>
              <div className="rp-traction__icon"><Icon size={23} strokeWidth={1.8} /></div>
              <strong>{value}</strong><h3>{label}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="rp-compare-check" aria-label="Included">✓</span>;
  if (value === "partial") return <span className="rp-compare-partial">Partially</span>;
  return <span className="rp-compare-cross" aria-label="Not included">×</span>;
}

function WhyBlinq() {
  return (
    <section className="rp-why">
      <div className="rp-why__container">
        <div className="rp-why__heading">
          <span className="rp-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>A paper card carries a name and number. Blinq connects your introduction to a live professional profile that clients can save, revisit and reach.</p>
        </div>
        <div className="rp-compare-wrap">
          <table className="rp-compare">
            <thead><tr><th>Capability</th><th className="rp-compare-featured"><span className="rp-compare-brand">◉ Blinq</span><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Link-in-Bio<small>Linktree etc.</small></th><th>Other NFC Apps<small>Digital cards</small></th></tr></thead>
            <tbody>{comparisonFeatures.map((feature) => (
              <tr key={feature.name}><td>{feature.name}</td>{feature.values.map((value, index) => <td key={`${feature.name}-${index}`} className={index === 0 ? "rp-compare-featured" : ""}><ComparisonValue value={value} /></td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function ProductGrid() {
  return (
    <section className="rp-physiotherapists-products">
      <div className="rp-physiotherapists-container">
        <div className="rp-physiotherapists-section-head">
          <div><span className="rp-eyebrow">NFC CARDS FOR PHYSIOTHERAPISTS</span><h2>Choose the card for <em>your clinic.</em></h2><p>Every card comes with your digital profile, 7 years of Pro and a GST invoice.</p></div>
          <span className="rp-physiotherapists-count">03 CARDS</span>
        </div>
        <div className="rp-physiotherapists-product-grid">
          {products.map((product) => (
            <article className="rp-physiotherapists-product" key={product.name}>
              <Link className="rp-physiotherapists-product-image" to={product.href}><img src={product.image} alt={product.name} loading="lazy" /><span>{product.label} <ArrowUpRight size={13} /></span></Link>
              <div className="rp-physiotherapists-product-info"><h3><Link to={product.href}>{product.name}</Link></h3><div className="rp-physiotherapists-price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div><small>Save {product.saving}</small></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Physiotherapists() {
  return (
    <>
      <SEO title="Digital Visiting Card for Physiotherapists | Blinq" description="An NFC and QR visiting card for physiotherapists with clinic and home-visit details, specialities, WhatsApp booking and Save Contact." path="/digital-visiting-card-for-physiotherapists" image={images.hero} />
      <main className="rp-home rp-physiotherapists">
        <section className="rp-hero rp-physiotherapists-hero">
          <div className="rp-hero__copy">
            <div className="rp-eyebrow"><span className="rp-eyebrow__dot" /> DIGITAL IDENTITY FOR PHYSIOTHERAPISTS</div>
            <h1>The visiting card patients keep between <em>sessions.</em></h1>
            <p>An NFC + QR digital visiting card that keeps your clinic details, home-visit availability and specialities together. Patients tap or scan to save your contact and book the next session on WhatsApp.</p>
            <div className="rp-hero__actions"><Link to="/products" className="rp-button rp-button--dark">Explore NFC cards <ArrowRight size={16} /></Link><a className="rp-button rp-button--outline" href="#physio-features">Explore features</a></div>
            <div className="rp-hero__footnote"><BriefcaseBusiness size={15} /> BUILT FOR CLINICS · HOME VISITS · REFERRALS</div>
            <div className="rp-physiotherapists-pills"><span><Check size={13} /> NFC tap + QR</span><span><Check size={13} /> WhatsApp bookings</span><span><Check size={13} /> Clinic + home visits</span><span><Check size={13} /> Multi-language profile</span></div>
          </div>
          <div className="rp-hero__visual"><img src={images.hero} alt="Physiotherapist sharing a digital visiting card with a patient at a clinic" loading="eager" fetchPriority="high" /><div className="rp-hero__image-note"><span>FOR PHYSIOTHERAPISTS & REHAB CLINICS</span><b>Keep recovery connected.</b></div></div>
        </section>

        <section className="rp-intro-strip"><div><span className="rp-eyebrow">BUILT FOR PATIENT CARE</span><p>Recovery is a course of sessions.<br /><em>Keep every next step easy to book.</em></p></div><div className="rp-intro-strip__right"><span>01</span><i /><span>02</span><i /><span>03</span><small>TAP · SAVE · REBOOK</small></div></section>

        <section className="rp-physiotherapists-why"><div className="rp-physiotherapists-container"><div className="rp-physiotherapists-why-grid"><div className="rp-physiotherapists-why-copy"><span className="rp-eyebrow">WHY A DIGITAL CARD FOR PHYSIOTHERAPISTS</span><h2>Keep patients connected through the <em>whole recovery plan.</em></h2><p>Patients often need several sessions, not a single appointment. Make it easy to find your clinic, check home-visit availability and reach you to book the next session.</p><div className="rp-physiotherapists-benefits">{benefits.map((item) => <article className="rp-physiotherapists-benefit" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div><img src={images.profile} alt="Digital profile with QR code and contact options" loading="lazy" /></div></div></section>

        <section className="rp-physiotherapists-features" id="physio-features"><div className="rp-physiotherapists-container"><span className="rp-eyebrow">BUILT FOR PATIENT CARE</span><h2>What a digital business card for physiotherapists <em>includes.</em></h2><p className="rp-section-description">Everything a physio needs to keep patients and referrers connected through the recovery plan.</p><div className="rp-physiotherapists-feature-grid">{features.map(([number, title, text]) => <article className="rp-physiotherapists-feature" key={number}><span>{number} / FEATURE</span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>

        <section className="rp-physiotherapists-uses"><div className="rp-physiotherapists-container"><span className="rp-eyebrow">WHERE YOU'LL USE IT</span><h2>Where physiotherapists use Blinq <em>every day.</em></h2><p className="rp-section-description">From the first assessment to doctor referrals and home visits.</p><div className="rp-physiotherapists-use-grid">{useCases.map((item) => <article className="rp-physiotherapists-use-card" key={item.tag}><img src={item.image} alt={item.title} loading="lazy" /><div><small>{item.tag}</small><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div></div></section>

        <ProductGrid />
        <EarlyTraction />
        <WhyBlinq />

        <section className="rp-physiotherapists-faq"><div className="rp-physiotherapists-container"><div className="rp-physiotherapists-faq-heading"><span className="rp-eyebrow">QUESTIONS, ANSWERED</span><h2>Physiotherapist visiting card <em>FAQs.</em></h2><p>What physios ask before switching from paper.</p></div><div className="rp-physiotherapists-faq-list">{faqs.map(([question, answer], index) => <details className="rp-physiotherapists-faq-item" key={question} open={index === 0}><summary><span className="rp-physiotherapists-faq-question">{question}</span><span className="rp-physiotherapists-faq-arrow" aria-hidden="true">⌄</span></summary><p>{answer}</p></details>)}</div></div></section>

        <section className="rp-physiotherapists-more"><div className="rp-physiotherapists-container"><span className="rp-eyebrow">EXPLORE MORE</span><h2>More for healthcare <em>professionals.</em></h2><div className="rp-physiotherapists-more-links"><Link to="/professionals-profile">Digital Business Card for Professionals <ArrowRight size={15} /></Link><Link to="/products">NFC Business Cards <ArrowRight size={15} /></Link><Link to="/google-review-cards">Google Review Cards <ArrowRight size={15} /></Link></div></div></section>

        <section className="rp-physiotherapists-cta"><span className="rp-eyebrow">KEEP EVERY PATIENT BOOKED THROUGH RECOVERY</span><h2>Your clinic, home visits and WhatsApp — one tap away.</h2><p>Give patients, families and referring doctors one simple way to find your services and reach you. Start with a free profile or choose a physical NFC card.</p><Link to="/products" className="rp-button">Explore Blinq cards <ArrowRight size={16} /></Link><small>One-time card price · 7 years of Pro included · free forever plan · GST invoice</small></section>
      </main>
    </>
  );
}
