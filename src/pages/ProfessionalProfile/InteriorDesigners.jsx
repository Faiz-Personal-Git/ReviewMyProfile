import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  UserRound,
  Package,
  Truck,
  Layers3,
  Images,
  MessageCircle,
  RefreshCw,
  Share2,
  Eye,
  Palette,
  Ruler,
  Home as HomeIcon,
  Building2,
  ChevronRight
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./InteriorDesigners.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782983356990-pvc-card-freelancer.webp",
  siteVisit: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783155834059-agent-share-profile-qr.webp",
  referral: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783165097147-onboarding.webp",
  profile: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1793444979175-akash-sharma-profile-1.webp&w=2560",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381022092-black-metal-cardartboard-60.webp",
  wood: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796385770643-wooden-nfc-card.webp",
  custom: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792056862455-card-pvc-front.jpg",
  gold: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795187562294-gold-metal-product-imageartboard-550-2000.webp",
  review: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794644177546-black-pvc-custom-google-review-card.webp"
};

const products = [
  { name: "Metal NFC Business Card – Black", price: "₹1,899", oldPrice: "₹2,599", saving: "₹700", image: ASSETS.metal, href: "/products/metal-nfc-business-card" },
  { name: "Wooden NFC Business Card", price: "₹1,299", oldPrice: "₹1,899", saving: "₹600", image: ASSETS.wood, href: "/products/wooden-nfc-business-card" },
  { name: "Custom NFC Business Card – Black", price: "₹999", oldPrice: "₹1,399", saving: "₹400", image: ASSETS.custom, href: "/products/custom-nfc-business-card" },
  { name: "Metal NFC Business Card – Gold", price: "₹2,299", oldPrice: "₹3,199", saving: "₹900", image: ASSETS.gold, href: "/products/metal-nfc-business-card?variant=gold" },
  { name: "ProfileTap NFC Business Card", price: "₹599", oldPrice: "₹849", saving: "₹250", image: ASSETS.custom, href: "/products/pvc-nfc-business-card" }
];

const features = [
  { icon: Layers3, title: "NFC tap + QR share", text: "Newer phones tap, older ones scan. We ship the NFC card for interior designers India-wide." },
  { icon: Images, title: "Project portfolio by space", text: "Sort finished work by space, from living rooms to modular kitchens, so prospects find their kind of room." },
  { icon: MessageCircle, title: "WhatsApp enquiry button", text: "Site photos, budgets and timelines land on WhatsApp while your projects are still open on their screen." },
  { icon: RefreshCw, title: "Always-current studio details", text: "New studio, new team or a newly finished project: update once and every card shows it." },
  { icon: Share2, title: "One link for referral partners", text: "Architects, builders and property consultants forward one link with your portfolio attached." },
  { icon: Eye, title: "Tap count", text: "See how many times your profile was opened, a rough read on how an expo went." }
];

const ideas = [
  { number: "01", title: "Studio name and logo, with space", text: "Leave room around your logo. A crowded card says the opposite of what you sell.", icon: Palette },
  { number: "02", title: "Your speciality in a few words", text: "Residential interiors, modular kitchens or commercial fit-outs: name the work you want more of.", icon: Ruler },
  { number: "03", title: "A QR that opens one finished room", text: "Pin your best project at the top, so the first scan shows a finished space.", icon: Images },
  { number: "04", title: "A material that matches your work", text: "Matte black metal suits a modern studio; warm white suits a softer residential style.", icon: Layers3 }
];

const useCases = [
  {
    number: "01",
    title: "Site visits & vendor meetings",
    text: "At a site handover or vendor meeting, a neighbouring flat owner asks who designed the space. One tap and your portfolio, studio and WhatsApp are saved, and you have a new prospect on the spot.",
    image: ASSETS.siteVisit
  },
  {
    number: "02",
    title: "Architect & builder referrals",
    text: "Architects and builders hand over clients at the interiors stage every month. Your profile link makes you the easiest designer to recommend, with finished work attached.",
    image: ASSETS.referral
  },
  {
    number: "03",
    title: "Design expos & networking",
    text: "At property expos and design events, everyone collects cards and forgets them. Yours opens a portfolio on the spot, so you're the designer they remember when the possession letter arrives.",
    image: ASSETS.profile
  }
];

