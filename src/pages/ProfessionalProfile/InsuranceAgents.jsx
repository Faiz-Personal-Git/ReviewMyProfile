import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Check, UserRound, Package, Truck,
  Smartphone, BadgeCheck, MessageCircle, Eye, Languages,
  RefreshCw, ShieldCheck, FileCheck2, Handshake
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./InsuranceAgents.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785399077125-hero-2-.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785399201961-why-profile.webp",
  oldCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785735796087-old-way-insurance-agents.webp",
  newCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785401730652-new-way-card.webp",
  meeting: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785402311481-first-meeting.webp",
  renewal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785402334739-renewal-season.webp",
  referrals: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785402353203-referrals-3-.webp",
  whitePvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp",
  blackMetal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785581738290-product-image-balck-metal-card-3-3-.webp",
  silverMetal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785581379173-product-image-silver-metal-card-2-3-.webp"
};

const products = [
  { name: "PVC NFC Business Card — White", price: "₹599", oldPrice: "₹849", saving: "₹250", label: "Bestseller", image: ASSETS.whitePvc, href: "/products/pvc-nfc-business-card?variant=white" },
  { name: "Metal NFC Business Card", price: "₹1,899", oldPrice: "₹2,599", saving: "₹700", label: "Premium", image: ASSETS.blackMetal, href: "/products/metal-nfc-business-card" },
  { name: "Metal NFC Business Card — Silver", price: "₹2,099", oldPrice: "₹2,899", saving: "₹800", label: "Premium Silver", image: ASSETS.silverMetal, href: "/products/metal-nfc-business-card?variant=silver" }
];

const benefits = [
  { icon: BadgeCheck, title: "Show the credentials, not just a number", text: "Display your IRDAI licence number, the insurers you represent and your years in the field — details a family can check before handing over a premium." },
  { icon: FileCheck2, title: "All your policy lines in one place", text: "List life, health, motor, travel and term insurance, with a brochure, calculator or quote link under each relevant product." },
  { icon: RefreshCw, title: "Built for the renewal call", text: "Clients keep a saved profile long after a paper card is lost, so renewal reminders and claim-time questions reach a live number." },
  { icon: MessageCircle, title: "Referrals carry your full profile", text: "A profile link forwards on WhatsApp with your credentials and policy lines attached — no one has to retype a number." }
];

const features = [
  { icon: Smartphone, title: "NFC tap + QR share", text: "Newer phones tap, older phones scan. The same profile opens at a home visit, branch desk or hospital counter, without an app." },
  { icon: FileCheck2, title: "Licence & insurer details", text: "Add your IRDAI licence number, insurers represented and office address, so first-time clients can check who they are dealing with." },
  { icon: Package, title: "Every policy line listed", text: "Show life, health, motor, term and travel products, each with its own brochure, calculator or quote link." },
  { icon: MessageCircle, title: "One-tap Call & WhatsApp", text: "At claim time, clients can open the saved profile and reach you directly with the policy number or query." },
  { icon: Eye, title: "Tap & click analytics", text: "See when clients open your profile and which policy links they tap, helping you time a useful follow-up." },
  { icon: RefreshCw, title: "Always-current details", text: "Change your number, branch or insurer once. Every card you have already handed out shows the updated information." }
];

const useCases = [
  { number: "01", eyebrow: "FIRST MEETING", title: "The first home visit", text: "You sit with a family for the first time. They tap your card and save your licence details, insurers and product list — the trust conversation starts before the brochure even opens.", bullets: ["Credentials visible in one tap", "Full product range, not one designation"], image: ASSETS.meeting },
  { number: "02", eyebrow: "RENEWAL SEASON", title: "The renewal reminder", text: "A year later the premium is due. The client still has your profile saved, taps Call, and reaches you instead of searching for an old paper card or an aggregator listing.", bullets: ["A saved profile outlives the paper card", "Renewal reaches a live number"], image: ASSETS.renewal },
  { number: "03", eyebrow: "REFERRALS", title: "The family referral", text: "A happy client's brother needs health cover. Your profile link is forwarded on WhatsApp with licence details and policy lines attached — you are introduced properly, not as a bare number.", bullets: ["One link carries your credentials", "New enquiries arrive on WhatsApp"], image: ASSETS.referrals }
];

