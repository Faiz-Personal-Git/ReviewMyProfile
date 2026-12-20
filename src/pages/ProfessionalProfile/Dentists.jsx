import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Check, UserRound, Package, Truck,
  Layers3, Clock3, MapPin, MessageCircle, RefreshCw, Share2,
  Eye, Stethoscope, ClipboardList, Languages, CalendarCheck,
  Phone, HeartPulse, ShieldCheck
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./Dentists.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785233461859-digital-visiting-card-for-dentists.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785234228467-why-dentists.png",
  oldWay: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785574335985-old-way-card-4-.webp",
  newWay: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785574392583-new-way-dentist.webp",
  clinic: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785235071113-at-the-clinic.webp",
  referrals: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785235091366-referrals-2-.webp",
  recall: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785235160068-recall.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  pvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582930295-product-images-6-4-.webp",
  silver: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785581379173-product-image-silver-metal-card-2-3-.webp"
};

const products = [
  { name: "Metal NFC Business Card", price: "₹1,999", oldPrice: "₹2,499", saving: "₹500", label: "Premium", image: ASSETS.metal, href: "/products/metal-nfc-business-card" },
  { name: "PVC NFC Business Card", price: "₹999", oldPrice: "₹1,299", saving: "₹300", label: "Bestseller", image: ASSETS.pvc, href: "/products/pvc-nfc-business-card" },
  { name: "Silver Metal NFC Business Card", price: "₹2,199", oldPrice: "₹2,699", saving: "₹500", label: "Classic", image: ASSETS.silver, href: "/products/metal-nfc-business-card?variant=silver" }
];

const features = [
  { icon: Layers3, title: "NFC tap + QR share", text: "Newer phones tap, older phones scan. One card works at reception, chair-side and at a school check-up camp." },
  { icon: Stethoscope, title: "Treatments and specialities", text: "List implants, root canal, orthodontics, paediatric or cosmetic work so patients know your clinic handles their case." },
  { icon: MessageCircle, title: "WhatsApp and Save Contact", text: "Patients send X-rays, reports and reschedule requests on WhatsApp. Save Contact keeps your clinic in their phone." },
  { icon: Clock3, title: "Always-current clinic timings", text: "New OPD hours, a festival holiday or a second branch: update once and every card, QR and saved profile shows it." },
  { icon: ShieldCheck, title: "Clean, clinical, credible", text: "Present your qualification and registration details in an understated profile that patients can trust." },
  { icon: Eye, title: "Tap and click analytics", text: "See when your profile was opened after a consultation — a quiet signal of which patients are moving toward booking." }
];

const useCases = [
  {
    number: "01", eyebrow: "AT THE CLINIC", title: "Reception, chair-side and discharge",
    text: "A patient finishes a root canal and asks how to reach you for the crown appointment — one tap and your treatments, timings and contact are saved before they leave the chair.",
    bullets: ["Saved in seconds, no typing", "Timings and directions travel with it"], image: ASSETS.clinic
  },
  {
    number: "02", eyebrow: "REFERRALS", title: "Referrals from GPs and specialists",
    text: "Much of a dental practice arrives by referral — a physician, an orthodontist or an oral surgeon forwards your profile link, and it lands with your treatments and clinic details intact.",
    bullets: ["One link carries your full clinic profile", "Referrers look good sending it"], image: ASSETS.referrals
  },
  {
    number: "03", eyebrow: "RECALL", title: "The six-month recall and the late-night toothache",
    text: "Dental needs return — a cleaning in six months, a cracked tooth at night. A saved live profile means the patient calls your clinic, not whichever dentist a map search happens to show first.",
    bullets: ["Details stay current even if you move clinics", "WhatsApp keeps the appointment moving"], image: ASSETS.recall
  }
];

const comparison = [
  ["One-tap NFC sharing", "yes", "no", "no"],
  ["QR sharing", "yes", "no", "partial"],
  ["Save to phone contacts", "yes", "no", "partial"],
  ["Clinic timings & directions", "yes", "no", "partial"],
  ["One-tap Call & WhatsApp", "yes", "partial", "yes"],
  ["Update without reprinting", "yes", "no", "partial"],
  ["Multi-language support", "yes", "no", "partial"],
  ["One-time price (no monthly)", "yes", "yes", "partial"]
];

