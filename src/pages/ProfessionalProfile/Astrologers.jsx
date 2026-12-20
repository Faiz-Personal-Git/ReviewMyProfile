import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Check, UserRound, Package, Truck, Smartphone,
  MessageCircle, Eye, Languages, RefreshCw, CalendarDays, Globe2,
  BookOpen, Clock3, Share2, Sparkles
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./Astrologers.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785241995871-astro-hero.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785243180726-astro-profile.webp",
  whitePvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp",
  blackPvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  sitting: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785310806300-astro-at-home.webp",
  referral: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785310976019-asto-profile-share.webp",
  online: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785312061779-astro-on-call.webp"
};

const products = [
  { name: "White PVC NFC Business Card", price: "₹899", oldPrice: "₹1,299", saving: "₹400", label: "Signature", image: ASSETS.whitePvc, href: "/products/pvc-nfc-business-card?variant=white" },
  { name: "Black PVC NFC Digital Business Card", price: "₹999", oldPrice: "₹1,299", saving: "₹300", label: "Black Edition", image: ASSETS.blackPvc, href: "/products/pvc-nfc-business-card?variant=black" },
  { name: "Metal NFC Business Card", price: "₹1,999", oldPrice: "₹2,499", saving: "₹500", label: "Premium", image: ASSETS.metal, href: "/products/metal-nfc-business-card" }
];

const benefits = [
  { icon: BookOpen, title: "Every consultation listed", text: "Show kundli reading, kundli milan, muhurat selection, vastu and gemstone guidance so clients know exactly what they can book." },
  { icon: MessageCircle, title: "Bookings on WhatsApp", text: "Clients confirm a slot in one tap instead of writing your number down incorrectly. Keep the conversation in one place." },
  { icon: Languages, title: "Your languages, front and centre", text: "Present your profile in the language you actually consult in, while remaining accessible to clients who prefer English." },
  { icon: RefreshCw, title: "Update once, never reprint", text: "Change your number, consultation timings or travel cities once. Every card already shared points to the current profile." }
];

const features = [
  { icon: Smartphone, title: "Tap or scan, any phone", text: "Newer phones tap the NFC card; older phones scan the printed QR. The profile opens without an app installation." },
  { icon: CalendarDays, title: "Services and timings", text: "List each consultation and the hours you take sittings, so clients can understand your services before reaching out." },
  { icon: MessageCircle, title: "Call and WhatsApp buttons", text: "Clients can reach you directly without copying numbers between apps or searching through old messages." },
  { icon: Languages, title: "Multi-language support", text: "Set the language your clients are comfortable with, including Hindi, Marathi, Gujarati or English." },
  { icon: Eye, title: "Tap analytics", text: "See how often your card is tapped and which profile links people open." },
  { icon: RefreshCw, title: "Editable anytime", text: "Your physical card stays the same while your consultation details, timings and links can be updated." }
];

const useCases = [
  { number: "01", eyebrow: "AFTER THE SITTING", title: "At the end of a consultation", text: "The reading is done and the client wants to stay in touch. Slide the card across the desk — one tap saves your profile, services and timings to their phone.", bullets: ["Saved to contacts, not to a drawer", "No number dictated or mistyped"], image: ASSETS.sitting },
  { number: "02", eyebrow: "FAMILY REFERRALS", title: "When a client refers you on", text: "A relative asks who they consulted. The client forwards your profile link into the family group, complete with the services you offer.", bullets: ["One link, forwarded in seconds", "Always current, however old the referral"], image: ASSETS.referral },
  { number: "03", eyebrow: "PHONE & ONLINE SITTINGS", title: "For clients in another city", text: "Share the same profile link before a remote sitting so a first-time client can see who you are and what you offer.", bullets: ["Works without handing over a card", "Same profile across every channel"], image: ASSETS.online }
];

