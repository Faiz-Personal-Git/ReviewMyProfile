import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Check, UserRound, Package, Truck,
  Layers3, MessageCircle, Eye, Building2, Languages, RefreshCw,
  Images, Ruler, FileCheck2, Smartphone, ShieldCheck
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./Architects.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785314615473-archt-hero.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785315047259-profile-multi-arch.webp",
  meeting: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785315677734-archt-use1.webp",
  site: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785316270384-archt-use2.webp",
  referral: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785316493245-archt-use3.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  blackPvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",
  whitePvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp"
};

const products = [
  { name: "Metal NFC Business Card", price: "₹1,999", oldPrice: "₹2,499", saving: "₹500", label: "Premium", image: ASSETS.metal, href: "/products/metal-nfc-business-card" },
  { name: "Black PVC NFC Digital Business Card", price: "₹999", oldPrice: "₹1,299", saving: "₹300", label: "Black Edition", image: ASSETS.blackPvc, href: "/products/pvc-nfc-business-card?variant=black" },
  { name: "White PVC NFC Business Card", price: "₹899", oldPrice: "₹1,299", saving: "₹400", label: "Signature", image: ASSETS.whitePvc, href: "/products/pvc-nfc-business-card?variant=white" }
];

const features = [
  { icon: Smartphone, title: "Tap or scan, any phone", text: "The card carries both an NFC chip and a printed QR. Newer phones tap, older phones scan, and the profile opens in a meeting room or on a half-built site." },
  { icon: Images, title: "A project gallery", text: "Show completed and in-progress work with images, so the conversation starts from your portfolio rather than your CV or a promise to email later." },
  { icon: MessageCircle, title: "Call and WhatsApp buttons", text: "Site queries reach you the way people on site actually communicate — one tap, no number copied between apps." },
  { icon: Languages, title: "Multi-language support", text: "One profile that reads clearly for clients and for the trades you work with. Set it once from the dashboard." },
  { icon: Eye, title: "Tap analytics", text: "See which projects and links people actually open after a meeting or a site visit." },
  { icon: RefreshCw, title: "Editable as your portfolio grows", text: "The card is one-time; the portfolio behind it grows with every project you finish. New studio, new project, same card." }
];

const useCases = [
  {
    number: "01", eyebrow: "FIRST CLIENT MEETING", title: "The first client meeting",
    text: "A couple planning their first home want to see what you have built. One tap and your gallery is open on their phone — they scroll it on the drive back instead of forgetting your name.",
    bullets: ["Portfolio in hand, not promised by email", "Saved to contacts with your studio details"],
    image: ASSETS.meeting
  },
  {
    number: "02", eyebrow: "ON SITE", title: "On site, hands full",
    text: "A contractor needs your details and your cards are back at the studio. The QR on your phone screen gets scanned in seconds — no card, no dictating a number over site noise.",
    bullets: ["Works with nothing but your phone", "Straight into WhatsApp for drawings"],
    image: ASSETS.site
  },
  {
    number: "03", eyebrow: "REFERRALS", title: "The referral, two years on",
    text: "A past client's friend is finally building. Instead of a number from an old card, they forward your profile link — and it now shows the projects you finished since.",
    bullets: ["The referral arrives with your best work attached", "Never out of date, however old the link"],
    image: ASSETS.referral
  }
];

const comparison = [
  ["One-tap NFC sharing", "yes", "no", "no"],
  ["Project gallery", "yes", "no", "partial"],
  ["Save to phone contacts", "yes", "no", "partial"],
  ["One-tap Call & WhatsApp", "yes", "partial", "yes"],
  ["Live tap analytics", "yes", "no", "partial"],
  ["Update without reprinting", "yes", "no", "partial"],
  ["Multi-language support", "yes", "no", "partial"],
  ["One-time price (no monthly)", "yes", "yes", "partial"]
];

