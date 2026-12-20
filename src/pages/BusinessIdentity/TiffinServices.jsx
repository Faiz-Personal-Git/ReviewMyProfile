import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Utensils, MessageCircle, CalendarDays, Languages, MapPin, BarChart3, RefreshCw, Nfc, Phone, Leaf, PackageCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./TiffinServices.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785393034352-tiffine-hero.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785393362417-tiffin-profile.webp",
  trial: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785395495547-tiffin-use1.webp",
  bag: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785395589359-tiffin-use2.webp",
  office: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785395674567-tiffin-use3.webp",
  whiteCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp",
  blackCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",
  metalCards: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
};

const products = [
  { name: "White PVC NFC Business Card", edition: "Signature", price: "₹899", oldPrice: "₹1,299", saving: "₹400", discount: "31%", image: ASSETS.whiteCard, description: "Gloss-white PVC with custom full-colour printing, NFC and QR." },
  { name: "Black PVC NFC Digital Business Card", edition: "Black Edition", price: "₹999", oldPrice: "₹1,299", saving: "₹300", discount: "23%", image: ASSETS.blackCard, description: "A clean black finish with tap and scan sharing." },
  { name: "Metal NFC Business Card", edition: "Premium", price: "₹1,999", oldPrice: "₹2,499", saving: "₹500", discount: "20%", image: ASSETS.metalCards, description: "Premium metal finish for a more distinctive handover." },
];

const benefits = [
  { icon: MessageCircle, title: "Orders come straight to WhatsApp", text: "One tap opens a chat — customers can ask about today's dabba without searching for your number on a pamphlet." },
  { icon: CalendarDays, title: "Menu that changes with the week", text: "Update weekly menus, veg and Jain options, monthly plans and rates from your phone. Every card already shared shows the latest version." },
  { icon: Languages, title: "Reads the way your customers read", text: "Multi-language support helps the same profile work for office customers and families in your neighbourhood." },
  { icon: MapPin, title: "Delivery areas up front", text: "List the societies, offices and hostels you cover, so customers can check your delivery route before they contact you." },
];

const profileFeatures = [
  { icon: Nfc, title: "Tap or scan, any phone", text: "Every card includes NFC and a printed QR. NFC phones tap; other phones scan. Both open the same profile." },
  { icon: Phone, title: "Call and WhatsApp buttons", text: "Give customers the two ways tiffin buyers actually order, one tap each." },
  { icon: Utensils, title: "Menu, plans and areas", text: "Keep weekly menus, monthly plans, veg and Jain choices, and delivery areas together." },
  { icon: Languages, title: "Multi-language support", text: "Present your menu in the language your customers read most easily." },
  { icon: BarChart3, title: "Tap analytics", text: "See how often your profile is opened and understand interest in your service." },
  { icon: RefreshCw, title: "Editable forever", text: "The physical card is a one-time purchase; the menu behind it can change whenever your kitchen does." },
];

const useCases = [
  { number: "01", label: "THE TRIAL DABBA", title: "Turning a trial into a monthly plan", text: "A card handed over with the first delivery opens your monthly plans and WhatsApp button — so a happy first-time customer can sign up while the food is still fresh in their memory.", points: ["Plans visible at the moment they decide", "Saved in their phone, not on a bill"], image: ASSETS.trial },
  { number: "02", label: "ON THE DELIVERY BAG", title: "A QR on the bag does the selling", text: "Your dabbas travel through lifts, reception desks and office pantries. A QR on the bag lets anyone curious open your menu without you being there to explain.", points: ["Works unattended, every delivery", "Every trip is a small advertisement"], image: ASSETS.bag },
  { number: "03", label: "OFFICE & SOCIETY GROUPS", title: "One colleague becomes the whole floor", text: "Instead of a number typed into a group, a customer forwards a link that already shows your menu, plans and delivery areas.", points: ["One link, forwarded in seconds", "Shows this week's menu, not last month's"], image: ASSETS.office },
];