const comparison = [
  ["One-tap NFC sharing", "yes", "no", "no"], ["QR sharing", "yes", "yes", "yes"],
  ["Save to phone contacts", "yes", "no", "partial"], ["One-tap Call & WhatsApp", "yes", "partial", "partial"],
  ["Live tap analytics", "yes", "no", "partial"], ["Update without reprinting", "yes", "no", "partial"],
  ["Multi-language support", "yes", "no", "partial"], ["One-time price (no monthly)", "yes", "yes", "partial"]
];

const faqs = [
  ["What is the best digital visiting card for astrologers in India?", "Look for an NFC + QR card with a profile built for consultation work: readings and services, timings, multi-language display and one-tap WhatsApp. The ProfileTap card includes a digital profile with a one-time card price and 7 years of Pro."],
  ["Is this an NFC card for astrologers that ships within India?", "Yes. Choose a PVC or metal card with an NFC chip and printed QR. It is priced in rupees, includes a GST invoice and ships across India. The linked profile can be edited as your practice changes."],
  ["How do astrologers share contact details today?", "You can hand over the card for an NFC tap or QR scan, or forward your profile link. Clients can save your contact details and see your services without typing your number."],
  ["Do I get an astrologer visiting card design with it?", "Yes. The card design can be set up with your name and branding before printing. Your digital profile is separate from the physical card and lets you choose its theme, photo, services and link order."],
  ["Can I list kundli milan, muhurat and vastu as separate services?", "Yes. Add each consultation as its own service and include a fee if you want. You can reorder the services as your practice or seasonal focus changes."],
  ["My clients read Hindi or Gujarati more comfortably than English. Does that work?", "The source page describes multi-language support, including Hindi, Marathi and Gujarati, with an English version available from the same profile."],
  ["What happens if my number or consultation timings change?", "Update the details in your dashboard. Every card you have already handed out points to the updated profile, so you do not need to replace the physical card."],
  ["Is it a one-time purchase, and do I get a GST invoice?", "The card is a one-time purchase with 7 years of Pro included and a GST invoice. A free forever plan is also available if you want to set up your profile before ordering."],
  ["Can clients open my profile without installing an app?", "Yes. A client can tap the NFC card on a compatible phone or scan its QR code. The profile opens in the phone browser without an app installation."]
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
    <div className="dt-why__heading"><span className="dt-eyebrow">WHAT A PAPER CARD CANNOT DO</span><h2>More than a printed card. <em>A profile clients can find again.</em></h2><p>A paper card gets lost or goes out of date. A live profile keeps your services, timings and contact options together — ready to share again when a family member asks for your details.</p></div>
    <div className="dt-compare-wrap"><table className="dt-compare"><thead><tr><th>Capability</th><th className="dt-compare-featured"><span className="dt-compare-brand">◉ Blinq</span><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Link-in-Bio<small>Linktree, etc.</small></th></tr></thead>
      <tbody>{comparison.map(([label, ...values]) => <tr key={label}><td>{label}</td>{values.map((value, index) => <td className={index === 0 ? "dt-compare-featured" : ""} key={`${label}-${index}`}>{renderValue(value)}</td>)}</tr>)}</tbody></table></div>
  </div></section>;
}

function ProductCard({ product }) {
  return <article className="dt-product"><Link to={product.href} className="dt-product__image"><img src={product.image} alt={product.name} loading="lazy"/><span>{product.label}</span></Link>
    <div className="dt-product__info"><h3><Link to={product.href}>{product.name}</Link></h3><div className="dt-product__price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div><small>Save {product.saving}</small></div>
  </article>;
}

