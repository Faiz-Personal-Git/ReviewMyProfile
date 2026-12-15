import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Nfc,
  PackageCheck,
  Truck,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./NfcCard.css";

const ASSETS = {
  metalBlack: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381022092-black-metal-cardartboard-60.webp",
  metalSilver: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381097767-silver-metal-cardartboard-60.webp",
  metalGold: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381118239-gold-metal-cardartboard-60.webp",
  pvcWhite: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795187562297-profiletap-card-whiteartboard-840-2000.webp",
  pvcBlack: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795187562295-profiletap-card-blackartboard-840-2000.webp",
  customPvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796366708762-white-pvc-card-custom.webp",
  wood: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796385770643-wooden-nfc-card.webp",
  teamPack: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795187562291-black-metal-product-imageartboard-550-2000.webp",
  tapPhone: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/nfc-business-card/nfcTapPhone.webp",
  connectMore: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794914716655-connect-more.webp",
  designSteps: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794916139054-black-metal-product-image.webp",
  profilePhone: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793444979175-akash-sharma-profile-1.webp",
  nfcLifestyle: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/home/brandEcosystemAssets/nfc-card.png",
};

const products = [
  {
    name: "Custom NFC Business Card",
    material: "CUSTOM PVC",
    finish: "Your logo. Your colours.",
    price: 899,
    original: 1249,
    saving: 350,
    image: ASSETS.customPvc,
    link: "/products/custom-nfc-business-card?variant=white",
    label: "Made for your brand",
  },
  {
    name: "ProfileTap NFC Business Card",
    material: "WHITE PVC",
    finish: "Clean, everyday sharing.",
    price: 599,
    original: 849,
    saving: 250,
    image: ASSETS.pvcWhite,
    link: "/products/pvc-nfc-business-card?variant=white",
    label: "Everyday essential",
  },
  {
    name: "Metal NFC Business Card — Silver",
    material: "STAINLESS STEEL",
    finish: "A refined silver finish.",
    price: 2099,
    original: 2899,
    saving: 800,
    image: ASSETS.metalSilver,
    link: "/products/metal-nfc-business-card?variant=silver",
    label: "Premium finish",
  },
  {
    name: "Metal NFC Business Card — Gold",
    material: "STAINLESS STEEL",
    finish: "A warm, statement finish.",
    price: 2299,
    original: 3199,
    saving: 900,
    image: ASSETS.metalGold,
    link: "/products/metal-nfc-business-card?variant=gold",
    label: "Statement piece",
  },
  {
    name: "ProfileTap NFC Business Card — Black",
    material: "BLACK PVC",
    finish: "Minimal and versatile.",
    price: 649,
    original: 899,
    saving: 250,
    image: ASSETS.pvcBlack,
    link: "/products/pvc-nfc-business-card?variant=black",
    label: "Black edition",
  },
  {
    name: "Metal NFC Business Card",
    material: "BLACK STAINLESS STEEL",
    finish: "Laser-engraved in black.",
    price: 1899,
    original: 2599,
    saving: 700,
    image: ASSETS.metalBlack,
    link: "/products/metal-nfc-business-card?variant=black",
    label: "Bestselling metal",
  },
  {
    name: "Wooden NFC Business Card",
    material: "NATURAL WOOD",
    finish: "A distinctive natural grain.",
    price: 1299,
    original: 1899,
    saving: 600,
    image: ASSETS.wood,
    link: "/products/wooden-nfc-business-card",
    label: "Natural edition",
  },
  {
    name: "Metal NFC Business Card Team Pack",
    material: "5-CARD SET",
    finish: "One look. Five individual profiles.",
    price: 7999,
    original: 9495,
    saving: 1496,
    image: ASSETS.teamPack,
    link: "/products/metal-nfc-business-card-team-pack?variant=black",
    label: "For teams",
  },
];

