import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Nfc, MessageCircle, Languages, MapPin,
  Users, CalendarDays, ClipboardList, Phone, BarChart3, HeartHandshake,
  Store, ScanLine, RefreshCw
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./WeddingPlanners.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785402184470-wedding-hero-profile.web.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785402562858-wedding-profile.webp",
  family: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785403655067-wedding-profile-use1.webp",
  vendors: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785403091006-wedding-use2.webp",
  relative: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785404677614-old-wedding-use3.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  blackPvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",
  whitePvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp"
};

const products = [
  { name: "Metal NFC Business Card", price: "₹1,999", old: "₹2,499", saving: "₹500", image: ASSETS.metal, href: "/products/metal-nfc-business-card" },
  { name: "Black PVC NFC Digital Business Card", price: "₹999", old: "₹1,299", saving: "₹300", image: ASSETS.blackPvc, href: "/products/black-pvc-nfc-business-card" },
  { name: "White PVC NFC Business Card", price: "₹899", old: "₹1,299", saving: "₹400", image: ASSETS.whitePvc, href: "/products/white-pvc-nfc-business-card" }
];

const capabilities = [
  { icon: ScanLine, title: "Tap or scan, any phone", text: "Every card includes NFC and a printed QR code. Tap with a newer phone or scan with the camera." },
  { icon: Phone, title: "Call and WhatsApp buttons", text: "Families and vendors can reach you directly, without copying a number between apps." },
  { icon: ClipboardList, title: "Services and cities covered", text: "Show full planning, day-of coordination, destination weddings and the cities you travel to." },
  { icon: Languages, title: "Multi-language support", text: "Present the same profile in the language each side of the family reads most easily." },
  { icon: BarChart3, title: "Tap analytics", text: "See how often your profile is opened after a first meeting and follow up with context." },
  { icon: RefreshCw, title: "Editable whenever plans change", text: "Update your services, team, contact details and cities without reprinting the card." }
];

const useCases = [
  { no: "01", eyebrow: "THE FAMILY DECISION", title: "When the parents decide from another city", text: "The couple likes you, but the budget sits with parents hundreds of kilometres away. They forward your profile into the family group, and everyone sees the same services, cities and portfolio.", image: ASSETS.family, alt: "Parents reviewing a wedding planner profile together" },
  { no: "02", eyebrow: "WEDDING WEEK", title: "Every vendor needs you at once", text: "Decor is late, the caterer has a question and the photographer cannot find the venue gate. One tap at the first vendor meeting puts your contact in everyone's phone before the busy week begins.", image: ASSETS.vendors, alt: "Wedding planner coordinating with vendors at a venue" },
  { no: "03", eyebrow: "THE RELATIVE WHO CHECKS", title: "The uncle asked to look into you", text: "Families often ask one relative to check the planner before committing. Share your profile so he can see what you do, the services you offer and how to reach you before the call.", image: ASSETS.relative, alt: "A family member checking a wedding planner profile on a phone" }
];

