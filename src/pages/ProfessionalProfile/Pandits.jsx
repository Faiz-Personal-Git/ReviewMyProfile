import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, UserRound, Package, Truck, Check, BriefcaseBusiness } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./Pandits.css";

const ASSET = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";
const images = {
  hero: `${ASSET}1786340196658-pandit-hero.webp`,
  multiFeature: `${ASSET}1786342301022-pandit-multifeat.webp`,
  afterPooja: `${ASSET}1786341541315-pandit-use1.webp`,
  festival: `${ASSET}1786341845678-pandit-use2.webp`,
  referrals: `${ASSET}1786342045744-pandit-use3.webp`,
  pvc: `${ASSET}1785585282771-chatgpt-image-aug-1-2026-05_22_42-pm-1-.webp`,
  wooden: `${ASSET}1784199692470-product-images-1-1-.webp`,
  metal: `${ASSET}1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp`,
  profile: `${ASSET}1781950482880-digital-business-card-with-qr-at-its-core-.webp`
};

const products = [
  { name: "PVC NFC Business Card", price: "₹999", oldPrice: "₹1,299", saving: "₹300", image: images.pvc, href: "/products/pvc-nfc-business-card", label: "BESTSELLER" },
  { name: "Wooden NFC Business Card", price: "₹1,299", oldPrice: "₹1,799", saving: "₹500", image: images.wooden, href: "/products/wooden-nfc-business-card", label: "ECO-FRIENDLY" },
  { name: "Metal NFC Business Card", price: "₹1,999", oldPrice: "₹2,499", saving: "₹500", image: images.metal, href: "/products/metal-nfc-business-card", label: "PREMIUM" }
];

const benefits = [
  { title: "Keep every pooja service visible", text: "List griha pravesh, satyanarayan katha, vastu shanti, wedding muhurat and the ceremonies you perform in one easy-to-share profile." },
  { title: "Make the next booking easier", text: "Families can check your availability, confirm dates and ask about muhurat timings or samagri directly on WhatsApp." },
  { title: "Reach every generation", text: "Share by NFC tap or QR scan, and present your services in Hindi and regional languages your yajman families can read." },
  { title: "Stay connected after every function", text: "One profile link carries your name, services, travel areas and contact details when a family recommends you to relatives." }
];

const features = [
  ["01", "NFC tap + QR share", "Newer phones tap the card; older phones scan the QR. Both open your profile in the browser without an app."],
  ["02", "All your poojas, listed", "Show griha pravesh, satyanarayan katha, vastu shanti, wedding muhurat, shraddh and other services you offer."],
  ["03", "WhatsApp booking button", "Families can confirm dates, muhurat timings and samagri lists with one tap from your profile."],
  ["04", "Hindi & regional languages", "Let yajman families view your services in Hindi, Marathi or another supported regional language."],
  ["05", "Always-current details", "Change your phone number, service list or travel areas once. Every card and shared profile reflects the update."],
  ["06", "Tap & click analytics", "See how many families open your profile after a function and understand how your details are being shared."]
];

const useCases = [
  { tag: "AFTER THE POOJA", title: "Turn appreciation into the next booking", text: "When guests ask the host for panditji’s number, one tap or scan shares your services and contact details accurately — without dictating a number.", image: images.afterPooja },
  { tag: "FESTIVAL SEASON", title: "Make seasonal bookings easier to organise", text: "Families planning Ganesh Chaturthi, Navratri or Diwali can revisit your profile and confirm dates on WhatsApp ahead of the rush.", image: images.festival },
  { tag: "REFERRALS", title: "Let yajman families share your full profile", text: "A satisfied family can forward one link to relatives planning a wedding or griha pravesh. Your name travels with your services and contact details.", image: images.referrals }
];

