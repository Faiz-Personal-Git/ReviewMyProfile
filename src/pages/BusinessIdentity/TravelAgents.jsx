import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Nfc, MessageCircle, Languages, MapPin,
  Package, Phone, BarChart3, RefreshCw, Globe, QrCode, Plane,
  CalendarDays, Users, Store, Send
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./TravelAgents.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785318885342-travel-package.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785318885342-travel-package.webp",
  counter: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785319269244-family-agent-use1.webp",
  referrals: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785322118897-agent-use2.webp",
  expo: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785323223287-agent-use3.webp",
  whiteCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp",
  blackCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",
  metalCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp"
};

const products = [
  { name: "White PVC NFC Business Card", price: "₹899", old: "₹1,299", saving: "₹400", image: ASSETS.whiteCard, href: "/products/white-pvc-card" },
  { name: "Black PVC NFC Digital Business Card", price: "₹999", old: "₹1,299", saving: "₹300", image: ASSETS.blackCard, href: "/products/black-pvc-card" },
  { name: "Metal NFC Business Card", price: "₹1,999", old: "₹2,499", saving: "₹500", image: ASSETS.metalCard, href: "/products/nfc-metal-card" }
];

const capabilities = [
  { icon: QrCode, title: "Tap or scan, any phone", text: "Every NFC card also carries a printed QR code. Newer phones tap; any phone can scan and open your profile." },
  { icon: MessageCircle, title: "One-tap WhatsApp enquiry", text: "Clients can ask about dates, rates, visas and availability without saving your number first." },
  { icon: Package, title: "Packages and destinations", text: "Show domestic tours, pilgrimage circuits, honeymoon packages, visa assistance and the destinations you know best." },
  { icon: Languages, title: "Multi-language support", text: "Present your profile in the language your clients are most comfortable reading." },
  { icon: BarChart3, title: "Tap analytics", text: "See how often your profile and links are opened after a counter visit or an expo." },
  { icon: RefreshCw, title: "Editable without reprinting", text: "Update packages, rates, offers and office details as often as the season changes." }
];

const useCases = [
  { no: "01", eyebrow: "AT THE COUNTER", title: "The walk-in enquiry", text: "A family comes in asking about a summer trip and wants to think it over. One tap puts your packages on their phone, with a WhatsApp button they can use that evening instead of forgetting your name.", image: ASSETS.counter, alt: "A family reviewing a travel agent's digital profile at an agency counter" },
  { no: "02", eyebrow: "EXPOS & STALLS", title: "Travel marts and exhibition stalls", text: "Hundreds of visitors, minutes each. A QR on the counter lets people take your full profile themselves — you keep talking instead of handing out cards you may never hear back from.", image: ASSETS.expo, alt: "Travel agent sharing a QR profile with visitors at an exhibition" },
  { no: "03", eyebrow: "REFERRALS", title: "After a trip that went well", text: "The photos are shared and a cousin asks who arranged the trip. Instead of a number, your profile link goes into the family group — packages, destinations and a WhatsApp button already attached.", image: ASSETS.referrals, alt: "A family discussing a travel agent's digital profile" }
];

