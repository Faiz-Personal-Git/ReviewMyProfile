import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Nfc, MessageCircle,
  Languages, Images, CalendarDays, RefreshCw, Camera, Users, Heart,
  Package, Globe, Check, Phone, Aperture
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./Photographers.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795762332765-photography-hero.webp",
  metalBlack: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381022092-black-metal-cardartboard-60.webp",
  customBlack: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796366936521-black-pvc-card-custom.webp",
  customWhite: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796366708762-white-pvc-card-custom.webp",
  metalSilver: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381097767-silver-metal-cardartboard-60.webp",
  pvcBlack: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795187562295-profiletap-card-blackartboard-840-2000.webp",
  guests: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785152158276-uc-guests.webp",
  referrals: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785152727069-uc-referrals.webp",
  album: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785154426225-uc-album.webp",
  teamPack: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795187562291-black-metal-product-imageartboard-550-2000.webp",
  wooden: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796385770643-wooden-nfc-card.webp"
};

const products = [
  { name: "Metal NFC Business Card – Black", price: "₹1,899", old: "₹2,599", saving: "₹700", image: ASSETS.metalBlack, href: "/products/metal-nfc-business-card" },
  { name: "Custom NFC Business Card — Black", price: "₹999", old: "₹1,399", saving: "₹400", image: ASSETS.customBlack, href: "/products/custom-nfc-business-card" },
  { name: "Custom NFC Business Card – White", price: "₹899", old: "₹1,249", saving: "₹350", image: ASSETS.customWhite, href: "/products/custom-nfc-business-card" },
  { name: "Metal NFC Business Card — Silver", price: "₹2,099", old: "₹2,899", saving: "₹800", image: ASSETS.metalSilver, href: "/products/metal-nfc-business-card" },
  { name: "ProfileTap NFC Business Card — Black", price: "₹649", old: "₹899", saving: "₹250", image: ASSETS.pvcBlack, href: "/products/pvc-nfc-business-card" }
];

const capabilities = [
  { icon: Images, title: "Portfolio and albums", text: "Your best frames, sample albums and reels sit at the top of your profile, ready to show the moment someone taps." },
  { icon: Package, title: "Instagram and links", text: "Bring Instagram, YouTube and your website together in one place, so clients can explore your work without searching." },
  { icon: MessageCircle, title: "Enquiries on WhatsApp", text: "Couples and families can ask about dates, availability and packages in one tap." },
  { icon: Package, title: "Packages", text: "Show wedding, pre-wedding, product and event packages, with clear details of what each includes." },
  { icon: Languages, title: "Multi-language support", text: "Families can read your profile and packages in the language they are most comfortable with." },
  { icon: RefreshCw, title: "Updated every season", text: "Add new work, change packages or update your number once. Every card continues to show the latest profile." }
];

const useCases = [
  { no: "01", eyebrow: "DURING THE WEDDING", title: "Guests who love your frames", text: "At every wedding, guests watch you work and ask for your details. One tap mid-event saves your portfolio, Instagram and WhatsApp without breaking your shooting rhythm.", image: ASSETS.guests, alt: "A wedding guest saving a photographer's digital profile during an event" },
  { no: "02", eyebrow: "VENDOR NETWORK", title: "Planner and decorator referrals", text: "Wedding planners, decorators and makeup artists are asked for photographer recommendations every week. Your profile link is easy to forward, with proof of your work attached.", image: ASSETS.referrals, alt: "A wedding planner sharing a photographer profile with a couple" },
  { no: "03", eyebrow: "AFTER THE SHOOT", title: "The album delivery moment", text: "When you hand over the album, the family is happiest and every relative wants your details for the next function. Your card turns that moment into new enquiries.", image: ASSETS.album, alt: "A family viewing a wedding album and saving the photographer's profile" }
];