export default function Astrologers() {
  const schema = { "@context": "https://schema.org", "@type": "WebPage", name: "Digital Visiting Card for Astrologers", description: "NFC and QR visiting card for astrologers with consultation services, timings, multi-language profile and WhatsApp contact.", url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/professional-profile/astrologers` };
  return <>
    <SEO title="Digital Visiting Card for Astrologers | Blinq" description="An astrologer visiting card with consultation services, timings, multi-language profile and one-tap WhatsApp." path="/professional-profile/astrologers" image={ASSETS.hero} structuredData={schema}/>
    <main className="rp-astrologers">
      <section className="dt-hero">
        <div className="dt-hero__copy"><span className="dt-eyebrow"><i/> DIGITAL IDENTITY FOR ASTROLOGERS</span>
          <h1>The Astrologer Visiting Card <em>That Books the Next Consultation</em></h1>
          <p>A Blinq digital visiting card is an NFC + QR card you hand over at the end of a sitting. Clients tap it and your consultation types, timings, languages and WhatsApp open instantly — nothing to type, nothing to lose at the bottom of a bag. Your reading earns the trust. Your card helps them find you again.</p>
          <div className="dt-hero__points"><span><Check size={14}/> NFC Tap + QR</span><span><Check size={14}/> Multi-Language Profile</span><span><Check size={14}/> One-Tap WhatsApp</span><span><Check size={14}/> Edit Anytime, No Reprint</span></div>
          <div className="dt-hero__actions"><Link to="/signup" className="dt-button dt-button--dark">Create your free profile <ArrowRight size={16}/></Link><a href="#cards" className="dt-button dt-button--outline">Explore cards</a></div>
        </div>
        <div className="dt-hero__visual"><img src={ASSETS.hero} alt="Astrologer sharing a digital visiting card with a client" fetchPriority="high"/><div className="dt-hero__note"><span>YOUR READING EARNS THE TRUST.</span><b>Make the next visit easy to book.</b></div></div>
      </section>

      <section className="dt-intro"><div><span className="dt-eyebrow">BUILT FOR CONSULTATIONS & REFERRALS</span><p>One consultation today.<br/><em>A family referral tomorrow.</em></p></div><div className="dt-intro__steps"><span>01</span><i/><span>02</span><i/><span>03</span><small>TAP · SAVE · RETURN</small></div></section>

      <section className="dt-products" id="cards"><div className="dt-section-head"><div><span className="dt-eyebrow">CHOOSE YOUR CARD</span><h2>A card clients can <em>return to.</em></h2><p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice. Choose the finish that suits your practice.</p></div><span className="dt-count">03 CARD OPTIONS</span></div><div className="dt-products__grid">{products.map((product) => <ProductCard key={product.name} product={product}/>)}</div></section>

      <section className="dt-proof"><div className="dt-proof__heading"><span className="dt-eyebrow">WHY ASTROLOGERS CHOOSE A LIVE PROFILE</span><h2>More than a number. <em>Every service in one place.</em></h2></div><div className="dt-proof__logos"><span>KUNDLI READING</span><span>VASTU</span><span>MUHURAT</span><span>WHATSAPP</span><span>MULTI-LANGUAGE</span><span>LIVE UPDATES</span></div></section>

      <section className="dt-features"><div className="dt-section-head"><div><span className="dt-eyebrow">BUILT FOR YOUR ASTROLOGY PRACTICE</span><h2>Why a Digital Visiting Card for Astrologers <em>Works Beyond the Sitting</em></h2><p>Give clients one place to check your consultations, timings and contact details — and share with family.</p></div></div><div className="dt-feature-grid">{benefits.map(({icon:Icon,title,text},index)=><article className="dt-feature" key={title}><span className="dt-feature__number">0{index+1}</span><div className="dt-feature__icon"><Icon size={19} strokeWidth={1.7}/></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="dt-before-after"><div className="dt-before-after__heading"><span className="dt-eyebrow">A PAPER CARD IS EASY TO LOSE</span><h2>Give clients more than <em>a name and number.</em></h2><p>Keep your consultations, timings and direct contact options together in a profile clients can save and forward.</p></div><div className="dt-before-after__grid">
        <article><span className="dt-before-after__label">THE OLD WAY</span><h3>A name and a phone number</h3><img src={ASSETS.sitting} alt="Astrologer meeting a client for a consultation" loading="lazy"/><ul><li>No room to list every consultation you offer.</li><li>The card may be lost before the next sitting.</li><li>Changed timings or numbers make old cards outdated.</li><li>Referrals require someone to dictate your number.</li></ul><b>LIMITED. LOST. OUTDATED.</b></article>
        <article><span className="dt-before-after__label">THE BLINQ WAY</span><h3>Services saved in one tap</h3><img src={ASSETS.profile} alt="Astrologer digital profile with consultation services" loading="lazy"/><ul><li>Consultations and timings open instantly.</li><li>Clients can reach you through WhatsApp.</li><li>One profile link can be forwarded to family.</li><li>Update details anytime — no reprint.</li></ul><b>SAVED. CURRENT. EASY TO SHARE.</b></article>
      </div></section>

      <section className="dt-features dt-benefit"><div className="dt-section-head"><div><span className="dt-eyebrow">KEEP YOUR PRACTICE CONNECTED</span><h2>A profile that stays current <em>as your practice changes.</em></h2><p>Update your consultation list, timings or contact details once — every shared card points to the latest profile.</p></div></div><div className="dt-feature-grid">
        <article className="dt-feature"><span className="dt-feature__number">01</span><div className="dt-feature__icon"><BookOpen size={19}/></div><h3>List your consultations</h3><p>Show kundli reading, kundli milan, muhurat selection, vastu and gemstone guidance as separate services.</p></article>
        <article className="dt-feature"><span className="dt-feature__number">02</span><div className="dt-feature__icon"><Clock3 size={19}/></div><h3>Show your available timings</h3><p>Let clients see the hours you take sittings before they contact you to confirm a slot.</p></article>
        <article className="dt-feature"><span className="dt-feature__number">03</span><div className="dt-feature__icon"><Globe2 size={19}/></div><h3>Speak your clients' language</h3><p>Set up a multi-language profile for clients who prefer Hindi, Marathi, Gujarati or English.</p></article>
      </div></section>

      <EarlyTraction/>

      <section className="dt-use"><div className="dt-use__heading"><span className="dt-eyebrow">WHERE IT WORKS</span><h2>Where Astrologers <em>Share Their Card</em></h2><p>At the desk, in the family group, and on calls with clients in another city.</p></div><div className="dt-use__list">{useCases.map((item)=><article className="dt-use__item" key={item.number}><div className="dt-use__image"><img src={item.image} alt={item.title} loading="lazy"/></div><div className="dt-use__copy"><span>{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p><ul>{item.bullets.map((bullet)=><li key={bullet}>{bullet}</li>)}</ul></div></article>)}</div></section>

      <WhyBlinq/>

      <section className="dt-cta"><div className="dt-cta__copy"><span className="dt-eyebrow">BE THE ASTROLOGER EVERY FAMILY CAN FIND AGAIN</span><h2>Be easy to find <em>for the next consultation.</em></h2><p>Give clients a way to save your services, timings and WhatsApp — so when a family member needs a consultation, your profile is already within reach.</p><div><Link to="/signup" className="dt-button dt-button--light">Start free <ArrowRight size={16}/></Link><a href="mailto:info@profiletap.io" className="dt-button dt-button--white-outline">Contact us</a></div><small>One-time card price · 7 years of Pro included · Free forever plan · GST invoice · Ships across India</small></div><div className="dt-cta__visual"><img src={ASSETS.profile} alt="Astrologer digital profile on a phone" loading="lazy"/></div></section>

      <section className="dt-faq" id="faqs"><div className="dt-faq__container"><div className="dt-faq__heading"><span className="dt-eyebrow">NEED TO KNOW MORE?</span><h2>Astrologer Visiting Card FAQs</h2><p>What astrologers ask before ordering.</p></div><div className="dt-faq__list">{faqs.map(([question,answer])=><details className="dt-faq__item" key={question}><summary>{question}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></div></section>

      <section className="dt-contact"><div><span className="dt-eyebrow">STILL HAVE QUESTIONS?</span><h2>Let's find the right <em>card for your practice.</em></h2><p>We usually reply within a few hours.</p></div><a href="mailto:info@profiletap.io" className="dt-button dt-button--light">Email our team <ArrowUpRight size={16}/></a></section>
    </main>
  </>;
}
