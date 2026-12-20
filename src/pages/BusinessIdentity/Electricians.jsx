import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, UserRound, Package, Truck, Zap,
  CalendarDays, MessageCircle, Images, RefreshCw, ChefHat, Star,
  ClipboardList, Check
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./Electricians.css";

const images = {
  // These are the image assets linked by the supplied ProfileTap electrician page.
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783158496103-agent-try-sell-property.webp",
  afterJob: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1784117943254-front-desk.webp",
  society: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783166570284-linkedln-dms.webp",
  breakdown: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782997730862-ps-new.webp",
  pvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785585282771-chatgpt-image-aug-1-2026-05_22_42-pm-1-.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  wooden: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1784199692470-product-images-1-1-.webp"
};

const products = [
  { name: "PVC NFC Business Card", price: "₹999", old: "₹1,299", saving: "₹300", image: images.pvc, href: "/products/pvc-nfc-business-card" },
  { name: "Metal NFC Business Card", price: "₹1,999", old: "₹2,499", saving: "₹500", image: images.metal, href: "/products/metal-nfc-business-card" },
  { name: "Wooden NFC Business Card", price: "₹1,299", old: "₹1,799", saving: "₹500", image: images.wooden, href: "/products/wooden-nfc-business-card" }
];

const useCases = [
  { number: "01", tag: "AFTER THE JOB", title: "The after-job handover", text: "Job done, payment made — the customer taps your card and your number and services are saved properly, not scribbled on a paper that gets thrown out.", note: "Saved correctly in one tap", image: images.afterJob },
  { number: "02", tag: "SOCIETY WORK", title: "Society & building referrals", text: "One flat's good work becomes the whole building's electrician. Your profile link gets forwarded in the society WhatsApp group with your services and number intact.", note: "One link forwards clean in any group", image: images.society },
  { number: "03", tag: "BREAKDOWNS", title: "The repeat breakdown call", text: "Months later the inverter trips or a fan burns out. The customer opens your saved profile, taps Call — and the job is yours before anyone else hears about it.", note: "First call at every breakdown", image: images.breakdown }
];

const includes = [
  { icon: Check, title: "NFC tap + QR share", text: "Newer phones tap, older phones scan; the same card opens on the customer's phone in a flat, a shop or the society office." },
  { icon: ClipboardList, title: "Your services, listed clearly", text: "Wiring, fan and light fitting, inverter setup, AC points, MCB and fault repair — show every service you offer." },
  { icon: MessageCircle, title: "One-tap Call & WhatsApp", text: "Customers open your saved profile and call or WhatsApp a photo of the problem in seconds." },
  { icon: RefreshCw, title: "Always-current number", text: "Change your SIM or add services once in the dashboard. Every card already handed out points to the new details." },
  { icon: Images, title: "Multi-language profile", text: "Show your services in Hindi or the language your customers read best." },
  { icon: Package, title: "Tap & click analytics", text: "See how many people saved your profile and track interest in your services." }
];

const designIdeas = [
  ["Name and trade first", "Keep your name, electrician title and primary phone number clear and easy to read."],
  ["List your core services", "Highlight house wiring, fan and light fitting, inverter setup, MCB and fault repair."],
  ["QR for toolbox or bike", "Use the same profile QR on your toolbox, bike box or shop shutter for walk-in enquiries."],
  ["Local-language profile", "Show service details in Hindi or the language your customers are most comfortable reading."]
];

