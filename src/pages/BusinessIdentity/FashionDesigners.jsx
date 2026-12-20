import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Nfc, MessageCircle, MapPin, Languages, BarChart3, Palette, Shirt, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./FashionDesigners.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795760554188-fashion-hero.webp",
  exhibition: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785410661792-exhibitions.webp",
  bridal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785410688795-bridal.webp",
  whatsapp: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785410707267-dms-2-.webp",
  wholesale: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785410720433-wholesale.webp",
  whiteCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796366708762-white-pvc-card-custom.webp",
  customCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793616813811-customised-business-nfc-card-white-pvc.webp",
  cardCollection: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792582476773-custom-business-nfc-card.webp"
};

const products = [
  { name: "Custom NFC Business Card", price: "₹899", old: "₹1,249", saving: "₹350", image: ASSETS.whiteCard, href: "/products/custom-nfc-business-card?variant=white" },
  { name: "Custom NFC Business Card — Black", price: "₹999", old: "₹1,399", saving: "₹400", image: ASSETS.customCard, href: "/products/custom-nfc-business-card?variant=black" },
  { name: "Metal NFC Business Card", price: "₹1,899", old: "₹2,599", saving: "₹700", image: ASSETS.hero, href: "/products/metal-nfc-business-card?variant=black" },
  { name: "Wooden NFC Business Card", price: "₹1,299", old: "₹1,899", saving: "₹600", image: ASSETS.cardCollection, href: "/products/wooden-nfc-business-card" },
  { name: "Metal NFC Business Card — Rose Gold", price: "₹2,299", old: "₹3,199", saving: "₹900", image: ASSETS.hero, href: "/products/metal-nfc-business-card?variant=rose-gold" },
  { name: "Metal NFC Business Card — Gold", price: "₹2,299", old: "₹3,199", saving: "₹900", image: ASSETS.hero, href: "/products/metal-nfc-business-card?variant=gold" }
];

const capabilities = [
  { icon: Palette, title: "Lookbook and collections", text: "Your latest collection, Instagram and lookbook PDF behind one tap." },
  { icon: MessageCircle, title: "Orders on WhatsApp", text: "Buyers and brides send enquiries and fitting requests in one tap." },
  { icon: Sparkles, title: "New every season", text: "Load a new collection or price list, and every card opens the latest." },
  { icon: MapPin, title: "Studio address", text: "Your studio location and timings, so a client can find you again later." },
  { icon: Languages, title: "Multi-language support", text: "Clients read your profile in the language they prefer." },
  { icon: BarChart3, title: "Tap count", text: "See how often your profile was opened after an exhibition." }
];

const useCases = [
  { no: "01", title: "Exhibitions & trunk shows", text: "A buyer stops at your stall between forty others. One tap and the whole collection, with minimums and lead times, is on their phone before they reach the next aisle.", image: ASSETS.exhibition, alt: "A fashion designer sharing a digital collection with a buyer at an exhibition" },
  { no: "02", title: "Bridal & couture consults", text: "Share past work, the fitting process and your studio address in one tap, so the bride and her family can review them at home.", image: ASSETS.bridal, alt: "A bride reviewing a designer's previous work in a couture studio" },
  { no: "03", title: "Instagram & WhatsApp enquiries", text: "When someone asks for your work in a DM, paste one link that shows everything instead of five separate URLs.", image: ASSETS.whatsapp, alt: "A fashion designer sharing a digital lookbook through a messaging app" },
  { no: "04", title: "Boutique & wholesale buyers", text: "Share your catalogue, order quantities and terms in one place, so a buyer can place an order without chasing you.", image: ASSETS.wholesale, alt: "A boutique buyer reviewing a designer catalogue on a phone" }
];

