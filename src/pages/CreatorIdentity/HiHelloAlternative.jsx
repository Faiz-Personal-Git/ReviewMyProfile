import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronDown,
  CreditCard,
  Globe2,
  MessageCircle,
  Nfc,
  PackageCheck,
  ScanLine,
  Smartphone,
  Sparkles,
  Truck,
  WalletCards,
  X,
  Zap,
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./HiHelloAlternative.css";

const ASSET = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const products = [
  {
    name: "PVC NFC Business Card",
    finish: "White · Everyday essential",
    price: 599,
    originalPrice: 849,
    saving: 250,
    image: `${ASSET}1795187562297-profiletap-card-whiteartboard-840-2000.webp`,
    href: "/products/pvc-nfc-business-card",
    label: "START HERE",
  },
  {
    name: "Custom NFC Business Card",
    finish: "Black · Your brand, your way",
    price: 999,
    originalPrice: 1399,
    saving: 400,
    image: `${ASSET}1796366936521-black-pvc-card-custom.webp`,
    href: "/products/custom-nfc-business-card",
    label: "CUSTOM PRINT",
  },
  {
    name: "Wooden NFC Business Card",
    finish: "Natural wood · Distinctive feel",
    price: 1299,
    originalPrice: 1899,
    saving: 600,
    image: `${ASSET}1796385770643-wooden-nfc-card.webp`,
    href: "/products/wooden-nfc-business-card",
    label: "NATURAL FINISH",
  },
  {
    name: "Metal NFC Business Card",
    finish: "Black steel · Engraved",
    price: 1899,
    originalPrice: 2599,
    saving: 700,
    image: `${ASSET}1796381022092-black-metal-cardartboard-60.webp`,
    href: "/products/metal-nfc-business-card?variant=black",
    label: "PREMIUM",
  },
  {
    name: "Metal NFC Business Card",
    finish: "Silver steel · Engraved",
    price: 2099,
    originalPrice: 2899,
    saving: 800,
    image: `${ASSET}1796381097767-silver-metal-cardartboard-60.webp`,
    href: "/products/metal-nfc-business-card?variant=silver",
    label: "SILVER",
  },
  {
    name: "Metal NFC Business Card",
    finish: "Gold steel · Engraved",
    price: 2299,
    originalPrice: 3199,
    saving: 900,
    image: `${ASSET}1796381118239-gold-metal-cardartboard-60.webp`,
    href: "/products/metal-nfc-business-card?variant=gold",
    label: "GOLD",
  },
];

const logos = [
  { name: "Axis Bank", src: `${ASSET}1792668186767-logo-7artboard-30.png` },
  { name: "ChessMates", src: `${ASSET}1792668187145-logo-7artboard-40.png` },
  { name: "House of Pras", src: `${ASSET}1792668187213-logo-7artboard-60.png` },
  { name: "Media Barn", src: `${ASSET}1792668187280-logo-7artboard-20.png` },
  { name: "United Registrar of Systems", src: `${ASSET}1792668187361-logo-3artboard-100.png` },
  { name: "Dream Design Infra", src: `${ASSET}1792668187444-logo-3artboard-90.png` },
  { name: "Gee Carbons", src: `${ASSET}1792668187514-logo-3artboard-80.png` },
  { name: "Learning Labs & Studio", src: `${ASSET}1792668187630-learning-labsartboard-10.png` },
  { name: "C99 Media", src: `${ASSET}1792668187729-c99artboard-10.png` },
];

const contrasts = [
  {
    oldTitle: "Monthly or yearly plan",
    oldText: "Paid features cost $6 a month billed yearly, or $8 billed monthly.",
    newTitle: "Pay once for a card",
    newText: "Start with a free profile. Add an NFC card as a one-time purchase.",
  },
  {
    oldTitle: "Priced in dollars",
    oldText: "Plans are listed in USD, not rupees.",
    newTitle: "Priced in rupees",
    newText: "Choose a card with INR pricing and a GST invoice for India.",
  },
  {
    oldTitle: "NFC on paid plans",
    oldText: "Programming your own NFC card comes with the paid plans.",
    newTitle: "Cards that ship",
    newText: "PVC, wooden, custom and metal cards ship within 3 to 7 days.",
  },
  {
    oldTitle: "App and scanner first",
    oldText: "Built around the app, contact management and card scanning.",
    newTitle: "WhatsApp and call buttons",
    newText: "One-tap WhatsApp, Call and Save Contact buttons on your profile.",
  },
];

