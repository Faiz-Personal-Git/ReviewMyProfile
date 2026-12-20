import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Check,
  ChevronDown,
  CreditCard,
  Languages,
  Link2,
  MessageCircle,
  Package,
  Palette,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Truck,
  UserRound,
  Zap,
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./DigitalBusinessCard.css";

const ASSET = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const images = {
  hero: `${ASSET}1784097156856-shop-owner-create-profile.webp`,
  oldWay: `${ASSET}digital/digital-card/old-way-digital-card.webp`,
  newWay: `${ASSET}digital/digital-card/new-way-digital-card.webp`,
  events: `${ASSET}1783164456388-events.webp`,
  sales: `${ASSET}business-identity/Sales-Teams.webp`,
  freelance: `${ASSET}1783164473917-freelance.webp`,
  shops: `${ASSET}1782983440881-pvc-card-shops.webp`,
  whiteCard: `${ASSET}1796366708762-white-pvc-card-custom.webp`,
  woodenCard: `${ASSET}1796385770643-wooden-nfc-card.webp`,
  silverCard: `${ASSET}1796381097767-silver-metal-cardartboard-60.webp`,
  roseGoldCard: `${ASSET}1796381138349-rose-gold-metal-cardartboard-60.webp`,
  roseGoldStory: `${ASSET}1795187562299-rose-gold-metal-cardartboard-10-2000.webp`,
};

const cardProducts = [
  {
    name: "Custom NFC Business Card",
    finish: "White PVC · Your logo and brand colours",
    image: images.whiteCard,
    price: "₹899",
    oldPrice: "₹1,249",
    saving: "Save ₹350",
    label: "CUSTOM PRINT",
    href: "/products/custom-nfc-business-card?variant=white",
  },
  {
    name: "Wooden NFC Business Card",
    finish: "Natural bamboo / birch · Engraved finish",
    image: images.woodenCard,
    price: "₹1,299",
    oldPrice: "₹1,899",
    saving: "Save ₹600",
    label: "NATURAL MATERIAL",
    href: "/products/wooden-nfc-business-card",
  },
  {
    name: "Metal NFC Business Card — Silver",
    finish: "0.8 mm stainless steel · Laser engraved",
    image: images.silverCard,
    price: "₹2,099",
    oldPrice: "₹2,899",
    saving: "Save ₹800",
    label: "METAL EDITION",
    href: "/products/metal-nfc-business-card?variant=silver",
  },
];

const logos = [
  { name: "Axis Bank", image: `${ASSET}1792668186767-logo-7artboard-30.png` },
  { name: "ChessMates", image: `${ASSET}1792668187145-logo-7artboard-40.png` },
  { name: "House of Pras", image: `${ASSET}1792668187213-logo-7artboard-60.png` },
  { name: "Media Barn", image: `${ASSET}1792668187280-logo-7artboard-20.png` },
  { name: "United Registrar of Systems", image: `${ASSET}1792668187361-logo-3artboard-100.png` },
  { name: "Dream Design Infra", image: `${ASSET}1792668187444-logo-3artboard-90.png` },
  { name: "Gee Carbons", image: `${ASSET}1792668187514-logo-3artboard-80.png` },
  { name: "Learning Labs & Studio", image: `${ASSET}1792668187630-learning-labsartboard-10.png` },
  { name: "C99 Media", image: `${ASSET}1792668187729-c99artboard-10.png` },
];

const steps = [
  {
    number: "01",
    eyebrow: "START WITH A PROFILE",
    title: "Sign up free",
    text: "Open your account in the browser. No app to install and no physical card to buy before you begin.",
    icon: UserRound,
  },
  {
    number: "02",
    eyebrow: "MAKE IT YOURS",
    title: "Add your details",
    text: "Add your name, photo, logo, links and WhatsApp details. Choose a layout that feels right for your work.",
    icon: Palette,
  },
  {
    number: "03",
    eyebrow: "READY TO SHARE",
    title: "Share it anywhere",
    text: "Send your digital card by QR, link or WhatsApp. It opens on a phone browser and stays current when you edit it.",
    icon: QrCode,
  },
  {
    number: "04",
    eyebrow: "OPTIONAL, NOT REQUIRED",
    title: "Add a tap card later",
    text: "Choose PVC, wood or metal when you want something to hand over in person. Pay once, with 7 years of Pro included.",
    icon: CreditCard,
  },
];