const faqs = [
  ["What is the best digital visiting card for architects in India?", "One that leads with the work: an NFC + QR card opening a profile that carries your project gallery, the services your practice takes on, your studio details and one-tap WhatsApp, all editable as the portfolio grows. ProfileTap includes this with a one-time card price and 7 years of Pro."],
  ["Is this an NFC card for architects made and shipped in India?", "Yes. Choose PVC or metal, with an NFC chip and printed QR on the card. It is priced in rupees with a GST invoice the practice can book. It ships nationwide, and the profile behind it moves with you if the studio changes address."],
  ["Can I show my project portfolio on the card?", "Yes — that is the main reason architects move off paper. Your digital profile holds an image gallery of completed and in-progress projects, so a prospective client can look at your work within seconds of meeting you."],
  ["Can I share drawings with a contractor from the same card?", "Yes. Put the drawing set behind a link on the profile, or share it from the WhatsApp thread the card opens. Keep raw CAD files off the public page: a client sees rendered views, while the contractor receives working drawings directly."],
  ["Which card finish suits an architecture practice?", "Many architects choose the Metal NFC card for its weight and finish in a first client meeting. PVC is a practical choice for a larger team or for cards handed out freely on site."],
  ["Can the whole studio share one identity rather than individual cards?", "Both work. Each architect can carry a personal profile, or the practice can present as one studio with a shared portfolio and enquiry route."],
  ["We are moving studio next year. Does the card survive that?", "Update the studio address once in the dashboard and every card you have handed out points to the new studio immediately, including the one in a client's drawer from three projects ago."],
  ["Is it a one-time purchase, and do I get a GST invoice?", "The card is a one-time purchase with 7 years of Pro included and a GST invoice, shipped across India. There is also a free forever plan if you want to build your profile and gallery before ordering."],
  ["Do I get an architect visiting card design with it?", "Yes. The design team sets up your architect visiting card design with your practice name, logo and branding before the card is printed. The free plan gives you the digital profile only; the design service applies when you order a physical card."]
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
      <div className="dt-traction__heading">
        <span className="dt-eyebrow">OUR JOURNEY SO FAR</span>
        <h2>Early Traction</h2>
        <p>Small steps. Meaningful connections.</p>
      </div>
      <div className="dt-traction__timeline">
        {milestones.map(({ icon: Icon, value, label }) => <article className="dt-traction__item" key={label}>
          <div className="dt-traction__icon"><Icon size={22} strokeWidth={1.8} /></div>
          <strong>{value}</strong><h3>{label}</h3>
        </article>)}
      </div>
    </div>
  </section>;
}

