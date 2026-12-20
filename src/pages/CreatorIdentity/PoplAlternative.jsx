import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Check,
  CreditCard,
  Languages,
  MessageCircle,
  Package,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  Truck,
  UserRound,
  X,
  Zap,
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./PoplAlternative.css";

const heroImage =
  "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783078075111-product-images-silver-metal-card-7.png";

const valuePills = [
  { icon: Smartphone, label: "NFC + QR sharing" },
  { icon: MessageCircle, label: "WhatsApp-native" },
  { icon: ReceiptText, label: "INR · GST invoice" },
  { icon: Languages, label: "Multi-language" },
];

const switchRows = [
  {
    oldTitle: "Billed in USD only",
    oldText: "Priced and billed in US dollars — no GST invoice for your business.",
    newTitle: "Priced in INR, GST",
    newText: "Priced in INR with a proper GST invoice — no USD billing surprises.",
  },
  {
    oldTitle: "No WhatsApp tap",
    oldText: "No native WhatsApp button for the way India actually messages.",
    newTitle: "Call, Chat, Save",
    newText: "One-tap WhatsApp, Call and Save Contact buttons built in.",
  },
  {
    oldTitle: "Locked behind a plan",
    oldText: "Advanced features sit behind an ongoing subscription.",
    newTitle: "Pro, no monthly fee",
    newText: "One-time card with Pro features included and no monthly fee to stay online.",
  },
  {
    oldTitle: "US-first support",
    oldText: "Support and shipping are built around the US, not India.",
    newTitle: "Updated, no reprint",
    newText: "The same NFC tap-to-share and QR profile, updated live — never reprint.",
  },
];

const poplRows = [
  { name: "NFC tap-to-share card", blinq: "Included", free: "Included", pro: "Included" },
  { name: "QR code sharing", blinq: "Included", free: "Included", pro: "Included" },
  { name: "Save Contact (vCard)", blinq: "Included", free: "—", pro: "—" },
  { name: "Native WhatsApp + Call buttons", blinq: "Native buttons", free: "Link only", pro: "Link only" },
  { name: "Lead capture forms", blinq: "Included", free: "—", pro: "—" },
  { name: "Tap & click analytics", blinq: "Included", free: "Basic", pro: "—" },
  { name: "INR pricing + GST invoice", blinq: "Included", free: "—", pro: "—" },
  { name: "Priced & shipped in India", blinq: "Included", free: "—", pro: "—" },
  { name: "Multi-language profile", blinq: "Included", free: "Limited", pro: "—" },
  { name: "One-time price, no monthly fee", blinq: "One-time", free: "Card + sub", pro: "Subscription" },
  { name: "Free forever plan", blinq: "Available", free: "Free plan", pro: "—" },
];

const benefits = [
  {
    icon: Zap,
    number: "01",
    title: "Same NFC + QR sharing",
    text: "Tap any phone or let people scan your QR to open your live profile — the tap-to-share experience you expect from an NFC card.",
  },
  {
    icon: MessageCircle,
    number: "02",
    title: "WhatsApp-native buttons",
    text: "One-tap WhatsApp, Call and Save Contact buttons on your profile — built for how India actually connects.",
  },
  {
    icon: ReceiptText,
    number: "03",
    title: "INR pricing + GST invoice",
    text: "Pay in rupees and get a proper GST invoice for your business — no US-dollar billing and no currency surprises.",
  },
  {
    icon: BarChart3,
    number: "04",
    title: "Analytics + lead capture",
    text: "See how many people tapped, scanned and clicked, and capture new contacts with a built-in lead capture form.",
  },
  {
    icon: Languages,
    number: "05",
    title: "Multi-language support",
    text: "Show your profile in more than one language so every part of your audience can read it.",
  },
  {
    icon: CreditCard,
    number: "06",
    title: "One-time, no monthly wall",
    text: "Buy the card once, get Pro features included, and keep your profile online with no monthly fee.",
  },
];