const comparisonFeatures = [
  { name: "One-tap NFC sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Portfolio, albums & reels", values: ["yes", "no", "partial", "partial"] },
  { name: "WhatsApp enquiry button", values: ["yes", "no", "partial", "partial"] },
  { name: "Instagram, YouTube & website links", values: ["yes", "no", "partial", "partial"] },
  { name: "Packages with inclusions", values: ["yes", "no", "partial", "partial"] },
  { name: "Update without reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "partial"] },
  { name: "One-time card price", values: ["yes", "no", "no", "partial"] }
];

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="rp-compare-check">✓</span>;
  if (value === "partial") return <span className="rp-compare-partial">Partially</span>;
  return <span className="rp-compare-cross">×</span>;
}

function WhyBlinq() {
  return (
    <section className="rp-why">
      <div className="rp-why__container">
        <div className="rp-why__heading">
          <span className="rp-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>A photographer's digital identity should do more than share a phone number. Blinq brings your portfolio, packages, social links and WhatsApp enquiries into one live profile.</p>
        </div>
        <div className="rp-compare-wrap">
          <table className="rp-compare">
            <thead><tr>
              <th>Capability</th>
              <th className="rp-compare-featured"><span className="rp-compare-brand">◉ Blinq</span><small>All-in-One</small></th>
              <th>Paper Card<small>Printed</small></th>
              <th>Social Profile / Link-in-Bio<small>Social or static link</small></th>
              <th>Other NFC Apps<small>Digital card tools</small></th>
            </tr></thead>
            <tbody>{comparisonFeatures.map((feature) => (
              <tr key={feature.name}><td>{feature.name}</td>
                {feature.values.map((value, index) => <td key={`${feature.name}-${index}`} className={index === 0 ? "rp-compare-featured" : ""}><ComparisonValue value={value}/></td>)}
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) setStarted(true);
    }, { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return undefined;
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

  return (
    <section className="rp-traction" ref={sectionRef}>
      <div className="rp-traction__container">
        <div className="rp-traction__heading">
          <span className="rp-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="rp-traction__timeline">
          {[
            { icon: "◉", value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created" },
            { icon: "▣", value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped" },
            { icon: "↗", value: `${counts[2]}–10`, label: "Days to deliver" }
          ].map((item) => <article className="rp-traction__item" key={item.label}>
            <span className="rp-traction__icon">{item.icon}</span><strong>{item.value}</strong><h3>{item.label}</h3>
          </article>)}
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }) {
  return (
    <article className="catalog-product">
      <Link to={product.href} className="catalog-product__image">
        <img src={product.image} alt={product.name} loading="lazy"/>
        <span className="catalog-product__discount">SAVE {product.saving}</span>
      </Link>
      <div className="catalog-product__info">
        <h3><Link to={product.href}>{product.name}</Link></h3>
        <div className="catalog-product__price"><strong>{product.price}</strong><del>{product.old}</del></div>
        <div className="catalog-product__saving">You save {product.saving}</div>
      </div>
    </article>
  );
}

const faqs = [
  ["What should a photography visiting card include?", "Your name or studio name, your speciality, one WhatsApp number, your Instagram handle and the cities you shoot in. Keep your portfolio and packages on the profile, where you can update them after every shoot."],
  ["How much does a photographer visiting card cost in India?", "Black PVC is ₹649, the custom card starts at ₹899 and black metal is ₹1,899. Each is a one-time price with 7 years of Pro, and the NFC card ships India-wide with free delivery."],
  ["Can I show my photography portfolio on a visiting card?", "Yes. A tap or scan opens your profile with your best frames, albums and reels at the top, plus links to Instagram and your website."],
  ["Can I get a photography visiting card in Hindi?", "Yes. Add a Hindi version of your profile next to English, so families can read your packages in the language they prefer."],
  ["Do I get a photography visiting card design with my studio logo?", "Yes, with the custom card. Your studio logo and one of your own frames can be used in the design. The proof is shared before printing, and your studio address can also be included."],
  ["What makes a good wedding photographer visiting card?", "A wedding photographer visiting card should open your wedding portfolio, packages and a WhatsApp button straight away. Guests can tap it mid-event and keep your details for the next booking."],
  ["Which is the best digital visiting card for photographers in India?", "Choose one that opens your portfolio, takes enquiries on WhatsApp and updates without reprinting. The black metal option suits a photographer's premium brand; PVC is a lower-cost option."]
];

export default function Photographers() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Digital Visiting Card for Photographers",
    description: "An NFC and QR digital visiting card for photographers, with portfolio, packages, Instagram and WhatsApp enquiries."
  };

  return <>
    <SEO title="Digital Visiting Card for Photographers | Blinq" description="Share your photography portfolio, packages, Instagram and WhatsApp with one NFC tap or QR scan." path="/digital-visiting-card-for-photographers" image={ASSETS.hero} structuredData={schema}/>
    <main className="rp-home rp-photographers">
      <section className="rp-hero">
        <div className="rp-hero__copy">
          <span className="rp-eyebrow"><i className="rp-eyebrow__dot"/> NFC & QR FOR PHOTOGRAPHERS</span>
          <h1>The Photography <em>Visiting Card.</em></h1>
          <p>One tap opens your portfolio, Instagram, packages and WhatsApp, so a guest at today's shoot books you for the next one.</p>
          <div className="rp-photographers__tags">
            <span><Images size={14}/> Portfolio</span><span><Package size={14}/> Instagram & Links</span>
            <span><MessageCircle size={14}/> WhatsApp Booking</span><span><Languages size={14}/> Multi-language</span>
          </div>
          <div className="rp-hero__actions">
            <Link to="/products" className="rp-button rp-button--dark">Explore cards <ArrowRight size={16}/></Link>
            <a href="#photographer-products" className="rp-button rp-button--outline">See card options</a>
          </div>
          <div className="rp-hero__footnote"><Nfc size={15}/> TAP OR SCAN. NO APP REQUIRED.</div>
        </div>
        <div className="rp-hero__visual">
          <img src={ASSETS.hero} alt="Photography-themed NFC visiting card with camera artwork" fetchPriority="high"/>
          <div className="rp-hero__image-note"><span>YOUR PORTFOLIO. YOUR NEXT BOOKING.</span><b>Every shoot can lead to another.</b></div>
        </div>
      </section>

      <section className="rp-intro-strip">
        <div><span className="rp-eyebrow">THE CARD THAT SHOWS YOUR WORK</span><p>A photography business card that matches <em>your camera bag.</em></p></div>
        <div className="rp-intro-strip__right">01 <i/> 02 <small>NFC + QR</small></div>
      </section>

      <section className="rp-catalogue" id="photographer-products">
        <div className="rp-catalogue__container">
          <div className="rp-catalogue__header">
            <div><span className="rp-eyebrow">THE BLINQ STORE</span><h2>Choose the card for your craft</h2><p>Black metal for a premium studio feel, custom PVC for your logo and a frame from your work, and PVC for everyday handouts.</p></div>
            <span className="rp-catalogue__count">05 CARD OPTIONS</span>
          </div>
          <div className="rp-catalogue__grid">{products.map((product) => <ProductCard key={product.name} product={product}/>)}</div>
          <p className="rp-photographers__product-note">One-time price · 7 years of Pro included · Free delivery across India</p>
        </div>
      </section>

      <EarlyTraction/>

      <section className="rp-photographers__built">
        <div className="rp-photographers__built-heading">
          <span className="rp-eyebrow">BUILT FOR PHOTOGRAPHERS</span>
          <h2>What a digital business card for photographers includes</h2>
          <p>A profile that shows your work the moment someone taps your card.</p>
        </div>
        <div className="rp-photographers__capabilities">
          {capabilities.map(({icon: Icon,title,text}, index) => <article key={title}>
            <span className="rp-photographers__number">0{index + 1}</span>
            <div className="rp-photographers__cap-icon"><Icon size={19}/></div>
            <h3>{title}</h3><p>{text}</p>
          </article>)}
        </div>
      </section>

      <section className="rp-photographers__use">
        <div className="rp-photographers__use-heading">
          <span className="rp-eyebrow">WHERE PHOTOGRAPHERS USE IT EVERY SHOOT</span>
          <h2>From the middle of the event to <em>the next booking.</em></h2>
          <p>The card keeps your work in circulation long after the camera is packed away.</p>
        </div>
        <div className="rp-photographers__use-grid">
          {useCases.map((item) => <article key={item.no}>
            <div className="rp-photographers__use-image"><img src={item.image} alt={item.alt} loading="lazy"/><span>{item.no}</span></div>
            <div className="rp-photographers__use-copy"><span className="rp-eyebrow">{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p></div>
          </article>)}
        </div>
        <p className="rp-photographers__use-closing">From the middle of the event to the album handover, the card keeps your work in circulation.</p>
      </section>

      <section className="rp-photographers__team">
        <div className="rp-photographers__team-copy">
          <span className="rp-eyebrow">FOR STUDIOS AND SECOND SHOOTERS</span>
          <h2>One studio. A <em>matching team identity.</em></h2>
          <p>A team pack gives your second shooters a matching studio visiting card each, and the wooden card suits a natural, film-style brand.</p>
          <Link to="/products" className="rp-button rp-button--light">Explore team cards <ArrowRight size={16}/></Link>
        </div>
        <div className="rp-photographers__team-products">
          <article><div><img src={ASSETS.teamPack} alt="Black metal NFC business card team pack" loading="lazy"/></div><h3>Metal NFC Business Card Team Pack (5 Cards)</h3><strong>₹7,999</strong><del>₹9,495</del><small>Save ₹1,496</small></article>
          <article><div><img src={ASSETS.wooden} alt="Wooden NFC business card" loading="lazy"/></div><h3>Wooden NFC Business Card</h3><strong>₹1,299</strong><del>₹1,899</del><small>Save ₹600</small></article>
        </div>
      </section>

      <WhyBlinq/>

      <section className="rp-faq">
        <div className="rp-faq__container">
          <div className="rp-faq__heading"><span className="rp-eyebrow">NEED TO KNOW MORE?</span><h2>Photography visiting card FAQs</h2></div>
          <div className="rp-faq__list">{faqs.map(([q,a]) => <details className="rp-faq__item" key={q}><summary>{q}<span className="faq-toggle-icon" aria-hidden="true" /></summary><div className="rp-faq__answer">{a}</div></details>)}</div>
        </div>
      </section>

      <section className="rp-photographers__related">
        <div><span className="rp-eyebrow">EXPLORE MORE</span><h2>More for weddings and creatives</h2></div>
        <div>
          <Link to="/digital-visiting-card-for-makeup-artists">Digital Visiting Card for Makeup Artists <ArrowUpRight size={14}/></Link>
          <Link to="/digital-visiting-card-for-wedding-planners">Digital Visiting Card for Wedding Planners <ArrowUpRight size={14}/></Link>
          <Link to="/digital-visiting-card-for-graphic-designers">Digital Visiting Card for Graphic Designers <ArrowUpRight size={14}/></Link>
          <Link to="/creator-identity">Creator Identity <ArrowUpRight size={14}/></Link>
          <Link to="/nfc-card-price">NFC Card Price in India <ArrowUpRight size={14}/></Link>
        </div>
      </section>

      <section className="rp-identity-cta">
        <div className="rp-identity-cta__inner">
          <div className="rp-identity-cta__content">
            <span className="rp-eyebrow">TURN EVERY SHOOT INTO THE NEXT BOOKING</span>
            <h2>Turn Every Shoot Into <em>the Next Booking.</em></h2>
            <p>A digital visiting card for photographers that keeps your portfolio and WhatsApp one tap away.</p>
            <div className="rp-identity-cta__actions">
              <Link to="/signup" className="rp-cta-button rp-cta-button--light">Create Your Free Profile <ArrowRight size={15}/></Link>
              <Link to="/contact" className="rp-cta-button rp-cta-button--outline">Contact us <ArrowUpRight size={15}/></Link>
            </div>
            <div className="rp-identity-cta__note">NFC + QR <span>·</span> 7 years of Pro <span>·</span> Delivered across India</div>
          </div>
          <div className="rp-identity-cta__visual"><img src={ASSETS.hero} alt="Photography NFC visiting card" loading="lazy"/></div>
        </div>
      </section>
    </main>
  </>;
}
