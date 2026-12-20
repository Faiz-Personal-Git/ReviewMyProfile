import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Nfc, MessageCircle, Languages, Phone,
  BarChart3, RefreshCw, QrCode, Contact, ShieldCheck, Users, CalendarCheck
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./LICAgents.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785234493866-hero.webp",
  paper: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785240128261-ps-old.webp",
  saved: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785241527822-ps-new.webp",
  prospect: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785234789253-uc-prospect.webp",
  renewal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785239778166-uc-renewal.webp",
  family: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785239138891-uc-family.webp",
  pvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785585282771-chatgpt-image-aug-1-2026-05_22_42-pm-1-.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  wood: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1784199692470-product-images-1-1-.webp"
};

const products = [
  { name: "PVC NFC Business Card", price: "₹999", old: "₹1,299", saving: "₹300", image: ASSETS.pvc, href: "/products/pvc-nfc-business-card" },
  { name: "Metal NFC Business Card", price: "₹1,999", old: "₹2,499", saving: "₹500", image: ASSETS.metal, href: "/products/nfc-metal-card" },
  { name: "Wooden NFC Business Card", price: "₹1,299", old: "₹1,799", saving: "₹500", image: ASSETS.wood, href: "/products/wooden-nfc-business-card" }
];

const capabilities = [
  { icon: QrCode, title: "NFC tap + QR share", text: "Newer phones tap the card; older phones scan the QR. Both open the same live profile in the browser." },
  { icon: MessageCircle, title: "WhatsApp & Save Contact", text: "Clients can save your number, call you or start a WhatsApp conversation for premiums, documents and quick queries." },
  { icon: RefreshCw, title: "Always-current details", text: "Update your phone number, branch, office address or designation once. Every card already handed out opens the latest details." },
  { icon: Contact, title: "A full QR code profile", text: "Bring your photo, agent code, branch, services, plan information and testimonials together in one professional profile." },
  { icon: Languages, title: "Multi-language profile", text: "Let clients read your profile in Hindi or another supported language they are comfortable with." },
  { icon: BarChart3, title: "Tap & click analytics", text: "See profile visits and link activity after meetings, then prioritise the follow-ups that matter." }
];

const useCases = [
  { no: "01", eyebrow: "PROSPECTING", title: "New prospect meetings", text: "At a society function, a client's office or over chai, tap your card and let the prospect save your details before the conversation ends. Your plan and service links are ready to show.", image: ASSETS.prospect, alt: "LIC agent sharing a digital visiting card with a prospect" },
  { no: "02", eyebrow: "SERVICING", title: "Renewals & policy servicing", text: "When a premium is due or a claim starts, the client opens the saved profile and reaches you on WhatsApp. Your current contact details stay available without searching for an old paper card.", image: ASSETS.renewal, alt: "Policyholder opening an LIC agent's digital profile for policy servicing" },
  { no: "03", eyebrow: "REFERRALS", title: "Family referrals", text: "A happy client can forward your profile link to relatives on WhatsApp. Your photo, services and contact details travel with the referral, so the next family knows who to call.", image: ASSETS.family, alt: "LIC agent discussing a digital profile with a family" }
];

const comparisonFeatures = [
  { name: "One-tap NFC sharing", values: ["yes", "no", "no", "partial"] },
  { name: "One-tap WhatsApp enquiry", values: ["yes", "no", "partial", "partial"] },
  { name: "Save to phone contacts", values: ["yes", "no", "partial", "partial"] },
  { name: "Live tap analytics", values: ["yes", "no", "partial", "yes"] },
  { name: "Update without reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "Multi-language support", values: ["yes", "no", "partial", "partial"] },
  { name: "One-time price (no monthly)", values: ["yes", "no", "no", "partial"] }
];

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="rp-compare-check">✓</span>;
  if (value === "partial") return <span className="rp-compare-partial">Partially</span>;
  return <span className="rp-compare-cross">×</span>;
}