const comparisonRows = [
  { feature: "Digital profile", blinq: "Free profile", free: "Free plan", pro: "14-day free trial" },
  { feature: "How you pay", blinq: "Once, for a card", free: "Free", pro: "Monthly or yearly" },
  { feature: "Price currency", blinq: "Rupees (INR)", free: "—", pro: "Dollars (USD)" },
  { feature: "NFC card", blinq: "Buy once, ships in India", free: "Not included", pro: "Program your own" },
  { feature: "Card delivery", blinq: "Ships in 3–7 days", free: "Not listed", pro: "Not listed" },
  { feature: "WhatsApp on profile", blinq: "One-tap button", free: "Sharing option", pro: "Sharing option" },
  { feature: "Multi-language profile", blinq: "Supported", free: "Not listed", pro: "Not listed" },
  { feature: "Analytics", blinq: "Tap count", free: "Views, saves, leads", pro: "Views, saves, leads" },
  { feature: "Paper card scanner", blinq: "—", free: "5 scans / month", pro: "20 scans / month" },
];

const benefits = [
  {
    icon: WalletCards,
    number: "01",
    title: "Start with a free profile",
    text: "Create your digital profile first. Add a physical NFC card whenever you are ready.",
  },
  {
    icon: Nfc,
    number: "02",
    title: "A card you can hand over",
    text: "Choose PVC, custom, wood or metal. The NFC card and QR code open the same live profile.",
  },
  {
    icon: MessageCircle,
    number: "03",
    title: "Made for how India connects",
    text: "Keep WhatsApp, Call and Save Contact actions close to the details you share.",
  },
  {
    icon: CreditCard,
    number: "04",
    title: "Know what you pay",
    text: "Card prices are shown in rupees, with a one-time purchase rather than a card subscription.",
  },
  {
    icon: Globe2,
    number: "05",
    title: "Speak to more people",
    text: "Make your profile available in more than one language for a wider audience.",
  },
  {
    icon: Zap,
    number: "06",
    title: "Keep the same card current",
    text: "Update your profile details online. Your physical card does not need to be reprinted.",
  },
];

const faqs = [
  {
    q: "Is Blinq a good alternative to HiHello?",
    a: "Blinq is a practical fit when you want a free digital profile with WhatsApp and Call buttons, plus an optional NFC card priced in rupees as a one-time purchase. You can start with the profile and add a card later.",
  },
  {
    q: "What is the real difference between HiHello and Blinq?",
    a: "HiHello leads with its app, card scanner and monthly or yearly plans priced in dollars. Blinq leads with a physical NFC card you buy once in rupees, one-tap WhatsApp and Call buttons, and a profile designed for sharing in India. HiHello has deeper views, saves and lead analytics; Blinq shows a tap count.",
  },
  {
    q: "Blinq vs HiHello: which is a better fit for India?",
    a: "It depends on how you work. Blinq is a better fit when you want INR pricing, an optional card that ships in India and WhatsApp buttons. HiHello may suit you better when you rely on its card scanner, detailed analytics or team features and are comfortable with dollar billing.",
  },
  {
    q: "Can I switch from HiHello without losing my details?",
    a: "Create your Blinq profile and add your contact details, social links and WhatsApp. You can then share the new profile through its link, QR code or NFC card. Your profile can be updated online, so you do not need to reprint the card when details change.",
  },
  {
    q: "Does Blinq ship physical NFC cards like HiHello?",
    a: "Yes. PVC, wooden, custom and metal NFC cards are available as one-time purchases, priced in rupees and shipped across India. The reference page states a typical delivery window of 3 to 7 days.",
  },
  {
    q: "Who is HiHello still a good fit for?",
    a: "HiHello can be a strong choice if you rely on a card scanner, want views, saves and lead analytics, or manage a large team with HiHello Business. Blinq fits better when you want an NFC card you buy once in rupees and one-tap WhatsApp buttons on your profile.",
  },
];