const faqs = [
  ["What should a fashion designer visiting card include?", "Your label, your name and one way to reach you on the front, with a QR on the back. The lookbook, Instagram and studio address go on the profile."],
  ["Which is the best digital visiting card for fashion designers in India?", "One that shows the collection in one tap, sends buyer enquiries to WhatsApp and stays current every season at a one-time price. The custom card can carry your own label."],
  ["How do fashion designers share contact details with buyers at an exhibition?", "Tap an NFC card, show the QR, or send one profile link in an Instagram DM. The buyer can save your contact without installing an app."],
  ["Can I print my own label on an NFC visiting card?", "Yes. The custom card starts at ₹899 and can be printed with your label on PVC. Metal cards from ₹1,899 are laser-engraved."],
  ["Can I update my collection after the card is printed?", "Yes. Load a new collection, price list or show dates any time. The card always opens your latest profile, so nothing is reprinted between seasons."],
  ["How much does a fashion designer visiting card cost?", "Custom PVC starts at ₹899, wooden is ₹1,299 and metal starts at ₹1,899. The page lists one-time prices; check the product listing for current availability and pricing."],
  ["Do I need an NFC card, or is a QR code profile enough?", "A QR profile works for lookbook PDFs, standees and online sharing. The NFC card adds a quick tap at meetings and shows. Both open the same profile."]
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
    { icon: "◉", value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created", note: "As of Nov 2026" },
    { icon: "▣", value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped", note: "As of Nov 2026" },
    { icon: "↗", value: `${counts[2]}–10`, label: "Days to deliver", note: "Order to doorstep" }
  ];

  return <section className={`fd-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
    <div className="fd-traction__inner">
      <div className="fd-traction__heading"><span className="fd-eyebrow">OUR JOURNEY SO FAR</span><h2>Early Traction</h2><p>Small steps. Meaningful connections.</p></div>
      <div className="fd-traction__items">{milestones.map((item) => <article className="fd-traction__item" key={item.label}>
        <span className="fd-traction__icon" aria-hidden="true">{item.icon}</span><strong>{item.value}</strong><h3>{item.label}</h3><p>{item.note}</p>
      </article>)}</div>
    </div>
  </section>;
}

function ProductCard({ product }) {
  return <article className="fd-product">
    <Link to={product.href} className="fd-product__image"><img src={product.image} alt={product.name} loading="lazy" /><span> SAVE {product.saving}</span></Link>
    <div className="fd-product__info"><h3><Link to={product.href}>{product.name}</Link></h3><div><strong>{product.price}</strong><del>{product.old}</del></div></div>
  </article>;
}

export default function FashionDesigners() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Digital Visiting Card for Fashion Designers",
    description: "A fashion designer visiting card that shares your lookbook, Instagram, WhatsApp and studio details with one tap or scan."
  };

  return <>
    <SEO title="Digital Visiting Card for Fashion Designers | Blinq" description="Share your fashion lookbook, Instagram, WhatsApp orders and studio details with one NFC tap or QR scan." path="/digital-visiting-card-for-fashion-designers" image={ASSETS.hero} structuredData={schema} />
    <main className="fashion-page">
      <section className="fd-hero">
        <div className="fd-hero__copy">
          <span className="fd-eyebrow"><i /> NFC & QR FOR FASHION DESIGNERS</span>
          <h1>The Fashion Designer <em>Visiting Card.</em></h1>
          <p>One tap opens your lookbook, Instagram and WhatsApp, so a buyer or bride sees the collection, not just your name.</p>
          <div className="fd-hero__tags"><span><Shirt size={14}/> Lookbook</span><span><MessageCircle size={14}/> WhatsApp Orders</span><span><Sparkles size={14}/> New Every Season</span><span><Languages size={14}/> Multi-language</span></div>
          <div className="fd-hero__actions"><Link to="/products" className="fd-button fd-button--dark">Explore cards <ArrowRight size={16}/></Link><a href="#designer-products" className="fd-button fd-button--outline">See card options</a></div>
          <div className="fd-hero__foot"><Nfc size={15}/> TAP OR SCAN. NO APP REQUIRED.</div>
        </div>
        <div className="fd-hero__visual"><img src={ASSETS.hero} alt="Gold fashion designer NFC visiting card with a custom label and QR code" fetchPriority="high"/><div className="fd-hero__note"><span>YOUR LABEL. YOUR COLLECTION.</span><b>Designed to be remembered.</b></div></div>
      </section>

      <section className="fd-intro"><div><span className="fd-eyebrow">CARDS THAT CARRY YOUR LABEL</span><p>Your own label, on a card that opens <em>your world.</em></p></div><span className="fd-intro__index">01 <i/> 02</span></section>

      <section className="fd-products" id="designer-products">
        <div className="fd-section-head"><div><span className="fd-eyebrow">THE BLINQ STORE</span><h2>Choose a card that fits your label</h2><p>Custom PVC, engraved metal and wooden NFC cards for your fashion identity.</p></div><Link to="/products" className="fd-text-link">Explore all products <ArrowUpRight size={15}/></Link></div>
        <div className="fd-products__grid">{products.map((product) => <ProductCard product={product} key={product.name}/>)}</div>
      </section>

      <EarlyTraction />

      <section className="fd-capabilities">
        <div className="fd-section-head"><div><span className="fd-eyebrow">BUILT FOR DESIGNERS</span><h2>What your digital visiting card includes</h2><p>A smart visiting card for fashion designers that shows the collection in one tap.</p></div></div>
        <div className="fd-capabilities__grid">{capabilities.map(({icon: Icon, title, text}, i) => <article className="fd-capability" key={title}><span>0{i+1}</span><div className="fd-capability__icon"><Icon size={19}/></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="fd-usecases">
        <div className="fd-usecases__heading"><span className="fd-eyebrow">MADE FOR THE WAY YOU WORK</span><h2>Where your card <em>earns its keep.</em></h2><p>From the exhibition floor to a one-to-one couture consultation, keep your work one tap away.</p></div>
        <div className="fd-usecases__list">{useCases.map((item) => <article className="fd-usecase" key={item.no}>
          <div className="fd-usecase__image"><img src={item.image} alt={item.alt} loading="lazy"/><span>{item.no}</span></div>
          <div className="fd-usecase__copy"><span className="fd-eyebrow">FASHION, CONNECTED</span><h3>{item.title}</h3><p>{item.text}</p></div>
        </article>)}</div>
        <p className="fd-usecases__closing">Built for how designers actually win orders.</p>
      </section>

      <section className="fd-faq" id="faqs"><div className="fd-faq__heading"><span className="fd-eyebrow">NEED TO KNOW MORE?</span><h2>Fashion designer visiting card FAQs</h2><p>What designers ask before ordering.</p></div>
        <div className="fd-faq__list">{faqs.map(([q,a]) => <details key={q}><summary>{q}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
      </section>

      <section className="fd-team">
        <div className="fd-team__copy"><span className="fd-eyebrow">FOR YOUR STUDIO TEAM</span><h2>One label. A connected <em>studio team.</em></h2><p>A team pack gives your studio team a matching clothing brand visiting card each, while white PVC suits handing out at exhibitions.</p><Link to="/products" className="fd-button fd-button--light">Explore team cards <ArrowRight size={16}/></Link></div>
        <div className="fd-team__products">{[
          {name:"Metal NFC Business Card Team Pack (5 Cards)",price:"₹7,999",old:"₹9,495",saving:"₹1,496",image:ASSETS.cardCollection,href:"/products/metal-nfc-business-card-team-pack"},
          {name:"ProfileTap NFC Business Card",price:"₹599",old:"₹849",saving:"₹250",image:ASSETS.whiteCard,href:"/products/profiletap-nfc-business-card"},
          {name:"Custom Google Review Standee + Card Combo — Black",price:"₹1,699",old:"₹1,998",saving:"₹299",image:ASSETS.customCard,href:"/products/custom-google-review-standee-card-combo"}
        ].map((p)=><ProductCard product={p} key={p.name}/>)}</div>
      </section>

      <section className="fd-related"><span className="fd-eyebrow">EXPLORE MORE</span><h2>More for fashion and style</h2><div><Link to="/digital-visiting-card-for-boutiques">Digital Visiting Card for Boutiques <ArrowUpRight size={14}/></Link><Link to="/digital-visiting-card-for-makeup-artists">Digital Visiting Card for Makeup Artists <ArrowUpRight size={14}/></Link><Link to="/digital-visiting-card-for-graphic-designers">Digital Visiting Card for Graphic Designers <ArrowUpRight size={14}/></Link><Link to="/social-media-nfc-card">Social Media NFC Card <ArrowUpRight size={14}/></Link><Link to="/nfc-card-price-in-india">NFC Card Price in India <ArrowUpRight size={14}/></Link></div></section>

      <section className="fd-cta"><div className="fd-cta__copy"><span className="fd-eyebrow">YOUR LABEL, ONE TAP AWAY</span><h2>Let your collection <em>speak first.</em></h2><p>A digital business card for fashion designers that opens your lookbook in one tap.</p><div><Link to="/signup" className="fd-button fd-button--light">Create your free profile <ArrowRight size={16}/></Link><Link to="/contact" className="fd-cta__contact">Need help choosing a card? Contact us</Link></div></div><img src={ASSETS.hero} alt="ProfileTap fashion designer NFC card" loading="lazy"/></section>
    </main>
  </>;
}
