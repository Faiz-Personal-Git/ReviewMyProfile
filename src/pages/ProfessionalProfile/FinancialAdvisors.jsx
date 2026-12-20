import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Check, UserRound, Package, Truck,
  Smartphone, BadgeCheck, MessageCircle, Eye, Languages,
  RefreshCw, ShieldCheck, FileCheck2, Handshake
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./FinancialAdvisors.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1784108995250-founders.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782984300813-business-profile-hero.webp",
  meeting: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783164444501-meeting.webp",
  referrals: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783166570284-linkedln-dms.webp",
  lifeEvent: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783165097147-onboarding.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  blackPvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",
  whitePvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp"
};

const products = [
  { name: "Metal NFC Business Card", price: "₹1,999", oldPrice: "₹2,499", saving: "₹500", label: "Premium", image: ASSETS.metal, href: "/products/metal-nfc-business-card" },
  { name: "Black PVC NFC Digital Business Card", price: "₹999", oldPrice: "₹1,299", saving: "₹300", label: "Black Edition", image: ASSETS.blackPvc, href: "/products/pvc-nfc-business-card?variant=black" },
  { name: "White PVC NFC Business Card", price: "₹899", oldPrice: "₹1,299", saving: "₹400", label: "Signature", image: ASSETS.whitePvc, href: "/products/pvc-nfc-business-card?variant=white" }
];

const benefits = [
  { icon: BadgeCheck, title: "Who you are, in their hand", text: "Present your practice, the services you advise on and the registration or qualification details you maintain — clearly, so a new client has something to check." },
  { icon: Handshake, title: "Reachable across a long relationship", text: "Clients return at life events, not on a schedule. Call and WhatsApp buttons help them reach you in one tap, years after the card was handed over." },
  { icon: Languages, title: "Speaks to two generations", text: "Multi-language support means the same profile reads clearly for a retired parent and the working son or daughter who asked around on their behalf." },
  { icon: RefreshCw, title: "Details that stay current", text: "Change your office, add a service line or update your registration details once — every card you have handed out shows the current version." }
];

const features = [
  { icon: Smartphone, title: "Tap or scan, any phone", text: "The card carries both an NFC chip and a printed QR. Newer phones tap, older phones scan, and the profile opens across your desk or at a client's dining table." },
  { icon: FileCheck2, title: "Services and credentials", text: "List what you advise on and display the registration or qualification details you hold. You enter and maintain them, so they stay accurate." },
  { icon: MessageCircle, title: "Call and WhatsApp buttons", text: "How clients actually reach an advisor between reviews — one tap each, no number copied between apps." },
  { icon: Languages, title: "Multi-language support", text: "Present your profile in the language your client is most comfortable reading. Set it once from the dashboard." },
  { icon: Eye, title: "Tap analytics", text: "See how often your profile is opened after a first meeting — a rough read on which conversations are still live." },
  { icon: RefreshCw, title: "Editable whenever things change", text: "The card is one-time; your services, office and details behind it change as your practice does." }
];

const useCases = [
  {
    number: "01", eyebrow: "THE FIRST MEETING", title: "When they are still deciding",
    text: "A first meeting rarely ends in a decision. One tap leaves your services, credentials and office details on their phone — so when they sit down to think it over that weekend, you are still in the room.",
    bullets: ["Something to review, not just recall", "Saved to contacts, correctly"],
    image: ASSETS.meeting
  },
  {
    number: "02", eyebrow: "FAMILY REFERRALS", title: "The referral that crosses a generation",
    text: "A client recommends you to their son, sister or colleague. Instead of a number with no context, your profile link arrives showing what you advise on and who you are — half the introduction already done.",
    bullets: ["Arrives with context, not blind", "Forwarded in one message"],
    image: ASSETS.referrals
  },
  {
    number: "03", eyebrow: "YEARS LATER", title: "The call that comes at a life event",
    text: "A new job, a house, a child, a retirement. Clients resurface when something changes — and because your details update themselves, the contact they saved years ago still reaches you.",
    bullets: ["Still correct after an office move", "No relationship lost to an old number"],
    image: ASSETS.lifeEvent
  }
];

const comparison = [
  ["One-tap NFC sharing", "yes", "no", "no"],
  ["Save to phone contacts", "yes", "no", "partial"],
  ["Services & credentials shown", "yes", "partial", "partial"],
  ["One-tap Call & WhatsApp", "yes", "partial", "yes"],
  ["Details still correct years later", "yes", "no", "partial"],
  ["Update without reprinting", "yes", "no", "partial"],
  ["Multi-language support", "yes", "no", "partial"],
  ["One-time price (no monthly)", "yes", "yes", "partial"]
];

