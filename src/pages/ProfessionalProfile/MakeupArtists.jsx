import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, UserRound, Package, Truck, Check, BriefcaseBusiness } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./MakeupArtists.css";

const ASSET = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const images = {
  hero: `${ASSET}1785215655845-hero.webp`,
  location: `${ASSET}1785157516574-m.png`,
  trials: `${ASSET}1785216185294-uc-trials.webp`,
  referrals: `${ASSET}1785216526127-uc-referrals.webp`,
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
  { title: "Let your portfolio do the introduction", text: "Show your best bridal, party and editorial looks in one profile that clients can open while your work is still fresh in their mind." },
  { title: "Make booking effortless", text: "Give brides and their families a direct WhatsApp booking button for trial dates, wedding slots and package questions." },
  { title: "Keep packages and services current", text: "Add new looks, update packages or change your contact details once. Every shared profile reflects the latest information." },
  { title: "Turn every event into a referral", text: "Let happy clients share one link that carries your portfolio, Instagram and booking details together." }
];

const features = [
  ["01", "NFC tap + QR share", "Newer phones tap; older phones scan. Both open your makeup portfolio in the phone browser."],
  ["02", "Portfolio & Instagram", "Show your bridal, party and editorial looks alongside your Instagram in one easy-to-share profile."],
  ["03", "WhatsApp booking button", "Clients can ask about trial dates, wedding-day slots and packages with one tap."],
  ["04", "Always-current services", "Update packages, academy batches or your phone number once without reprinting cards."],
  ["05", "Multi-language profile", "Help brides and their families view your services in the language they are most comfortable with."],
  ["06", "Tap & click analytics", "See how many people opened your portfolio after an event and which referrals bring new enquiries."]
];