const faqItems = [
  {
    question: "Is Blinq a good alternative to Popl?",
    answer:
      "Yes. Blinq is built for buyers in India: card pricing in rupees with a GST invoice, a one-time card purchase, WhatsApp and Call buttons, and multi-language profiles alongside NFC and QR sharing.",
  },
  {
    question: "Popl vs Blinq — what is the real difference?",
    answer:
      "Both offer an NFC card and a digital profile. Blinq adds native WhatsApp and Call buttons, INR pricing with a GST invoice, multi-language profiles and one-time card pricing with no monthly fee. Popl is US-based and bills in USD, with advanced features behind a subscription.",
  },
  {
    question: "Is Blinq cheaper than Popl over time?",
    answer:
      "Blinq is priced in rupees with a GST invoice. The card is a one-time purchase with Pro features included and no monthly fee, and you can start with the free plan at no cost.",
  },
  {
    question: "Can I switch from Popl without reprinting my card?",
    answer:
      "Your Blinq profile updates live, so you never reprint it. Create your profile, add your contact details, socials and WhatsApp, then share your new NFC card or QR. You can move your details across from an existing Popl profile.",
  },
  {
    question: "Does Blinq work as a Popl NFC alternative for teams?",
    answer:
      "Yes. Individuals and teams can order metal or PVC cards, keep every profile on-brand and pay once in INR with a GST invoice instead of a per-seat subscription.",
  },
  {
    question: "Who is Popl still a good fit for?",
    answer:
      "Popl can be a strong fit for someone based in the US, already billing in dollars and not needing native WhatsApp buttons, GST invoices or multi-language profiles. Blinq is designed for the needs of buyers in India.",
  },
];

const homepageComparison = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "NFC tap + QR + link sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Multiple profile types", values: ["yes", "no", "no", "partial"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "no"] },
  { name: "Lead capture", values: ["yes", "no", "no", "no"] },
  { name: "Team / multi-user dashboard", values: ["yes", "no", "partial", "partial"] },
  { name: "Real-time analytics", values: ["yes", "no", "yes", "yes"] },
  { name: "One-time payment, no subscription", values: ["partial", "no", "yes", "yes"] },
];

