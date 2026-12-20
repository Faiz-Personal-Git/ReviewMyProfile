import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, UserRound, Package, Truck, Utensils,
  CalendarDays, MessageCircle, Images, RefreshCw, ChefHat, Star,
  ClipboardList, Check
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./Caterers.css";

const images = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785400809409-hero.heroimage.webp",
  event: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785401342125-uc-event-counter.webp",
  tasting: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785401722727-uc-tasting.webp",
  referrals: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785401934595-cf514305-6c89-4fc1-b09f-485b5c7e3c4a.jpg",
  blackCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796366936521-black-pvc-card-custom.webp",
  standeeCombo: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794643002895-standee-and-card-combo.webp"
};

const products = [
  { name: "Custom NFC Business Card — Black", price: "₹999", old: "₹1,399", saving: "₹400", image: images.blackCard, href: "/products/custom-nfc-business-card?variant=black" },
  { name: "Custom Google Review Standee + Card Combo — Black", price: "₹1,699", old: "₹1,998", saving: "₹299", image: images.standeeCombo, href: "/products/google-review-standee-card-combo?variant=black" },
  { name: "Custom NFC Business Card", price: "₹899", old: "₹1,249", saving: "₹350", image: images.blackCard, href: "/products/custom-nfc-business-card" },
  { name: "Wooden NFC Business Card", price: "₹1,299", old: "₹1,899", saving: "₹600", image: images.blackCard, href: "/products/wooden-nfc-business-card" },
  { name: "Custom Google Review Card", price: "₹699", old: "₹999", saving: "₹300", image: images.standeeCombo, href: "/products/google-review-card" },
  { name: "ProfileTap NFC Business Card", price: "₹599", old: "₹849", saving: "₹250", image: images.blackCard, href: "/products/profiletap-nfc-business-card" }
];

const useCases = [
  { number: "01", tag: "AT THE EVENT", title: "At the live counter", text: "A guest at the wedding taps the card by the chaat counter and leaves with your menus saved.", note: "Enquiry starts while the taste is fresh", image: images.event },
  { number: "02", tag: " BOOKINGS", title: "Tastings and bookings", text: "A client checks your packages and sends the date and headcount on WhatsApp, with no menu PDF to find.", note: "Packages and menus in one place", image: images.tasting },
  { number: "03", tag: "REFERRALS", title: "Family to family", text: "A happy host forwards your profile link to the society group, and the food photos make the case for you.", note: "One link carries your whole portfolio", image: images.referrals }
];

const includes = [
  { icon: ClipboardList, title: "Menus by occasion", text: "Separate wedding, corporate lunch and puja menus, each with veg and Jain options marked." },
  { icon: Images, title: "Function photos", text: "Buffet setups, live counters and plated dishes from events you've already done." },
  { icon: MessageCircle, title: "Book on WhatsApp", text: "One tap opens a chat with you, so dates and headcount arrive in writing." },
  { icon: RefreshCw, title: "Seasonal updates", text: "Swap in the winter or Navratri menu, and every card already out opens it." }
];

const designIdeas = [
  ["Logo-led and clean", "Kitchen name and logo up front, phone and FSSAI number on the back."],
  ["Traditional Indian", "An Indian catering visiting card design with a border motif suits wedding work."],
  ["Speciality line", "One line on what you're known for, like Gujarati thali or South Indian breakfast."],
  ["QR to the menu", "Leave the menu off the card; the QR opens the current one instead."]
];