const useCases = [
  { tag: "ON LOCATION", title: "When someone asks who did the look", text: "At a wedding, someone asks the bride who did her makeup. Your card or shared link opens your portfolio instantly — no misspelled Instagram handle or lost contact.", image: images.location },
  { tag: "BRIDAL TRIALS", title: "Turn trials into wedding bookings", text: "A bride comparing artists can view your looks, check packages with her family and confirm the trial on WhatsApp before the season rush.", image: images.trials },
  { tag: "REFERRALS", title: "Make every happy bride a referral", text: "A client can forward your profile to an engaged friend. Your work, Instagram and booking details arrive together in one professional link.", image: images.referrals }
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
  ["What is the best digital visiting card for makeup artists in India?", "Look for an NFC + QR card that opens a profile with your portfolio, Instagram, packages and a WhatsApp booking button. The offer described here includes a one-time card price and 7 years of Pro."],
  ["I already have Instagram — why do I need this card?", "They work together. The card opens a profile with your Instagram link plus Save Contact, WhatsApp booking, packages and your phone number — helping a follower become a booked bride."],
  ["Do clients need an app to see my portfolio?", "No app is needed. Anyone can tap the NFC card or scan its QR code and your profile opens in their phone browser, with portfolio, Instagram, Call and WhatsApp options ready."],
  ["What happens when my packages or number change?", "Update your packages, add new looks or change your number in the dashboard. Every card you have handed out and every saved profile shows the updated information."],
  ["Which card should a makeup artist choose?", "The PVC NFC card is a slim, practical option for a makeup kit. You can also choose metal or wooden cards based on the look and feel you want for your brand."],
  ["Is there a free plan before I buy a card?", "Yes. Start with a free digital creator profile with QR and link sharing. The physical NFC card is an optional one-time purchase and includes 7 years of Pro."],
  ["Can my profile be shown in Hindi or my client's language?", "Yes. Profiles support multiple languages, so brides and their families can view your services in a language they are comfortable with."],
  ["Do I get a makeup artist visiting card design with it?", "The physical card is personalised with your name, logo and branding before printing. Your digital profile carries your portfolio, packages and booking details. The design service applies when you order a physical card."]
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
    <section className="rp-makeup-artists-products">
      <div className="rp-makeup-artists-container">
        <div className="rp-makeup-artists-section-head">
          <div><span className="rp-eyebrow">NFC CARDS FOR MAKEUP ARTISTS</span><h2>Choose the card that carries <em>your looks.</em></h2><p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice — choose the one that matches your kit.</p></div>
          <span className="rp-makeup-artists-count">03 CARDS</span>
        </div>
        <div className="rp-makeup-artists-product-grid">
          {products.map((product) => (
            <article className="rp-makeup-artists-product" key={product.name}>
              <Link className="rp-makeup-artists-product-image" to={product.href}><img src={product.image} alt={product.name} loading="lazy" /><span>{product.label} <ArrowUpRight size={13} /></span></Link>
              <div className="rp-makeup-artists-product-info"><h3><Link to={product.href}>{product.name}</Link></h3><div className="rp-makeup-artists-price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div><small>Save {product.saving}</small></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function MakeupArtists() {
  return (
    <>
      <SEO title="Digital Visiting Card for Makeup Artists | Blinq" description="An NFC and QR visiting card for makeup artists with portfolio, Instagram, packages and WhatsApp bookings." path="/digital-visiting-card-for-makeup-artists" image={images.hero} />
      <main className="rp-home rp-makeup-artists">
        <section className="rp-hero rp-makeup-artists-hero">
          <div className="rp-hero__copy">
            <div className="rp-eyebrow"><span className="rp-eyebrow__dot" /> DIGITAL IDENTITY FOR MAKEUP ARTISTS</div>
            <h1>The makeup artist visiting card that opens your <em>portfolio.</em></h1>
            <p>An NFC + QR smart card that puts your portfolio, Instagram and WhatsApp booking button one tap away — so every great look can lead to your next client.</p>
            <div className="rp-hero__actions"><Link to="/products" className="rp-button rp-button--dark">Explore NFC cards <ArrowRight size={16} /></Link><a className="rp-button rp-button--outline" href="#makeup-features">See how it works</a></div>
            <div className="rp-hero__footnote"><BriefcaseBusiness size={15} /> BUILT FOR BRIDAL · PARTY · EDITORIAL MAKEUP</div>
            <div className="rp-makeup-artists-pills"><span><Check size={13} /> NFC tap + QR</span><span><Check size={13} /> WhatsApp bookings</span><span><Check size={13} /> Portfolio + Instagram</span><span><Check size={13} /> Always up to date</span></div>
          </div>
          <div className="rp-hero__visual"><img src={images.hero} alt="Makeup artist sharing a digital visiting card and portfolio at a bridal event" loading="eager" fetchPriority="high" /><div className="rp-hero__image-note"><span>FOR MAKEUP ARTISTS & BEAUTY PROFESSIONALS</span><b>Let every look book the next one.</b></div></div>
        </section>

        <section className="rp-intro-strip"><div><span className="rp-eyebrow">BUILT FOR BEAUTY WORK</span><p>Your work is your best introduction.<br /><em>Make every look easy to discover.</em></p></div><div className="rp-intro-strip__right"><span>01</span><i /><span>02</span><i /><span>03</span><small>TAP · VIEW · BOOK</small></div></section>

        <section className="rp-makeup-artists-why"><div className="rp-makeup-artists-container"><div className="rp-makeup-artists-why-grid"><div className="rp-makeup-artists-why-copy"><span className="rp-eyebrow">WHY A DIGITAL CARD FOR MAKEUP ARTISTS</span><h2>Turn every finished look into the <em>next booking.</em></h2><p>Your work sells you. Make it easy for brides, families and referrals to find your portfolio, understand your packages and book you directly.</p><div className="rp-makeup-artists-benefits">{benefits.map((item) => <article className="rp-makeup-artists-benefit" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div><img src={images.profile} alt="Digital profile with QR code and contact options" loading="lazy" /></div></div></section>

        <section className="rp-makeup-artists-features" id="makeup-features"><div className="rp-makeup-artists-container"><span className="rp-eyebrow">BUILT FOR BEAUTY WORK</span><h2>What a digital business card for makeup artists <em>includes.</em></h2><p className="rp-section-description">Everything a makeup artist needs to turn every finished look into the next booking.</p><div className="rp-makeup-artists-feature-grid">{features.map(([number, title, text]) => <article className="rp-makeup-artists-feature" key={number}><span>{number} / FEATURE</span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>

        <section className="rp-makeup-artists-uses"><div className="rp-makeup-artists-container"><span className="rp-eyebrow">WHERE YOU'LL USE IT</span><h2>Where makeup artists use Blinq <em>every season.</em></h2><p className="rp-section-description">From the bridal room to the next bride’s DM.</p><div className="rp-makeup-artists-use-grid">{useCases.map((item) => <article className="rp-makeup-artists-use-card" key={item.tag}><img src={item.image} alt={item.title} loading="lazy" /><div><small>{item.tag}</small><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div></div></section>

        <ProductGrid />
        <EarlyTraction />
        <WhyBlinq />

        <section className="rp-makeup-artists-faq"><div className="rp-makeup-artists-container"><div className="rp-makeup-artists-faq-heading"><span className="rp-eyebrow">QUESTIONS, ANSWERED</span><h2>Makeup artist visiting card <em>FAQs.</em></h2><p>What MUAs ask before going digital.</p></div><div className="rp-makeup-artists-faq-list">{faqs.map(([question, answer], index) => <details className="rp-makeup-artists-faq-item" key={question} open={index === 0}><summary><span className="rp-makeup-artists-faq-question">{question}</span><span className="rp-makeup-artists-faq-arrow" aria-hidden="true">⌄</span></summary><p>{answer}</p></details>)}</div></div></section>

        <section className="rp-makeup-artists-more"><div className="rp-makeup-artists-container"><span className="rp-eyebrow">EXPLORE MORE</span><h2>More for creative <em>professionals.</em></h2><div className="rp-makeup-artists-more-links"><Link to="/professionals-profile">Creator Identity Card <ArrowRight size={15} /></Link><Link to="/products">NFC Business Cards <ArrowRight size={15} /></Link><Link to="/digital-visiting-card-for-photographers">Digital Visiting Card for Photographers <ArrowRight size={15} /></Link></div></div></section>

        <section className="rp-makeup-artists-cta"><span className="rp-eyebrow">LET EVERY LOOK BOOK THE NEXT ONE</span><h2>Your portfolio, Instagram and bookings — one tap away.</h2><p>Give brides, families and referrals one simple way to discover your work and book you. Start with a free profile or choose a physical NFC card.</p><Link to="/products" className="rp-button">Explore NFC cards <ArrowRight size={16} /></Link><small>One-time card price · 7 years of Pro included · free forever plan · GST invoice</small></section>
      </main>
    </>
  );
}
