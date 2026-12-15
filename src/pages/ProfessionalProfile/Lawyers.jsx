import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, UserRound, Package, Truck, Check, MessageCircle, RefreshCw, Smartphone, ShieldCheck, BriefcaseBusiness } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./Lawyers.css";

const ASSET = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const images = {
  hero: `${ASSET}1785218677144-lawyer-goldcard.webp`,
  metal: `${ASSET}1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp`,
  silver: `${ASSET}1785582920877-product-image-silver-metal-card-4-1-.webp`,
  pvc: `${ASSET}1785585282771-chatgpt-image-aug-1-2026-05_22_42-pm-1-.webp`,
  court: `${ASSET}1783166006458-pitches.webp`,
  referral: `${ASSET}1783417189033-uc-founder.webp`,
  retained: `${ASSET}1783155834059-agent-share-profile-qr.webp`,
  gold: `${ASSET}1785582900828-product-image-gold-metal-card-2-2-.webp`
};

const products = [
  { name: "Metal NFC Business Card", price: "₹1,999", oldPrice: "₹2,499", saving: "₹500", image: images.metal, href: "/products/metal-nfc-business-card", label: "PREMIUM" },
  { name: "Silver Metal NFC Business Card", price: "₹2,199", oldPrice: "₹2,699", saving: "₹500", image: images.silver, href: "/products/silver-metal-nfc-business-card", label: "CLASSIC" },
  { name: "PVC NFC Business Card", price: "₹999", oldPrice: "₹1,299", saving: "₹300", image: images.pvc, href: "/products/pvc-nfc-business-card", label: "BESTSELLER" }
];

const benefits = [
  { title: "Practice areas front and centre", text: "Show civil, criminal, property, family, corporate or other practice areas so prospective clients know what matters you handle." },
  { title: "A first impression that fits", text: "Present your name, designation, chamber and credentials in a clean, understated profile." },
  { title: "Tap or scan, on any phone", text: "Newer phones can tap the NFC card; anyone can scan the printed QR. No app is required." },
  { title: "Update chamber details anytime", text: "Change your chamber address, clerk's number or designation once. Your shared profile stays current." }
];

const features = [
  ["01", "NFC tap + QR share", "Newer phones tap; older phones scan. Both open the same profile in the phone browser."],
  ["02", "Practice areas up front", "List your legal specialisations so a prospective client can quickly understand the work you take on."],
  ["03", "WhatsApp & Save Contact", "Clients can open a WhatsApp conversation or save your contact details without typing them manually."],
  ["04", "Always-current chamber details", "Update your chamber, clerk number or designation once and keep every shared card current."],
  ["05", "Professional, understated design", "A focused profile presents your identity and practice without unnecessary visual clutter."],
  ["06", "Tap & click analytics", "See profile visits and interactions to understand when someone has revisited your details."]
];