const faqs = [
  ["Which is the best digital visiting card for wedding planners in India?", "Choose one that survives being forwarded. Blinq gives you a single profile link with your services, cities, portfolio and WhatsApp button, plus an NFC card and printed QR for in-person meetings."],
  ["How do wedding planners share contact details when the client's family is spread across cities?", "Share one profile link in the family group. Everyone sees the same live phone number, services and portfolio that you last updated."],
  ["Do the bride's parents need to install an app to open it?", "No. The NFC tap opens the profile in the phone's browser, and the printed QR works with the regular camera app."],
  ["Can I show my packages, the cities I cover and past weddings on one page?", "Yes. Your profile can show service blocks, the cities you travel to, a photo gallery from past events and links to your social profiles."],
  ["Which card should a wedding planner order?", "The metal NFC card is suited to client meetings, while PVC cards are useful for vendors, venue managers and site staff. All variants can point to the same profile."],
  ["What if someone's phone does not support NFC?", "Every card includes a printed QR code as well. Tap with a newer phone, scan with an older one, or share the profile link on WhatsApp."],
  ["Can I change what the card shows in the middle of wedding season?", "Yes. Update the contact number, on-site coordinator, venue details, services or gallery from your profile. Previously shared cards and links show the latest information."],
  ["Do I get a wedding planner visiting card design with it?", "The physical card can be set up with your studio name, logo and branding before printing. The digital profile is available separately on the free plan."]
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
    { icon: "◉", value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created" },
    { icon: "▣", value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped" },
    { icon: "↗", value: `${counts[2]}–10`, label: "Days to deliver" }
  ];

  return <section className={`wp-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
    <div className="wp-traction__inner">
      <div className="wp-traction__heading"><span className="wp-eyebrow">OUR JOURNEY SO FAR</span><h2>Early Traction</h2><p>Small steps. Meaningful connections.</p></div>
      <div className="wp-traction__items">{milestones.map((item) => <article className="wp-traction__item" key={item.label}>
        <span className="wp-traction__icon" aria-hidden="true">{item.icon}</span><strong>{item.value}</strong><h3>{item.label}</h3>
      </article>)}</div>
    </div>
  </section>;
}

function ProductCard({ product }) {
  return <article className="wp-product">
    <Link to={product.href} className="wp-product__image"><img src={product.image} alt={product.name} loading="lazy" /><span>SAVE {product.saving}</span></Link>
    <div className="wp-product__info"><h3><Link to={product.href}>{product.name}</Link></h3><div><strong>{product.price}</strong><del>{product.old}</del></div></div>
  </article>;
}

export default function WeddingPlanners() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Digital Visiting Card for Wedding Planners",
    description: "An NFC and QR visiting card for wedding planners, with services, vendor network, cities covered and WhatsApp contact in one live profile."
  };

  return <>
    <SEO title="Digital Visiting Card for Wedding Planners | Blinq" description="Share your wedding planning services, vendor network, cities and WhatsApp contact through one NFC tap or QR scan." path="/digital-visiting-card-for-wedding-planners" image={ASSETS.hero} structuredData={schema} />
    <main className="wedding-page">
      <section className="wp-hero">
        <div className="wp-hero__copy">
          <span className="wp-eyebrow"><i /> NFC & QR FOR WEDDING PLANNERS</span>
          <h1>The Wedding Planner <em>Visiting Card.</em></h1>
          <p>One tap opens your services, vendor network, cities and WhatsApp button — so the couple, parents and every relative deciding with them can see the same picture.</p>
          <div className="wp-hero__tags">
            <span><Nfc size={14}/> NFC Tap + QR</span><span><Users size={14}/> Family Group Ready</span>
            <span><HeartHandshake size={14}/> Vendor Network</span><span><Languages size={14}/> Multi-language</span>
          </div>
          <div className="wp-hero__actions"><Link to="/products" className="wp-button wp-button--dark">Explore cards <ArrowRight size={16}/></Link><a href="#planner-products" className="wp-button wp-button--outline">See card options</a></div>
          <div className="wp-hero__foot"><Nfc size={15}/> TAP OR SCAN. NO APP REQUIRED.</div>
        </div>
        <div className="wp-hero__visual"><img src={ASSETS.hero} alt="Wedding planner sharing a digital profile with a couple and family" fetchPriority="high"/><div className="wp-hero__note"><span>YOUR SERVICES. YOUR VENDOR NETWORK.</span><b>Present when you aren't in the room.</b></div></div>
      </section>

      <section className="wp-intro"><div><span className="wp-eyebrow">A CARD THAT TRAVELS FURTHER</span><p>Your work, shared with <em>the whole family.</em></p></div><span className="wp-intro__index">01 <i/> 02</span></section>

      <section className="wp-products" id="planner-products">
        <div className="wp-section-head"><div><span className="wp-eyebrow">THE BLINQ STORE</span><h2>Pick the card for the next booking</h2><p>Every card opens your full digital profile. Choose metal for client meetings or PVC for the vendor network.</p></div><Link to="/products" className="wp-text-link">Explore all products <ArrowUpRight size={15}/></Link></div>
        <div className="wp-products__grid">{products.map((product) => <ProductCard product={product} key={product.name}/>)}</div>
      </section>

      <EarlyTraction />

      <section className="wp-why">
        <div className="wp-why__image"><img src={ASSETS.profile} alt="Wedding planner digital profile showing services and WhatsApp contact" loading="lazy"/></div>
        <div className="wp-why__copy"><span className="wp-eyebrow">WHY YOUR CARD HAS TO TRAVEL WITHOUT YOU</span><h2>The people who approve you were <em>never in the meeting.</em></h2><p>You meet the couple; the decision may happen later with parents in another city and relatives who have questions. Give them one link that explains your work properly — no app to install and nothing to reprint between seasons.</p>
          <div className="wp-why__points"><span><Users size={17}/> Shareable to family groups</span><span><Store size={17}/> Services and vendor network</span><span><MapPin size={17}/> Cities and venues covered</span></div>
        </div>
      </section>

      <section className="wp-capabilities">
        <div className="wp-section-head"><div><span className="wp-eyebrow">BUILT FOR WEDDING PLANNING</span><h2>What your wedding planner profile includes</h2><p>Everything a family needs to understand your work — and everything you need to stay reachable through a booking.</p></div></div>
        <div className="wp-capabilities__grid">{capabilities.map(({icon: Icon, title, text}, i) => <article className="wp-capability" key={title}><span>0{i+1}</span><div className="wp-capability__icon"><Icon size={19}/></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="wp-usecases">
        <div className="wp-usecases__heading"><span className="wp-eyebrow">WHERE IT WORKS</span><h2>Where wedding planners <em>share their card.</em></h2><p>With the couple, with the family deciding elsewhere, and with every vendor in the week that matters.</p></div>
        <div className="wp-usecases__list">{useCases.map((item) => <article className="wp-usecase" key={item.no}>
          <div className="wp-usecase__image"><img src={item.image} alt={item.alt} loading="lazy"/><span>{item.no}</span></div>
          <div className="wp-usecase__copy"><span className="wp-eyebrow">{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p></div>
        </article>)}</div>
      </section>

      <section className="wp-compare">
        <div className="wp-compare__heading"><span className="wp-eyebrow">A CLEARER WAY TO SHARE</span><h2>Paper card, link-in-bio, or one profile they can keep?</h2><p>A link-in-bio suits a social page. A Blinq card adds a physical tap, a QR backup and contact saving for the meetings and venue walkthroughs that matter.</p></div>
        <div className="wp-compare__table-wrap"><table className="wp-compare__table"><thead><tr><th>Capability</th><th>Blinq</th><th>Paper card</th><th>Link-in-bio</th></tr></thead><tbody>
          <tr><td>One-tap NFC sharing</td><td>Yes</td><td>No</td><td>No</td></tr>
          <tr><td>Forwardable profile for family groups</td><td>Yes</td><td>Photo only</td><td>Yes</td></tr>
          <tr><td>Services and cities shown</td><td>Yes</td><td>Limited</td><td>Links only</td></tr>
          <tr><td>Save to phone contacts</td><td>Yes</td><td>Manual</td><td>Limited</td></tr>
          <tr><td>Call and WhatsApp actions</td><td>Yes</td><td>Manual</td><td>Links</td></tr>
          <tr><td>Update without reprinting</td><td>Yes</td><td>No</td><td>Yes</td></tr>
          <tr><td>Multi-language support</td><td>Yes</td><td>No</td><td>Varies</td></tr>
          <tr><td>One-time physical card price</td><td>Yes</td><td>Per reprint</td><td>Not applicable</td></tr>
        </tbody></table></div>
      </section>

      <section className="wp-faq" id="faqs"><div className="wp-faq__heading"><span className="wp-eyebrow">NEED TO KNOW MORE?</span><h2>Wedding planner visiting card FAQs</h2><p>What planners ask before ordering.</p></div>
        <div className="wp-faq__list">{faqs.map(([q,a]) => <details key={q}><summary>{q}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
      </section>

      <section className="wp-related"><span className="wp-eyebrow">EXPLORE MORE</span><h2>More ways to win the booking</h2><div><Link to="/digital-visiting-card-for-event-planners">Digital Visiting Card for Event Planners <ArrowUpRight size={14}/></Link><Link to="/business-identity">Business Identity <ArrowUpRight size={14}/></Link><Link to="/nfc-business-card-india">NFC Business Card India <ArrowUpRight size={14}/></Link><Link to="/digital-visiting-card-for-caterers">Digital Visiting Card for Caterers <ArrowUpRight size={14}/></Link><Link to="/digital-visiting-card-for-pandits">Digital Visiting Card for Pandits <ArrowUpRight size={14}/></Link></div></section>

      <section className="wp-cta"><div className="wp-cta__copy"><span className="wp-eyebrow">BE THERE WHEN THE FAMILY DECIDES</span><h2>Let your work travel <em>with the family.</em></h2><p>A smart visiting card for wedding planners that stays intact in the family group — one tap at the meeting, a clear picture for everyone who was not there.</p><div><Link to="/signup" className="wp-button wp-button--light">Create your free profile <ArrowRight size={16}/></Link><Link to="/contact" className="wp-cta__contact">Need help choosing a card? Contact us</Link></div></div><img src={ASSETS.profile} alt="Wedding planner profile displayed on a phone" loading="lazy"/></section>
    </main>
  </>;
}