const faqs = [
  ["What is the best digital visiting card for interior designers in India?", "The best digital visiting card for interior designers India offers is one that shows finished spaces instantly: an NFC + QR card opening a profile with your project portfolio by space type, client galleries, Instagram and a WhatsApp enquiry button, all editable without reprinting. ProfileTap includes this with a one-time card price and 7 years of Pro."],
  ["Does a digital card really matter for winning design projects?", "Clients hire designers on trust and taste, and both are judged in the first minute. A card that opens a curated portfolio shows a studio that cares about details, which is the impression you want before the budget conversation begins."],
  ["What should an interior designer visiting card include?", "Your studio name and logo, your name and role, one number you use on WhatsApp, an email and your studio address. Add a line on your speciality, such as residential interiors or modular kitchens. Keep the portfolio, client galleries and Instagram on the profile behind the card."],
  ["Do clients need an app to see my portfolio?", "No app is needed on either side. Anyone taps the NFC card or scans the QR and your profile opens in their phone's browser, with portfolio, Instagram, Call and WhatsApp buttons ready. It works on iPhones and Android phones alike."],
  ["What happens when I complete new projects or move studios?", "Nothing to reprint. Add your latest completed project, update your studio address or change your number once in the dashboard, and every card you've handed out over the years shows the current version instantly."],
  ["Which card suits an interior designer, PVC or metal?", "Most designers choose the metal NFC card: in a profession where clients judge material taste, the card itself becomes a design statement. PVC works well as a second card for site teams."],
  ["Is there a free plan before I buy a card?", "Yes. Start with a free profile: a live digital visiting card with QR and link sharing at no cost. The physical NFC card is an optional one-time purchase and includes 7 years of Pro."],
  ["Can my whole studio team use cards?", "Yes. Give every designer and site supervisor their own card, so every site visit, vendor meeting and expo conversation across the team leads back to your studio."],
  ["How much does an interior designer visiting card cost?", "A white PVC card costs ₹599, the custom card with your studio's design starts at ₹899, and metal starts at ₹1,899. Each is a one-time price with 7 years of Pro, and delivery is free across India."],
  ["Do I get an interior designer visiting card design with it?", "Yes, with the custom card. Send your studio name, logo and branding, and our team sets up the interior designer visiting card design before it's printed. The ideas section above works as an interior designer visiting card sample. The free plan covers the digital profile only."]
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
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created", note: "As of Nov 2026" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped", note: "As of Nov 2026" },
    { icon: Truck, value: `${counts[2]}–10`, label: "Days to deliver", note: "Order to doorstep" }
  ];

  return (
    <section className={`id-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="id-traction__container">
        <div className="id-traction__heading">
          <span className="id-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="id-traction__timeline">
          {milestones.map((item) => {
            const Icon = item.icon;
            return <article className="id-traction__item" key={item.label}>
              <div className="id-traction__icon"><Icon size={22} strokeWidth={1.8} /></div>
              <strong>{item.value}</strong>
              <h3>{item.label}</h3>
              <p>{item.note}</p>
            </article>;
          })}
        </div>
      </div>
    </section>
  );
}

function WhyBlinq() {
  const value = (item) => item === "yes"
    ? <span className="id-compare-check">✓</span>
    : item === "partial" ? <span className="id-compare-partial">Partially</span> : <span className="id-compare-cross">×</span>;

  return <section className="id-why">
    <div className="id-why__container">
      <div className="id-why__heading">
        <span className="id-eyebrow">THE BLINQ DIFFERENCE</span>
        <h2>Why Blinq</h2>
        <p>More than a paper card or a link page: Blinq is an NFC digital identity platform for India's small businesses, professionals and families.</p>
      </div>
      <div className="id-compare-wrap">
        <table className="id-compare">
          <thead><tr>
            <th>Capability</th>
            <th className="id-compare-featured"><span className="id-compare-brand">◉ Blinq</span><small>All-in-One</small></th>
            <th>Paper Card<small>Printed</small></th>
            <th>Link-in-Bio<small>Linktree</small></th>
            <th>Other NFC Apps<small>Bling, Popl, etc.</small></th>
          </tr></thead>
          <tbody>{comparisonFeatures.map((feature) => <tr key={feature.name}>
            <td>{feature.name}</td>
            {feature.values.map((item, index) => <td className={index === 0 ? "id-compare-featured" : ""} key={`${feature.name}-${index}`}>{value(item)}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </div>
  </section>;
}

function ProductCard({ product }) {
  return <article className="id-product">
    <Link to={product.href} className="id-product__image"><img src={product.image} alt={product.name} loading="lazy" /><span>SAVE {product.saving}</span></Link>
    <div className="id-product__info">
      <h3><Link to={product.href}>{product.name}</Link></h3>
      <div className="id-product__price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div>
      <small>Save {product.saving}</small>
    </div>
  </article>;
}

export default function InteriorDesigners() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Digital Visiting Card for Interior Designers",
    description: "A digital visiting card for interior designers with project portfolio, WhatsApp enquiries, NFC and QR sharing.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/digital-visiting-card-for-interior-designers`
  };

  return <>
    <SEO
      title="Interior Designer Visiting Card with Portfolio | Blinq"
      description="Show finished spaces, client galleries, Instagram and WhatsApp with a digital visiting card for interior designers. Tap or scan with Blinq."
      path="/digital-visiting-card-for-interior-designers"
      image={ASSETS.hero}
      structuredData={schema}
    />
    <main className="rp-home rp-interior">
      <section className="id-hero">
        <div className="id-hero__copy">
          <span className="id-eyebrow"><i /> DIGITAL IDENTITY FOR DESIGN STUDIOS</span>
          <h1>Interior Designer <em>Visiting Card</em></h1>
          <p>The homeowner you met at a site visit taps your card and sees finished spaces, client galleries, Instagram and WhatsApp before anyone else's quote arrives.</p>
          <div className="id-hero__points">
            <span><Check size={14} /> Tap or Scan</span>
            <span><Check size={14} /> Room Portfolio</span>
            <span><Check size={14} /> WhatsApp Quotes</span>
            <span><Check size={14} /> No Reprints</span>
          </div>
          <div className="id-hero__actions">
            <Link to="/signup" className="id-button id-button--dark">Create your free profile <ArrowRight size={16} /></Link>
            <a href="#cards" className="id-button id-button--outline">Explore cards</a>
          </div>
        </div>
        <div className="id-hero__visual">
          <img src={ASSETS.hero} alt="Digital visiting card being shared with a client" fetchPriority="high" />
          <div className="id-hero__note"><span>ONE TAP. YOUR COMPLETE PORTFOLIO.</span><b>Designed to be remembered.</b></div>
        </div>
      </section>

      <section className="id-intro">
        <div><span className="id-eyebrow">BUILT FOR DESIGN PRACTICES</span><p>Show your work.<br /><em>Start the right conversation.</em></p></div>
        <div className="id-intro__steps"><span>01</span><i /><span>02</span><i /><span>03</span><small>TAP · VIEW · ENQUIRE</small></div>
      </section>

      <section className="id-products" id="cards">
        <div className="id-section-head">
          <div><span className="id-eyebrow">PICK A CARD THAT MATCHES YOUR TASTE</span><h2>A card that feels like <em>your studio.</em></h2><p>Matte black metal suits a modern studio, wood suits a natural palette, and the custom card prints your own design in full colour.</p></div>
          <span className="id-count">05 CARD OPTIONS</span>
        </div>
        <div className="id-products__grid">{products.map((product) => <ProductCard key={product.name} product={product} />)}</div>
      </section>

      <section className="id-features">
        <div className="id-section-head">
          <div><span className="id-eyebrow">BUILT FOR DESIGN PRACTICES</span><h2>How a Digital Business Card for <em>Interior Designers Works</em></h2><p>What a design practice needs to turn site visits and referrals into signed projects.</p></div>
        </div>
        <div className="id-feature-grid">{features.map(({ icon: Icon, title, text }, index) => <article className="id-feature" key={title}>
          <span className="id-feature__number">0{index + 1}</span><div className="id-feature__icon"><Icon size={19} strokeWidth={1.7} /></div><h3>{title}</h3><p>{text}</p>
        </article>)}</div>
      </section>

      <EarlyTraction />

      <section className="id-ideas">
        <div className="id-ideas__heading"><span className="id-eyebrow">CARD DESIGN</span><h2>Four Interior Designer <em>Visiting Card Ideas</em></h2><p>Clients judge your taste from the card before they see a room. These ideas suit an interior design visiting card for a full studio and an interior decorator visiting card for a solo practice. The custom PVC card prints them in full colour; metal gives an engraved finish.</p></div>
        <div className="id-ideas__grid">{ideas.map(({ number, title, text, icon: Icon }) => <article className="id-idea" key={number}>
          <div className="id-idea__top"><span>{number}</span><Icon size={20} /></div><h3>{title}</h3><p>{text}</p>
        </article>)}</div>
      </section>

      <section className="id-use">
        <div className="id-use__heading"><span className="id-eyebrow">WHERE INTERIOR DESIGNERS USE PROFILETAP</span><h2>Every project.<br /><em>Every introduction.</em></h2><p>From the site visit to the expo floor, the card keeps your work in front of the right people.</p></div>
        <div className="id-use__list">{useCases.map((item) => <article className="id-use__item" key={item.number}>
          <div className="id-use__image"><img src={item.image} alt={item.title} loading="lazy" /></div>
          <div className="id-use__copy"><span>{item.number}</span><h3>{item.title}</h3><p>{item.text}</p></div>
        </article>)}</div>
      </section>

      <WhyBlinq />

      <section className="id-team">
        <div className="id-team__copy"><span className="id-eyebrow">FOR YOUR STUDIO AND SITE TEAM</span><h2>One studio.<br /><em>Every team member connected.</em></h2><p>A team pack gives each site supervisor a card that leads back to the studio, and a review card asks clients to rate you at handover.</p><Link to="/products/metal-nfc-business-card-team-pack" className="id-text-link">Explore team cards <ArrowUpRight size={15} /></Link></div>
        <div className="id-team__products">
          <article><img src={ASSETS.gold} alt="Metal NFC team pack cards" loading="lazy" /><h3>Metal NFC Business Card Team Pack (5 Cards)</h3><strong>₹9,999</strong><del>₹11,495</del><small>Save ₹1,496</small></article>
          <article><img src={ASSETS.review} alt="Custom Google Review Card" loading="lazy" /><h3>Custom Google Review Card – Black</h3><strong>₹699</strong><del>₹999</del><small>Save ₹300</small></article>
        </div>
      </section>

      <section className="id-cta">
        <div className="id-cta__copy"><span className="id-eyebrow">LET YOUR SPACES WIN THE NEXT PROJECT</span><h2>Your next client is one <em>tap away.</em></h2><p>Get the interior designer visiting card that opens your portfolio at the next site handover or expo.</p><div><Link to="/signup" className="id-button id-button--light">Create your free profile <ArrowRight size={16} /></Link><a href="mailto:info@profiletap.io" className="id-button id-button--white-outline">Contact us</a></div><small>One smart card · A complete digital portfolio · No app required</small></div>
        <div className="id-cta__visual"><img src={ASSETS.profile} alt="Digital profile displayed on a phone" loading="lazy" /></div>
      </section>

      <section className="id-faq" id="faqs">
        <div className="id-faq__container">
          <div className="id-faq__heading">
            <span className="id-eyebrow">NEED TO KNOW MORE?</span>
            <h2>Interior Designer Visiting Card FAQs</h2>
            <p>Clear answers about digital profiles, NFC cards, pricing and how your studio can use Blinq.</p>
          </div>
          <div className="id-faq__list">
            {faqs.map(([question, answer], index) => (
              <details key={question} className="id-faq__item" open={index === 0}>
                <summary>
                  <span className="id-faq__question">{question}</span>
                  <span className="id-faq__arrow" aria-hidden="true">+</span>
                </summary>
                <div className="id-faq__answer"><p>{answer}</p></div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="id-contact">
        <div><span className="id-eyebrow">STILL HAVE QUESTIONS?</span><h2>Let's find the right <em>card for your studio.</em></h2><p>We usually reply within a few hours.</p></div>
        <a href="mailto:info@profiletap.io" className="id-button id-button--light">Email our team <ArrowUpRight size={16} /></a>
      </section>
    </main>
  </>;
}