const faqs = [
  ["What is the best digital visiting card for caterers in India?", "The best digital visiting card for caterers in India puts your menu and food photos one tap away and sends enquiries to WhatsApp. Blinq's NFC and QR card does both, and you update the menus yourself each season."],
  ["How do caterers share contact details and menus with clients?", "One tap opens a profile with your number, menus, photos and a WhatsApp button. The link can also be forwarded in any group."],
  ["What should a catering visiting card include?", "Your kitchen or brand name, logo, phone, FSSAI licence number and the cuisines you're known for. Keep menus and prices on the editable profile behind the card."],
  ["Can I put my menu and food photos on the card?", "Yes. Add a menu for each occasion and photos from past functions. When you change a dish or package, edit it once and every card already handed out shows the new version."],
  ["Can guests leave a review after the event?", "Yes. Put a Google review standee at the counter, and guests tap it to open your review page."],
  ["How much does a catering visiting card cost?", "The custom card with your logo starts at ₹899, white PVC is ₹599 and wooden is ₹1,299. The page lists one-time prices and India-wide delivery."]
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
  return <section className="rp-caterers-products">
    <div className="rp-caterers-container">
      <div className="rp-caterers-section-head"><div><span className="rp-eyebrow">CHOOSE THE CARD FOR TASTINGS AND EVENTS</span><h2>Made for your <em>next function.</em></h2><p>The custom card carries your logo to every counter, and the review standee collects ratings at the end of a function.</p></div><span className="rp-caterers-count">06 PRODUCTS</span></div>
      <div className="rp-caterers-product-grid">{products.map(product => <article className="rp-caterers-product" key={product.name}>
        <a className="rp-caterers-product-image" href={product.href}><img src={product.image} alt={product.name} loading="lazy" /><span>VIEW PRODUCT <ArrowUpRight size={13}/></span></a>
        <div className="rp-caterers-product-info"><h3><a href={product.href}>{product.name}</a></h3><div className="rp-caterers-price"><strong>{product.price}</strong><del>{product.old}</del></div><small>Save {product.saving}</small></div>
      </article>)}</div>
    </div>
  </section>;
}