const logos = [
  { name: "Axis Bank", src: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792668186767-logo-7artboard-30.png" },
  { name: "ChessMates", src: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792668187145-logo-7artboard-40.png" },
  { name: "House of Pras", src: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792668187213-logo-7artboard-60.png" },
  { name: "Media Barn", src: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792668187280-logo-7artboard-20.png" },
  { name: "URS", src: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792668187361-logo-3artboard-100.png" },
  { name: "Dream Design Infra", src: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792668187444-logo-3artboard-90.png" },
  { name: "Gee Carbons", src: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792668187514-logo-3artboard-80.png" },
  { name: "Learning Labs & Studio", src: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792668187630-learning-labsartboard-10.png" },
  { name: "C99 Media", src: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792668187729-c99artboard-10.png" },
];

const rangeFeatures = [
  {
    number: "01",
    title: "PVC, Metal or Wood",
    text: "Choose the finish that feels right. Every card opens the same kind of live, editable digital profile.",
    image: ASSETS.pvcWhite,
    className: "range-material",
  },
  {
    number: "02",
    title: "Update Without Reprinting",
    text: "Change your number, role or links whenever life moves on. The card stays in your wallet; your profile stays current.",
    image: ASSETS.tapPhone,
    className: "range-update",
  },
  {
    number: "03",
    title: "One Card. Many Connections.",
    text: "A smart card, digital business card or NFC visiting card — one tap opens your profile on a phone.",
    image: ASSETS.nfcLifestyle,
    className: "range-connect",
  },
];

const chooseSteps = [
  {
    number: "01",
    kicker: "MATERIAL",
    title: "PVC, metal or wood?",
    text: "PVC is light and easy to start with. Metal feels substantial and is laser-engraved for client meetings. Wood brings a warm, natural finish.",
    bullets: ["Custom PVC with your logo", "Laser-engraved metal", "Natural wood grain"],
    image: ASSETS.metalSilver,
  },
  {
    number: "02",
    kicker: "FORMAT",
    title: "Card or digital profile only?",
    text: "A physical card fits a wallet and a handshake. Prefer sharing online? Start with a digital profile and add a card when you are ready.",
    bullets: ["Create a digital profile", "Add a physical card anytime"],
    image: ASSETS.profilePhone,
  },
  {
    number: "03",
    kicker: "WHAT'S INCLUDED",
    title: "Everything behind one tap.",
    text: "NFC tap, a printed QR backup and a shareable link. Your profile can be updated when your role, number or links change.",
    bullets: ["NFC tap + QR backup", "7 years of Blinq Pro included"],
    image: ASSETS.tapPhone,
  },
  {
    number: "04",
    kicker: "ORDERING",
    title: "A simple way to get started.",
    text: "Choose your finish, complete a prepaid order and get your card delivered across India. No recurring card subscription is required.",
    bullets: ["Pay by UPI or card", "Delivery across India"],
    image: ASSETS.customPvc,
  },
];

const faqs = [
  {
    question: "Where can I buy an NFC card online in India?",
    answer: "You can order an NFC card directly from Blinq. Choose a PVC, metal or wooden card above, add it to your cart and pay by UPI or card. Orders are shipped across India at a one-time price.",
  },
  {
    question: "How much does an NFC card cost in India?",
    answer: "In this collection, PVC cards start at ₹599, custom PVC starts at ₹899, wooden cards are ₹1,299 and metal cards start at ₹1,899. Prices vary by material, finish and design.",
  },
  {
    question: "What is the difference between PVC and metal NFC cards?",
    answer: "PVC NFC cards are light and affordable for everyday sharing. Metal NFC cards are heavier, more durable and make a premium impression in client meetings. Both open the same live profile with a tap or QR scan.",
  },
  {
    question: "Can I get a custom-designed NFC card with my logo and branding?",
    answer: "Yes. Choose a custom PVC or metal card, share your logo, name and brand colours after checkout, and review the artwork proof before production. PVC is printed in full colour; metal is laser-engraved.",
  },
  {
    question: "Is custom card design charged separately?",
    answer: "No. Design is included with the custom physical card. The one-time card price covers the card, chip and linked digital profile.",
  },
  {
    question: "Can I order NFC cards in bulk for my team or company?",
    answer: "Yes. Team and bulk orders can use matching branding, with an individual name and profile for each person. Contact the Blinq team with your quantity and name list for a quote.",
  },
  {
    question: "Is it a one-time payment or a subscription?",
    answer: "The physical card is a one-time purchase. The collection includes 7 years of Blinq Pro as listed with the product, and the card does not require a recurring monthly payment to keep sharing.",
  },
  {
    question: "How long does NFC card delivery take in India?",
    answer: "The reference collection lists delivery in 3 to 7 days across India. Custom or engraved cards move into production after the artwork is approved.",
  },
  {
    question: "What is the cheapest NFC card in this collection?",
    answer: "The pre-printed PVC NFC card is the most affordable option in the collection, starting at ₹599 for the white version and ₹649 for the black version.",
  },
  {
    question: "Which NFC card colours and finishes are available?",
    answer: "PVC is available in white and black. Metal is available in black, silver and gold. The wooden card has a natural finish, while custom PVC can carry your own full-colour branding.",
  },
  {
    question: "Does the NFC card arrive linked to my profile?",
    answer: "Cards are linked before dispatch. Set up your profile details — such as name, phone, WhatsApp and links — from your account. You can update the profile later without changing the physical card.",
  },
];

const relatedLinks = [
  { title: "NFC Visiting Card Guide", text: "Understand tap-to-share networking.", to: "/resources/tutorials" },
  { title: "Bulk NFC Cards India", text: "Equip a growing team with one look.", to: "/products" },
  { title: "Digital Business Card India", text: "Build a profile before choosing a card.", to: "/professional-profile" },
  { title: "Create Your Free Profile", text: "Start your digital identity online.", to: "/signup" },
  { title: "PVC NFC Business Card", text: "A clean, everyday card format.", to: "/products/pvc-nfc-business-card" },
  { title: "All Collections", text: "Explore every Blinq identity solution.", to: "/collections" },
  { title: "NFC Card Price Guide", text: "Compare finishes and starting prices.", to: "/resources/tutorials" },
  { title: "Metal NFC Business Card", text: "A more substantial finish for meetings.", to: "/products/metal-nfc-business-card" },
  { title: "Business Identity", text: "A digital presence for your business.", to: "/business-identity" },
];

const comparisonFeatures = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "NFC tap + QR + link sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Multiple profile types", values: ["yes", "no", "no", "partial"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "no"] },
  { name: "Lead capture", values: ["yes", "no", "no", "no"] },
  { name: "Team / multi-user dashboard", values: ["yes", "no", "no", "partial"] },
  { name: "Real-time analytics", values: ["yes", "no", "yes", "yes"] },
  { name: "One-time payment, no subscription", values: ["partial", "no", "yes", "yes"] },
];

const formatPrice = (price) => `₹${Number(price).toLocaleString("en-IN")}`;

function ProductCard({ product, index }) {
  return (
    <article className={`nfc-product-card nfc-product-card--${index + 1}`} data-reveal>
      <Link to={product.link} className="nfc-product-card__visual" aria-label={`View ${product.name}`}>
        <span className="nfc-product-card__label">{product.label}</span>
        <img src={product.image} alt={`${product.name} by Blinq`} loading="lazy" decoding="async" />
        <span className="nfc-product-card__quick"><ArrowUpRight size={17} /></span>
      </Link>
      <div className="nfc-product-card__body">
        <span className="nfc-product-card__material">{product.material}</span>
        <h3><Link to={product.link}>{product.name}</Link></h3>
        <p>{product.finish}</p>
        <div className="nfc-product-card__price">
          <strong>{formatPrice(product.price)}</strong>
          <del>{formatPrice(product.original)}</del>
          <span>Save {formatPrice(product.saving)}</span>
        </div>
        <Link to={product.link} className="nfc-product-card__link">Explore card <ArrowRight size={15} /></Link>
      </div>
    </article>
  );
}


function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setStarted(true);
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return undefined;
    const duration = 1800;
    const startTime = performance.now();
    let frame = 0;
    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounts([
        Math.round(1000 * eased),
        Math.round(750 * eased),
        Math.round(7 * eased),
      ]);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  return (
    <section className={`nfc-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="nfc-traction__inner">
        <div className="nfc-traction__intro">
          <span className="nfc-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early <em>Traction.</em></h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="nfc-traction__stats">
          <div className="nfc-traction__stat">
            <span className="nfc-traction__icon"><UserRound size={20} /></span>
            <strong>{counts[0].toLocaleString("en-IN")}+</strong>
            <span>Identities created</span>
            <small>As of Nov 2026</small>
          </div>
          <div className="nfc-traction__stat">
            <span className="nfc-traction__icon"><PackageCheck size={20} /></span>
            <strong>{counts[1].toLocaleString("en-IN")}+</strong>
            <span>Products shipped</span>
            <small>As of Nov 2026</small>
          </div>
          <div className="nfc-traction__stat">
            <span className="nfc-traction__icon"><Truck size={20} /></span>
            <strong>{counts[2]}–10</strong>
            <span>Days to deliver</span>
            <small>Order to doorstep</small>
          </div>
        </div>
      </div>
    </section>
  );
}

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="nfc-compare-check"><Check size={13} /></span>;
  if (value === "partial") return <span className="nfc-compare-partial">Partially</span>;
  return <span className="nfc-compare-cross">×</span>;
}

function WhyBlinq() {
  return (
    <section className="nfc-why">
      <div className="nfc-why__inner">
        <div className="nfc-why__heading">
          <span className="nfc-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Not just a card.<br /><em>A better way to connect.</em></h2>
          <p>Blinq brings physical products and digital identity together for businesses, professionals and families.</p>
        </div>
        <div className="nfc-compare-wrap">
          <table className="nfc-compare">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="is-featured"><span>Blinq</span><small>All-in-One</small></th>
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
                    <td className={index === 0 ? "is-featured" : ""} key={`${feature.name}-${index}`}><ComparisonValue value={value} /></td>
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

function FAQSection() {
  return (
    <section className="nfc-faq" id="faqs">
      <div className="nfc-faq__inner">
        <div className="nfc-faq__heading">
          <span className="nfc-eyebrow">GOOD TO KNOW</span>
          <h2>Questions before<br /><em>you choose.</em></h2>
          <p>Quick answers on materials, pricing, design and delivery.</p>
        </div>
        <div className="nfc-faq__list">
          {faqs.map((faq, index) => (
            <details className="nfc-faq__item" key={faq.question} open={index === 0}>
              <summary><span>{faq.question}</span><ChevronDown size={17} /></summary>
              <div className="nfc-faq__answer">{faq.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function NfcCard() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return undefined;
    const items = root.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <SEO
        title="Shop NFC Cards — PVC, Metal, Wood & Custom | Blinq"
        description="Explore Blinq NFC business cards in PVC, metal and wood. Tap or scan to share your digital profile, contact details and links. One-time purchase with delivery across India."
        path="/collections/nfc-cards"
        image={ASSETS.metalBlack}
      />
      <main className="rp-nfc-collection" ref={rootRef}>
        {/* COLLECTION INTRO / VISUAL HERO */}
        <section className="nfc-hero">
          <div className="nfc-hero__copy">
            <div className="nfc-hero__crumb"><Link to="/">Home</Link><span>/</span><Link to="/collections">Collections</Link><span>/</span><b>NFC Cards</b></div>
            <span className="nfc-eyebrow"><i /> THE BLINQ NFC CARD SHOP</span>
            <h1>Make your first<br /><em>impression</em> memorable.</h1>
            <p>Choose a PVC, metal or wooden card. One simple tap shares your contact, socials, WhatsApp and links — all through your live digital profile.</p>
            <div className="nfc-hero__actions">
              <a href="#nfc-products" className="nfc-button nfc-button--dark">Explore NFC cards <ArrowRight size={16} /></a>
              <Link to="/products" className="nfc-button nfc-button--outline">Shop all products <ArrowUpRight size={15} /></Link>
            </div>
            <div className="nfc-hero__footnote"><Nfc size={16} /><span>TAP OR SCAN</span><i /> <span>NO APP REQUIRED</span><i /> <span>ONE-TIME PRICE</span></div>
          </div>
          <div className="nfc-hero__collage" aria-label="Blinq NFC cards in different finishes">
            <div className="nfc-hero__collage-back"><img src={ASSETS.metalSilver} alt="Silver metal NFC card" /></div>
            <div className="nfc-hero__collage-main"><img src={ASSETS.metalBlack} alt="Black metal NFC card" /></div>
            <div className="nfc-hero__collage-phone"><img src={ASSETS.tapPhone} alt="NFC card tapping a phone to open a digital profile" /></div>
            <div className="nfc-hero__collage-wood"><img src={ASSETS.wood} alt="Wooden NFC business card" /></div>
            <div className="nfc-hero__stamp"><Nfc size={18} /><span>ONE TAP.<br />ONE PROFILE.</span></div>
            <span className="nfc-hero__collage-caption">MATERIALS THAT MAKE AN INTRODUCTION.</span>
          </div>
        </section>

        {/* PRODUCT RANGE */}
        <section className="nfc-products" id="nfc-products">
          <div className="nfc-section-top">
            <div>
              <span className="nfc-eyebrow">THE FULL RANGE</span>
              <h2>Find the card that<br /><em>feels like you.</em></h2>
              <p>From everyday PVC to statement metal, every card taps, scans and shares the same live profile.</p>
            </div>
            <div className="nfc-products__aside"><span>08</span><small>WAYS TO<br />MAKE IT YOURS</small></div>
          </div>
          <div className="nfc-products__grid">
            {products.map((product, index) => <ProductCard product={product} index={index} key={product.name} />)}
          </div>
          <div className="nfc-products__bottom"><span>Need cards for your team?</span><Link to="/products">Explore team & business orders <ArrowUpRight size={15} /></Link></div>
        </section>

        {/* FEATURED METAL STORY */}
        <section className="nfc-featured">
          <div className="nfc-featured__visual" data-reveal>
            <div className="nfc-featured__image nfc-featured__image--main"><img src={ASSETS.metalBlack} alt="Black stainless steel NFC business card" loading="lazy" /></div>
            <div className="nfc-featured__image nfc-featured__image--silver"><img src={ASSETS.metalSilver} alt="Silver metal NFC card" loading="lazy" /></div>
            <div className="nfc-featured__image nfc-featured__image--gold"><img src={ASSETS.metalGold} alt="Gold metal NFC card" loading="lazy" /></div>
            <div className="nfc-featured__roundel">0.8mm<br /><b>STEEL</b></div>
          </div>
          <div className="nfc-featured__content" data-reveal>
            <span className="nfc-eyebrow">THE STATEMENT CARD</span>
            <h2>Metal, with<br /><em>a purpose.</em></h2>
            <p>Made from 0.8mm stainless steel and laser-engraved with your name and logo. A card worth holding — with a live profile just one tap away.</p>
            <ul>
              <li><Check size={15} /> Black, silver or gold finish</li>
              <li><Check size={15} /> NFC tap and printed QR backup</li>
              <li><Check size={15} /> Update your profile anytime</li>
              <li><Check size={15} /> 7 years of Blinq Pro included</li>
            </ul>
            <div className="nfc-featured__price"><strong>₹1,899</strong><del>₹2,599</del><span>Save ₹700</span></div>
            <Link to="/products/metal-nfc-business-card?variant=black" className="nfc-button nfc-button--dark">Explore metal card <ArrowRight size={16} /></Link>
          </div>
        </section>

        {/* RANGE BENEFITS */}
        <section className="nfc-range">
          <div className="nfc-range__heading">
            <span className="nfc-eyebrow">THE RANGE</span>
            <h2>Every NFC card.<br /><em>One connected world.</em></h2>
            <p>Pick a material, make an introduction and keep your details current long after the card leaves your hand.</p>
          </div>
          <div className="nfc-range__grid">
            {rangeFeatures.map((item, index) => (
              <article className={`nfc-range-card nfc-range-card--${index + 1} ${item.className}`} data-reveal key={item.number}>
                <div className="nfc-range-card__image"><img src={item.image} alt={item.title} loading="lazy" /></div>
                <div className="nfc-range-card__text"><span>{item.number} / THE BLINQ WAY</span><h3>{item.title}</h3><p>{item.text}</p></div>
              </article>
            ))}
          </div>
        </section>

        {/* HOW TO CHOOSE */}
        <section className="nfc-choose" id="how-to-choose">
          <div className="nfc-choose__heading">
            <span className="nfc-eyebrow">HOW TO CHOOSE</span>
            <h2>Four decisions.<br /><em>One right card.</em></h2>
            <p>A little clarity before checkout makes choosing your NFC card easy.</p>
          </div>
          <div className="nfc-choose__steps">
            {chooseSteps.map((step, index) => (
              <article className={`nfc-choose-step nfc-choose-step--${index + 1}`} data-reveal key={step.number}>
                <div className="nfc-choose-step__number">{step.number}</div>
                <div className="nfc-choose-step__copy">
                  <span>{step.number} · {step.kicker}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <ul>{step.bullets.map((bullet) => <li key={bullet}><Check size={13} />{bullet}</li>)}</ul>
                </div>
                <div className="nfc-choose-step__image"><img src={step.image} alt={step.title} loading="lazy" /></div>
              </article>
            ))}
          </div>
        </section>

        {/* MATERIAL SELECTOR */}
        <section className="nfc-materials">
          <div className="nfc-materials__heading">
            <span className="nfc-eyebrow">CHOOSE YOUR FINISH</span>
            <h2>Different materials.<br /><em>Same smart connection.</em></h2>
          </div>
          <div className="nfc-materials__grid">
            <Link to="/products/pvc-nfc-business-card" className="nfc-material-tile nfc-material-tile--pvc" data-reveal>
              <img src={ASSETS.pvcWhite} alt="White PVC NFC card" loading="lazy" />
              <div><span>01 / LIGHT & EVERYDAY</span><h3>PVC</h3><p>Simple, practical and easy on the wallet.</p><b>Explore PVC <ArrowUpRight size={14} /></b></div>
            </Link>
            <Link to="/products/metal-nfc-business-card" className="nfc-material-tile nfc-material-tile--metal" data-reveal>
              <img src={ASSETS.metalBlack} alt="Black metal NFC card" loading="lazy" />
              <div><span>02 / MADE TO IMPRESS</span><h3>Metal</h3><p>A substantial feel with a precise engraved finish.</p><b>Explore Metal <ArrowUpRight size={14} /></b></div>
            </Link>
            <Link to="/products/wooden-nfc-business-card" className="nfc-material-tile nfc-material-tile--wood" data-reveal>
              <img src={ASSETS.wood} alt="Wooden NFC card" loading="lazy" />
              <div><span>03 / NATURAL CHARACTER</span><h3>Wood</h3><p>Warm grain and a distinctive, natural look.</p><b>Explore Wood <ArrowUpRight size={14} /></b></div>
            </Link>
          </div>
        </section>

        {/* EARLY TRACTION */}
        <EarlyTraction />

        {/* WHY BLINQ */}
        <WhyBlinq />

        {/* FAQ */}
        <FAQSection />

        {/* MORE FROM NETWORKING */}
        <section className="nfc-related">
          <div className="nfc-related__heading">
            <span className="nfc-eyebrow">KEEP EXPLORING</span>
            <h2>More ways to<br /><em>make a connection.</em></h2>
            <p>Helpful guides, team options and digital identity tools to take your next step.</p>
          </div>
          <div className="nfc-related__grid">
            {relatedLinks.map((item, index) => (
              <Link to={item.to} className="nfc-related-card" key={item.title} data-reveal>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{item.title}</h3><p>{item.text}</p></div>
                <ArrowUpRight size={17} />
              </Link>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="nfc-final-cta">
          <div className="nfc-final-cta__content">
            <span className="nfc-eyebrow">YOUR NEXT INTRODUCTION STARTS HERE</span>
            <h2>One card.<br /><em>More possibilities.</em></h2>
            <p>Choose your finish, set up your Blinq profile and make sharing your details feel effortless.</p>
            <div className="nfc-final-cta__actions">
              <a href="#nfc-products" className="nfc-button nfc-button--light">Find your card <ArrowRight size={16} /></a>
              <Link to="/business-identity" className="nfc-button nfc-button--outline-light">For teams & businesses <ArrowUpRight size={15} /></Link>
            </div>
            <div className="nfc-final-cta__note"><span>DESIGN INCLUDED</span><i /> <span>GST INVOICE</span><i /> <span>DELIVERED ACROSS INDIA</span></div>
          </div>
          <div className="nfc-final-cta__visual">
            <img className="nfc-final-cta__phone" src={ASSETS.tapPhone} alt="Blinq NFC card opening a digital profile on a phone" loading="lazy" />
            <img className="nfc-final-cta__card" src={ASSETS.metalBlack} alt="Blinq black metal NFC card" loading="lazy" />
            <span className="nfc-final-cta__orbit">TAP · SCAN · CONNECT</span>
          </div>
        </section>
      </main>
    </>
  );
}

export default NfcCard;