function WhyBlinq() {
  return <section className="rp-why"><div className="rp-why__container">
    <div className="rp-why__heading"><span className="rp-eyebrow">THE BLINQ DIFFERENCE</span><h2>Why Blinq</h2><p>A paper card carries a number. Blinq gives LIC agents one live identity for contact details, service links and follow-ups — ready to share at every meeting.</p></div>
    <div className="rp-compare-wrap"><table className="rp-compare"><thead><tr><th>Capability</th><th className="rp-compare-featured"><span className="rp-compare-brand">◉ Blinq</span><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Brochure / Link-in-Bio<small>Static or social link</small></th><th>Other NFC Apps<small>Digital card tools</small></th></tr></thead><tbody>{comparisonFeatures.map((feature) => <tr key={feature.name}><td>{feature.name}</td>{feature.values.map((value, index) => <td key={`${feature.name}-${index}`} className={index === 0 ? "rp-compare-featured" : ""}><ComparisonValue value={value}/></td>)}</tr>)}</tbody></table></div>
  </div></section>;
}

const faqs = [
  ["What is the best digital visiting card for LIC agents in India?", "A useful digital visiting card pairs a durable NFC + QR card with a full digital profile: one-tap WhatsApp and Save Contact, plan and service links, multi-language display, and details you can update without reprinting. Blinq brings these together in one profile."],
  ["How do LIC agents share contact details with clients?", "Tap the NFC card on the client's phone or let them scan its QR code. Their browser opens your profile with your photo, phone number, WhatsApp button and services. You can also share the profile link directly."],
  ["Does the card work without an app?", "Yes. The NFC tap or QR scan opens the profile in the phone's browser. The client does not need to install an app to view your details, call you or open WhatsApp."],
  ["Can clients still reach me years after the first meeting?", "Yes. Once a client saves your profile, they can use it again at renewal, maturity or claim time. Your profile is live, so the current contact and office details appear when they open it."],
  ["What happens if my phone number changes?", "Update your number in the dashboard. The same card and profile link continue to open the latest details, so you do not need to print a new batch of cards."],
  ["Is there a free plan before I buy a card?", "The reference page states that a free profile is available with QR and link sharing. The physical NFC card is optional and is listed as a one-time purchase."],
  ["Should an LIC agent buy a PVC or a metal card?", "Both work the same way. PVC is a lighter, budget-friendly option for everyday prospecting. Metal is a more premium finish for agents who want a distinctive card."],
  ["Can my profile be shown in Hindi or my client's language?", "Yes. The reference page states that profiles support multiple languages, so clients can read your services in Hindi or another supported language."],
  ["Do I get an LIC agent visiting card design with it?", "The reference page says the design team can prepare the physical card with your name, branch and agency code before printing. You can ask to see a sample layout before placing the order."]
];

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !started) setStarted(true); }, { threshold: 0.35 });
    const element = sectionRef.current;
    if (element) observer.observe(element);
    return () => observer.disconnect();
  }, [started]);
  useEffect(() => {
    if (!started) return;
    const duration = 1800;
    const startTime = performance.now();
    let frame;
    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounts([Math.round(1000 * eased), Math.round(750 * eased), Math.round(7 * eased)]);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);
  const milestones = [
    { icon: "◉", value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created" },
    { icon: "▣", value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped" },
    { icon: "↗", value: `${counts[2]}–10`, label: "Days to deliver" }
  ];
  return <section className="ta-traction" ref={sectionRef}><div className="ta-traction__inner"><div className="ta-traction__heading"><span className="ta-eyebrow">OUR JOURNEY SO FAR</span><h2>Early Traction</h2><p>Small steps. Meaningful connections.</p></div><div className="ta-traction__items">{milestones.map((item) => <article className="ta-traction__item" key={item.label}><span className="ta-traction__icon">{item.icon}</span><strong>{item.value}</strong><h3>{item.label}</h3></article>)}</div></div></section>;
}

function ProductCard({ product }) {
  return <article className="ta-product"><Link to={product.href} className="ta-product__image"><img src={product.image} alt={product.name} loading="lazy"/><span>SAVE {product.saving}</span></Link><div className="ta-product__info"><h3><Link to={product.href}>{product.name}</Link></h3><div><strong>{product.price}</strong><del>{product.old}</del></div><small>Save {product.saving}</small></div></article>;
}

export default function LICAgents() {
  const schema = { "@context": "https://schema.org", "@type": "WebPage", name: "Digital Visiting Card for LIC Agents", description: "An NFC and QR digital visiting card for LIC agents, with one-tap WhatsApp, Save Contact, multilingual profiles and live details." };
  return <>
    <SEO title="Digital Visiting Card for LIC Agents | Blinq" description="Share your LIC agent profile, contact details and service links with one NFC tap or QR scan. Keep your number and branch details current." path="/digital-visiting-card-for-lic-agents" image={ASSETS.hero} structuredData={schema}/>
    <main className="lic-agents-page">
      <section className="ta-hero"><div className="ta-hero__copy"><span className="ta-eyebrow"><i/> NFC & QR FOR LIC AGENTS</span><h1>The LIC Agent <em>Visiting Card.</em></h1><p>One tap opens your full profile, and your number lands in the client's phone with a Save Contact button — so they can find you at premium, maturity and claim time, years after the first meeting.</p><div className="ta-hero__tags"><span><Nfc size={14}/> NFC Tap + QR</span><span><MessageCircle size={14}/> One-Tap WhatsApp</span><span><Contact size={14}/> Save Contact</span><span><Languages size={14}/> Multi-Language Profile</span></div><div className="ta-hero__actions"><Link to="/signup" className="ta-button ta-button--dark">Start free <ArrowRight size={16}/></Link><a href="#lic-products" className="ta-button ta-button--outline">See card options</a></div><div className="ta-hero__foot"><Nfc size={15}/> TAP OR SCAN. NO APP REQUIRED.</div></div><div className="ta-hero__visual"><img src={ASSETS.hero} alt="LIC agent sharing a ProfileTap digital visiting card with a client" fetchPriority="high"/><div className="ta-hero__note"><span>ONE CARD. EVERY RENEWAL.</span><b>Stay easy to find.</b></div></div></section>

      <section className="ta-intro"><div><span className="ta-eyebrow">THE RELATIONSHIP LASTS YEARS</span><p>Your contact should last <em>just as long.</em></p></div><span className="ta-intro__index">01 <i/> 02</span></section>

      <section className="ta-problem"><div className="ta-problem__heading"><span className="ta-eyebrow">THE PAPER CARD PROBLEM</span><h2>Why a paper LIC agent visiting card <em>costs you policies.</em></h2><p>Insurance is a years-long relationship, but a paper card rarely survives the week. A digital profile stays available when a premium is due or a client needs help.</p></div><div className="ta-why-work"><div className="ta-why-work__image"><img src={ASSETS.paper} alt="Worn paper visiting card lost among old documents" loading="lazy"/></div><div className="ta-why-work__copy"><span className="ta-eyebrow">PAPER CARD</span><h2>Printed once. <em>Forgotten fast.</em></h2><p>A paper card can be lost before the first premium is due. A new number or agency detail means another print run, and clients still have to type your number to reach you.</p><div className="ta-why-work__points"><span><ShieldCheck size={17}/> Lost before the first premium</span><span><RefreshCw size={17}/> Reprints with every change</span><span><Phone size={17}/> No direct WhatsApp or service links</span></div></div></div><div className="ta-why-work ta-why-work--reverse"><div className="ta-why-work__image"><img src={ASSETS.saved} alt="Client saving an LIC agent's ProfileTap profile with one tap" loading="lazy"/></div><div className="ta-why-work__copy"><span className="ta-eyebrow">PROFILETAP / BLINQ DIGITAL PROFILE</span><h2>Saved to their phone <em>in one tap.</em></h2><p>Tap or scan to open your profile and save your contact. Update your number or service links once; the same card keeps showing the latest information.</p><div className="ta-why-work__points"><span><Contact size={17}/> Save Contact in one tap</span><span><MessageCircle size={17}/> WhatsApp for reminders and documents</span><span><BarChart3 size={17}/> See taps and clicks after meetings</span></div></div></div></section>

      <section className="ta-products" id="lic-products"><div className="ta-section-head"><div><span className="ta-eyebrow">THE BLINQ STORE</span><h2>Pick the card for policy visits</h2><p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice. Choose the material that suits the way you meet clients.</p></div><Link to="/products" className="ta-text-link">Explore all products <ArrowUpRight size={15}/></Link></div><div className="ta-products__grid">{products.map((product) => <ProductCard key={product.name} product={product}/>)}</div><p className="ta-products__note">One-time card price · 7 years of Pro included · GST invoice · Ships across India</p></section>

      <EarlyTraction/>

      <section className="ta-capabilities"><div className="ta-section-head"><div><span className="ta-eyebrow">BUILT FOR INSURANCE WORK</span><h2>What a digital business card for LIC agents includes</h2><p>Everything a working agent needs to prospect, service policyholders and get referred — in one tap.</p></div></div><div className="ta-capabilities__grid">{capabilities.map(({icon: Icon,title,text},i)=><article className="ta-capability" key={title}><span>0{i+1}</span><div className="ta-capability__icon"><Icon size={19}/></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="ta-usecases"><div className="ta-usecases__heading"><span className="ta-eyebrow">WHERE YOU'LL USE IT</span><h2>Where LIC agents <em>use their card every week.</em></h2><p>From the first meeting to the tenth renewal — the card works at every stage of the policy relationship.</p></div><div className="ta-usecases__list">{useCases.map((item)=><article className="ta-usecase" key={item.no}><div className="ta-usecase__image"><img src={item.image} alt={item.alt} loading="lazy"/><span>{item.no}</span></div><div className="ta-usecase__copy"><span className="ta-eyebrow">{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div></section>

      <WhyBlinq/>

      <section className="ta-faq" id="faqs"><div className="ta-faq__heading"><span className="ta-eyebrow">NEED TO KNOW MORE?</span><h2>LIC agent visiting card FAQs</h2><p>What insurance agents ask before switching from paper.</p></div><div className="ta-faq__list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{a}</p></details>)}</div></section>

      <section className="ta-related"><span className="ta-eyebrow">EXPLORE MORE</span><h2>More for working professionals</h2><div><Link to="/digital-business-card-for-professionals">Digital Business Card for Professionals <ArrowUpRight size={14}/></Link><Link to="/nfc-business-card-india">NFC Business Card India <ArrowUpRight size={14}/></Link><Link to="/products/nfc-metal-card">Metal NFC Business Card <ArrowUpRight size={14}/></Link></div></section>

      <section className="ta-cta"><div className="ta-cta__copy"><span className="ta-eyebrow">BE THE AGENT CLIENTS CAN ALWAYS FIND</span><h2>One tap today. <em>Reachable at every renewal.</em></h2><p>Get the smart visiting card for LIC agents who plan to service policies for decades — with your profile and contact details always current.</p><div><Link to="/signup" className="ta-button ta-button--light">Start free <ArrowRight size={16}/></Link><Link to="/contact" className="ta-cta__contact">Need help choosing a card? Contact us</Link></div><small>One-time card price · 7 years of Pro included · Free forever plan · GST invoice · Ships across India</small></div><img src={ASSETS.metal} alt="NFC business card for LIC agents" loading="lazy"/></section>
    </main>
  </>;
}