const comparison = [
  ["One-tap NFC sharing", "yes", "no", "no"], ["QR sharing", "yes", "yes", "yes"],
  ["Policy lines & brochure links", "yes", "no", "partial"], ["Lead capture to WhatsApp", "yes", "partial", "partial"],
  ["Live analytics", "yes", "no", "partial"], ["Update without reprinting", "yes", "no", "partial"],
  ["Multi-language support", "yes", "no", "partial"], ["One-time price (no monthly)", "yes", "yes", "partial"]
];

const faqs = [
  ["Which is the best digital visiting card for insurance agents in India?", "Choose an NFC + QR card that opens your licence details, policy lines and one-tap Call and WhatsApp, and that you can update without reprinting. ProfileTap includes a digital profile with a one-time card price and 7 years of Pro."],
  ["Is this an NFC card for insurance agents made and shipped in India?", "Yes. Choose metal for client visits or PVC for everyday use. Each card has an NFC chip and printed QR, is priced in rupees with a GST invoice and ships nationwide. The profile stays editable when you change insurer or branch."],
  ["How do insurance agents share contact details with clients?", "A client taps your card or opens your profile link. Your licence details, policy lines, Call and WhatsApp options are available together, so the client can save your details without typing a number."],
  ["Does this work for LIC, private life, health and general insurance agents?", "Yes. The same card can be used by agents working with a single insurer or across life, health, motor and general insurance lines, including POSPs and brokers. You choose which insurers and products appear on your profile."],
  ["Can a client reach me from the card at claim time?", "Yes. The saved profile includes a WhatsApp button, so a client can open it and contact you directly with a policy number or claim-related query. No app is required on either phone."],
  ["What happens when I change my number, branch or insurer?", "Update your number, branch address or insurer details once in the dashboard. Every card you have handed out points to the updated profile, without reprinting."],
  ["Can I show my IRDAI licence number and the insurers I represent?", "Yes. Your profile has room for your licence number, insurers represented, office address and policy lines. You control the information you publish and should keep it accurate and current."],
  ["Which card should an insurance agent choose?", "A metal NFC card suits advisors who meet clients face to face and want a premium handover. PVC is a practical everyday choice, and agency managers may order several for a team. Every card carries the same type of digital profile."],
  ["Is there a free plan before I buy a card?", "Yes. You can start with a free digital profile with QR and link sharing. The physical NFC card is an optional one-time purchase with a GST invoice and includes 7 years of Pro."],
  ["Will an older policyholder read the profile in Hindi?", "Yes. The profile supports multiple languages, so policyholders can read the information in a language they are comfortable with."],
  ["Do I get an insurance agent visiting card design with it?", "Yes. The card is set up with your name, branding and insurer details before printing. If motor policies are a major part of your work, you can ask for a vehicle insurance agent card sample."]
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

export default function InsuranceAgents() {
  const schema = {
    "@context": "https://schema.org", "@type": "WebPage",
    name: "Digital Visiting Card for Insurance Agents",
    description: "NFC and QR digital visiting card for insurance agents with services, credentials, office details and one-tap contact.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/professional-profile/insurance-agents`
  };

  return <>
    <SEO title="Digital Visiting Card for Insurance Agents | Blinq" description="An insurance agent visiting card with licence details, policy lines and one-tap Call and WhatsApp." path="/professional-profile/insurance-agents" image={ASSETS.hero} structuredData={schema}/>
    <main className="rp-insurance-agents">
      <section className="dt-hero">
        <div className="dt-hero__copy">
          <span className="dt-eyebrow"><i/> DIGITAL IDENTITY FOR FINANCIAL ADVISORS</span>
          <h1>The Insurance Agent Visiting Card <em>Clients Keep Until Renewal</em></h1>
          <p>A ProfileTap insurance agent visiting card is an NFC + QR smart card: clients tap once to save your licence details, the policy lines you handle — life, health, motor and term — and one-tap Call and WhatsApp. At renewal, claim time or when a family member asks for an advisor, they can reach you directly.</p>
          <div className="dt-hero__points"><span><Check size={14}/> NFC Tap + QR</span><span><Check size={14}/> Licence & Policy Lines</span><span><Check size={14}/> One-Tap Call & WhatsApp</span><span><Check size={14}/> Multi-Language Profile</span></div>
          <div className="dt-hero__actions"><Link to="/signup" className="dt-button dt-button--dark">Create your free profile <ArrowRight size={16}/></Link><a href="#cards" className="dt-button dt-button--outline">Explore cards</a></div>
        </div>
        <div className="dt-hero__visual"><img src={ASSETS.hero} alt="Insurance agent sharing a ProfileTap digital visiting card with a family at a home visit" fetchPriority="high"/><div className="dt-hero__note"><span>POLICIES ARE BOUGHT ON TRUST.</span><b>Be the advisor they can reach.</b></div></div>
      </section>

      <section className="dt-intro"><div><span className="dt-eyebrow">BUILT FOR RENEWALS & REFERRALS</span><p>Policies are bought on trust.<br/><em>Stay saved until renewal.</em></p></div><div className="dt-intro__steps"><span>01</span><i/><span>02</span><i/><span>03</span><small>TAP · SAVE · RENEW</small></div></section>

      <section className="dt-products" id="cards"><div className="dt-section-head"><div><span className="dt-eyebrow">CHOOSE THE CARD THAT BUILDS TRUST</span><h2>A card that fits <em>your client meetings.</em></h2><p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice — choose the finish that matches how you meet clients.</p></div><span className="dt-count">03 CARD OPTIONS</span></div><div className="dt-products__grid">{products.map((product) => <ProductCard key={product.name} product={product}/>)}</div></section>

      <section className="dt-proof"><div className="dt-proof__heading"><span className="dt-eyebrow">WHY INSURANCE AGENTS CHOOSE A LIVE PROFILE</span><h2>More than a number. <em>Credentials clients can check.</em></h2></div><div className="dt-proof__logos"><span>IRDAI LICENCE</span><span>INSURERS</span><span>POLICY LINES</span><span>WHATSAPP</span><span>MULTI-LANGUAGE</span><span>LIVE UPDATES</span></div></section>

      <section className="dt-features"><div className="dt-section-head"><div><span className="dt-eyebrow">BUILT FOR RENEWALS & REFERRALS</span><h2>Why a Digital Visiting Card for Insurance Agents <em>Builds Trust Faster</em></h2><p>Everything an advisor needs to be the one the family calls — at renewal, at claim time and for the next policy.</p></div></div><div className="dt-feature-grid">{benefits.map(({icon:Icon,title,text},index)=><article className="dt-feature" key={title}><span className="dt-feature__number">0{index+1}</span><div className="dt-feature__icon"><Icon size={19} strokeWidth={1.7}/></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="dt-before-after"><div className="dt-before-after__heading"><span className="dt-eyebrow">A PAPER CARD CANNOT PROVE YOU ARE LICENSED</span><h2>Give them more than <em>a name and number.</em></h2><p>A family may compare several advisors. Put your credentials, policy lines and live contact details in one place.</p></div><div className="dt-before-after__grid">
        <article><span className="dt-before-after__label">THE OLD WAY</span><h3>A number and a designation</h3><img src={ASSETS.oldCard} alt="Printed insurance agent visiting cards" loading="lazy"/><ul><li>No licence number, insurer names or proof on the card.</li><li>The card is often lost long before the renewal date arrives.</li><li>A branch or number change makes printed cards outdated.</li><li>Referrals stop at a number typed into WhatsApp.</li></ul><b>UNVERIFIED. LOST. FORGOTTEN.</b></article>
        <article><span className="dt-before-after__label">THE BLINQ WAY</span><h3>Credentials saved in one tap</h3><img src={ASSETS.newCard} alt="Insurance agent NFC card and digital profile" loading="lazy"/><ul><li>Licence details and insurers open instantly.</li><li>Clients can WhatsApp you at renewal and claim time.</li><li>Every policy line and brochure sits under one link.</li><li>Update details anytime — no reprint.</li></ul><b>SAVED. CURRENT. EASY TO REACH.</b></article>
      </div></section>

      <section className="dt-features dt-benefit"><div className="dt-section-head"><div><span className="dt-eyebrow">KEEP YOUR CLIENTS CONNECTED</span><h2>A profile that stays current <em>as your work changes.</em></h2><p>Change insurer, branch or number once — your saved profile stays current.</p></div></div><div className="dt-feature-grid">
        <article className="dt-feature"><span className="dt-feature__number">01</span><div className="dt-feature__icon"><BadgeCheck size={19}/></div><h3>Show your licence details</h3><p>Add your IRDAI licence number and the insurers you represent. You enter and maintain these details on your profile.</p></article>
        <article className="dt-feature"><span className="dt-feature__number">02</span><div className="dt-feature__icon"><ShieldCheck size={19}/></div><h3>List your policy lines</h3><p>Show life, health, motor, term and travel products with brochures or quote links under each.</p></article>
        <article className="dt-feature"><span className="dt-feature__number">03</span><div className="dt-feature__icon"><MessageCircle size={19}/></div><h3>Reachable at renewal and claim time</h3><p>One-tap Call and WhatsApp keep you reachable when clients need help.</p></article>
      </div></section>

      <EarlyTraction/>

      <section className="dt-use"><div className="dt-use__heading"><span className="dt-eyebrow">WHERE IT WORKS</span><h2>Where Insurance Agents <em>Use ProfileTap Every Week</em></h2><p>From the first home visit to the renewal reminder and family referral.</p></div><div className="dt-use__list">{useCases.map((item)=><article className="dt-use__item" key={item.number}><div className="dt-use__image"><img src={item.image} alt={item.title} loading="lazy"/></div><div className="dt-use__copy"><span>{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p><ul>{item.bullets.map((bullet)=><li key={bullet}>{bullet}</li>)}</ul></div></article>)}</div></section>

      <WhyBlinq/>

      <section className="dt-cta"><div className="dt-cta__copy"><span className="dt-eyebrow">BE THE ADVISOR EVERY CLIENT HAS SAVED</span><h2>A card clients can <em>keep until renewal.</em></h2><p>Give clients a way to check your licence, policy lines and WhatsApp — so when renewal or claim time comes, they can reach you.</p><div><Link to="/signup" className="dt-button dt-button--light">Start free <ArrowRight size={16}/></Link><a href="mailto:info@profiletap.io" className="dt-button dt-button--white-outline">Contact us</a></div><small>One-time card price · 7 years of Pro included · Free forever plan · GST invoice · Ships across India</small></div><div className="dt-cta__visual"><img src={ASSETS.profile} alt="Insurance agent digital profile with policy lines" loading="lazy"/></div></section>

      <section className="dt-faq" id="faqs"><div className="dt-faq__container"><div className="dt-faq__heading"><span className="dt-eyebrow">NEED TO KNOW MORE?</span><h2>Insurance Agent Visiting Card FAQs</h2><p>What insurance advisors ask before ordering.</p></div><div className="dt-faq__list">{faqs.map(([question,answer])=><details className="dt-faq__item" key={question}><summary>{question}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></div></section>

      <section className="dt-contact"><div><span className="dt-eyebrow">STILL HAVE QUESTIONS?</span><h2>Let's find the right <em>card for your agency.</em></h2><p>We usually reply within a few hours.</p></div><a href="mailto:info@profiletap.io" className="dt-button dt-button--light">Email our team <ArrowUpRight size={16}/></a></section>
    </main>
  </>;
}