const useCases = [
  {
    tag: "EVENTS",
    title: "Networking events & meetups",
    text: "Meet ten people and share one profile. They tap your card or scan your QR, and your contact details are ready on their phone.",
    bullets: ["Share by tap or QR", "Never run out of cards"],
    image: images.events,
    number: "01",
  },
  {
    tag: "SALES",
    title: "Sales & field teams",
    text: "Field reps and agents share a card that's always current and collect leads on the spot, so every follow-up starts with a saved contact.",
    bullets: ["Lead capture with Pro", "Each rep keeps their own profile"],
    image: images.sales,
    number: "02",
  },
  {
    tag: "FREELANCE",
    title: "Freelancers & creators",
    text: "One link for your portfolio, socials, WhatsApp and rates. Share it in a DM or scan it in person and let clients reach you instantly.",
    bullets: ["Portfolio + contact in one", "Share online or in person"],
    image: images.freelance,
    number: "03",
  },
  {
    tag: "SHOPS",
    title: "Shops & small businesses",
    text: "Put a QR on the counter or a tap card at the till so customers save your number, location and catalogue in one tap.",
    bullets: ["QR for the counter", "Location, catalogue & WhatsApp"],
    image: images.shops,
    number: "04",
  },
];

const included = [
  {
    number: "01",
    title: "One smart link & QR",
    text: "Share one digital card by link or QR on any phone.",
    icon: Link2,
  },
  {
    number: "02",
    title: "WhatsApp-native sharing",
    text: "Send your card into any chat, with tap-to-WhatsApp built in.",
    icon: MessageCircle,
  },
  {
    number: "03",
    title: "Always editable",
    text: "Change your number or role once; everyone sees the latest details.",
    icon: RefreshCw,
  },
  {
    number: "04",
    title: "Multi-language support",
    text: "Present your card in the language your contact reads.",
    icon: Languages,
  },
  {
    number: "05",
    title: "Logo & brand colours",
    text: "Add your logo and colours so the card looks like your business.",
    icon: Palette,
  },
  {
    number: "06",
    title: "Works on any phone",
    text: "No app to install for you or the person receiving your card.",
    icon: Smartphone,
  },
];

const faqs = [
  {
    q: "Can I make a visiting card online for free?",
    a: "Yes. Create your digital card with your details, publish it and share it by QR, link or WhatsApp without paying anything. The physical NFC card is an optional paid add-on.",
  },
  {
    q: "How do I create a digital visiting card online?",
    a: "Add your details, choose a layout and publish. You can create a digital visiting card in a few minutes, without design skills or a printer. Your link is ready to share as soon as you publish.",
  },
  {
    q: "What is the best free digital visiting card maker in India?",
    a: "Blinq is built for people and businesses in India who want to create a profile in a browser, share it on WhatsApp, use more than one language and keep a digital card live without installing an app. Paid upgrades are shown in INR.",
  },
  {
    q: "What's the difference between an online visiting card maker and a printed card?",
    a: "An online visiting card maker gives you a profile you can update and share digitally. A printed card is fixed when it is printed. You can also add a QR code to a printed card so it opens your live Blinq profile.",
  },
  {
    q: "Can creators use this too?",
    a: "Yes. Creators and freelancers can bring their portfolio, social links, WhatsApp and contact details together in one profile. Explore the creator identity page for a link-in-bio style setup.",
  },
  {
    q: "Is the digital card really free, and what about the physical card?",
    a: "The digital profile, QR and link sharing are free to create and use. A physical NFC card is a separate one-time purchase; you do not need to buy one to keep your profile live.",
  },
  {
    q: "Can I make a calling card or name card online for free?",
    a: "Yes. Calling card and name card are other names for a visiting card. Choose a layout, add your logo and share your digital card by QR, link or WhatsApp.",
  },
  {
    q: "Is there an AI visiting card maker?",
    a: "Blinq includes AI assist on the starter plan to help draft profile wording. You can review and edit the suggestions before publishing; it does not replace your own credentials or details.",
  },
  {
    q: "Do I need to install an app to make a digital visiting card?",
    a: "No. You create your card in a browser, and the person receiving it does not need to install anything either. Their profile opens as a normal web page when they scan the QR code or open your link.",
  },
  {
    q: "Can I match my digital visiting card to my brand colours and fonts?",
    a: "Yes. Choose a theme, set colours to match your branding, and add your logo and photo. Your dashboard lets you change the profile design as your business evolves.",
  },
  {
    q: "Can I make a digital business card on Canva?",
    a: "Canva can create a static card image or PDF. A static design does not behave like a live profile with an updateable link, Save Contact action or NFC. You can use a Canva design as the printed face of a custom NFC card, with your live profile behind the tap.",
  },
];