export default function Caterers() {
  return <>
    <SEO title="Digital Visiting Card for Caterers | Blinq" description="Share catering menus, function photos and packages with a digital visiting card. Let clients enquire and book directly on WhatsApp." path="/digital-visiting-card-for-caterers" image={images.hero} />
    <main className="rp-home rp-caterers">
      <section className="rp-hero rp-caterers-hero">
        <div className="rp-hero__copy">
          <div className="rp-eyebrow"><span className="rp-eyebrow__dot" /> DIGITAL IDENTITY FOR CATERERS</div>
          <h1>Catering visiting card <em>with your menu inside.</em></h1>
          <p>Guests tap your card at the food counter, see your menus, function photos and packages, then send the date and headcount on WhatsApp. Change menus each season without reprinting.</p>
          <div className="rp-hero__actions"><Link to="/products" className="rp-button rp-button--dark">Explore cards <ArrowRight size={16}/></Link><a className="rp-button rp-button--outline" href="#caterer-includes">See what's included</a></div>
          <div className="rp-hero__footnote"><Utensils size={15}/> MENU · PHOTOS · WHATSAPP BOOKINGS</div>
          <div className="rp-caterers-pills"><span><Check size={13}/> Menu & photos</span><span><Check size={13}/> WhatsApp booking</span><span><Check size={13}/> Seasonal menus</span><span><Check size={13}/> Tap or scan</span></div>
        </div>
        <div className="rp-hero__visual"><img src={images.hero} alt="Caterer sharing a digital visiting card at an event food counter" loading="eager" fetchPriority="high"/><div className="rp-hero__image-note"><span>FOR CATERING TEAMS & EVENT KITCHENS</span><b>Your next booking starts here.</b></div></div>
      </section>

      <section className="rp-intro-strip"><div><span className="rp-eyebrow">EVERY SEASON</span><p>One card. Every menu.<br/><em>Always up to date.</em></p></div><div className="rp-intro-strip__right"><span>01</span><i/><span>02</span><i/><span>03</span><small>TAP · VIEW · BOOK</small></div></section>

      <ProductGrid />

      <section className="rp-caterers-use">
        <div className="rp-caterers-container">
          <div className="rp-caterers-section-head"><div><span className="rp-eyebrow">WHERE A CATERER VISITING CARD GETS USED</span><h2>Every event is a chance to <em>get remembered.</em></h2><p>Guests often ask who did the food. These are the moments the card answers for you.</p></div></div>
          <div className="rp-caterers-use-grid">{useCases.map((item, i) => <article className={`rp-caterers-use-card rp-caterers-use-card--${i+1}`} key={item.number}>
            <div className="rp-caterers-use-image"><img src={item.image} alt={item.title} loading="lazy"/><span>{item.tag}</span></div>
            <div className="rp-caterers-use-copy"><small>{item.number}</small><h3>{item.title}</h3><p>{item.text}</p><div><Check size={14}/>{item.note}</div></div>
          </article>)}</div>
        </div>
      </section>

      <section className="rp-caterers-includes" id="caterer-includes">
        <div className="rp-caterers-container rp-caterers-includes-layout">
          <div className="rp-caterers-includes-intro"><span className="rp-eyebrow">ON THE PROFILE</span><h2>What your digital business card <em>includes.</em></h2><p>Everything a client wants to see before calling you for a function.</p><img src={images.hero} alt="Catering digital profile in use" loading="lazy"/></div>
          <div className="rp-caterers-feature-list">{includes.map(({icon: Icon,title,text},i)=><article key={title}><span className="rp-caterers-feature-icon"><Icon size={19}/></span><div><small>0{i+1}</small><h3>{title}</h3><p>{text}</p></div><ArrowUpRight size={16}/></article>)}</div>
        </div>
      </section>

      <section className="rp-caterers-design">
        <div className="rp-caterers-container"><div className="rp-caterers-section-head"><div><span className="rp-eyebrow">CARD DESIGN</span><h2>Catering visiting card <em>design ideas.</em></h2><p>Four catering visiting card designs our custom card prints in full colour.</p></div></div>
          <div className="rp-caterers-design-grid">{designIdeas.map(([title,text],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>

      <EarlyTraction />

      <section className="rp-caterers-team">
        <div className="rp-caterers-team-image"><img src={images.standeeCombo} alt="NFC review standee and card combo" loading="lazy"/></div>
        <div className="rp-caterers-team-copy"><span className="rp-eyebrow">FOR YOUR EVENT TEAM</span><h2>One setup for the whole <em>event team.</em></h2><p>A team pack for your event staff, and a custom standee printed with your brand for live counters.</p><div className="rp-caterers-team-products"><a href="/products/metal-nfc-business-card-team-pack">Metal NFC Business Card Team Pack (5 Cards) <strong>₹7,999</strong></a><a href="/products/google-review-standee">Custom Google Review Standee — Black <strong>₹1,299</strong></a></div><a className="rp-text-link" href="/products">Explore event products <ArrowUpRight size={15}/></a></div>
      </section>

      <WhyBlinq />

      <section className="rp-caterers-more"><div className="rp-caterers-container"><span className="rp-eyebrow">EXPLORE MORE</span><h2>More for food and <em>events businesses.</em></h2><div><Link to="/business-identity">Business Identity <ArrowUpRight size={14}/></Link><Link to="/professional-profile">Professionals Profile <ArrowUpRight size={14}/></Link><Link to="/travel-agents">Travel Agents <ArrowUpRight size={14}/></Link><Link to="/products">NFC Business Cards <ArrowUpRight size={14}/></Link></div></div></section>

      <section className="rp-caterers-faq"><div className="rp-caterers-container"><div className="rp-caterers-faq-heading"><span className="rp-eyebrow">NEED TO KNOW MORE?</span><h2>Catering visiting card FAQs</h2><p>What caterers and tiffin services ask before ordering.</p></div><div className="rp-caterers-faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{a}</p></details>)}</div></div></section>

      <section className="rp-identity-cta"><div className="rp-identity-cta__inner"><div className="rp-identity-cta__content"><span className="rp-eyebrow">YOUR NEXT FUNCTION, ONE TAP AWAY</span><h2>Turn every function into your next booking.</h2><p>A smart visiting card for caterers that keeps your menu in every guest's phone.</p><div className="rp-identity-cta__actions"><Link to="/signup" className="rp-cta-button rp-cta-button--light">Create your free profile <ArrowRight size={16}/></Link><a href="mailto:hello@blinq.com" className="rp-cta-button rp-cta-button--outline">Contact our team</a></div><div className="rp-identity-cta__note">Built for India <span>·</span> Tap or scan <span>·</span> Menus you can update</div></div><div className="rp-identity-cta__visual"><img src={images.referrals} alt="Customer viewing a digital catering profile" loading="lazy"/></div></div></section>

      <section className="rp-contact"><div className="rp-contact__inner"><div><span className="rp-eyebrow">HAVE A QUESTION?</span><h2>Let's find the right<br/><em>card for your kitchen.</em></h2></div><div className="rp-contact__action"><p>Tell us about your catering business and how you want guests to discover your menus.</p><a className="rp-button rp-button--light" href="mailto:hello@blinq.com">Contact our team <ArrowUpRight size={16}/></a></div></div></section>
    </main>
  </>;
}