const faqs = [
  ["What is the best digital visiting card for electricians in India?", "An NFC + QR card that saves your name, services and number in one tap, with Call and WhatsApp buttons for breakdown day. Blinq's digital profile can be updated without reprinting."],
  ["Is this an NFC card for electricians in India, with a GST bill?", "The source page describes a PVC card with an NFC chip and printed QR, priced in rupees and supplied with a GST invoice."],
  ["How do electricians share contact details with customers?", "A customer taps the card to open the electrician's profile, where name, services and number can be saved. The profile link can also be forwarded in a society group."],
  ["Can I put the same QR on my toolbox or bike?", "Yes. The source page says the same QR can be printed and placed on a toolbox, bike box or shop shutter. It opens the same profile."],
  ["What happens if my number changes?", "Update your number in the dashboard. The cards already shared continue opening the updated profile, so there is no need to reprint."],
  ["Which card should an electrician choose?", "The page recommends the PVC NFC card as light and durable for daily site work. Metal and wooden options are also listed."],
  ["Is there a free plan before I buy a card?", "The source page offers a free digital profile with QR and link sharing; the physical NFC card is an optional one-time purchase."],
  ["Will customers see my services in Hindi or Marathi?", "The page states that the profile supports multiple languages, including Hindi and Marathi."],
  ["Do I get an electrician visiting card design with it?", "The page says its design team sets up the physical card with your name, the work you take and your branding before printing."]
];