const useCases = [
  { tag: "AT COURT", title: "Court corridors & chamber consults", text: "When a litigant asks for your card, one tap shares your practice areas, chamber details and contact options before the next matter is called.", image: images.court },
  { tag: "REFERRALS", title: "Referrals from CAs & colleagues", text: "A CA, notary or fellow advocate can forward your profile link with your practice details and credentials together.", image: images.referral },
  { tag: "RETAINED", title: "Clients who return years later", text: "A saved live profile helps returning clients reach your current contact details, even when your chamber or number changes.", image: images.retained }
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
  ["What is the best digital visiting card for lawyers in India?", "Look for a premium NFC + QR card connected to a clear practice profile with practice areas, chamber details, one-tap Call, WhatsApp and Save Contact. The ProfileTap card described here includes a one-time card price and 7 years of Pro."],
  ["Is a digital card professional enough for legal practice?", "The profile is designed to be understated: your name, designation, practice areas and chamber details are presented cleanly, without unnecessary effects or gimmicks."],
  ["Does the card work without an app?", "Yes. The client taps the NFC card or scans its QR code. Your profile opens in the phone browser, with contact actions ready. It works on iPhone and Android."],
  ["What if I move chambers or change my number?", "Update the details in your profile. The NFC card, QR and shared profile link continue to open the updated information, so you do not need to reprint cards."],
  ["Which card suits a lawyer — PVC or metal?", "The metal NFC card offers a premium finish for chamber meetings and client introductions. PVC is a practical everyday option for court and clerk use."],
  ["Is there a free plan before I buy a card?", "Yes. You can start with a free digital profile and share it by QR code or link. The physical NFC card is an optional one-time purchase and includes 7 years of Pro, as stated on the source page."],
  ["Can my profile be shown in Hindi or another language?", "The profile supports multiple languages, allowing clients to read your practice information in a language they are comfortable with."],
  ["Can I show my enrolment credentials?", "You can choose which professional details and credentials to display on your profile. Only add information you are comfortable sharing publicly."]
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
    <section className="rp-lawyers-products">
      <div className="rp-lawyers-container">
        <div className="rp-lawyers-section-head">
          <div><span className="rp-eyebrow">NFC CARDS FOR ADVOCATES</span><h2>Choose the card for <em>your chamber.</em></h2><p>Every card comes with your digital profile, 7 years of Pro and a GST invoice.</p></div>
          <span className="rp-lawyers-count">03 CARDS</span>
        </div>
        <div className="rp-lawyers-product-grid">
          {products.map((product) => (
            <article className="rp-lawyers-product" key={product.name}>
              <Link className="rp-lawyers-product-image" to={product.href}><img src={product.image} alt={product.name} loading="lazy" /><span>{product.label} <ArrowUpRight size={13} /></span></Link>
              <div className="rp-lawyers-product-info"><h3><Link to={product.href}>{product.name}</Link></h3><div className="rp-lawyers-price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div><small>Save {product.saving}</small></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Lawyers() {
  return (
    <>
      <SEO title="Digital Visiting Card for Lawyers | Blinq" description="An NFC and QR digital visiting card for advocates with practice areas, chamber details, one-tap Call, WhatsApp and Save Contact." path="/digital-visiting-card-for-lawyers" image={images.hero} />
      <main className="rp-home rp-lawyers">
        <section className="rp-hero rp-lawyers-hero">
          <div className="rp-hero__copy">
            <div className="rp-eyebrow"><span className="rp-eyebrow__dot" /> DIGITAL IDENTITY FOR ADVOCATES</div>
            <h1>The advocate visiting card that carries your <em>practice, not just a number.</em></h1>
            <p>A digital visiting card for lawyers with NFC + QR sharing. Clients tap or scan to see your practice areas, chamber address and the professional details you choose to display — with one-tap Call, WhatsApp and Save Contact.</p>
            <div className="rp-hero__actions"><Link to="/products" className="rp-button rp-button--dark">Explore NFC cards <ArrowRight size={16} /></Link><a className="rp-button rp-button--outline" href="#lawyer-features">Explore features</a></div>
            <div className="rp-hero__footnote"><BriefcaseBusiness size={15} /> BUILT FOR CHAMBERS · COURTS · CLIENT REFERRALS</div>
            <div className="rp-lawyers-pills"><span><Check size={13} /> NFC tap + QR</span><span><Check size={13} /> One-tap WhatsApp</span><span><Check size={13} /> Always up to date</span><span><Check size={13} /> Professional & discreet</span></div>
          </div>
          <div className="rp-hero__visual"><img src={images.hero} alt="Advocate holding a premium gold NFC visiting card" loading="eager" fetchPriority="high" /><div className="rp-hero__image-note"><span>FOR ADVOCATES & LEGAL PROFESSIONALS</span><b>Your practice. One tap away.</b></div></div>
        </section>

        <section className="rp-intro-strip"><div><span className="rp-eyebrow">A BETTER FIRST INTRODUCTION</span><p>Your practice, clearly presented.<br /><em>Easy to reach. Easy to remember.</em></p></div><div className="rp-intro-strip__right"><span>01</span><i /><span>02</span><i /><span>03</span><small>TAP · SHARE · CONNECT</small></div></section>

        <section className="rp-lawyers-why">
          <div className="rp-lawyers-why-grid">
            <div className="rp-lawyers-why-copy"><span className="rp-eyebrow">WHY AN ADVOCATE VISITING CARD FROM BLINQ</span><h2>The first impression a legal matter gets <em>should be considered.</em></h2><p>In the court corridor or the chamber, you rarely get a second chance to be reachable. One tap or scan opens your practice areas, chamber details and direct contact options — without an app or a reprint when details change.</p>
              <div className="rp-lawyers-benefits">{benefits.map((item) => <article className="rp-lawyers-benefit" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
            </div>
            <img src={images.hero} alt="Gold NFC visiting card for an advocate" loading="lazy" />
          </div>
        </section>

        <ProductGrid />

        <section className="rp-lawyers-paper">
          <div className="rp-lawyers-container"><span className="rp-eyebrow">A PAPER CARD CAN'T SHOW A PRACTICE</span><h2>Your credibility deserves <em>more than card stock.</em></h2><p className="rp-section-description">A printed card carries limited information and becomes outdated when your chamber or number changes. A digital profile can keep the full introduction current.</p>
            <div className="rp-lawyers-paper-grid">
              <article className="rp-lawyers-paper-card"><img src={images.silver} alt="Traditional visiting card style" loading="lazy" /><div><span>THE PAPER CARD</span><h3>A name and number. Nothing more.</h3><ul><li>No practice areas or credentials</li><li>Cards can run out or get misplaced</li><li>Reprint when details change</li><li>No view or tap insight</li></ul></div></article>
              <article className="rp-lawyers-paper-card"><img src={images.hero} alt="Advocate using a digital NFC visiting card" loading="lazy" /><div><span>THE DIGITAL PROFILE</span><h3>Your practice, in one tap.</h3><ul><li>Practice areas, chamber and chosen credentials</li><li>Clients save contact and reach WhatsApp</li><li>Update details without reprinting</li><li>See profile visits and interactions</li></ul></div></article>
            </div>
          </div>
        </section>

        <section className="rp-lawyers-features" id="lawyer-features"><div className="rp-lawyers-container"><span className="rp-eyebrow">BUILT FOR LEGAL PRACTICE</span><h2>What a digital business card for lawyers <em>includes.</em></h2><p className="rp-section-description">Everything an advocate needs to be found, trusted and contacted — presented with clarity.</p>
          <div className="rp-lawyers-feature-grid">{features.map(([number, title, text]) => <article className="rp-lawyers-feature" key={number}><span>{number} / FEATURE</span><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div></section>

        <section className="rp-lawyers-uses"><div className="rp-lawyers-container"><span className="rp-eyebrow">WHERE YOU'LL USE IT</span><h2>Where advocates use Blinq <em>every day.</em></h2><p className="rp-section-description">From the first consultation to a returning client, your digital card supports every stage of the professional relationship.</p>
          <div className="rp-lawyers-use-grid">{useCases.map((item) => <article className="rp-lawyers-use-card" key={item.tag}><img src={item.image} alt={item.title} loading="lazy" /><div><small>{item.tag}</small><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div>
        </div></section>

        <EarlyTraction />
        <WhyBlinq />

        <section className="rp-lawyers-faq">
          <div className="rp-lawyers-container">
            <div className="rp-lawyers-faq-heading">
              <span className="rp-eyebrow">QUESTIONS, ANSWERED</span>
              <h2>Advocate visiting card <em>FAQs.</em></h2>
            </div>
            <div className="rp-lawyers-faq-list">
              {faqs.map(([question, answer], index) => (
                <details className="rp-lawyers-faq-item" key={question} open={index === 0}>
                  <summary>
                    <span className="rp-lawyers-faq-question">{question}</span>
                    <span className="rp-lawyers-faq-arrow" aria-hidden="true">⌄</span>
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="rp-lawyers-cta"><span className="rp-eyebrow">ONE TAP TODAY · RETAINED TOMORROW</span><h2>Be the advocate clients can always reach.</h2><p>Get a lawyer visiting card built for a practice that grows on trust and referrals. One-time card price, 7 years of Pro included, free forever plan and GST invoice.</p><Link to="/products" className="rp-button">Start with Blinq <ArrowRight size={16} /></Link></section>
      </main>
    </>
  );
}