const faqs = [
  ["What is the best digital visiting card for tiffin services in India?", "An NFC + QR card that opens a profile with this week's menu, monthly plan options, delivery areas and a one-tap WhatsApp button — all editable from your phone. ProfileTap includes this with a one-time card price and 7 years of Pro."],
  ["How do tiffin services share contact details today?", "Often through a printed pamphlet in the delivery bag, or a number passed around an office group. A digital profile carries your contact details alongside your menu, plans and delivery areas."],
  ["Can I change the menu and rates myself?", "Yes. Update the weekly menu, plan prices or delivery areas from your phone, and every card you have already handed out shows the new version."],
  ["Can I put a QR on my tiffin bags and boxes?", "Yes. The same profile opens from a printed QR, so you can put it on bags, boxes, a society noticeboard or your delivery scooter."],
  ["Does the customer need an app to open my menu?", "No. NFC-enabled phones can tap the card, and any phone can scan the printed QR. Your menu opens in the phone's normal browser."],
  ["My kitchen has two or three people taking orders — does that work?", "Yes. Everyone can carry a card pointing to one shared kitchen profile, so orders land on the same number whoever hands the card over."],
  ["Is it a one-time purchase, and do I get a GST invoice?", "The physical card is a one-time purchase with 7 years of Pro included and a GST invoice. A free-forever plan is also available to build your menu profile before ordering."],
  ["Do I get a tiffin service visiting card design with it?", "Yes. The design team sets up your card with your kitchen name, logo and branding before printing. Your menu and rates behind the card stay editable."],
];

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setStarted(true);
    }, { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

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

  const milestones = [
    { icon: Utensils, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created", note: "As of Nov 2026" },
    { icon: PackageCheck, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped", note: "As of Nov 2026" },
    { icon: Truck, value: `${counts[2]}–10`, label: "Days to deliver", note: "Order to doorstep" },
  ];

  return (
    <section className={`tiffin-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="tiffin-traction__inner">
        <div className="tiffin-traction__heading">
          <span className="tiffin-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="tiffin-traction__items">
          {milestones.map(({ icon: Icon, value, label, note }) => (
            <article className="tiffin-traction__item" key={label}>
              <span className="tiffin-traction__icon"><Icon size={22} strokeWidth={1.8} /></span>
              <strong>{value}</strong><h3>{label}</h3><p>{note}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }) {
  return (
    <article className="tiffin-product-card">
      <div className="tiffin-product-card__image"><img src={product.image} alt={product.name} loading="lazy" /><span>SAVE {product.discount}</span></div>
      <div className="tiffin-product-card__body">
        <small>{product.edition}</small><h3>{product.name}</h3><p>{product.description}</p>
        <div className="tiffin-product-card__price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div>
        <span className="tiffin-product-card__saving">You save {product.saving}</span>
        <Link to="/products" className="tiffin-text-link">Explore card <ArrowUpRight size={15} /></Link>
      </div>
    </article>
  );
}

export default function TiffinServices() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Digital Visiting Card for Tiffin Services",
    description: "An NFC and QR visiting card for tiffin services, with a live menu, delivery areas and WhatsApp ordering.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/digital-visiting-card-for-tiffin-service`,
  };

  return (
    <main className="tiffin-page">
      <SEO title="Digital Visiting Card for Tiffin Services | Blinq" description="Keep your tiffin menu, delivery areas and WhatsApp ordering in one NFC + QR digital visiting card." path="/digital-visiting-card-for-tiffin-service" image={ASSETS.hero} structuredData={schema} />

      <section className="tiffin-hero">
        <div className="tiffin-hero__copy">
          <span className="tiffin-eyebrow"><i /> NFC & QR FOR TIFFIN SERVICES</span>
          <h1>The tiffin service visiting card that carries <em>this week's menu.</em></h1>
          <p>A Blinq tiffin service visiting card is an NFC + QR card that opens your live profile in one tap — this week's menu, veg and Jain options, the areas you deliver to and a WhatsApp button, instead of a pamphlet that was out of date the day it was printed.</p>
          <p className="tiffin-hero__subcopy">Tiffin grows by word of mouth and runs on WhatsApp. This puts both in one tap.</p>
          <div className="tiffin-hero__actions"><Link to="/products" className="tiffin-button tiffin-button--dark">Explore NFC cards <ArrowRight size={16} /></Link><a href="#how-it-helps" className="tiffin-button tiffin-button--outline">See how it works</a></div>
          <div className="tiffin-hero__tags"><span><Nfc size={15} /> NFC Tap + QR</span><span><MessageCircle size={15} /> Orders on WhatsApp</span><span><Utensils size={15} /> Menu & delivery areas</span><span><RefreshCw size={15} /> Change menu, no reprint</span></div>
        </div>
        <div className="tiffin-hero__visual"><img src={ASSETS.hero} alt="Tiffin service owner showing a digital visiting card profile to a customer" fetchPriority="high" /><div className="tiffin-hero__image-note"><span>ONE CARD. A LIVE MENU.</span><b>Every dabba can bring the next order.</b></div></div>
      </section>

      <section className="tiffin-intro"><div><span className="tiffin-eyebrow">MADE FOR HOME KITCHENS</span><p>Physical card. <em>Useful digital experience.</em></p></div><div className="tiffin-intro__steps"><span>01</span><i /><span>02</span><i /><span>03</span><small>TAP · OPEN · ORDER</small></div></section>

      <section className="tiffin-benefits" id="how-it-helps">
        <div className="tiffin-section-heading"><span className="tiffin-eyebrow">WHY A DIGITAL TIFFIN CARD</span><h2>Why a tiffin service visiting card beats a <em>printed menu.</em></h2><p>Your menu changes weekly and your customers order on WhatsApp. Keep both current in one place — no app to install, nothing to reprint when the menu or your rates change, and a GST invoice with every card.</p></div>
        <div className="tiffin-benefits__layout"><div className="tiffin-benefits__image"><img src={ASSETS.profile} alt="Tiffin service digital profile showing weekly menu and WhatsApp button" loading="lazy" /><span>YOUR MENU, ALWAYS CURRENT</span></div><div className="tiffin-benefits__list">{benefits.map(({ icon: Icon, title, text }, i) => <article key={title}><span className="tiffin-feature-icon"><Icon size={19} /></span><div><small>0{i + 1}</small><h3>{title}</h3><p>{text}</p></div></article>)}</div></div>
      </section>

      <section className="tiffin-problem"><div className="tiffin-problem__heading"><span className="tiffin-eyebrow">A BETTER WAY TO SHARE YOUR MENU</span><h2>A printed menu is out of date before <em>the ink dries.</em></h2><p>Rates move, the menu rotates, and the pamphlet in a customer's drawer still shows last season's thali. A QR code profile for tiffin services stays right without another print run.</p></div><div className="tiffin-problem__rows">{[
        ["One rate change, whole batch wrong", "Change one rate and the whole batch of pamphlets is wrong.", "Update menu & rates yourself", "Update the menu and rates yourself, as often as you like."],
        ["Pamphlet binned with the bag", "The pamphlet goes in the bin with the delivery bag.", "QR on the box gets scanned", "A QR on the tiffin bag or box gets scanned by whoever is curious."],
        ["No menu, no coverage shown", "No way to show this week's menu or which areas you cover.", "One look, one order", "A WhatsApp button turns a hungry look at the menu into an order."],
        ["Recommendation = a typed number", "A recommendation in an office group is just a number typed out.", "Forwarded into the group", "Customers forward one link into their office or society group."],
      ].map((row) => <div className="tiffin-problem__row" key={row[0]}><div><small>BEFORE</small><h3>{row[0]}</h3><p>{row[1]}</p></div><span className="tiffin-problem__arrow">→</span><div><small>WITH BLINQ</small><h3>{row[2]}</h3><p>{row[3]}</p></div></div>)}</div></section>

      <section className="tiffin-includes"><div className="tiffin-section-heading"><span className="tiffin-eyebrow">BUILT FOR TIFFIN & HOME KITCHENS</span><h2>What your tiffin service profile <em>includes.</em></h2><p>Everything a new customer needs to try you this week — and everything you need to keep it current from your phone.</p></div><div className="tiffin-includes__grid">{profileFeatures.map(({ icon: Icon, title, text }, i) => <article key={title}><span className="tiffin-feature-icon"><Icon size={20} /></span><small>0{i + 1}</small><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="tiffin-usecases"><div className="tiffin-section-heading"><span className="tiffin-eyebrow">WHERE IT WORKS</span><h2>Where tiffin services <em>share their card.</em></h2><p>At the first trial dabba, on the delivery bag, and in the office group where everyone is hungry.</p></div><div className="tiffin-usecases__list">{useCases.map((item, i) => <article className={`tiffin-usecase ${i % 2 ? "tiffin-usecase--reverse" : ""}`} key={item.number}><div className="tiffin-usecase__image"><img src={item.image} alt={item.label.toLowerCase()} loading="lazy" /><span>{item.label}</span></div><div className="tiffin-usecase__content"><small>{item.number} / {item.label}</small><h3>{item.title}</h3><p>{item.text}</p><ul>{item.points.map(point => <li key={point}><Check size={15} />{point}</li>)}</ul></div></article>)}</div></section>

      <section className="tiffin-products"><div className="tiffin-products__heading"><div><span className="tiffin-eyebrow">PICK THE CARD FOR YOUR DABBA ROUNDS</span><h2>Choose your <em>everyday card.</em></h2><p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice — PVC is the practical pick when you hand out a lot of them.</p></div><Link to="/products" className="tiffin-text-link">View all products <ArrowUpRight size={15} /></Link></div><div className="tiffin-products__grid">{products.map(product => <ProductCard product={product} key={product.name} />)}</div></section>

      <EarlyTraction />

      <section className="tiffin-compare"><div className="tiffin-section-heading"><span className="tiffin-eyebrow">THE PRACTICAL DIFFERENCE</span><h2>ProfileTap vs a printed pamphlet vs a <em>basic link-in-bio.</em></h2><p>A link-in-bio suits a social page, but it will not tap into a customer's phone at the door. Compare what each option helps you do.</p></div><div className="tiffin-table-wrap"><table className="tiffin-table"><thead><tr><th>Capability</th><th className="is-featured">Blinq <small>All-in-One</small></th><th>Printed menu <small>Pamphlet</small></th><th>Link-in-bio <small>Linktree, etc.</small></th></tr></thead><tbody>{[
        ["One-tap NFC sharing", "yes", "no", "no"], ["One-tap WhatsApp order", "yes", "no", "partial"], ["Menu updated without reprinting", "yes", "no", "partial"], ["Save to phone contacts", "yes", "no", "partial"], ["Delivery areas listed", "yes", "no", "partial"], ["Live tap analytics", "yes", "no", "partial"], ["Multi-language support", "yes", "no", "partial"], ["One-time price (no monthly)", "yes", "yes", "no"],
      ].map(([label, ...values]) => <tr key={label}><td>{label}</td>{values.map((value, i) => <td className={i === 0 ? "is-featured" : ""} key={`${label}-${i}`}>{value === "yes" ? <span className="tiffin-check">✓</span> : value === "partial" ? <span className="tiffin-partial">Partially</span> : <span className="tiffin-cross">×</span>}</td>)}</tr>)}</tbody></table></div></section>

      <section className="tiffin-cta"><div><span className="tiffin-eyebrow">LET EVERY DABBA BRING THE NEXT CUSTOMER</span><h2>Your next customer could be <em>one tap away.</em></h2><p>Get the smart visiting card for tiffin services that grows on word of mouth — one tap at the door, an order on WhatsApp the same evening.</p><div className="tiffin-cta__actions"><Link to="/signup" className="tiffin-button tiffin-button--light">Start free <ArrowRight size={16} /></Link><Link to="/products" className="tiffin-button tiffin-button--ghost">Explore cards <ArrowUpRight size={15} /></Link></div><small>One-time card price · 7 years of Pro included · Free forever plan · GST invoice · Ships across India</small></div><img src={ASSETS.hero} alt="Tiffin service owner with her digital profile" loading="lazy" /></section>

      <section className="tiffin-faq" id="faqs"><div className="tiffin-section-heading"><span className="tiffin-eyebrow">NEED TO KNOW MORE?</span><h2>Tiffin service visiting card <em>FAQs.</em></h2><p>What tiffin services and home kitchens ask before ordering.</p></div><div className="tiffin-faq__list">{faqs.map(([question, answer]) => <details key={question} className="tiffin-faq__item"><summary>{question}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></section>

      <section className="tiffin-bottom"><div><span className="tiffin-eyebrow">READY WHEN YOUR NEXT CUSTOMER IS</span><h2>Make every delivery a <em>new introduction.</em></h2><p>One card. Your menu, delivery areas and WhatsApp orders — always up to date.</p></div><Link to="/products" className="tiffin-button tiffin-button--dark">Find your card <ArrowRight size={16} /></Link></section>
    </main>
  );
}