function useScrollReveal() {
  useEffect(() => {
    const elements = document.querySelectorAll(".ptp-reveal");
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return undefined;

    if (!("IntersectionObserver" in window)) {
      setStarted(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStarted(true);
      },
      { threshold: 0.35 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return undefined;

    const duration = 1800;
    const startTime = performance.now();
    let frame;

    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounts([
        Math.round(1000 * eased),
        Math.round(750 * eased),
        Math.round(7 * eased),
      ]);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  const milestones = [
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created", note: "As of Nov 2026" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped", note: "As of Nov 2026" },
    { icon: Truck, value: `${counts[2]}–10`, label: "Days to deliver", note: "Order to doorstep" },
  ];

  return (
    <section className={`ptp-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="ptp-traction__inner">
        <div className="ptp-traction__heading">
          <span className="ptp-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="ptp-traction__stats">
          {milestones.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className="ptp-traction__stat" key={item.label}>
                <span className="ptp-traction__icon"><Icon size={21} strokeWidth={1.8} /></span>
                <div><strong>{item.value}</strong><h3>{item.label}</h3><small>{item.note}</small></div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="ptp-compare-check"><Check size={13} /></span>;
  if (value === "partial") return <span className="ptp-compare-partial">Partially</span>;
  return <span className="ptp-compare-cross"><X size={12} /></span>;
}

function WhyBlinq() {
  return (
    <section className="ptp-why ptp-reveal">
      <div className="ptp-why__inner">
        <div className="ptp-why__heading">
          <span className="ptp-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>More than a paper card or a link page: Blinq is an NFC digital identity platform for India’s small businesses, professionals and families.</p>
        </div>
        <div className="ptp-why__table-wrap">
          <table className="ptp-why__table">
            <thead><tr><th>Capability</th><th className="is-featured"><span>◉ Blinq</span><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Link-in-Bio<small>Linktree</small></th><th>Other NFC Apps<small>Bling, Popl, etc.</small></th></tr></thead>
            <tbody>
              {homepageComparison.map((feature) => (
                <tr key={feature.name}><td>{feature.name}</td>{feature.values.map((value, index) => <td key={`${feature.name}-${index}`} className={index === 0 ? "is-featured" : ""}><ComparisonValue value={value} /></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function PoplComparison() {
  return (
    <section className="ptp-popl-comparison ptp-reveal" id="comparison">
      <div className="ptp-section-shell">
        <div className="ptp-section-heading ptp-section-heading--split">
          <div><span className="ptp-eyebrow">THE SIDE-BY-SIDE</span><h2>Popl vs Blinq: <em>Subscription or one-time?</em></h2></div>
          <p>The tap works the same on both. The difference lands on your card statement — and in the way your profile helps people connect with you.</p>
        </div>
        <div className="ptp-popl-table-wrap">
          <table className="ptp-popl-table">
            <thead><tr><th>Capability</th><th className="is-blinq"><span className="ptp-brand-dot">◉</span> Blinq <small>INR · one-time</small></th><th>Popl Free <small>Free plan</small></th><th>Popl Pro <small>Subscription</small></th></tr></thead>
            <tbody>
              {poplRows.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  <td className="is-blinq"><span className={row.blinq === "—" ? "ptp-cell-muted" : "ptp-cell-good"}>{row.blinq}</span></td>
                  <td><span className={row.free === "—" ? "ptp-cell-muted" : ""}>{row.free}</span></td>
                  <td><span className={row.pro === "—" ? "ptp-cell-muted" : ""}>{row.pro}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="ptp-table-note">A dash means the reference comparison does not list that capability for that plan.</p>
      </div>
    </section>
  );
}

function FAQSection() {
  return (
    <section className="ptp-faq ptp-reveal" id="faqs">
      <div className="ptp-faq__inner">
        <div className="ptp-faq__intro"><span className="ptp-eyebrow">GOOD TO KNOW BEFORE YOU SWITCH</span><h2>Popl Alternative <em>FAQs</em></h2><p>Common questions about switching to a digital business card built for India.</p><div className="ptp-faq__note"><ShieldCheck size={18} /> <span>One-time card. A profile you can keep updating.</span></div></div>
        <div className="ptp-faq__list">
          {faqItems.map((item, index) => (
            <details className="ptp-faq__item" key={item.question} open={index === 0}>
              <summary><span>{item.question}</span><span className="faq-toggle-icon" aria-hidden="true" /></summary>
              <div className="ptp-faq__answer">{item.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function PoplAlternative() {
  useScrollReveal();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "The Smart Popl Alternative, Built for India | Blinq",
    description: "Compare Blinq and Popl for NFC and QR profile sharing, WhatsApp buttons, INR pricing, GST invoices and one-time card pricing.",
  };

  return (
    <>
      <SEO
        title="The Smart Popl Alternative, Built for India"
        description="Compare Blinq and Popl: NFC + QR sharing, WhatsApp-native buttons, INR pricing with GST invoice, multi-language profiles and one-time card pricing."
        path="/popl-alternative-india"
        image={heroImage}
        structuredData={structuredData}
      />

      <main className="ptp-page">
        {/* HERO */}
        <section className="ptp-hero">
          <div className="ptp-hero__copy">
            <span className="ptp-eyebrow"><i /> MADE FOR THE WAY INDIA CONNECTS</span>
            <h1>The smart Popl alternative, <em>built for India.</em></h1>
            <p>Popl makes great NFC cards — but it bills in US dollars and pushes a subscription. Blinq gives you tap-to-share NFC and QR profiles, priced in INR with a GST invoice, WhatsApp-native buttons and multi-language support.</p>
            <div className="ptp-hero__actions">
              <Link to="/signup" className="ptp-button ptp-button--dark">Start free <ArrowRight size={16} /></Link>
              <a href="#comparison" className="ptp-button ptp-button--outline">Compare features <ArrowUpRight size={15} /></a>
            </div>
            <div className="ptp-hero__footnote"><BadgeCheck size={15} /> Start free in about two minutes. No monthly fee to stay online.</div>
            <div className="ptp-hero__pills">
              {valuePills.map((item) => { const Icon = item.icon; return <span key={item.label}><Icon size={14} />{item.label}</span>; })}
            </div>
          </div>

          <div className="ptp-hero__visual" aria-label="Blinq NFC card and digital profile visual">
            <div className="ptp-hero__image-frame"><img src={heroImage} alt="An Indian professional sharing an NFC profile from a phone" fetchPriority="high" /></div>
            <div className="ptp-hero__visual-label"><span>ONE TAP.</span><strong>One complete introduction.</strong></div>
            <div className="ptp-floating-card ptp-floating-card--profile"><span className="ptp-floating-card__avatar"><UserRound size={17} /></span><span><b>Your profile, live</b><small>Contact · WhatsApp · Links</small></span><Check size={15} /></div>
            <div className="ptp-floating-card ptp-floating-card--billing"><span className="ptp-billing-icon"><ReceiptText size={17} /></span><span><b>₹ INR · GST invoice</b><small>One-time card purchase</small></span></div>
            <div className="ptp-hero__orbit ptp-hero__orbit--one" />
            <div className="ptp-hero__orbit ptp-hero__orbit--two" />
          </div>
        </section>

        {/* INTRO STRIP */}
        <section className="ptp-intro-strip">
          <div><span className="ptp-eyebrow">THE SAME SIMPLE TAP</span><p>Better suited to <em>business in India.</em></p></div>
          <div className="ptp-intro-strip__steps"><span>01 NFC</span><i /><span>02 PROFILE</span><i /><span>03 CONNECT</span></div>
        </section>

        {/* OLD WAY VS BLINQ */}
        <section className="ptp-switch ptp-reveal">
          <div className="ptp-section-shell">
            <div className="ptp-section-heading"><span className="ptp-eyebrow">WHY SWITCH</span><h2>Stop overpaying in USD — <em>without giving up the tap.</em></h2><p>The friction for Indian buyers is not the tap. It is paying in US dollars, getting no GST invoice, and needing a subscription for the features that matter.</p></div>
            <div className="ptp-switch__grid">
              <div className="ptp-switch__old"><div className="ptp-switch__top"><span>THE OLD WAY</span><b>Popl</b></div>{switchRows.map((row) => <article className="ptp-switch__row" key={row.oldTitle}><span className="ptp-switch__x"><X size={13} /></span><div><h3>{row.oldTitle}</h3><p>{row.oldText}</p></div></article>)}</div>
              <div className="ptp-switch__new"><div className="ptp-switch__top"><span>THE BLINQ WAY</span><b><i>◉</i> Blinq</b></div>{switchRows.map((row, index) => <article className="ptp-switch__row" key={row.newTitle}><span className="ptp-switch__check"><Check size={14} /></span><div><h3>{row.newTitle}</h3><p>{row.newText}</p></div><small>0{index + 1}</small></article>)}</div>
            </div>
          </div>
        </section>

        {/* POPL COMPARISON TABLE */}
        <PoplComparison />

        {/* WHAT STOPS COSTING YOU */}
        <section className="ptp-benefits ptp-reveal">
          <div className="ptp-section-shell">
            <div className="ptp-benefits__heading"><div><span className="ptp-eyebrow">MORE THAN A CARD</span><h2>What stops costing you <em>monthly.</em></h2></div><p>The Popl NFC alternative that fits India — the same simple sharing, with the billing, buttons and languages your contacts expect.</p></div>
            <div className="ptp-benefits__grid">
              {benefits.map((item) => { const Icon = item.icon; return <article className="ptp-benefit-card" key={item.number}><div className="ptp-benefit-card__top"><span>{item.number}</span><Icon size={21} strokeWidth={1.65} /></div><h3>{item.title}</h3><p>{item.text}</p><i className="ptp-benefit-card__line" /></article>; })}
            </div>
          </div>
        </section>

        {/* FEATURED IMAGE STORY */}
        <section className="ptp-story ptp-reveal">
          <div className="ptp-story__visual">
            <img src="/src/assets/images/Professional Blinq NFC Card Close-Up.png" alt="Blinq NFC business card close-up" loading="lazy" />
            <div className="ptp-story__stamp"><span>BUILT FOR INDIA</span><strong>Not just a tap.<br />A better follow-through.</strong></div>
            <div className="ptp-story__mini"><MessageCircle size={17} /><span><b>WhatsApp</b><small>One tap to start a conversation</small></span></div>
          </div>
          <div className="ptp-story__copy"><span className="ptp-eyebrow">A MORE USEFUL FIRST IMPRESSION</span><h2>One introduction.<br /><em>More ways to connect.</em></h2><p>A card should do more than open a name and number. Give people a direct way to message you, call you, save your contact and explore your work — in the language they’re comfortable with.</p><div className="ptp-story__points"><span><Check size={15} /> WhatsApp and Call buttons</span><span><Check size={15} /> Save Contact in one tap</span><span><Check size={15} /> Your profile stays editable</span></div><Link to="/products" className="ptp-text-link">Explore Blinq cards <ArrowUpRight size={15} /></Link></div>
        </section>

        {/* EARLY TRACTION */}
        <EarlyTraction />

        {/* WHY BLINQ COMPARISON */}
        <WhyBlinq />

        {/* FAQ */}
        <FAQSection />

        {/* COMPARE MORE */}
        <section className="ptp-explore ptp-reveal">
          <div className="ptp-section-shell">
            <div className="ptp-explore__heading"><div><span className="ptp-eyebrow">KEEP EXPLORING</span><h2>Compare more <em>card options.</em></h2><p>Looking at different finishes or still deciding what suits your work?</p></div><Link to="/products" className="ptp-text-link">Shop all products <ArrowUpRight size={15} /></Link></div>
            <div className="ptp-explore__grid">
              <Link to="/blog/best-nfc-business-card-india" className="ptp-explore-card"><span className="ptp-explore-card__number">01</span><div><small>BUYING GUIDE</small><h3>Best NFC Business Card in India</h3><p>Explore the finishes, features and details worth comparing.</p></div><ArrowUpRight size={18} /></Link>
              <Link to="/collections/nfc-cards" className="ptp-explore-card"><span className="ptp-explore-card__number">02</span><div><small>THE COLLECTION</small><h3>NFC Business Cards</h3><p>Find the card material and style that fits your introduction.</p></div><ArrowUpRight size={18} /></Link>
              <Link to="/products" className="ptp-explore-card"><span className="ptp-explore-card__number">03</span><div><small>THE FULL RANGE</small><h3>Shop All Products</h3><p>Explore cards, QR products and digital identity tools.</p></div><ArrowUpRight size={18} /></Link>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="ptp-final-cta">
          <div className="ptp-final-cta__inner">
            <div className="ptp-final-cta__copy"><span className="ptp-eyebrow">YOUR NEXT INTRODUCTION STARTS HERE</span><h2>Start free.<br /><em>Pay once, not monthly.</em></h2><p>One price for the card, a GST invoice, and no monthly fee to stay online. Move your details across in a few minutes.</p><div className="ptp-final-cta__actions"><Link to="/signup" className="ptp-button ptp-button--light">Create your free profile <ArrowRight size={16} /></Link><Link to="/products" className="ptp-button ptp-button--outline-light">Browse the shop <ArrowUpRight size={15} /></Link></div><div className="ptp-final-cta__notes"><span>Free forever plan</span><i /> <span>One-time card</span><i /> <span>INR + GST invoice</span><i /> <span>Ships across India</span></div></div>
            <div className="ptp-final-cta__visual"><img src="/src/assets/images/Gold Blinq Card on Concrete.png" alt="Blinq NFC card" loading="lazy" /><div className="ptp-final-cta__orbit">BLINQ <span>·</span> CONNECT</div><div className="ptp-final-cta__badge"><Check size={14} /> No monthly fee</div></div>
          </div>
        </section>
      </main>
    </>
  );
}