const guides = [
  {
    category: "STEP-BY-STEP GUIDE",
    title: "How to Create a Digital Business Card for Your Business",
    text: "A practical walkthrough from sign-up to sharing by QR, NFC, WhatsApp and email signature. No design skills required to get started.",
    date: "11 Apr 2026",
    read: "7 min read",
    number: "01",
    href: "/guides/create-digital-business-card",
  },
  {
    category: "AI PROFILE WRITING",
    title: "AI Visiting Card Maker: Draft Your Profile Wording in Minutes",
    text: "What the writing assist can help with, where it stops and how to turn a first draft into a profile that sounds like you.",
    date: "11 Aug 2026",
    read: "2 min read",
    number: "02",
    href: "/guides/ai-visiting-card-maker",
  },
  {
    category: "FREE PLAN EXPLAINED",
    title: "Free Digital Business Card: What You Actually Get Without Paying",
    text: "See what a free profile includes, what optional upgrades add and what to check before choosing any free digital card tool.",
    date: "9 Aug 2026",
    read: "7 min read",
    number: "03",
    href: "/guides/free-digital-business-card",
  },
];

const exploreLinks = [
  { label: "Digital Business Card India", href: "/digital-business-card-india" },
  { label: "Linktree Alternative for Creators", href: "/linktree-alternative" },
  { label: "Step-by-Step Setup Guide", href: "/guides/create-digital-business-card" },
  { label: "Business Card Size in India", href: "/business-card-size-india" },
  { label: "NFC Card Design Ideas", href: "/nfc-card-design-ideas" },
  { label: "Social Media NFC Card", href: "/social-media-nfc-card" },
  { label: "WhatsApp Business Card", href: "/whatsapp-business-card" },
  { label: "Free Digital Business Card", href: "/free-digital-business-card" },
  { label: "Digital Card for Professionals", href: "/professional-profile" },
  { label: "Digital Card for Freelancers", href: "/freelancer-profile" },
  { label: "Email Signature Generator", href: "/email-signature-generator" },
  { label: "NFC Business Cards", href: "/products" },
];

