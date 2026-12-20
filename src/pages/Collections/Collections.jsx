import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  Stethoscope,
  QrCode,
  Store,
  Building2,
  Tags,
  Gift,
  BriefcaseBusiness,
  UserRound,
  Package,
  Truck,
  Layers3,
  BookOpen,
  Check,
  Sparkles,
} from "lucide-react";
import { useCatalogProducts } from "../../common/useCatalogProducts.js";
import Loader from "../../components/common/Loader.jsx";
import CatalogProductActions from "../../components/common/CatalogProductActions.jsx";
import SEO from "../../components/common/SEO.jsx";
import "./Collections.css";

const ASSET = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets";

const collectionFamilies = [
  {
    number: "01",
    type: "NETWORK",
    title: "NFC Card Collections",
    description:
      "Tap or scan a card to share a live profile. Ranges by material and by profession.",
    image: `${ASSET}/1783687073865-collection-page-nfc-card.webp`,
    alt: "An NFC business card being used with a smartphone",
    href: "/nfc-cards",
    icon: CreditCard,
  },
  {
    number: "02",
    type: "PROTECT",
    title: "QR Tag Collections",
    description:
      "A tag on a pet, a vehicle, a bag or a backpack, so whoever finds it can reach you.",
    image: `${ASSET}/1783687246993-collection-page-qr-tags.webp`,
    alt: "ProfileTap QR safety tags for luggage, children and vehicles",
    href: "/qr-tags",
    icon: QrCode,
  },
  {
    number: "03",
    type: "GROW",
    title: "Google Review Collections",
    description:
      "Review cards and counter standees for shops, clinics and chains.",
    image: `${ASSET}/1793612310528-customised-google-review-standee-white.webp`,
    alt: "Customised QR and NFC Google review standee",
    href: "/google-review-cards",
    icon: Store,
  },
];

const decisionCards = [
  {
    number: "01",
    eyebrow: "NFC CARDS",
    title: "You want to share your contact details",
    text:
      "Go to the NFC Cards range. A tap or scan opens a live profile carrying your number, WhatsApp, socials and links, and you update it anytime without reprinting a single card.",
    bullets: ["Tap or scan, no app needed", "PVC, metal and wooden cards"],
    image: `${ASSET}/nfcTapPhone.webp`,
    alt: "An NFC business card tapped on a phone to open a digital profile",
    href: "/nfc-cards",
    linkText: "Explore NFC Cards",
  },
  {
    number: "02",
    eyebrow: "DOCTORS & CLINICS",
    title: "You run a clinic or a practice",
    text:
      "The doctors range groups the cards, reception standees and review collection tools clinics actually buy, so you are not piecing an order together from the full catalogue.",
    bullets: ["Cards and reception standees", "Review collection tools for patients"],
    image: `${ASSET}/1783687198561-collection-page-nfc-card-doctors.webp`,
    alt: "A doctor showing an NFC profile card and digital profile",
    href: "/nfc-cards-for-doctors",
    linkText: "Explore the doctors range",
  },
  {
    number: "03",
    eyebrow: "QR TAGS",
    title: "You want to protect a pet, vehicle or bag",
    text:
      "Head to the QR Tags range. When someone scans the tag they reach the contact details you chose, so lost pets, bags and vehicles find their way back faster. One-time purchase, nothing recurring.",
    bullets: ["Pets, vehicles, luggage and family", "Scan to reach your chosen contact"],
    image: `${ASSET}/1783687246993-collection-page-qr-tags.webp`,
    alt: "QR safety tags for pets, vehicles and family belongings",
    href: "/qr-tags",
    linkText: "Explore QR Tags",
  },
  {
    number: "04",
    eyebrow: "MULTI-BRANCH",
    title: "You need review hardware for several branches",
    text:
      "The bulk review range covers cards and standees for multi-branch shops and franchises, with per-branch link mapping, one dashboard and a single GST invoice for the whole order.",
    bullets: ["Per-branch link mapping", "One order for every branch"],
    image: `${ASSET}/1787742106442-1785156573638-hero.webp`,
    alt: "Bulk order of NFC and QR review cards and standees prepared for dispatch",
    href: "/bulk-google-review-cards-india",
    linkText: "Explore bulk review cards",
  },
];