const faqs = [
  ["What is the best digital visiting card for financial advisors in India?", "The best digital visiting card for financial advisors in India is one a prospective client can actually check: an NFC + QR card opening a profile with the services you advise on, registration and credential details you maintain, your office and one-tap contact, editable whenever anything changes. ProfileTap includes this with a one-time card price and 7 years of Pro."],
  ["Is this an NFC card for financial advisors made and shipped in India?", "Yes. Choose metal for client meetings or PVC for everyday use, with an NFC chip and printed QR on the back. It is priced in rupees with a GST invoice and ships nationwide. The profile it opens stays editable as your registrations or office change."],
  ["How do financial advisors share contact details today?", "A printed card at the end of a meeting leaves a client with a name and number, but money decisions can take weeks. A tap-and-save digital profile leaves your services and details with them while they decide."],
  ["Can I display my registration or qualification details?", "Yes. The profile has space for the registration numbers and qualifications you hold, and you enter and maintain them yourself. ProfileTap does not verify, issue or endorse credentials; keep those fields accurate and update them if anything changes. Nothing on the profile constitutes financial advice or a recommendation."],
  ["Will an older client manage it without help?", "Yes. A client taps the card or scans the QR, and the profile opens in the browser already on the phone. There is nothing to install or sign up for."],
  ["What happens if I move office or change my number?", "Update it once in the dashboard and every card you have handed out points at the current details. A client who saved you years ago can still reach you when they change jobs, buy a house or need advice."],
  ["We are a firm with several advisors — does that work?", "Yes. Each advisor can carry a card pointing at their own profile with their own details, or the firm can present as one practice with a shared services list and enquiry route."],
  ["Is it a one-time purchase, and do I get a GST invoice?", "The card is a one-time purchase with 7 years of Pro included and a GST invoice, shipped across India. There is also a free forever plan if you want to build your profile before ordering."],
  ["Do I get a financial advisor visiting card design with it?", "Yes. The design team sets up the card with your name, qualifications and branding before it is printed. The free plan gives you the digital profile only, so the design service applies once you order a physical card."]
];

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setStarted(true);
    }, { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return undefined;
    const startTime = performance.now();
    let frame;
    const animate = (now) => {
      const progress = Math.min((now - startTime) / 1800, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounts([Math.round(5000 * eased), Math.round(3000 * eased)]);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  const milestones = [
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped" },
    { icon: Truck, value: "7–10", label: "Days to deliver" }
  ];

  return <section className="dt-traction" ref={sectionRef}>
    <div className="dt-traction__container">
      <div className="dt-traction__heading"><span className="dt-eyebrow">OUR JOURNEY SO FAR</span><h2>Early Traction</h2><p>Small steps. Meaningful connections.</p></div>
      <div className="dt-traction__timeline">{milestones.map(({ icon: Icon, value, label }) => <article className="dt-traction__item" key={label}><div className="dt-traction__icon"><Icon size={22} strokeWidth={1.8}/></div><strong>{value}</strong><h3>{label}</h3></article>)}</div>
    </div>
  </section>;
}

function WhyBlinq() {
  const renderValue = (value) => value === "yes" ? <span className="dt-compare-check">✓</span> : value === "partial" ? <span className="dt-compare-partial">Partially</span> : <span className="dt-compare-cross">×</span>;
  return <section className="dt-why"><div className="dt-why__container">
    <div className="dt-why__heading"><span className="dt-eyebrow">WHAT A PAPER CARD CAN'T PROVE</span><h2>Give clients something they can check.</h2><p>A printed card asks a prospective client to trust you on the strength of a logo. A live profile lets them see your services and details for themselves — and still find you years later, when something in their life changes.</p></div>
    <div className="dt-compare-wrap"><table className="dt-compare">
      <thead><tr><th>Capability</th><th className="dt-compare-featured"><span className="dt-compare-brand">◉ Blinq</span><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Link-in-Bio<small>Linktree, etc.</small></th></tr></thead>
      <tbody>{comparison.map(([label, ...values]) => <tr key={label}><td>{label}</td>{values.map((value, index) => <td className={index === 0 ? "dt-compare-featured" : ""} key={`${label}-${index}`}>{renderValue(value)}</td>)}</tr>)}</tbody>
    </table></div>
  </div></section>;
}

function ProductCard({ product }) {
  return <article className="dt-product"><Link to={product.href} className="dt-product__image"><img src={product.image} alt={product.name} loading="lazy"/><span>{product.label}</span></Link>
    <div className="dt-product__info"><h3><Link to={product.href}>{product.name}</Link></h3><div className="dt-product__price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div><small>Save {product.saving}</small></div>
  </article>;
}

export default function FinancialAdvisors() {
  const schema = {
    "@context": "https://schema.org", "@type": "WebPage",
    name: "Digital Visiting Card for Financial Advisors",
    description: "NFC and QR digital visiting card for financial advisors with services, credentials, office details and one-tap contact.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/professional-profile/financial-advisors`
  };

  return <>
    <SEO title="Digital Visiting Card for Financial Advisors | Blinq" description="A digital visiting card for financial advisors with services, credentials, office details and one-tap Call and WhatsApp." path="/professional-profile/financial-advisors" image={ASSETS.hero} structuredData={schema}/>
    <main className="rp-financial-advisors">
      <section className="dt-hero">
        <div className="dt-hero__copy">
          <span className="dt-eyebrow"><i/> DIGITAL IDENTITY FOR FINANCIAL ADVISORS</span>
          <h1>The Digital Visiting Card for Financial Advisors <em>Clients Can Actually Check</em></h1>
          <p>An NFC + QR card that opens your live profile in one tap — the services you advise on, your registration and credential details as you maintain them, your office and a WhatsApp button — so a prospective client can see who they are dealing with before the first meeting ends.</p>
          <div className="dt-hero__points"><span><Check size={14}/> NFC Tap + QR</span><span><Check size={14}/> Services & Credentials</span><span><Check size={14}/> One-Tap Call & WhatsApp</span><span><Check size={14}/> Edit Anytime, No Reprint</span></div>
          <div className="dt-hero__actions"><Link to="/signup" className="dt-button dt-button--dark">Create your free profile <ArrowRight size={16}/></Link><a href="#cards" className="dt-button dt-button--outline">Explore cards</a></div>
        </div>
        <div className="dt-hero__visual"><img src={ASSETS.hero} alt="Financial advisor sharing a digital visiting card with a client across a desk" fetchPriority="high"/><div className="dt-hero__note"><span>PEOPLE HAND OVER MONEY TO A PERSON.</span><b>Give them something to trust.</b></div></div>
      </section>

      <section className="dt-intro"><div><span className="dt-eyebrow">BUILT FOR ADVISORY PRACTICE</span><p>People hand over money to a person.<br/><em>Give them something to check.</em></p></div><div className="dt-intro__steps"><span>01</span><i/><span>02</span><i/><span>03</span><small>TAP · CHECK · CONNECT</small></div></section>

      <section className="dt-products" id="cards"><div className="dt-section-head"><div><span className="dt-eyebrow">PICK THE CARD CLIENTS CAN VERIFY</span><h2>A card that fits <em>your practice.</em></h2><p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice — metal carries well into a client meeting, PVC is the practical everyday option.</p></div><span className="dt-count">03 CARD OPTIONS</span></div><div className="dt-products__grid">{products.map((product) => <ProductCard key={product.name} product={product}/>)}</div></section>

      <section className="dt-proof"><div className="dt-proof__heading"><span className="dt-eyebrow">WHY A LIVE PROFILE BUILDS TRUST</span><h2>More than a name and number. <em>Something to check.</em></h2></div><div className="dt-proof__logos"><span>SERVICES</span><span>CREDENTIALS</span><span>OFFICE DETAILS</span><span>WHATSAPP</span><span>MULTI-LANGUAGE</span><span>LIVE UPDATES</span></div></section>

      <section className="dt-features"><div className="dt-section-head"><div><span className="dt-eyebrow">BUILT FOR ADVISORY PRACTICE</span><h2>Why a Digital Visiting Card for Financial Advisors <em>Builds Trust Faster</em></h2><p>Everything a prospective client needs to decide you are worth a meeting — and everything you need to keep it accurate.</p></div></div><div className="dt-feature-grid">{benefits.map(({icon:Icon,title,text},index)=><article className="dt-feature" key={title}><span className="dt-feature__number">0{index+1}</span><div className="dt-feature__icon"><Icon size={19} strokeWidth={1.7}/></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="dt-before-after"><div className="dt-before-after__heading"><span className="dt-eyebrow">A NAME AND A NUMBER IS A LOT TO ASK SOMEONE TO TRUST</span><h2>Give them more than <em>a printed card.</em></h2><p>Money decisions take weeks. Your contact details and credentials should still be there when the client is ready.</p></div><div className="dt-before-after__grid">
        <article><span className="dt-before-after__label">THE PRINTED CARD</span><h3>Just a name and number</h3><div className="dt-advisor-card"><strong>YOUR NAME</strong><span>Financial Advisor</span><small>Phone · Email · Office</small></div><ul><li>A name and number tells a first-time client little about your practice.</li><li>Money decisions take weeks; the card is lost before they decide.</li><li>Change offices or services and the whole batch is outdated.</li><li>A family referral arrives as a number with no context.</li></ul><b>STATIC. LIMITED. EASY TO LOSE.</b></article>
        <article><span className="dt-before-after__label">THE BLINQ WAY</span><h3>Services & credentials in one tap</h3><img src={ASSETS.profile} alt="Digital business profile displayed on a smartphone" loading="lazy"/><ul><li>One tap opens services, credentials and office details.</li><li>Clients can reach you months or years later.</li><li>Forwarded profile arrives with context attached.</li><li>Update details anytime — no reprint.</li></ul><b>CHECKABLE. CURRENT. EASY TO REACH.</b></article>
      </div></section>

      <section className="dt-features dt-benefit"><div className="dt-section-head"><div><span className="dt-eyebrow">KEEP THE DETAILS ACCURATE</span><h2>A profile that grows <em>with your practice.</em></h2><p>You maintain the details. Clients can check what you choose to publish.</p></div></div><div className="dt-feature-grid">
        <article className="dt-feature"><span className="dt-feature__number">01</span><div className="dt-feature__icon"><BadgeCheck size={19}/></div><h3>Publish credentials you maintain</h3><p>Display your registration and qualification details. You enter and update them; ProfileTap does not verify or endorse credentials.</p></article>
        <article className="dt-feature"><span className="dt-feature__number">02</span><div className="dt-feature__icon"><ShieldCheck size={19}/></div><h3>Choose what clients can see</h3><p>Share the professional information relevant to your practice and update or hide details whenever needed.</p></article>
        <article className="dt-feature"><span className="dt-feature__number">03</span><div className="dt-feature__icon"><MessageCircle size={19}/></div><h3>Stay reachable between reviews</h3><p>Clients can call or WhatsApp you when a new question or life event brings them back.</p></article>
      </div></section>

      <EarlyTraction/>

      <section className="dt-use"><div className="dt-use__heading"><span className="dt-eyebrow">WHERE IT WORKS</span><h2>Where Financial Advisors <em>Share Their Card</em></h2><p>At the first meeting, in the family group, and at the life event years later.</p></div><div className="dt-use__list">{useCases.map((item)=><article className="dt-use__item" key={item.number}><div className="dt-use__image"><img src={item.image} alt={item.title} loading="lazy"/></div><div className="dt-use__copy"><span>{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p><ul>{item.bullets.map((bullet)=><li key={bullet}>{bullet}</li>)}</ul></div></article>)}</div></section>

      <WhyBlinq/>

      <section className="dt-cta"><div className="dt-cta__copy"><span className="dt-eyebrow">GIVE THEM SOMETHING TO TRUST</span><h2>A card clients can <em>check and keep.</em></h2><p>Give clients a way to review your services, credentials and office details — and a contact that still works when life changes.</p><div><Link to="/signup" className="dt-button dt-button--light">Start free <ArrowRight size={16}/></Link><a href="mailto:info@profiletap.io" className="dt-button dt-button--white-outline">Contact us</a></div><small>One-time card price · 7 years of Pro included · Free forever plan · GST invoice</small></div><div className="dt-cta__visual"><img src={ASSETS.profile} alt="Digital professional profile on a phone" loading="lazy"/></div></section>

      <section className="dt-faq" id="faqs"><div className="dt-faq__container"><div className="dt-faq__heading"><span className="dt-eyebrow">NEED TO KNOW MORE?</span><h2>Financial Advisor Visiting Card FAQs</h2><p>What advisors and planners ask before ordering.</p></div><div className="dt-faq__list">{faqs.map(([question,answer])=><details className="dt-faq__item" key={question}><summary>{question}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></div></section>

      <section className="dt-contact"><div><span className="dt-eyebrow">STILL HAVE QUESTIONS?</span><h2>Let's find the right <em>card for your practice.</em></h2><p>We usually reply within a few hours.</p></div><a href="mailto:info@profiletap.io" className="dt-button dt-button--light">Email our team <ArrowUpRight size={16}/></a></section>
    </main>
  </>;
}