const comparisonFeatures = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "NFC tap + QR + link sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Multiple profile types", values: ["yes", "no", "no", "partial"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "no"] },
  { name: "Lead capture", values: ["yes", "no", "no", "no"] },
  { name: "Team / multi-user dashboard", values: ["yes", "no", "partial", "partial"] },
  { name: "Real-time analytics", values: ["yes", "no", "yes", "yes"] },
  { name: "One-time payment, no subscription", values: ["partial", "no", "yes", "yes"] }
];

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) setStarted(true);
    }, { threshold: 0.35 });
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
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped" },
    { icon: Truck, value: `${counts[2]}–10`, label: "Days to deliver" }
  ];

  return <section className={`rp-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
    <div className="rp-traction__container">
      <div className="rp-traction__heading"><span className="rp-eyebrow">OUR JOURNEY SO FAR</span><h2>Early Traction</h2><p>Small steps. Meaningful connections.</p></div>
      <div className="rp-traction__timeline">{milestones.map((item, index) => {
        const Icon = item.icon;
        return <article className={`rp-traction__item rp-traction__item--${index + 1}`} key={item.label}>
          <div className="rp-traction__icon"><Icon size={23} strokeWidth={1.8} /></div><strong>{item.value}</strong><h3>{item.label}</h3>
        </article>;
      })}</div>
    </div>
  </section>;
}

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="rp-compare-check">✓</span>;
  if (value === "partial") return <span className="rp-compare-partial">Partially</span>;
  return <span className="rp-compare-cross">×</span>;
}

function WhyBlinq() {
  return <section className="rp-why">
    <div className="rp-why__container">
      <div className="rp-why__heading"><span className="rp-eyebrow">THE BLINQ DIFFERENCE</span><h2>Why Blinq</h2>
        <p>More than a paper card or a link page: Blinq is an NFC digital identity platform for India's small businesses, professionals and families.</p>
      </div>
      <div className="rp-compare-wrap"><table className="rp-compare">
        <thead><tr><th>Capability</th><th className="rp-compare-featured"><span className="rp-compare-brand">◉ Blinq</span><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Link-in-Bio<small>Linktree</small></th><th>Other NFC Apps<small>Bling, Popl, etc.</small></th></tr></thead>
        <tbody>{comparisonFeatures.map(feature => <tr key={feature.name}><td>{feature.name}</td>{feature.values.map((value, index) => <td key={`${feature.name}-${index}`} className={index === 0 ? "rp-compare-featured" : ""}><ComparisonValue value={value} /></td>)}</tr>)}</tbody>
      </table></div>
    </div>
  </section>;
}

function ProductGrid() {
  return <section className="rp-electricians-products">
    <div className="rp-electricians-container">
      <div className="rp-electricians-section-head"><div><span className="rp-eyebrow">CHOOSE THE CARD FOR DAILY SITE WORK</span><h2>Made for your <em>next job.</em></h2><p>Choose a card that can travel in your toolbag and keep your contact details ready after every job.</p></div><span className="rp-electricians-count">03 CARDS</span></div>
      <div className="rp-electricians-product-grid">{products.map(product => <article className="rp-electricians-product" key={product.name}>
        <a className="rp-electricians-product-image" href={product.href}><img src={product.image} alt={product.name} loading="lazy" /><span>VIEW PRODUCT <ArrowUpRight size={13}/></span></a>
        <div className="rp-electricians-product-info"><h3><a href={product.href}>{product.name}</a></h3><div className="rp-electricians-price"><strong>{product.price}</strong><del>{product.old}</del></div><small>Save {product.saving}</small></div>
      </article>)}</div>
    </div>
  </section>;
}

export default function Electricians() {
  return <>
    <SEO title="Digital Visiting Card for Electricians | Blinq" description="Share electrician services, your services and contact details with a digital visiting card. Let clients enquire and book directly on WhatsApp." path="/digital-visiting-card-for-electricians" image={images.hero} />
    <main className="rp-home rp-electricians">
      <section className="rp-hero rp-electricians-hero">
        <div className="rp-hero__copy">
          <div className="rp-eyebrow"><span className="rp-eyebrow__dot" /> DIGITAL IDENTITY FOR ELECTRICIANS</div>
          <h1>Electrician visiting card <em>with your services inside.</em></h1>
          <p>After a job, the customer taps your card and your name, services and number are saved with one-tap Call and WhatsApp — so at the next breakdown, they call you, not whoever the neighbour suggests.</p>
          <div className="rp-hero__actions"><Link to="/products" className="rp-button rp-button--dark">Explore cards <ArrowRight size={16}/></Link><a className="rp-button rp-button--outline" href="#electrician-includes">See what's included</a></div>
          <div className="rp-hero__footnote"><Zap size={15}/> NFC · QR · CALL & WHATSAPP</div>
          <div className="rp-electricians-pills"><span><Check size={13}/> NFC tap + QR</span><span><Check size={13}/> One-tap Call & WhatsApp</span><span><Check size={13}/> Services listed</span><span><Check size={13}/> Multi-language profile</span></div>
        </div>
        <div className="rp-hero__visual"><img src={images.hero} alt="An electrician sharing a digital visiting card with a customer after a job" loading="eager" fetchPriority="high"/><div className="rp-hero__image-note"><span>FOR ELECTRICIANS & FIELD TECHNICIANS</span><b>Your next call starts here.</b></div></div>
      </section>

      <section className="rp-intro-strip"><div><span className="rp-eyebrow">EVERY SEASON</span><p>One card. Every service.<br/><em>Always up to date.</em></p></div><div className="rp-intro-strip__right"><span>01</span><i/><span>02</span><i/><span>03</span><small>TAP · SAVE · CALL</small></div></section>

      <ProductGrid />

      <section className="rp-electricians-use">
        <div className="rp-electricians-container">
          <div className="rp-electricians-section-head"><div><span className="rp-eyebrow">WHERE ELECTRICIANS USE BLINQ EVERY WEEK</span><h2>Every job is a chance to <em>get remembered.</em></h2><p>From today's job to next month's breakdown — the card keeps your number in the right pockets.</p></div></div>
          <div className="rp-electricians-use-grid">{useCases.map((item, i) => <article className={`rp-electricians-use-card rp-electricians-use-card--${i+1}`} key={item.number}>
            <div className="rp-electricians-use-image"><img src={item.image} alt={item.title} loading="lazy"/><span>{item.tag}</span></div>
            <div className="rp-electricians-use-copy"><small>{item.number}</small><h3>{item.title}</h3><p>{item.text}</p><div><Check size={14}/>{item.note}</div></div>
          </article>)}</div>
        </div>
      </section>

      <section className="rp-electricians-includes" id="electrician-includes">
        <div className="rp-electricians-container rp-electricians-includes-layout">
          <div className="rp-electricians-includes-intro"><span className="rp-eyebrow">ON THE PROFILE</span><h2>What your digital business card <em>includes.</em></h2><p>Everything a customer needs to save your number and call you again.</p><img src={images.hero} alt="Electrician digital profile in use" loading="lazy"/></div>
          <div className="rp-electricians-feature-list">{includes.map(({icon: Icon,title,text},i)=><article key={title}><span className="rp-electricians-feature-icon"><Icon size={19}/></span><div><small>0{i+1}</small><h3>{title}</h3><p>{text}</p></div><ArrowUpRight size={16}/></article>)}</div>
        </div>
      </section>

      <section className="rp-electricians-design">
        <div className="rp-electricians-container"><div className="rp-electricians-section-head"><div><span className="rp-eyebrow">CARD DESIGN</span><h2>Electrician visiting card <em>design ideas.</em></h2><p>A practical electrician visiting card design puts your name, services and QR where customers can find them.</p></div></div>
          <div className="rp-electricians-design-grid">{designIdeas.map(([title,text],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>

      <EarlyTraction />

      <section className="rp-electricians-team">
        <div className="rp-electricians-team-image"><img src={images.pvc} alt="PVC NFC business card" loading="lazy"/></div>
        <div className="rp-electricians-team-copy"><span className="rp-eyebrow">BUILT FOR DAILY SITE WORK</span><h2>One setup for the whole <em>job team.</em></h2><p>A durable NFC card keeps your name, services and contact details ready wherever the next job takes you.</p><div className="rp-electricians-team-products"><a href="/products/pvc-nfc-business-card">PVC NFC Business Card <strong>₹999</strong></a><a href="/products/metal-nfc-business-card">Metal NFC Business Card <strong>₹1,999</strong></a></div><a className="rp-text-link" href="/products">Explore job products <ArrowUpRight size={15}/></a></div>
      </section>

      <WhyBlinq />

      <section className="rp-electricians-more"><div className="rp-electricians-container"><span className="rp-eyebrow">EXPLORE MORE</span><h2>More for <em>trades and services.</em></h2><div><Link to="/business-identity">Business Identity <ArrowUpRight size={14}/></Link><Link to="/professional-profile">Digital Business Card for Professionals <ArrowUpRight size={14}/></Link><Link to="/travel-agents">Business Identity <ArrowUpRight size={14}/></Link><Link to="/products">NFC Business Cards <ArrowUpRight size={14}/></Link></div></div></section>

      <section className="rp-electricians-faq"><div className="rp-electricians-container"><div className="rp-electricians-faq-heading"><span className="rp-eyebrow">NEED TO KNOW MORE?</span><h2>Electrician visiting card FAQs</h2><p>What working electricians ask before going digital.</p></div><div className="rp-electricians-faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{a}</p></details>)}</div></div></section>

      <section className="rp-identity-cta"><div className="rp-identity-cta__inner"><div className="rp-identity-cta__content"><span className="rp-eyebrow">YOUR NEXT CALL, ONE TAP AWAY</span><h2>Be the first call at every breakdown.</h2><p>A smart visiting card for electricians that keeps your number saved for the next breakdown.</p><div className="rp-identity-cta__actions"><Link to="/signup" className="rp-cta-button rp-cta-button--light">Create your free profile <ArrowRight size={16}/></Link><a href="mailto:hello@blinq.com" className="rp-cta-button rp-cta-button--outline">Contact our team</a></div><div className="rp-identity-cta__note">Built for India <span>·</span> Multi-language profile <span>·</span> Services you can update</div></div><div className="rp-identity-cta__visual"><img src={images.referrals} alt="Customer viewing a digital electrician profile" loading="lazy"/></div></div></section>

      <section className="rp-contact"><div className="rp-contact__inner"><div><span className="rp-eyebrow">HAVE A QUESTION?</span><h2>Let's find the right<br/><em>card for your work.</em></h2></div><div className="rp-contact__action"><p>Tell us about your electrician business and how you want customers to find your services.</p><a className="rp-button rp-button--light" href="mailto:hello@blinq.com">Contact our team <ArrowUpRight size={16}/></a></div></div></section>
    </main>
  </>;
}