const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`hh-reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ "--reveal-delay": `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function SectionHeader({ eyebrow, title, description, light = false, centered = false }) {
  return (
    <div className={`hh-section-heading ${light ? "is-light" : ""} ${centered ? "is-centered" : ""}`}>
      <span className="hh-eyebrow"><i />{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function HeroSection() {
  return (
    <section className="hh-hero">
      <div className="hh-hero__gridline" aria-hidden="true" />
      <div className="hh-hero__copy">
        <span className="hh-eyebrow"><i />A SMARTER WAY TO CONNECT IN INDIA</span>
        <h1>
          Your profile.
          <br />
          <em>Your card.</em>
          <br />
          <span>Made for India.</span>
        </h1>
        <p>
          Looking for a HiHello alternative? Start with a free digital profile featuring WhatsApp and Save Contact buttons, then add an NFC card priced in rupees and delivered across India.
        </p>
        <div className="hh-hero__actions">
          <Link to="/signup" className="hh-button hh-button--dark">
            Create a free profile <ArrowRight size={16} />
          </Link>
          <a href="#hh-cards" className="hh-button hh-button--outline">Explore NFC cards</a>
        </div>
        <div className="hh-hero__meta">
          <span><Nfc size={15} /> NFC + QR sharing</span>
          <span><MessageCircle size={15} /> WhatsApp-native</span>
          <span><WalletCards size={15} /> INR pricing</span>
        </div>
      </div>

      <div className="hh-hero__art">
        <div className="hh-hero__orb hh-hero__orb--one" />
        <div className="hh-hero__orb hh-hero__orb--two" />
        <div className="hh-hero__image-frame">
          <img
            src={`${ASSET}1784890262322-hihello-hero.webp`}
            alt="Indian professional sharing a digital profile with an NFC card and smartphone"
            fetchPriority="high"
          />
        </div>
        <div className="hh-float-card hh-float-card--tap">
          <span className="hh-float-card__icon"><Nfc size={17} /></span>
          <span><b>Tap or scan</b><small>No app needed</small></span>
          <ArrowUpRight size={15} />
        </div>
        <div className="hh-float-card hh-float-card--price">
          <small>ONE-TIME CARD PRICE</small>
          <strong>₹599<span> onwards</span></strong>
          <i>Free profile to start</i>
        </div>
        <div className="hh-hero__stamp">BLINQ<br /><span>INDIA READY</span></div>
      </div>
      <div className="hh-hero__bottomline">
        <span>01 / DIGITAL FIRST</span>
        <span>02 / PHYSICAL WHEN YOU NEED IT</span>
        <span>03 / ALWAYS YOURS</span>
      </div>
    </section>
  );
}

function ProductCard({ product, index }) {
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  return (
    <Reveal delay={index * 65} className="hh-product-reveal">
      <article className={`hh-product-card hh-product-card--${index + 1}`}>
        <Link to={product.href} className="hh-product-card__image" aria-label={`View ${product.name} ${product.finish}`}>
          <span className="hh-product-card__label">{product.label}</span>
          <img src={product.image} alt={`${product.name} – ${product.finish}`} loading="lazy" />
          <span className="hh-product-card__quick"><ArrowUpRight size={17} /></span>
        </Link>
        <div className="hh-product-card__body">
          <span className="hh-product-card__finish">{product.finish}</span>
          <h3><Link to={product.href}>{product.name}</Link></h3>
          <div className="hh-product-card__price">
            <strong>{formatPrice(product.price)}</strong>
            <del>{formatPrice(product.originalPrice)}</del>
            <span>Save {formatPrice(product.saving)}</span>
          </div>
          <Link to={product.href} className="hh-product-card__link">Explore card <ArrowRight size={14} /></Link>
        </div>
        <span className="hh-product-card__discount">{discount}% OFF</span>
      </article>
    </Reveal>
  );
}

function ProductCollection() {
  return (
    <section className="hh-products" id="hh-cards">
      <div className="hh-container">
        <div className="hh-products__head">
          <div>
            <span className="hh-eyebrow"><i />YOUR HIHELLO ALTERNATIVE, AS A TAP CARD</span>
            <h2>Choose the card<br /><em>you want to carry.</em></h2>
            <p>Every card opens your live profile with one tap and carries a QR code for backup. Pick the finish that fits your style.</p>
          </div>
          <div className="hh-products__side-note"><span>06</span><small>WAYS TO<br />MAKE AN INTRODUCTION</small></div>
        </div>
        <div className="hh-products__grid">
          {products.map((product, index) => <ProductCard key={`${product.name}-${product.finish}`} product={product} index={index} />)}
        </div>
        <div className="hh-products__foot">
          <span><PackageCheck size={16} /> Ships across India in 3–7 days</span>
          <span><BadgeCheck size={16} /> One-time card purchase</span>
          <Link to="/products" className="hh-text-link">View all products <ArrowUpRight size={15} /></Link>
        </div>
      </div>
    </section>
  );
}


function OldVsNewSection() {
  return (
    <section className="hh-contrast">
      <div className="hh-container">
        <div className="hh-contrast__intro">
          <span className="hh-eyebrow"><i />PRICED IN RUPEES. SHARED BY TAP.</span>
          <h2>Less app friction.<br /><em>More real-world connection.</em></h2>
          <p>HiHello is a polished card app. Blinq adds an NFC card that ships in India, rupee pricing and WhatsApp and Call buttons on your profile.</p>
        </div>
        <div className="hh-contrast__list">
          {contrasts.map((item, index) => (
            <Reveal key={item.oldTitle} delay={index * 70} className="hh-contrast__row">
              <article className="hh-contrast__old">
                <span className="hh-contrast__index">0{index + 1}</span>
                <div><small>HIHELLO APPROACH</small><h3>{item.oldTitle}</h3><p>{item.oldText}</p></div>
              </article>
              <div className="hh-contrast__arrow"><ArrowRight size={18} /></div>
              <article className="hh-contrast__new">
                <span className="hh-contrast__check"><Check size={16} /></span>
                <div><small>THE BLINQ WAY</small><h3>{item.newTitle}</h3><p>{item.newText}</p></div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparisonTable() {
  return (
    <section className="hh-compare">
      <div className="hh-container">
        <SectionHeader
          eyebrow="THE DETAILS, SIDE BY SIDE"
          title={<>HiHello vs Blinq:<br /><em>app-first or card-first?</em></>}
          description="Both help you share your details. The differences are in how you pay, how you share and what arrives in your hand."
        />
        <div className="hh-compare__wrap">
          <table className="hh-compare__table">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="is-blinq"><span className="hh-compare__brand">Blinq</span><small>Rupees · card purchase</small></th>
                <th>HiHello Free<small>Free plan</small></th>
                <th>HiHello Professional<small>Paid plan</small></th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row">{row.feature}</th>
                  <td className="is-blinq">{row.blinq}</td>
                  <td>{row.free}</td>
                  <td>{row.pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hh-compare__note">Comparison reflects the details shown on the referenced HiHello alternative page. HiHello features and plan terms can change; check each provider’s current plan before purchasing.</p>
      </div>
    </section>
  );
}

function BenefitsSection() {
  return (
    <section className="hh-benefits">
      <div className="hh-container">
        <div className="hh-benefits__top">
          <SectionHeader
            eyebrow="WHY MAKE THE SWITCH?"
            title={<>A better handover.<br /><em>A simpler way to stay current.</em></>}
            description="Keep the convenience of a digital profile and add a physical card when it makes sense for the way you meet people."
          />
          <div className="hh-benefits__aside"><span>ONE PROFILE</span><b>Many ways<br />to connect.</b><i><Nfc size={28} /></i></div>
        </div>
        <div className="hh-benefits__grid">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <Reveal delay={index * 55} key={benefit.number} className="hh-benefit-reveal">
                <article className="hh-benefit-card">
                  <div className="hh-benefit-card__meta"><span>{benefit.number}</span><Icon size={22} strokeWidth={1.55} /></div>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.text}</p>
                  <span className="hh-benefit-card__line" />
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) setStarted(true);
    }, { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [started]);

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

  const stats = [
    { icon: Smartphone, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created", note: "As of Nov 2026" },
    { icon: PackageCheck, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped", note: "As of Nov 2026" },
    { icon: Truck, value: `${counts[2]}–10`, label: "Days to deliver", note: "Order to doorstep" },
  ];

  return (
    <section className={`hh-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="hh-container hh-traction__inner">
        <div className="hh-traction__heading">
          <span className="hh-eyebrow"><i />OUR JOURNEY SO FAR</span>
          <h2>Early<br /><em>Traction.</em></h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="hh-traction__stats">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <article className={`hh-traction__stat hh-traction__stat--${index + 1}`} key={stat.label}>
                <div className="hh-traction__icon"><Icon size={22} strokeWidth={1.6} /></div>
                <div><strong>{stat.value}</strong><h3>{stat.label}</h3><p>{stat.note}</p></div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const whyFeatures = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "NFC tap + QR + link sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Multiple profile types", values: ["yes", "no", "no", "partial"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "no"] },
  { name: "Lead capture", values: ["yes", "no", "no", "no"] },
  { name: "Team / multi-user dashboard", values: ["yes", "no", "partial", "partial"] },
  { name: "Real-time analytics", values: ["yes", "no", "yes", "yes"] },
  { name: "One-time payment, no subscription", values: ["partial", "no", "yes", "yes"] },
];

function WhyBlinq() {
  const value = (status) => {
    if (status === "yes") return <span className="hh-why__check">✓</span>;
    if (status === "partial") return <span className="hh-why__partial">Partially</span>;
    return <span className="hh-why__cross">×</span>;
  };
  return (
    <section className="hh-why">
      <div className="hh-container">
        <div className="hh-why__heading">
          <span className="hh-eyebrow"><i />THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>More than a paper card or a link page: Blinq brings NFC cards, QR sharing and digital identity tools together for India's businesses, professionals and families.</p>
        </div>
        <div className="hh-why__table-wrap">
          <table className="hh-why__table">
            <thead><tr><th>Capability</th><th className="is-featured"><b>◉ Blinq</b><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Link-in-Bio<small>Linktree</small></th><th>Other NFC Apps<small>Bling, Popl, etc.</small></th></tr></thead>
            <tbody>{whyFeatures.map((feature) => <tr key={feature.name}><th scope="row">{feature.name}</th>{feature.values.map((status, index) => <td key={`${feature.name}-${index}`} className={index === 0 ? "is-featured" : ""}>{value(status)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function FAQSection() {
  return (
    <section className="hh-faq" id="hh-faq">
      <div className="hh-container hh-faq__inner">
        <div className="hh-faq__heading">
          <span className="hh-eyebrow"><i />GOOD TO KNOW</span>
          <h2>HiHello alternative<br /><em>FAQs.</em></h2>
          <p>Common questions about moving your digital business card to Blinq in India.</p>
          <a className="hh-faq__mail" href="mailto:hello@blinq.com">Still have questions? Talk to us <ArrowUpRight size={15} /></a>
        </div>
        <div className="hh-faq__list">
          {faqs.map((faq, index) => (
            <details className="hh-faq__item" key={faq.q} open={index === 0}>
              <summary><span>{faq.q}</span><span className="faq-toggle-icon" aria-hidden="true" /></summary>
              <div className="hh-faq__answer">{faq.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const exploreLinks = [
  { label: "Best NFC business card in India", href: "/best-nfc-business-card-india", type: "GUIDE" },
  { label: "NFC business cards", href: "/collections/nfc-cards", type: "COLLECTION" },
  { label: "Shop all products", href: "/products", type: "SHOP" },
  { label: "Metal NFC business card", href: "/products/metal-nfc-business-card", type: "PRODUCT" },
  { label: "PVC NFC business card", href: "/products/pvc-nfc-business-card", type: "PRODUCT" },
  { label: "Popl alternative India", href: "/popl-alternative-india", type: "COMPARISON" },
];

function ExploreMore() {
  return (
    <section className="hh-explore">
      <div className="hh-container">
        <div className="hh-explore__header">
          <div><span className="hh-eyebrow"><i />KEEP EXPLORING</span><h2>Compare more.<br /><em>Find your fit.</em></h2></div>
          <p>Weighing more than one option? Explore the card range and other comparisons before you choose.</p>
        </div>
        <div className="hh-explore__grid">
          {exploreLinks.map((item, index) => (
            <Link to={item.href} className="hh-explore__link" key={item.label}>
              <span className="hh-explore__number">0{index + 1}</span>
              <div><small>{item.type}</small><b>{item.label}</b></div>
              <ArrowUpRight size={17} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="hh-final-cta">
      <div className="hh-final-cta__pattern" aria-hidden="true" />
      <div className="hh-container hh-final-cta__inner">
        <div className="hh-final-cta__copy">
          <span className="hh-eyebrow"><i />YOUR NEXT INTRODUCTION STARTS HERE</span>
          <h2>Take your free<br /><em>profile for a spin.</em></h2>
          <p>Move your details over in a few minutes. Share your profile today, and add a card when you are ready.</p>
          <div className="hh-final-cta__actions">
            <Link to="/signup" className="hh-button hh-button--light">Create your free profile <ArrowRight size={16} /></Link>
            <Link to="/products" className="hh-button hh-button--ghost">Browse NFC cards</Link>
          </div>
          <div className="hh-final-cta__trust"><span><Check size={14} /> Free profile to start</span><span><Check size={14} /> INR card pricing</span><span><Check size={14} /> Delivered across India</span></div>
        </div>
        <div className="hh-final-cta__visual">
          <div className="hh-final-cta__image-back"><img src={`${ASSET}1793444979175-akash-sharma-profile-1.webp`} alt="Example digital profile displayed on a smartphone" loading="lazy" /></div>
          <div className="hh-final-cta__card"><img src={`${ASSET}1796381022092-black-metal-cardartboard-60.webp`} alt="Black metal NFC card" loading="lazy" /></div>
          <span className="hh-final-cta__orbit hh-final-cta__orbit--one" />
          <span className="hh-final-cta__orbit hh-final-cta__orbit--two" />
        </div>
      </div>
    </section>
  );
}

export default function HiHelloAlternative() {
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "HiHello Alternative India | Blinq",
    description: "Compare HiHello and Blinq for India. Start with a free digital profile and add an NFC card with INR pricing, WhatsApp buttons and QR sharing.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/hihello-alternative-india`,
  };

  return (
    <>
      <SEO
        title="HiHello Alternative India | Free Profile + NFC Card | Blinq"
        description="Looking for a HiHello alternative in India? Start with a free Blinq profile, WhatsApp buttons and optional NFC cards priced in INR."
        path="/hihello-alternative-india"
        image={`${ASSET}1784890262322-hihello-hero.webp`}
        structuredData={pageSchema}
      />
      <main className="hh-page">
        <HeroSection />
        <div className="hh-feature-strip">
          <span><Nfc size={16} /> NFC + QR sharing</span><i />
          <span><MessageCircle size={16} /> WhatsApp-native</span><i />
          <span><WalletCards size={16} /> INR · GST invoice</span><i />
          <span><Globe2 size={16} /> Multi-language</span>
        </div>
        <ProductCollection />
        <OldVsNewSection />
        <ComparisonTable />
        <BenefitsSection />
        <EarlyTraction />
        <WhyBlinq />
        <FAQSection />
        <ExploreMore />
        <FinalCTA />
      </main>
    </>
  );
}