const brandLogos = [
  { name: "Axis Bank", image: `${ASSET}/1792668186767-logo-7artboard-30.png` },
  { name: "ChessMates", image: `${ASSET}/1792668187145-logo-7artboard-40.png` },
  { name: "House of Pras", image: `${ASSET}/1792668187213-logo-7artboard-60.png` },
  { name: "Media Barn", image: `${ASSET}/1792668187280-logo-7artboard-20.png` },
  { name: "United Registrar of Systems", image: `${ASSET}/1792668187361-logo-3artboard-100.png` },
  { name: "Dream Design Infra", image: `${ASSET}/1792668187444-logo-3artboard-90.png` },
  { name: "Gee Carbons", image: `${ASSET}/1792668187514-logo-3artboard-80.png` },
  { name: "Learning Labs & Studio", image: `${ASSET}/1792668187630-learning-labsartboard-10.png` },
  { name: "C99 Media", image: `${ASSET}/1792668187729-c99artboard-10.png` },
];

const guides = [
  {
    number: "01",
    category: "BUYING GUIDE",
    date: "5 Jul 2026",
    read: "10 min read",
    title: "Best NFC Business Card in India (2026): 11 Brands Ranked and How to Choose",
    excerpt:
      "A ranking of the 11 NFC business card brands worth considering in India, compared on card price, one-time pricing, GST billing, custom design, metal options and team management.",
    href: "/blog/best-nfc-business-card-india",
  },
  {
    number: "02",
    category: "NFC BASICS",
    date: "9 Aug 2026",
    read: "11 min read",
    title: "What Is an NFC Card? NFC Full Form, Uses and How It Works",
    excerpt:
      "The NFC full form is Near Field Communication. Learn how the chip works, what it is used for, whether your phone supports it and how NFC compares with RFID.",
    href: "/blog/what-is-nfc-card",
  },
  {
    number: "03",
    category: "SAFETY TAGS",
    date: "11 Apr 2026",
    read: "6 min read",
    title: "Best Child Safety Tags for School Bags in India (2026)",
    excerpt:
      "A practical guide to QR smart tags for school bags, how they compare with labels and wristbands, and which option fits each age.",
    href: "/blog/child-safety-tags-guide-india",
  },
];

const directoryLinks = [
  { number: "01", title: "NFC Cards", category: "Networking", href: "/collections/nfc-cards", icon: CreditCard },
  { number: "02", title: "NFC Cards for Doctors", category: "Professionals", href: "/nfc-cards-for-doctors", icon: Stethoscope },
  { number: "03", title: "QR Tags", category: "Safety", href: "/qr-tags", icon: QrCode },
  { number: "04", title: "Bulk Google Review Cards", category: "Business", href: "/bulk-google-review-cards-india", icon: Store },
  { number: "05", title: "Bulk NFC Cards", category: "Teams", href: "/bulk-nfc-cards-india", icon: Building2 },
  { number: "06", title: "NFC Card Prices", category: "Buying guide", href: "/nfc-card-price-india", icon: Tags },
  { number: "07", title: "Metal NFC Business Card", category: "Premium", href: "/products/metal-nfc-business-card", icon: CreditCard },
  { number: "08", title: "NFC Corporate Gifting", category: "Gifting", href: "/nfc-corporate-gifting-india", icon: Gift },
  { number: "09", title: "NFC Cards for Real Estate Agencies", category: "Professionals", href: "/nfc-cards-for-real-estate-agency", icon: BriefcaseBusiness },
  { number: "10", title: "Google Review Cards", category: "Business", href: "/google-review-cards", icon: Store },
  { number: "11", title: "Bundles", category: "Value kits", href: "/bundles", icon: Package },
  { number: "12", title: "Full Product Catalogue", category: "All products", href: "/products", icon: Layers3 },
  { number: "13", title: "NFC Business Card India", category: "Learn & shop", href: "/nfc-business-card-india", icon: CreditCard },
  { number: "14", title: "Digital Business Card India", category: "Digital profile", href: "/digital-business-card-india", icon: UserRound },
  { number: "15", title: "Make a Card Free", category: "Start free", href: "/create-digital-business-card", icon: Sparkles },
];