const comparisonFeatures = [
  { name: "One-tap NFC sharing", values: ["yes", "no", "no", "partial"] },
  { name: "QR sharing", values: ["yes", "no", "yes", "yes"] },
  { name: "Save to phone contacts", values: ["yes", "no", "partial", "partial"] },
  { name: "One-tap Call & WhatsApp", values: ["yes", "no", "partial", "partial"] },
  { name: "Live tap analytics", values: ["yes", "no", "partial", "yes"] },
  { name: "Update without reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "Multi-language support", values: ["yes", "no", "partial", "partial"] },
  { name: "One-time price option", values: ["yes", "no", "partial", "partial"] }
];

const faqs = [
  ["What is the best digital visiting card for pandits in India?", "Look for an NFC + QR card connected to a profile made for pooja services: ceremonies, travel areas, Hindi and regional-language display, and one-tap WhatsApp booking. The offer described here includes a one-time card price and 7 years of Pro."],
  ["How do pandits share contact details with new families?", "A pandit can tap the card or share one profile link. The family gets the name, services, areas and WhatsApp details together, so the contact can be saved correctly in seconds."],
  ["Do families need an app to see my profile?", "No app is needed on either side. A family taps the NFC card or scans the QR and the profile opens in the phone browser with Save Contact, Call and WhatsApp buttons."],
  ["Can my profile be in Hindi or Marathi?", "Yes. The profile can display in Hindi, Marathi and other supported regional languages, helping yajman families read your services comfortably."],
  ["What happens if my number or travel area changes?", "Update your number or travel areas once in the dashboard. Every card and profile link points to the latest details, so families can still reach you."],
  ["Is there a free plan before I buy a card?", "Yes. You can start with a free profile with QR and link sharing. The physical NFC card is an optional one-time purchase with a GST invoice and includes 7 years of Pro."],
  ["Which card should a pandit choose?", "The PVC NFC card is a practical, lightweight option to carry to functions. Wooden and metal cards are also available if you prefer a different finish."],
  ["Can families book me directly from the profile?", "The profile includes Call and WhatsApp actions, so families can contact you to discuss dates, muhurat timings, availability and ceremony requirements."]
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
    <section className="rp-pandits-products">
      <div className="rp-pandits-container">
        <div className="rp-pandits-section-head"><div><span className="rp-eyebrow">NFC CARDS FOR PANDITS</span><h2>Pick the card families <em>keep.</em></h2><p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice — choose the one you will carry to every function.</p></div><span className="rp-pandits-count">03 CARDS</span></div>
        <div className="rp-pandits-product-grid">{products.map((product) => <article className="rp-pandits-product" key={product.name}><Link className="rp-pandits-product-image" to={product.href}><img src={product.image} alt={product.name} loading="lazy" /><span>{product.label} <ArrowUpRight size={13} /></span></Link><div className="rp-pandits-product-info"><h3><Link to={product.href}>{product.name}</Link></h3><div className="rp-pandits-price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div><small>Save {product.saving}</small></div></article>)}</div>
      </div>
    </section>
  );
}

export default function Pandits() {
  return (
    <>
      <SEO title="Digital Visiting Card for Pandits | Blinq" description="An NFC and QR visiting card for pandits with pooja services, regional languages and WhatsApp bookings." path="/digital-visiting-card-for-pandits" image={images.hero} />
      <main className="rp-home rp-pandits">
        <section className="rp-hero rp-pandits-hero">
          <div className="rp-hero__copy"><div className="rp-eyebrow"><span className="rp-eyebrow__dot" /> DIGITAL IDENTITY FOR PANDITS</div><h1>The pandit visiting card every yajman family <em>keeps.</em></h1><p>An NFC + QR smart card that shares your pooja services, availability and one-tap Call, WhatsApp and Save Contact — so the next family can find you when they need you.</p><div className="rp-hero__actions"><Link to="/products" className="rp-button rp-button--dark">Explore NFC cards <ArrowRight size={16} /></Link><a className="rp-button rp-button--outline" href="#pandit-features">See how it works</a></div><div className="rp-hero__footnote"><BriefcaseBusiness size={15} /> BUILT FOR PUJA · KATHA · WEDDING MUHURAT</div><div className="rp-pandits-pills"><span><Check size={13} /> NFC tap + QR</span><span><Check size={13} /> WhatsApp bookings</span><span><Check size={13} /> Hindi & regional languages</span><span><Check size={13} /> Always up to date</span></div></div>
          <div className="rp-hero__visual"><img src={images.hero} alt="Pandit performing a pooja with a smartphone" loading="eager" fetchPriority="high" /><div className="rp-hero__image-note"><span>FOR PUROHITS & PANDITS</span><b>Let every function lead to the next booking.</b></div></div>
        </section>

        <section className="rp-intro-strip"><div><span className="rp-eyebrow">BUILT FOR EVERY FUNCTION</span><p>Your blessings earn goodwill.<br /><em>Let your details stay remembered.</em></p></div><div className="rp-intro-strip__right"><span>01</span><i /><span>02</span><i /><span>03</span><small>TAP · SAVE · BOOK</small></div></section>

        <section className="rp-pandits-why"><div className="rp-pandits-container"><div className="rp-pandits-why-grid"><div className="rp-pandits-why-copy"><span className="rp-eyebrow">WHY A DIGITAL CARD FOR PANDITS</span><h2>A dictated number gets lost. <em>Your next booking shouldn't.</em></h2><p>At a function, your number may be repeated once and saved incorrectly. A live profile keeps your name, pooja services, travel areas and WhatsApp together — ready to be saved or shared.</p><div className="rp-pandits-benefits">{benefits.map((item) => <article className="rp-pandits-benefit" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div><img src={images.multiFeature} alt="Pandit sharing a digital visiting card with a yajman" loading="lazy" /></div></div></section>

        <section className="rp-pandits-features" id="pandit-features"><div className="rp-pandits-container"><span className="rp-eyebrow">BUILT FOR POOJA SERVICES</span><h2>What a digital business card for pandits <em>includes.</em></h2><p className="rp-section-description">Everything a purohit needs to be remembered, booked and referred — function after function.</p><div className="rp-pandits-feature-grid">{features.map(([number,title,text]) => <article className="rp-pandits-feature" key={number}><span>{number} / FEATURE</span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>

        <section className="rp-pandits-uses"><div className="rp-pandits-container"><span className="rp-eyebrow">WHERE YOU'LL USE IT</span><h2>Where pandits use Blinq <em>through the year.</em></h2><p className="rp-section-description">From one function to the next festival season — keep every yajman connected.</p><div className="rp-pandits-use-grid">{useCases.map((item) => <article className="rp-pandits-use-card" key={item.tag}><img src={item.image} alt={item.title} loading="lazy" /><div><small>{item.tag}</small><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div></div></section>

        <ProductGrid />
        <EarlyTraction />
        <WhyBlinq />

        <section className="rp-pandits-faq"><div className="rp-pandits-container"><div className="rp-pandits-faq-heading"><span className="rp-eyebrow">QUESTIONS, ANSWERED</span><h2>Pandit visiting card <em>FAQs.</em></h2><p>What purohits ask before going digital.</p></div><div className="rp-pandits-faq-list">{faqs.map(([question,answer],index) => <details className="rp-pandits-faq-item" key={question} open={index===0}><summary><span className="rp-pandits-faq-question">{question}</span><span className="rp-pandits-faq-arrow" aria-hidden="true">⌄</span></summary><p>{answer}</p></details>)}</div></div></section>

        <section className="rp-pandits-more"><div className="rp-pandits-container"><span className="rp-eyebrow">EXPLORE MORE</span><h2>More for independent <em>professionals.</em></h2><div className="rp-pandits-more-links"><Link to="/professionals-profile">Digital Business Card for Professionals <ArrowRight size={15} /></Link><Link to="/products">NFC Business Cards <ArrowRight size={15} /></Link><Link to="/digital-visiting-card-for-astrologers">Digital Visiting Card for Astrologers <ArrowRight size={15} /></Link></div></div></section>

        <section className="rp-pandits-cta"><span className="rp-eyebrow">BE THE PANDITJI EVERY FAMILY CAN FIND</span><h2>One tap at this function. Booked for the next.</h2><p>Give yajman families one simple way to find your services, save your details and contact you for the next ceremony.</p><Link to="/products" className="rp-button">Explore NFC cards <ArrowRight size={16} /></Link><small>One-time card price · 7 years of Pro included · free forever plan · GST invoice</small></section>
      </main>
    </>
  );
}