const faqs = [
  ["What is the best digital visiting card for dentists in India?", "One that pairs an NFC + QR card with a real clinic profile: treatments, OPD timings, directions, and one-tap Call, WhatsApp and Save Contact, all editable without reprinting. ProfileTap includes this with a one-time card price and 7 years of Pro."],
  ["Is this an NFC card for dentists made and shipped in India?", "Yes. Choose PVC or metal, with an NFC chip and printed QR on the card. It is priced in rupees, includes a GST invoice and ships nationwide. The profile stays editable when OPD hours or a second branch changes."],
  ["Is a digital card professional enough for a dental clinic?", "Yes. Your name, qualification, treatments and clinic details are presented in a clean, clinical layout without gimmicks. Patients can quickly find the information they need before booking or visiting."],
  ["Can a patient send an X-ray to the clinic from the card?", "Yes. After tapping or scanning, the patient's WhatsApp button opens a chat with the clinic number, so an OPG from the imaging centre or a photo can be sent to the clinic. Nothing needs installing."],
  ["Can patients see my clinic timings and directions?", "Yes. Your OPD hours and a map link sit on the profile, so a patient can check whether you are open and navigate to the clinic. Change a holiday or timing once and every card already handed out shows the update."],
  ["What if I practise at more than one clinic?", "Add every location to the same profile. Patients can see which clinic you sit at on which days, with separate timings and directions for each location — useful for associates and visiting consultants."],
  ["Which card suits a dentist — PVC or metal?", "Metal suits the consultation room and senior consultants, while PVC works well as an everyday chair-side and reception card, or for handing out in volume at dental camps and school check-up drives."],
  ["Is there a free plan before I buy a card?", "Yes. Start with a free profile — a live digital visiting card with QR and link sharing at no cost. The physical NFC card is an optional one-time purchase with a GST invoice and includes 7 years of Pro."],
  ["Can an older patient read the timings in Hindi or Marathi?", "Yes. The profile supports multiple languages, so patients can read treatments and timings in Hindi, Marathi or another supported language. This is useful for clinics serving mixed neighbourhoods and Tier 2 towns."],
  ["Do I get a dentist visiting card design with it?", "Yes. The design team sets up your dentist visiting card design with your clinic name, logo and branding before the physical card is printed. A paediatric dentist's card can be styled differently. The free plan includes the digital profile only."]
];

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) setStarted(true);
    }, { threshold: 0.35 });
    const node = sectionRef.current;
    if (node) observer.observe(node);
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
      setCounts([Math.round(5000 * eased), Math.round(3000 * eased), Math.round(10 * eased)]);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  const milestones = [
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created", note: "As of Nov 2026" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped", note: "As of Nov 2026" },
    { icon: Truck, value: "7–10", label: "Days to deliver", note: "Order to doorstep" }
  ];

  return <section className={`dt-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
    <div className="dt-traction__container">
      <div className="dt-traction__heading"><span className="dt-eyebrow">OUR JOURNEY SO FAR</span><h2>Early Traction</h2><p>Small steps. Meaningful connections.</p></div>
      <div className="dt-traction__timeline">{milestones.map(({ icon: Icon, value, label, note }) => <article className="dt-traction__item" key={label}>
        <div className="dt-traction__icon"><Icon size={22} strokeWidth={1.8} /></div><strong>{value}</strong><h3>{label}</h3><p>{note}</p>
      </article>)}</div>
    </div>
  </section>;
}

function WhyBlinq() {
  const renderValue = (value) => value === "yes" ? <span className="dt-compare-check">✓</span> : value === "partial" ? <span className="dt-compare-partial">Partially</span> : <span className="dt-compare-cross">×</span>;
  return <section className="dt-why">
    <div className="dt-why__container">
      <div className="dt-why__heading"><span className="dt-eyebrow">THE CLINIC CARD, REIMAGINED</span><h2>Why Clinics Outgrow Paper Cards</h2><p>A printed clinic card lists a landline and gets filed with the prescription. A live digital card keeps treatments, timings and directions within reach — and can be updated without another print run.</p></div>
      <div className="dt-compare-wrap"><table className="dt-compare">
        <thead><tr><th>Capability</th><th className="dt-compare-featured"><span className="dt-compare-brand">◉ Blinq</span><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Link-in-Bio<small>Linktree, etc.</small></th></tr></thead>
        <tbody>{comparison.map(([label, ...values]) => <tr key={label}><td>{label}</td>{values.map((v, i) => <td className={i === 0 ? "dt-compare-featured" : ""} key={`${label}-${i}`}>{renderValue(v)}</td>)}</tr>)}</tbody>
      </table></div>
    </div>
  </section>;
}

function ProductCard({ product }) {
  return <article className="dt-product">
    <Link to={product.href} className="dt-product__image"><img src={product.image} alt={product.name} loading="lazy" /><span>{product.label}</span></Link>
    <div className="dt-product__info"><h3><Link to={product.href}>{product.name}</Link></h3>
      <div className="dt-product__price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div><small>Save {product.saving}</small>
    </div>
  </article>;
}

export default function Dentists() {
  const schema = {
    "@context": "https://schema.org", "@type": "WebPage",
    name: "Digital Visiting Card for Dentists",
    description: "NFC and QR digital visiting card for dentists with treatments, OPD timings, directions and WhatsApp.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/digital-visiting-card-for-dentists`
  };

  return <>
    <SEO title="Digital Visiting Card for Dentists | Blinq" description="A digital visiting card for dentists with treatments, OPD timings, directions and one-tap Call, WhatsApp and Save Contact." path="/digital-visiting-card-for-dentists" image={ASSETS.hero} structuredData={schema} />
    <main className="rp-home rp-dentists">
      <section className="dt-hero">
        <div className="dt-hero__copy">
          <span className="dt-eyebrow"><i /> DIGITAL IDENTITY FOR DENTAL CLINICS</span>
          <h1>The Dentist Visiting Card That <em>Brings Patients Back</em></h1>
          <p>A patient taps your card and sees your treatments, clinic timings, directions and one-tap Call, WhatsApp and Save Contact — so the next appointment starts from your profile, not from a search result.</p>
          <div className="dt-hero__points"><span><Check size={14} /> NFC Tap + QR</span><span><Check size={14} /> One-Tap WhatsApp</span><span><Check size={14} /> Clinic Timings Live</span><span><Check size={14} /> Clean & Clinical</span></div>
          <div className="dt-hero__actions"><Link to="/signup" className="dt-button dt-button--dark">Create your free profile <ArrowRight size={16} /></Link><a href="#cards" className="dt-button dt-button--outline">Explore cards</a></div>
        </div>
        <div className="dt-hero__visual"><img src={ASSETS.hero} alt="Dentist sharing a ProfileTap digital visiting card with a patient at the clinic" fetchPriority="high" /><div className="dt-hero__note"><span>ONE TAP. YOUR CLINIC, ALWAYS REACHABLE.</span><b>Care that stays connected.</b></div></div>
      </section>

      <section className="dt-intro"><div><span className="dt-eyebrow">BUILT FOR DENTAL PRACTICES</span><p>Between the consultation and the follow-up,<br /><em>stay within the patient's reach.</em></p></div><div className="dt-intro__steps"><span>01</span><i /><span>02</span><i /><span>03</span><small>TAP · SAVE · RETURN</small></div></section>

      <section className="dt-products" id="cards">
        <div className="dt-section-head"><div><span className="dt-eyebrow">CHOOSE THE CARD FOR YOUR PRACTICE</span><h2>A card that fits <em>your clinic.</em></h2><p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice — metal for the consultation room, PVC for everyday chair-side and reception use.</p></div><span className="dt-count">03 CARD OPTIONS</span></div>
        <div className="dt-products__grid">{products.map((product) => <ProductCard key={product.name} product={product} />)}</div>
      </section>

      <section className="dt-proof"><div className="dt-proof__heading"><span className="dt-eyebrow">PROFILES THAT KEEP WORKING</span><h2>One card. <em>Every follow-up.</em></h2></div><div className="dt-proof__logos"><span>CLINIC PROFILE</span><span>OPD TIMINGS</span><span>WHATSAPP</span><span>SAVE CONTACT</span><span>MAP DIRECTIONS</span><span>LIVE UPDATES</span></div></section>

      <section className="dt-features"><div className="dt-section-head"><div><span className="dt-eyebrow">BUILT FOR DENTAL PRACTICE</span><h2>What a Digital Visiting Card for <em>Dentists Includes</em></h2><p>Everything a clinic needs to be found, saved and called again.</p></div></div>
        <div className="dt-feature-grid">{features.map(({ icon: Icon, title, text }, index) => <article className="dt-feature" key={title}><span className="dt-feature__number">0{index + 1}</span><div className="dt-feature__icon"><Icon size={19} strokeWidth={1.7} /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="dt-before-after"><div className="dt-before-after__heading"><span className="dt-eyebrow">THE OLD WAY VS THE LIVE PROFILE</span><h2>A Paper Clinic Card <em>Ends Up in a Drawer</em></h2><p>Dental work comes back every few years. Your card should still be reachable when it does.</p></div>
        <div className="dt-before-after__grid">
          <article><span className="dt-before-after__label">THE OLD WAY</span><h3>A name, a number, a drawer</h3><img src={ASSETS.oldWay} alt="A printed dental clinic card forgotten in a cluttered drawer" loading="lazy" /><ul><li>No treatments, timings or directions shown.</li><li>Cards run out on the busiest OPD day.</li><li>New timings mean a fresh print run.</li><li>You never know which patient looked you up.</li></ul><b>FLAT. STATIC. FORGOTTEN.</b></article>
          <article><span className="dt-before-after__label">THE BLINQ WAY</span><h3>A live clinic profile patients keep</h3><img src={ASSETS.newWay} alt="A patient instantly saving a dentist's live profile with treatments and clinic timings" loading="lazy" /><ul><li>Treatments, timings and directions in one tap.</li><li>See when a patient opened your profile after a consult.</li><li>Patients send reports and reschedule on WhatsApp.</li><li>Update anything anytime — no reprint, ever.</li></ul><b>LIVE. SAVED. ALWAYS CURRENT.</b></article>
        </div>
      </section>

      <EarlyTraction />

      <section className="dt-use"><div className="dt-use__heading"><span className="dt-eyebrow">WHERE YOU'LL USE IT</span><h2>Where Dentists Use ProfileTap <em>Every Day</em></h2><p>From the first consultation to the six-month recall — the card works at every stage of treatment.</p></div>
        <div className="dt-use__list">{useCases.map((item) => <article className="dt-use__item" key={item.number}><div className="dt-use__image"><img src={item.image} alt={item.title} loading="lazy" /></div><div className="dt-use__copy"><span>{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p><ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></div></article>)}</div>
      </section>

      <WhyBlinq />

      <section className="dt-cta"><div className="dt-cta__copy"><span className="dt-eyebrow">BE THE DENTIST YOUR PATIENTS CAN ALWAYS REACH</span><h2>Your next follow-up is one <em>tap away.</em></h2><p>Give patients a simple way to save your clinic, check timings and reach you when they need care again.</p><div><Link to="/signup" className="dt-button dt-button--light">Start free <ArrowRight size={16} /></Link><a href="mailto:info@profiletap.io" className="dt-button dt-button--white-outline">Contact us</a></div><small>One-time card price · 7 years of Pro · No app needed</small></div><div className="dt-cta__visual"><img src={ASSETS.profile} alt="Dentist digital profile showing treatments, clinic timings and WhatsApp" loading="lazy" /></div></section>

      <section className="dt-faq" id="faqs"><div className="dt-faq__container"><div className="dt-faq__heading"><span className="dt-eyebrow">NEED TO KNOW MORE?</span><h2>Dentist Visiting Card FAQs</h2><p>What dental professionals ask before switching from printed clinic cards.</p></div><div className="dt-faq__list">{faqs.map(([question, answer]) => <details key={question} className="dt-faq__item"><summary>{question}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></div></section>

      <section className="dt-contact"><div><span className="dt-eyebrow">STILL HAVE QUESTIONS?</span><h2>Let's find the right <em>card for your clinic.</em></h2><p>We usually reply within a few hours.</p></div><a href="mailto:info@profiletap.io" className="dt-button dt-button--light">Email our team <ArrowUpRight size={16} /></a></section>
    </main>
  </>;
}