const comparisonFeatures = [
  { name: "One-tap NFC sharing", values: ["yes", "no", "no", "partial"] },
  { name: "One-tap WhatsApp enquiry", values: ["yes", "no", "partial", "partial"] },
  { name: "Packages & destinations gallery", values: ["yes", "no", "partial", "partial"] },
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

/* This is the same Why Blinq comparison component and class structure used on Home.jsx. */
function WhyBlinq() {
  return (
    <section className="rp-why">
      <div className="rp-why__container">
        <div className="rp-why__heading">
          <span className="rp-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>
            More than a brochure or a link page: Blinq gives travel agents one
            live digital identity for packages, destinations, office details
            and direct WhatsApp enquiries.
          </p>
        </div>
        <div className="rp-compare-wrap">
          <table className="rp-compare">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="rp-compare-featured"><span className="rp-compare-brand">◉ Blinq</span><small>All-in-One</small></th>
                <th>Paper Card<small>Printed</small></th>
                <th>Brochure / Link-in-Bio<small>Static or social link</small></th>
                <th>Other NFC Apps<small>Digital card tools</small></th>
              </tr>
            </thead>
            <tbody>
              {comparisonFeatures.map((feature) => (
                <tr key={feature.name}>
                  <td>{feature.name}</td>
                  {feature.values.map((value, index) => (
                    <td key={`${feature.name}-${index}`} className={index === 0 ? "rp-compare-featured" : ""}>
                      <ComparisonValue value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

const faqs = [
  ["What is the best digital visiting card for travel agents in India?", "A useful card gets the enquiry into WhatsApp quickly and shows packages, destinations and office details in one live profile. Blinq combines NFC, QR and a shareable link, with profile details you can update as rates and seasons change."],
  ["How do travel agents share contact details today?", "Many agents still use a printed card or a number written on a brochure. A tap-and-save digital profile removes the need for a client to type your number before starting a WhatsApp conversation."],
  ["Do I get a tour and travels visiting card design with it?", "The physical card can be set up with your agency's logo and branding before printing. The profile behind the card can show your photo, packages, destinations and links."],
  ["Does the client need an app to open my profile?", "No. Newer phones can tap the NFC card, and any phone can scan the printed QR. The profile opens in the phone's normal browser."],
  ["Can my whole agency use this, not just me?", "Each counter staff member can carry an individual card, or the agency can present as one business with a shared package list and enquiry route."],
  ["What happens when my rates or office address change?", "Update the information in your profile. Every card already in circulation continues to open the same link with the latest details."],
  ["Is it a one-time purchase, and do I get a GST invoice?", "The reference page lists one-time card prices, 7 years of Pro included and a GST invoice. A free forever plan is also mentioned for building your profile before ordering."],
  ["Can I share my profile on WhatsApp without the physical card?", "Yes. The same profile can be shared as a link in WhatsApp, email or social messages. The physical NFC card and QR are additional ways to open it."]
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

  return <section className="ta-traction" ref={sectionRef}>
    <div className="ta-traction__inner">
      <div className="ta-traction__heading"><span className="ta-eyebrow">OUR JOURNEY SO FAR</span><h2>Early Traction</h2><p>Small steps. Meaningful connections.</p></div>
      <div className="ta-traction__items">{milestones.map((item) => <article className="ta-traction__item" key={item.label}><span className="ta-traction__icon">{item.icon}</span><strong>{item.value}</strong><h3>{item.label}</h3></article>)}</div>
    </div>
  </section>;
}

function ProductCard({ product }) {
  return <article className="ta-product">
    <Link to={product.href} className="ta-product__image"><img src={product.image} alt={product.name} loading="lazy"/><span>SAVE {product.saving}</span></Link>
    <div className="ta-product__info"><h3><Link to={product.href}>{product.name}</Link></h3><div><strong>{product.price}</strong><del>{product.old}</del></div><small>Save {product.saving}</small></div>
  </article>;
}

export default function TravelAgents() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Digital Visiting Card for Travel Agents",
    description: "An NFC and QR digital visiting card for travel agents, with packages, destinations, office details and one-tap WhatsApp enquiries."
  };

  return <>
    <SEO title="Digital Visiting Card for Travel Agents | Blinq" description="Share your travel packages, destinations, office details and WhatsApp contact with one NFC tap or QR scan." path="/digital-visiting-card-for-travel-agents" image={ASSETS.hero} structuredData={schema}/>
    <main className="travel-agents-page">
      <section className="ta-hero">
        <div className="ta-hero__copy">
          <span className="ta-eyebrow"><i/> NFC & QR FOR TRAVEL AGENTS</span>
          <h1>The Tour & Travels <em>Visiting Card.</em></h1>
          <p>One tap opens your packages, destinations, office details and direct WhatsApp button — instead of a number the client has to save by hand.</p>
          <div className="ta-hero__tags">
            <span><Nfc size={14}/> NFC Tap + QR</span><span><MessageCircle size={14}/> One-Tap WhatsApp</span>
            <span><Plane size={14}/> Packages & Destinations</span><span><RefreshCw size={14}/> Edit Anytime</span>
          </div>
          <div className="ta-hero__actions"><Link to="/products" className="ta-button ta-button--dark">Explore cards <ArrowRight size={16}/></Link><a href="#travel-products" className="ta-button ta-button--outline">See card options</a></div>
          <div className="ta-hero__foot"><Nfc size={15}/> TAP OR SCAN. NO APP REQUIRED.</div>
        </div>
        <div className="ta-hero__visual"><img src={ASSETS.hero} alt="Travel agent digital profile displaying holiday packages and destinations" fetchPriority="high"/><div className="ta-hero__note"><span>YOUR PACKAGES. YOUR DESTINATIONS.</span><b>One tap closer to the next trip.</b></div></div>
      </section>

      <section className="ta-intro"><div><span className="ta-eyebrow">THE ENQUIRY STARTS HERE</span><p>Travel enquiries land on <em>WhatsApp.</em></p></div><span className="ta-intro__index">01 <i/> 02</span></section>

      <section className="ta-products" id="travel-products">
        <div className="ta-section-head"><div><span className="ta-eyebrow">THE BLINQ STORE</span><h2>Pick the card for every enquiry</h2><p>Every card comes with your digital profile. PVC for the counter, metal for the client you want to impress.</p></div><Link to="/products" className="ta-text-link">Explore all products <ArrowUpRight size={15}/></Link></div>
        <div className="ta-products__grid">{products.map((product) => <ProductCard key={product.name} product={product}/>)}</div>
        <p className="ta-products__note">One-time card price · 7 years of Pro included · GST invoice · Ships across India</p>
      </section>

      <EarlyTraction/>

      <section className="ta-why-work">
        <div className="ta-why-work__image"><img src={ASSETS.profile} alt="Travel agent digital profile with package gallery on a phone" loading="lazy"/></div>
        <div className="ta-why-work__copy"><span className="ta-eyebrow">WHY A TRAVEL AGENT CARD WORKS HARDER</span><h2>Keep the conversation going <em>after they leave.</em></h2><p>Travel runs on trust and on WhatsApp. Put your packages, destinations and one-tap enquiry in the client's hand while they are still excited about the trip — no app to install, nothing to reprint when rates or office details change.</p>
          <div className="ta-why-work__points"><span><MessageCircle size={17}/> Enquiries land directly on WhatsApp</span><span><Globe size={17}/> Packages and destinations up front</span><span><Languages size={17}/> Speaks your client's language</span><span><RefreshCw size={17}/> New season, same card</span></div>
        </div>
      </section>

      <section className="ta-problem">
        <div className="ta-problem__heading"><span className="ta-eyebrow">THE MOMENT AFTER THE COUNTER</span><h2>Most travel enquiries are lost <em>between the counter and the chat.</em></h2><p>A client leaves your desk keen to book, then has to find your card, type the number and start a chat from scratch. A QR profile removes those steps while the interest is still warm.</p></div>
        <div className="ta-problem__grid">
          <article><span>01 / THE PROBLEM</span><h3>Lost in a bag before deciding</h3><p>The card is lost in a bag before the family has finished deciding.</p><b>→</b><h4>Chat opens before interest fades</h4><small>The WhatsApp button opens a chat with you.</small></article>
          <article><span>02 / THE PROBLEM</span><h3>No destinations or packages shown</h3><p>Nothing on it shows which destinations or packages you actually run.</p><b>→</b><h4>Packages arrive with the contact</h4><small>Your packages and destinations arrive with the contact, not after it.</small></article>
          <article><span>03 / THE PROBLEM</span><h3>Rates go stale every season</h3><p>Rates change every season and the whole batch is out of date.</p><b>→</b><h4>Update rates anytime</h4><small>Update rates and offers any time — no reprint required.</small></article>
          <article><span>04 / THE PROBLEM</span><h3>Referral is just a number</h3><p>A referral arrives as a number with no idea of what you specialise in.</p><b>→</b><h4>Works at counter, expo or phone</h4><small>A printed QR works at a counter, an expo stall or on your phone screen.</small></article>
        </div>
      </section>

      <section className="ta-capabilities">
        <div className="ta-section-head"><div><span className="ta-eyebrow">BUILT FOR TRAVEL BUSINESSES</span><h2>What your travel agent profile includes</h2><p>Everything a client needs to enquire today — and everything you need to keep it current through a changing season.</p></div></div>
        <div className="ta-capabilities__grid">{capabilities.map(({icon: Icon,title,text},i)=><article className="ta-capability" key={title}><span>0{i+1}</span><div className="ta-capability__icon"><Icon size={19}/></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="ta-usecases">
        <div className="ta-usecases__heading"><span className="ta-eyebrow">WHERE IT WORKS</span><h2>Where travel agents <em>share their card.</em></h2><p>At the counter, at the stall, and in the family group after a good trip.</p></div>
        <div className="ta-usecases__list">{useCases.map((item)=><article className="ta-usecase" key={item.no}><div className="ta-usecase__image"><img src={item.image} alt={item.alt} loading="lazy"/><span>{item.no}</span></div><div className="ta-usecase__copy"><span className="ta-eyebrow">{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div>
      </section>

      <WhyBlinq/>

      <section className="ta-faq" id="faqs"><div className="ta-faq__heading"><span className="ta-eyebrow">NEED TO KNOW MORE?</span><h2>Tour and travels visiting card FAQs</h2><p>What travel agents and agencies ask before ordering.</p></div><div className="ta-faq__list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{a}</p></details>)}</div></section>

      <section className="ta-related"><span className="ta-eyebrow">EXPLORE MORE</span><h2>More ways to share your travel business</h2><div><Link to="/digital-visiting-card-for-tour-guides">Digital Visiting Card for Tour Guides <ArrowUpRight size={14}/></Link><Link to="/business-identity">Business Identity <ArrowUpRight size={14}/></Link><Link to="/nfc-business-card-india">NFC Business Card India <ArrowUpRight size={14}/></Link><Link to="/qr-business-card">QR Business Card <ArrowUpRight size={14}/></Link></div></section>

      <section className="ta-cta"><div className="ta-cta__copy"><span className="ta-eyebrow">TURN EVERY ENQUIRY INTO A CHAT</span><h2>One tap at the counter. <em>A conversation that evening.</em></h2><p>Get the smart visiting card for travel agents whose bookings start on WhatsApp.</p><div><Link to="/signup" className="ta-button ta-button--light">Start free <ArrowRight size={16}/></Link><Link to="/contact" className="ta-cta__contact">Need help choosing a card? Contact us</Link></div><small>One-time card price · 7 years of Pro included · Free forever plan · GST invoice</small></div><img src={ASSETS.profile} alt="Travel agent's digital profile on a smartphone" loading="lazy"/></section>
    </main>
  </>;
}