function Eyebrow({ children, light = false }) {
  return <span className={`cdm-eyebrow${light ? " cdm-eyebrow--light" : ""}`}><i />{children}</span>;
}

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || started) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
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
    <section className={`cdm-traction${started ? " is-active" : ""}`} ref={sectionRef}>
      <div className="cdm-traction__inner">
        <div className="cdm-traction__heading">
          <Eyebrow light>OUR JOURNEY SO FAR</Eyebrow>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="cdm-traction__stats">
          {milestones.map((item) => {
            const Icon = item.icon;
            return (
              <article className="cdm-traction__item" key={item.label}>
                <span className="cdm-traction__icon"><Icon size={20} strokeWidth={1.8} /></span>
                <div><strong>{item.value}</strong><h3>{item.label}</h3></div>
                <small>{item.note}</small>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function WhyBlinq() {
  const rows = [
    ["Live profile you can edit", "—", "—", "Included"],
    ["QR and shareable link", "Printed QR only", "Static link / image", "Included"],
    ["NFC tap option", "Not built in", "Not built in", "Optional card"],
    ["Save Contact action", "Manual entry", "Depends on link", "Profile action"],
    ["WhatsApp and social links", "Not interactive", "Depends on design", "In one profile"],
    ["Multi-language profile", "Not supported", "Not supported", "Supported"],
  ];

  return (
    <section className="cdm-why">
      <div className="cdm-wrap">
        <div className="cdm-why__heading">
          <Eyebrow light>THE BLINQ DIFFERENCE</Eyebrow>
          <h2>A card that keeps up<br /><em>with your business.</em></h2>
          <p>A printed design can introduce you. A live digital profile can keep your details current and give people more than one way to connect.</p>
        </div>
        <div className="cdm-table-scroll">
          <table className="cdm-compare">
            <thead>
              <tr><th>What matters</th><th>Paper card</th><th>Static image / PDF</th><th className="is-blinq"><span>◉ Blinq</span><small>Free profile + optional NFC</small></th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]}>
                  <td>{row[0]}</td><td>{row[1]}</td><td>{row[2]}</td><td className="is-blinq"><Check size={15} />{row[3]}</td>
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
  const [active, setActive] = useState(0);
  return (
    <section className="cdm-faq" id="faqs">
      <div className="cdm-wrap cdm-faq__grid">
        <div className="cdm-faq__intro">
          <Eyebrow>GOOD TO KNOW</Eyebrow>
          <h2>Digital visiting cards,<br /><em>answered.</em></h2>
          <p>Clear answers about creating a free profile, sharing it and adding a physical NFC card later.</p>
          <a className="cdm-text-link" href="mailto:hello@blinq.com">Still have a question? <ArrowUpRight size={15} /></a>
        </div>
        <div className="cdm-faq__list">
          {faqs.map((faq, index) => (
            <article className={`cdm-faq__item${active === index ? " is-open" : ""}`} key={faq.q}>
              <button type="button" aria-expanded={active === index} onClick={() => setActive(active === index ? -1 : index)}>
                <span className="cdm-faq__num">{String(index + 1).padStart(2, "0")}</span>
                <strong>{faq.q}</strong>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </button>
              {active === index && <div className="cdm-faq__answer"><p>{faq.a}</p></div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function DigitalBusinessCard() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const nodes = root.querySelectorAll(".cdm-reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.12 }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="cdm-page" ref={rootRef}>
      <SEO
        title="Create Digital Business Card Online Free | Blinq"
        description="Create a free digital visiting card online in minutes. Share your Blinq profile by QR, link or WhatsApp, and add an NFC card whenever you want."
        path="/create-digital-business-card"
      />

      {/* HERO */}
      <section className="cdm-hero">
        <div className="cdm-hero__copy">
          <Eyebrow>FREE DIGITAL PROFILE · QR · WHATSAPP</Eyebrow>
          <h1>Make your visiting card online.<br /><em>Start with a free profile.</em></h1>
          <p>Create a digital visiting card in about two minutes, with no design skills, app or printer. Share by QR, link or WhatsApp, in multiple languages. Add a printed NFC card later only when you want one.</p>
          <div className="cdm-hero__actions">
            <Link to="/signup" className="cdm-btn cdm-btn--dark">Create free profile <ArrowRight size={16} /></Link>
            <a href="#how-it-works" className="cdm-btn cdm-btn--line">See how it works <ArrowUpRight size={15} /></a>
          </div>
          <div className="cdm-hero__proof">
            <span><Check size={14} /> Free to create</span>
            <span><Smartphone size={14} /> No app needed</span>
            <span><QrCode size={14} /> QR, link or WhatsApp</span>
            <span><Languages size={14} /> Multi-language</span>
          </div>
          <div className="cdm-hero__note">NO CREDIT CARD · NO DOWNLOAD · NO PRINTER</div>
        </div>
        <div className="cdm-hero__visual">
          <img src={images.hero} alt="A shop owner in India sharing her free digital visiting card from her phone" fetchPriority="high" />
          <div className="cdm-hero__visual-caption"><span>01 / DIGITAL FIRST</span><b>Your profile. Ready to share.</b></div>
          <div className="cdm-hero__floating cdm-hero__floating--top"><span><BadgeCheck size={17} /></span><div><strong>Free to create</strong><small>Your profile works on its own</small></div></div>
          <div className="cdm-hero__floating cdm-hero__floating--bottom"><span><QrCode size={17} /></span><div><strong>One profile link</strong><small>Share it anywhere</small></div><ArrowUpRight size={15} /></div>
        </div>
      </section>

      {/* INTRO STRIP */}
      <section className="cdm-intro-strip">
        <div><Eyebrow>START DIGITAL. ADD PHYSICAL WHEN READY.</Eyebrow><p>Your free profile works on its own.<br /><strong>A smart card is an optional next step.</strong></p></div>
        <div className="cdm-intro-strip__sequence"><span>CREATE</span><i /><span>SHARE</span><i /><span>TAP</span><small>IN YOUR OWN ORDER</small></div>
      </section>

      {/* NFC CARD OPTIONS */}
      <section className="cdm-products cdm-section" id="nfc-cards">
        <div className="cdm-wrap">
          <div className="cdm-section-heading cdm-section-heading--split cdm-reveal">
            <div><Eyebrow>OPTIONAL PHYSICAL UPGRADE</Eyebrow><h2>Add an NFC card<br /><em>to your profile.</em></h2></div>
            <p>Once your free digital card is live, add something to hand over in person — from custom PVC to wood and metal. Pay once, with 7 years of Pro included.</p>
          </div>
          <div className="cdm-product-grid">
            {cardProducts.map((product, index) => (
              <article className={`cdm-product-card cdm-reveal cdm-product-card--${index + 1}`} key={product.name}>
                <Link to={product.href} className="cdm-product-card__image" aria-label={`View ${product.name}`}>
                  <img src={product.image} alt={product.name} loading="lazy" />
                  <span className="cdm-product-card__label">{product.label}</span>
                  <span className="cdm-product-card__arrow"><ArrowUpRight size={18} /></span>
                </Link>
                <div className="cdm-product-card__body">
                  <div className="cdm-product-card__meta"><span>{product.finish}</span><b>{product.saving}</b></div>
                  <h3>{product.name}</h3>
                  <div className="cdm-product-card__price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div>
                  <Link to={product.href} className="cdm-product-card__link">Explore card <ArrowRight size={15} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED ROSE GOLD METAL CARD */}
      <section className="cdm-featured-card">
        <div className="cdm-featured-card__visual cdm-reveal">
          <img src={images.roseGoldCard} alt="Rose gold metal NFC business card with custom logo and QR code" loading="lazy" />
          <div className="cdm-featured-card__image-note"><span>METAL · 0.8 MM STEEL</span><b>Made to be remembered.</b></div>
        </div>
        <div className="cdm-featured-card__content cdm-reveal">
          <Eyebrow>PREMIUM FINISH</Eyebrow>
          <h2>Metal NFC Business Card<br /><em>— Rose Gold.</em></h2>
          <p>Made from 0.8 mm stainless steel and laser-engraved with your name and logo. Hand it over as your metal visiting card; a tap or QR scan opens your live profile on their phone.</p>
          <ul>
            <li><Check size={15} /> Steel card in black, silver or gold</li>
            <li><Check size={15} /> Custom metal card built for daily handling</li>
            <li><Check size={15} /> NFC tap or QR scan, with no app to install</li>
            <li><Check size={15} /> Update your profile anytime; no reprint</li>
            <li><Check size={15} /> Pay once, with 7 years of Pro included</li>
          </ul>
          <div className="cdm-featured-card__price"><strong>₹2,299</strong><del>₹3,199</del><span>You save ₹900</span></div>
          <Link to="/products/metal-nfc-business-card?variant=rose-gold" className="cdm-btn cdm-btn--dark">Explore rose gold card <ArrowRight size={16} /></Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="cdm-steps cdm-section" id="how-it-works">
        <div className="cdm-wrap">
          <div className="cdm-section-heading cdm-section-heading--center cdm-reveal">
            <Eyebrow>HOW IT WORKS</Eyebrow>
            <h2>Make a visiting card online<br /><em>in four simple steps.</em></h2>
            <p>A free online visiting card maker with no design skills, app or reprints. The free plan has no trial period.</p>
          </div>
          <div className="cdm-step-grid">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <article className="cdm-step cdm-reveal" key={step.number}>
                  <div className="cdm-step__top"><span>{step.number}</span><Icon size={22} strokeWidth={1.6} /></div>
                  <small>{step.eyebrow}</small>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  {index < steps.length - 1 && <span className="cdm-step__connector"><ArrowRight size={15} /></span>}
                </article>
              );
            })}
          </div>
          <div className="cdm-steps__foot"><span><ShieldCheck size={15} /> No app needed at either end</span><span><Zap size={15} /> Free to create, no trial countdown</span></div>
        </div>
      </section>

      {/* OLD WAY VS DIGITAL WAY */}
      <section className="cdm-old-new cdm-section">
        <div className="cdm-wrap">
          <div className="cdm-section-heading cdm-section-heading--split cdm-reveal">
            <div><Eyebrow>STOP REPRINTING PAPER CARDS</Eyebrow><h2>One profile.<br /><em>Always current.</em></h2></div>
            <p>Move from a stack of outdated paper cards to one digital profile you can share in a tap — and update without ordering another batch.</p>
          </div>
          <div className="cdm-old-new__grid">
            <article className="cdm-contrast-card cdm-contrast-card--old cdm-reveal">
              <div className="cdm-contrast-card__image"><img src={images.oldWay} alt="A professional holding a stack of paper visiting cards" loading="lazy" /><span>THE OLD WAY</span></div>
              <div className="cdm-contrast-card__body"><h3>Paper cards go stale.</h3><ul><li>Reprint every time a number changes.</li><li>Run out at the worst moment.</li><li>No links, QR or analytics.</li><li>End up forgotten in a drawer.</li></ul><b>OUTDATED · COSTLY · EASILY LOST</b></div>
            </article>
            <article className="cdm-contrast-card cdm-contrast-card--new cdm-reveal">
              <div className="cdm-contrast-card__image"><img src={images.newWay} alt="A professional sharing a digital business profile with an NFC card" loading="lazy" /><span>THE BLINQ WAY</span></div>
              <div className="cdm-contrast-card__body"><h3>One card, always current.</h3><ul><li>One profile you can update anytime.</li><li>Share by WhatsApp, QR or link.</li><li>Multi-language support built in.</li><li>Free to create, no printer or reorder.</li></ul><b>LIVE · SHAREABLE · READY WHEN YOU ARE</b></div>
            </article>
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section className="cdm-use-cases cdm-section">
        <div className="cdm-wrap">
          <div className="cdm-section-heading cdm-section-heading--center cdm-reveal">
            <Eyebrow>WHERE IT FITS</Eyebrow>
            <h2>Where you'll use your<br /><em>digital visiting card.</em></h2>
            <p>One profile works from networking events to the shop counter, however you meet people.</p>
          </div>
          <div className="cdm-use-grid">
            {useCases.map((item) => (
              <article className="cdm-use-card cdm-reveal" key={item.number}>
                <div className="cdm-use-card__image"><img src={item.image} alt={item.title} loading="lazy" /><span>{item.tag}</span><b>{item.number}</b></div>
                <div className="cdm-use-card__body"><h3>{item.title}</h3><p>{item.text}</p><ul>{item.bullets.map((bullet) => <li key={bullet}><Check size={13} />{bullet}</li>)}</ul></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FREE PROFILE INCLUSIONS */}
      <section className="cdm-included cdm-section">
        <div className="cdm-wrap">
          <div className="cdm-section-heading cdm-section-heading--split cdm-reveal">
            <div><Eyebrow>EVERYTHING INCLUDED</Eyebrow><h2>Your free digital profile.<br /><em>More than a contact card.</em></h2></div>
            <p>Your digital profile includes everything below, with no setup or design fees. A physical NFC card is an optional one-time purchase.</p>
          </div>
          <div className="cdm-included__grid">
            {included.map((item) => {
              const Icon = item.icon;
              return <article className="cdm-included-card cdm-reveal" key={item.number}><div><span>{item.number}</span><Icon size={21} strokeWidth={1.6} /></div><h3>{item.title}</h3><p>{item.text}</p></article>;
            })}
          </div>
        </div>
      </section>

      {/* EARLY TRACTION */}
      <EarlyTraction />

      {/* WHY BLINQ */}
      <WhyBlinq />

      {/* FAQ */}
      <FAQSection />

      {/* GUIDES */}
      <section className="cdm-guides cdm-section" id="guides">
        <div className="cdm-wrap">
          <div className="cdm-section-heading cdm-section-heading--split cdm-reveal">
            <div><Eyebrow>LEARN AS YOU BUILD</Eyebrow><h2>Guides for making<br /><em>your card.</em></h2></div>
            <p>Step-by-step setup, faster drafting and a clearer picture of what the free plan includes.</p>
          </div>
          <div className="cdm-guide-grid">
            {guides.map((guide) => (
              <Link to={guide.href} className="cdm-guide-card cdm-reveal" key={guide.number}>
                <div className="cdm-guide-card__top"><span>{guide.category}</span><BookOpen size={18} /></div>
                <span className="cdm-guide-card__number">{guide.number}</span>
                <h3>{guide.title}</h3>
                <p>{guide.text}</p>
                <div className="cdm-guide-card__foot"><span>{guide.date} · {guide.read}</span><ArrowUpRight size={17} /></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLORE MORE */}
      <section className="cdm-explore">
        <div className="cdm-wrap">
          <div className="cdm-explore__heading"><Eyebrow>KEEP EXPLORING</Eyebrow><h2>Explore more.</h2></div>
          <div className="cdm-explore__links">
            {exploreLinks.map((item) => <Link to={item.href} key={item.href}>{item.label}<ArrowUpRight size={14} /></Link>)}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="cdm-final-cta">
        <div className="cdm-final-cta__copy">
          <Eyebrow light>READY WHEN YOU ARE</Eyebrow>
          <h2>Make your visiting card online.<br /><em>Start free. Share today.</em></h2>
          <p>Build a free profile now and share it in your next conversation. No app to install, with multi-language support and an optional NFC card whenever you're ready.</p>
          <div className="cdm-final-cta__actions"><Link to="/signup" className="cdm-btn cdm-btn--light">Create free profile <ArrowRight size={16} /></Link><Link to="/products" className="cdm-btn cdm-btn--outline-light">Explore NFC cards <ArrowUpRight size={15} /></Link></div>
          <div className="cdm-final-cta__note"><span>FREE TO START</span><i /> <span>NO APP NEEDED</span><i /> <span>MADE FOR INDIA</span></div>
        </div>
        <div className="cdm-final-cta__visual"><img src={images.hero} alt="A digital profile open on a smartphone" loading="lazy" /><span><QrCode size={17} /> A profile that travels with you.</span></div>
      </section>
    </main>
  );
}