const faqs = [
  {
    question: "What are the Blinq collections?",
    answer:
      "Blinq collections are curated ranges that group products by the job they do. The core ranges are NFC Cards, NFC Cards for Doctors, QR Tags and Bulk Google Review Cards, alongside focused ranges for bulk NFC cards, corporate gifting, metal cards and real estate agencies. Each collection page brings together the products in that range with their current price, specifications and stock information.",
  },
  {
    question: "How is a collection different from the full product catalogue?",
    answer:
      "The catalogue lists every product Blinq offers; a collection narrows the choice to one need. When you already know you want an NFC card or a safety tag, the relevant collection helps you browse a focused range. When you are still comparing everything, open the full product catalogue.",
  },
  {
    question: "Which collection should I choose for my pet or vehicle?",
    answer:
      "Choose the QR Tags collection. It covers pet tags, vehicle stickers, luggage tags and family safety tags. You attach the tag, set up its profile once, and anyone who scans it reaches the contact details you chose. These are one-time purchases with nothing recurring.",
  },
  {
    question: "Can I shop NFC cards and QR tags in the same order?",
    answer:
      "Yes. NFC cards and QR tags can be added to the same cart and checkout. The order is paid by UPI or card and ships across India with a GST invoice. For multi-branch review hardware, explore the bulk review card range.",
  },
  {
    question: "Are more Blinq product collections being added?",
    answer:
      "Yes. New product collections are added to the directory as each range is published, so the page reflects the collections that are live. Focused ranges include bulk NFC cards, corporate gifting, premium cards and real estate agencies.",
  },
  {
    question: "Do collection pages show live prices?",
    answer:
      "Product prices and availability are shown on the relevant product cards and collection pages. This directory is a guide to the ranges, so it does not quote individual product prices. Open the full catalogue to compare products across collections.",
  },
];

const comparisonFeatures = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "NFC tap + QR + link sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Multiple profile types", values: ["yes", "no", "no", "partial"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "no"] },
  { name: "Lead capture", values: ["yes", "no", "no", "no"] },
  { name: "Team / multi-user dashboard", values: ["yes", "no", "partial", "partial"] },
  { name: "Real-time analytics", values: ["yes", "no", "yes", "yes"] },
  { name: "One-time payment, no subscription", values: ["partial", "no", "yes", "yes"] },
];

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="blinq-collections-compare__check">✓</span>;
  if (value === "partial") return <span className="blinq-collections-compare__partial">Partially</span>;
  return <span className="blinq-collections-compare__cross">×</span>;
}