function WhyBlinq() {
  const renderValue = (value) => value === "yes"
    ? <span className="dt-compare-check">✓</span>
    : value === "partial" ? <span className="dt-compare-partial">Partially</span>
      : <span className="dt-compare-cross">×</span>;

  return <section className="dt-why">
    <div className="dt-why__container">
      <div className="dt-why__heading">
        <span className="dt-eyebrow">DRAWINGS DESERVE MORE THAN A PAPER CARD</span>
        <h2>A portfolio that travels with your practice.</h2>
        <p>A printed card holds a name and a studio address; a link-in-bio holds a portfolio but lives on a social platform. Blinq puts your projects, services and studio contact one tap away — and updates as your practice grows.</p>
      </div>
      <div className="dt-compare-wrap">
        <table className="dt-compare">
          <thead><tr><th>Capability</th><th className="dt-compare-featured"><span className="dt-compare-brand">◉ Blinq</span><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Link-in-Bio<small>Linktree, etc.</small></th></tr></thead>
          <tbody>{comparison.map(([label, ...values]) => <tr key={label}>
            <td>{label}</td>{values.map((value, index) => <td className={index === 0 ? "dt-compare-featured" : ""} key={`${label}-${index}`}>{renderValue(value)}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </div>
  </section>;
}

function ProductCard({ product }) {
  return <article className="dt-product">
    <Link to={product.href} className="dt-product__image">
      <img src={product.image} alt={product.name} loading="lazy" /><span>{product.label}</span>
    </Link>
    <div className="dt-product__info">
      <h3><Link to={product.href}>{product.name}</Link></h3>
      <div className="dt-product__price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div>
      <small>Save {product.saving}</small>
    </div>
  </article>;
}

export default function Architects() {
  const schema = {
    "@context": "https://schema.org", "@type": "WebPage",
    name: "Architect Visiting Card",
    description: "An NFC and QR architect visiting card that opens a live project gallery, services and studio contact profile.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/professional-profile/architects`
  };

  return <>
    <SEO
      title="Architect Visiting Card | Digital NFC & QR Card | Blinq"
      description="Show your project gallery, services and studio details with a digital architect visiting card. NFC + QR, WhatsApp and editable profile."
      path="/professional-profile/architects"
      image={ASSETS.hero}
      structuredData={schema}
    />
    <main className="rp-architects">
      <section className="dt-hero">
        <div className="dt-hero__copy">
          <span className="dt-eyebrow"><i /> DIGITAL IDENTITY FOR ARCHITECTS</span>
          <h1>The Architect Visiting Card That <em>Opens Your Project Gallery</em></h1>
          <p>An NFC + QR card that opens your live profile in one tap — completed projects, the services you take on, your studio details and WhatsApp, instead of a name and a number on 300 gsm board.</p>
          <div className="dt-hero__points">
            <span><Check size={14} /> NFC Tap + QR</span>
            <span><Check size={14} /> Project Gallery</span>
            <span><Check size={14} /> One-Tap WhatsApp</span>
            <span><Check size={14} /> Edit Anytime, No Reprint</span>
          </div>
          <div className="dt-hero__actions">
            <Link to="/signup" className="dt-button dt-button--dark">Create your free profile <ArrowRight size={16} /></Link>
            <a href="#cards" className="dt-button dt-button--outline">Explore cards</a>
          </div>
        </div>
        <div className="dt-hero__visual">
          <img src={ASSETS.hero} alt="Architect sharing a ProfileTap digital visiting card with a client at a studio desk" fetchPriority="high" />
          <div className="dt-hero__note"><span>YOUR WORK. ONE TAP AWAY.</span><b>Let the work introduce you.</b></div>
        </div>
      </section>

      <section className="dt-intro">
        <div><span className="dt-eyebrow">BUILT FOR ARCHITECTURAL PRACTICE</span><p>Your work wins the commission.<br /><em>Make sure they see the work.</em></p></div>
        <div className="dt-intro__steps"><span>01</span><i /><span>02</span><i /><span>03</span><small>TAP · SHOW · CONNECT</small></div>
      </section>

      <section className="dt-products" id="cards">
        <div className="dt-section-head">
          <div><span className="dt-eyebrow">CHOOSE THE CARD THAT SHOWS YOUR BUILDINGS</span><h2>A finish that fits <em>your practice.</em></h2>
            <p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice — choose the finish that suits how you present your practice.</p></div>
          <span className="dt-count">03 CARD OPTIONS</span>
        </div>
        <div className="dt-products__grid">{products.map((product) => <ProductCard key={product.name} product={product} />)}</div>
      </section>

      <section className="dt-proof">
        <div className="dt-proof__heading"><span className="dt-eyebrow">A LIVING PORTFOLIO FOR YOUR PRACTICE</span><h2>Your projects, not just your number. <em>Always current.</em></h2></div>
        <div className="dt-proof__logos"><span>PROJECT GALLERY</span><span>STUDIO DETAILS</span><span>SERVICES</span><span>WHATSAPP</span><span>MULTI-LANGUAGE</span><span>LIVE UPDATES</span></div>
      </section>

      <section className="dt-features">
        <div className="dt-section-head"><div><span className="dt-eyebrow">BUILT FOR ARCHITECTURAL PRACTICE</span><h2>What Your Architect Profile <em>Includes</em></h2><p>Everything a client, contractor or consultant needs — and everything you need to keep it current between projects.</p></div></div>
        <div className="dt-feature-grid">{features.map(({ icon: Icon, title, text }, index) => <article className="dt-feature" key={title}>
          <span className="dt-feature__number">0{index + 1}</span><div className="dt-feature__icon"><Icon size={19} strokeWidth={1.7} /></div><h3>{title}</h3><p>{text}</p>
        </article>)}</div>
      </section>

      <section className="dt-before-after">
        <div className="dt-before-after__heading"><span className="dt-eyebrow">THE OLD WAY VS THE LIVE PROFILE</span><h2>A Printed Card Cannot Show <em>a Single Building You Designed</em></h2><p>Clients choose an architect on the strength of the work. Put that work in their hand at the first meeting.</p></div>
        <div className="dt-before-after__grid">
          <article><span className="dt-before-after__label">THE PRINTED CARD</span><h3>A name, a number, no portfolio</h3>
            <div className="dt-architect-contrast dt-architect-contrast--old"><Building2 size={38} strokeWidth={1.2}/><strong>STUDIO / ARCHITECT</strong><span>Phone · Email · Address</span><small>300 GSM · STATIC · NO PROJECTS</small></div>
            <ul><li>Nothing on the card shows a project you completed.</li><li>Studio change means reprinting the whole batch.</li><li>Referrals arrive as a phone number with no context.</li></ul><b>STATIC. LIMITED. EASY TO FORGET.</b>
          </article>
          <article><span className="dt-before-after__label">THE BLINQ WAY</span><h3>Your project gallery in one tap</h3>
            <img src={ASSETS.profile} alt="Architect digital profile showing a gallery of completed buildings and interiors" loading="lazy"/>
            <ul><li>One tap opens projects, services and studio details.</li><li>Add a completed project whenever you like.</li><li>Clients can forward your live profile to the next client.</li></ul><b>VISUAL. CURRENT. READY TO SHARE.</b>
          </article>
        </div>
      </section>

      <section className="dt-benefit dt-features">
        <div className="dt-section-head"><div><span className="dt-eyebrow">WHY ARCHITECTS CHOOSE A DIGITAL CARD</span><h2>A portfolio that grows <em>with every project.</em></h2><p>The physical card stays the same. The work behind it keeps getting better.</p></div></div>
        <div className="dt-feature-grid">
          <article className="dt-feature"><span className="dt-feature__number">01</span><div className="dt-feature__icon"><Images size={19}/></div><h3>Show completed & in-progress work</h3><p>Share residential, commercial, interiors and landscape projects in a gallery clients can browse at the first meeting.</p></article>
          <article className="dt-feature"><span className="dt-feature__number">02</span><div className="dt-feature__icon"><Ruler size={19}/></div><h3>Make your services clear</h3><p>Show the services your practice takes on, from architecture and interiors to landscape and project consultancy.</p></article>
          <article className="dt-feature"><span className="dt-feature__number">03</span><div className="dt-feature__icon"><FileCheck2 size={19}/></div><h3>Keep working drawings private</h3><p>Show rendered views publicly; share working drawings through a direct link or WhatsApp when the contractor needs them.</p></article>
        </div>
      </section>

      <EarlyTraction />

      <section className="dt-use">
        <div className="dt-use__heading"><span className="dt-eyebrow">WHERE IT WORKS</span><h2>Where Architects <em>Share Their Card</em></h2><p>In the first client meeting, on site, and in the referral that arrives two years later.</p></div>
        <div className="dt-use__list">{useCases.map((item) => <article className="dt-use__item" key={item.number}>
          <div className="dt-use__image"><img src={item.image} alt={item.title} loading="lazy"/></div>
          <div className="dt-use__copy"><span>{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p><ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></div>
        </article>)}</div>
      </section>

      <WhyBlinq />

      <section className="dt-cta">
        <div className="dt-cta__copy"><span className="dt-eyebrow">LET THE WORK INTRODUCE YOU</span><h2>Get the card that <em>opens your portfolio.</em></h2>
          <p>The couple who saw your gallery on the drive home are the ones who call back. Give them a profile worth forwarding.</p>
          <div><Link to="/signup" className="dt-button dt-button--light">Start free <ArrowRight size={16}/></Link><a href="mailto:info@profiletap.io" className="dt-button dt-button--white-outline">Contact us</a></div>
          <small>One-time card price · 7 years of Pro · GST invoice · Ships across India</small>
        </div>
        <div className="dt-cta__visual"><img src={ASSETS.profile} alt="Architect portfolio profile displayed on a smartphone" loading="lazy"/></div>
      </section>

      <section className="dt-faq" id="faqs">
        <div className="dt-faq__container">
          <div className="dt-faq__heading"><span className="dt-eyebrow">NEED TO KNOW MORE?</span><h2>Architect Visiting Card FAQs</h2><p>What architects and design studios ask before ordering.</p></div>
          <div className="dt-faq__list">{faqs.map(([question, answer]) => <details className="dt-faq__item" key={question}><summary>{question}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{answer}</p></details>)}</div>
        </div>
      </section>

      <section className="dt-contact"><div><span className="dt-eyebrow">STILL HAVE QUESTIONS?</span><h2>Let's find the right <em>card for your practice.</em></h2><p>We usually reply within a few hours.</p></div><a href="mailto:info@profiletap.io" className="dt-button dt-button--light">Email our team <ArrowUpRight size={16}/></a></section>
    </main>
  </>;
}