function ProductCard({ product, index }) {
  const activeImage = product.images?.[0] || product.image;
  const originalPrice = Number(product.originalPrice || 0);
  const currentPrice = Number(product.price || 0);
  const discount = originalPrice > currentPrice && originalPrice > 0
    ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : 0;
  const productUrl = product.slug ? `/products/${product.slug}` : "/products";

  return (
    <article className="blinq-collections-product" data-reveal style={{ "--reveal-delay": `${(index % 4) * 70}ms` }}>
      <Link to={productUrl} className="blinq-collections-product__image" aria-label={`View ${product.name}`}>
        {activeImage ? <img src={activeImage} alt={`${product.name} by Blinq`} loading="lazy" decoding="async" /> : <span className="blinq-collections-product__placeholder"><Layers3 size={30} /></span>}
        {discount > 0 && <span className="blinq-collections-product__discount">SAVE {discount}%</span>}
        <span className="blinq-collections-product__quick"><ArrowUpRight size={16} /></span>
      </Link>
      <div className="blinq-collections-product__body">
        <h3><Link to={productUrl}>{product.name}</Link></h3>
        <div className="blinq-collections-product__price">
          <strong>{formatPrice(product.price)}</strong>
          {originalPrice > currentPrice && <del>{formatPrice(originalPrice)}</del>}
        </div>
        {Number(product.saving || 0) > 0 && <small className="blinq-collections-product__saving">Save {formatPrice(product.saving)}</small>}
        <CatalogProductActions product={product} />
      </div>
    </article>
  );
}

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return undefined;
    }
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
      setCounts([
        Math.round(5000 * eased),
        Math.round(3000 * eased),
        Math.round(7 * eased),
      ]);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  const milestones = [
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created", note: "As of Nov 2026" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped", note: "As of Nov 2026" },
    { icon: Truck, value: `${counts[2]}–10`, label: "Days to deliver", note: "Order to doorstep" },
  ];

  return (
    <section className={`blinq-collections-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="blinq-collections-traction__inner">
        <div className="blinq-collections-traction__heading">
          <span className="blinq-collections-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="blinq-collections-traction__items">
          {milestones.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className="blinq-collections-traction__item" key={item.label}>
                <span className="blinq-collections-traction__icon"><Icon size={22} strokeWidth={1.8} /></span>
                <strong>{item.value}</strong>
                <h3>{item.label}</h3>
                <p>{item.note}</p>
                <span className={`blinq-collections-traction__orbit blinq-collections-traction__orbit--${index + 1}`} />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function WhyBlinq() {
  return (
    <section className="blinq-collections-why">
      <div className="blinq-collections-why__inner">
        <div className="blinq-collections-why__heading">
          <span className="blinq-collections-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>
            More than a paper card or a link page: Blinq is an NFC digital identity
            platform for India's small businesses, professionals and families.
          </p>
        </div>
        <div className="blinq-collections-compare-wrap">
          <table className="blinq-collections-compare">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="blinq-collections-compare__featured"><span>Blinq</span><small>All-in-One</small></th>
                <th>Paper Card<small>Printed</small></th>
                <th>Link-in-Bio<small>Linktree</small></th>
                <th>Other NFC Apps<small>Bling, Popl, etc.</small></th>
              </tr>
            </thead>
            <tbody>
              {comparisonFeatures.map((feature) => (
                <tr key={feature.name}>
                  <td>{feature.name}</td>
                  {feature.values.map((value, index) => (
                    <td className={index === 0 ? "blinq-collections-compare__featured" : ""} key={`${feature.name}-${index}`}>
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

function DirectoryCard({ item, index }) {
  const Icon = item.icon;
  return (
    <Link to={item.href} className="blinq-collections-directory-link" data-reveal style={{ "--reveal-delay": `${(index % 5) * 55}ms` }}>
      <span className="blinq-collections-directory-link__number">{item.number}</span>
      <span className="blinq-collections-directory-link__icon"><Icon size={17} strokeWidth={1.7} /></span>
      <span className="blinq-collections-directory-link__text"><strong>{item.title}</strong><small>{item.category}</small></span>
      <ArrowUpRight className="blinq-collections-directory-link__arrow" size={17} />
    </Link>
  );
}

export default function Collections() {
  const mainRef = useRef(null);
  const { products = [], loading } = useCatalogProducts();

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return undefined;
    const targets = root.querySelectorAll("[data-reveal]");
    if (typeof IntersectionObserver === "undefined") {
      targets.forEach((target) => target.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [products.length]);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Blinq Collections — Every Range in One Place",
    description: "Browse Blinq collections: NFC cards, QR safety tags, doctor cards and bulk Google review hardware.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/collections`,
  };

  return (
    <>
      <SEO
        title="Blinq Collections — NFC Cards, QR Tags & Review Hardware"
        description="Explore every Blinq collection in one place: NFC cards, doctor cards, QR safety tags, bulk review cards, team orders and premium business cards."
        path="/collections"
        image={`${ASSET}/1783687073865-collection-page-nfc-card.webp`}
        structuredData={collectionSchema}
      />

      <main className="blinq-collections" ref={mainRef}>
        {/* HERO */}
        <section className="blinq-collections-hero">
          <div className="blinq-collections-hero__copy">
            <span className="blinq-collections-eyebrow"><i /> ALL COLLECTIONS</span>
            <h1>Every range.<br /><em>One place.</em></h1>
            <p>
              This is the directory for every Blinq collection: curated ranges that
              group products by the job they do, so you can go straight to the one
              that matches your need instead of scrolling the whole catalogue.
            </p>
            <div className="blinq-collections-hero__actions">
              <Link to="/products" className="blinq-collections-button blinq-collections-button--dark">Full Product Catalogue <ArrowRight size={16} /></Link>
              <a href="#collection-directory" className="blinq-collections-button blinq-collections-button--outline">Browse collections</a>
            </div>
            <div className="blinq-collections-hero__footnote"><Layers3 size={15} /> CURATED RANGES. CLEARER CHOICES.</div>
          </div>
          <div className="blinq-collections-hero__collage" aria-label="A collage of Blinq NFC cards, QR safety tags and digital profiles">
            <div className="blinq-collections-hero__collage-paper" />
            <figure className="blinq-collections-hero__photo blinq-collections-hero__photo--card">
              <img src={`${ASSET}/1783687073865-collection-page-nfc-card.webp`} alt="NFC business card tapped on a smartphone" fetchPriority="high" />
              <figcaption><span>01 / NETWORK</span><strong>Make the introduction count.</strong></figcaption>
            </figure>
            <figure className="blinq-collections-hero__photo blinq-collections-hero__photo--pet">
              <img src={`${ASSET}/home/brandEcosystemAssets/petDog.png`} alt="Dog wearing a QR pet identity tag beside a phone" loading="lazy" />
            </figure>
            <figure className="blinq-collections-hero__photo blinq-collections-hero__photo--review">
              <img src={`${ASSET}/1793612310528-customised-google-review-standee-white.webp`} alt="White QR Google review standee" loading="lazy" />
            </figure>
            <figure className="blinq-collections-hero__photo blinq-collections-hero__photo--profile">
              <img src={`${ASSET}/1793444979175-akash-sharma-profile-1.webp`} alt="Digital profile displayed on a smartphone" loading="lazy" />
            </figure>
            <div className="blinq-collections-hero__index"><span>01—15</span><small>CURATED RANGES</small></div>
            <div className="blinq-collections-hero__floating-note"><Sparkles size={13} /> Built around what you need</div>
          </div>
        </section>

        {/* LIVE PRODUCT CATALOGUE — source page starts with the complete catalogue */}
        <section className="blinq-collections-shop" id="shop-products">
          <div className="blinq-collections-section-heading blinq-collections-section-heading--shop">
            <div>
              <span className="blinq-collections-eyebrow"><i /> THE BLINQ STORE</span>
              <h2>Shop NFC Cards<br />and <em>QR Tags.</em></h2>
              <p>Every product across the Blinq collections, from NFC business cards to QR safety tags. Prices are live.</p>
            </div>
            <div className="blinq-collections-shop__aside">
              <span className="blinq-collections-shop__count">{products.length.toString().padStart(2, "0")} PRODUCTS</span>
              <Link to="/products" className="blinq-collections-text-link">View full catalogue <ArrowUpRight size={14} /></Link>
            </div>
          </div>
          {loading ? (
            <Loader variant="compact" label="Loading products" />
          ) : products.length ? (
            <div className="blinq-collections-products-grid">
              {products.map((product, index) => <ProductCard product={product} index={index} key={product.id || product._id || product.slug || product.name} />)}
            </div>
          ) : (
            <p className="blinq-collections-shop__empty">Products are temporarily unavailable. Explore the full catalogue to see the current range.</p>
          )}
        </section>

        {/* THREE COLLECTION FAMILIES */}
        <section className="blinq-collections-families">
          <div className="blinq-collections-section-heading">
            <div>
              <span className="blinq-collections-eyebrow">WHAT'S HERE</span>
              <h2>Three families.<br /><em>One connected world.</em></h2>
              <p>Each collection is one page for one job. Every page lists its live products with current prices.</p>
            </div>
            <span className="blinq-collections-section-note">01 — 03 / COLLECTION FAMILIES</span>
          </div>
          <div className="blinq-collections-families__grid">
            {collectionFamilies.map((item, index) => {
              const Icon = item.icon;
              return (
                <Link to={item.href} className={`blinq-collections-family blinq-collections-family--${index + 1}`} key={item.number} data-reveal style={{ "--reveal-delay": `${index * 110}ms` }}>
                  <div className="blinq-collections-family__image">
                    <img src={item.image} alt={item.alt} loading="lazy" />
                    <span className="blinq-collections-family__type">{item.type}</span>
                    <span className="blinq-collections-family__number">{item.number}</span>
                  </div>
                  <div className="blinq-collections-family__body">
                    <div className="blinq-collections-family__title"><span><Icon size={17} /></span><h3>{item.title}</h3><ArrowUpRight size={18} /></div>
                    <p>{item.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FOUR IMAGE-LED DECISION CARDS */}
        <section className="blinq-collections-which">
          <div className="blinq-collections-which__heading">
            <div>
              <span className="blinq-collections-eyebrow">WHICH ONE?</span>
              <h2>Which collection<br /><em>do you need?</em></h2>
            </div>
            <p>Four quick answers that point you at the right range. Start with the job you need to get done.</p>
          </div>
          <div className="blinq-collections-which__grid">
            {decisionCards.map((item, index) => (
              <article className={`blinq-collections-decision blinq-collections-decision--${index + 1}`} key={item.number} data-reveal style={{ "--reveal-delay": `${index * 80}ms` }}>
                <Link to={item.href} className="blinq-collections-decision__image" aria-label={item.title}>
                  <img src={item.image} alt={item.alt} loading="lazy" />
                  <span>{item.number} / {item.eyebrow}</span>
                  <i><ArrowUpRight size={17} /></i>
                </Link>
                <div className="blinq-collections-decision__body">
                  <span className="blinq-collections-decision__label">{item.number} · {item.eyebrow}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <ul>{item.bullets.map((bullet) => <li key={bullet}><Check size={13} />{bullet}</li>)}</ul>
                  <Link to={item.href} className="blinq-collections-text-link">{item.linkText} <ArrowUpRight size={14} /></Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* READ BEFORE YOU PICK */}
        <section className="blinq-collections-guides">
          <div className="blinq-collections-section-heading">
            <div>
              <span className="blinq-collections-eyebrow">READ BEFORE YOU PICK</span>
              <h2>Choose with a little<br /><em>more clarity.</em></h2>
              <p>Guides that explain what sits inside each collection — how NFC works, how card brands compare and what a safety tag does.</p>
            </div>
            <Link to="/blog" className="blinq-collections-text-link">View all guides <ArrowUpRight size={14} /></Link>
          </div>
          <div className="blinq-collections-guides__grid">
            {guides.map((guide, index) => (
              <article className={`blinq-collections-guide blinq-collections-guide--${index + 1}`} key={guide.number} data-reveal style={{ "--reveal-delay": `${index * 90}ms` }}>
                <div className="blinq-collections-guide__top"><span>{guide.category}</span><b>{guide.number}</b></div>
                <div className="blinq-collections-guide__symbol"><BookOpen size={22} strokeWidth={1.5} /></div>
                <h3>{guide.title}</h3>
                <p>{guide.excerpt}</p>
                <div className="blinq-collections-guide__foot"><small>Published {guide.date} <i /> {guide.read}</small><Link to={guide.href}>Read more <ArrowUpRight size={14} /></Link></div>
              </article>
            ))}
          </div>
        </section>

        {/* EARLY TRACTION — reference values + homepage counter animation */}
        <EarlyTraction />

        {/* WHY BLINQ — same comparison structure and content as homepage */}
        <WhyBlinq />

        {/* SOURCE FAQ */}
        <section className="blinq-collections-faq" id="faqs">
          <div className="blinq-collections-faq__inner">
            <div className="blinq-collections-faq__heading">
              <span className="blinq-collections-eyebrow">NEED TO KNOW MORE?</span>
              <h2>Collections —<br /><em>frequently asked questions.</em></h2>
              <p>Quick answers about choosing a range, shopping across collections and finding live product information.</p>
            </div>
            <div className="blinq-collections-faq__list">
              {faqs.map((faq) => (
                <details className="blinq-collections-faq__item" key={faq.question}>
                  <summary><span>{faq.question}</span><span className="faq-toggle-icon" aria-hidden="true" /></summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>


        {/* ALL COLLECTION DESTINATIONS — 15 source links */}
        <section className="blinq-collections-directory" id="collection-directory">
          <div className="blinq-collections-section-heading">
            <div>
              <span className="blinq-collections-eyebrow">THE DIRECTORY</span>
              <h2>Browse every<br /><em>Blinq collection.</em></h2>
              <p>Every live range, grouped by what it is for. New collections are added here as they publish.</p>
            </div>
            <span className="blinq-collections-directory__count">15 DESTINATIONS</span>
          </div>
          <div className="blinq-collections-directory__grid">
            {directoryLinks.map((item, index) => <DirectoryCard item={item} index={index} key={item.number} />)}
          </div>
        </section>

        {/* FINAL SOURCE CTA + PHONE VISUAL */}
        <section className="blinq-collections-cta">
          <div className="blinq-collections-cta__inner">
            <div className="blinq-collections-cta__copy">
              <span className="blinq-collections-eyebrow">START WITH THE COLLECTION THAT FITS</span>
              <h2>Find your range.<br /><em>Make it yours.</em></h2>
              <p>Pick a range above, or open the full catalogue and shop NFC cards and QR tags side by side.</p>
              <div className="blinq-collections-cta__action">
                <Link to="/create-digital-business-card" className="blinq-collections-button blinq-collections-button--light">Start Free <ArrowRight size={16} /></Link>
                <Link to="/products" className="blinq-collections-cta__secondary">Explore full catalogue <ArrowUpRight size={15} /></Link>
              </div>
              <small>GST invoice on every order · UPI & cards accepted · Prepaid only · Ships across India</small>
            </div>
            <div className="blinq-collections-cta__visual">
              <div className="blinq-collections-cta__visual-backdrop" />
              <img src={`${ASSET}/1793444979175-akash-sharma-profile-1.webp`} alt="A Blinq digital profile displayed on a smartphone" loading="lazy" />
              <span className="blinq-collections-cta__visual-tag">ONE PROFILE. MANY WAYS TO SHARE.</span>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
