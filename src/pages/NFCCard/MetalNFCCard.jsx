import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronDown,
  Clock3,
  CreditCard,
  Globe,
  Leaf,
  Mail,
  Nfc,
  Package,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Truck,
  UserRound,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./MetalNfcCard.css";

const ASSET = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const storyMoments = [
  {
    number: "01",
    title: "First meeting",
    text: "A new client, a good conversation, and ten minutes left on the clock.",
    image: `${ASSET}1792656503460-golden-hour-profiletap-caf-meeting.webp`,
    alt: "Two professionals meeting over coffee at an office table",
  },
  {
    number: "02",
    title: "The handover",
    text: "You slide the engraved steel across the table. They pick it up and pause at the weight.",
    image: `${ASSET}1792656524132-profiletap-networking-moment-1-.webp`,
    alt: "A professional holding a black metal NFC card",
  },
  {
    number: "03",
    title: "One tap",
    text: "They hold it to their phone, your profile opens, and they press Save contact before the bill arrives.",
    image: `${ASSET}1792656542467-profiletap-caf-contact-exchange-1-.webp`,
    alt: "A metal NFC card being tapped on a phone to open a digital profile",
  },
  {
    number: "04",
    title: "Still connected",
    text: "Months later your number changes. You edit the profile once, and the card in their wallet still reaches you.",
    image: `${ASSET}1792656550258-rainy-office-call-with-contactless-card.webp`,
    alt: "A professional at a desk with a metal NFC card beside her phone",
  },
];

const customerLogos = [
  { name: "Axis Bank", src: `${ASSET}1792668186767-logo-7artboard-30.png` },
  { name: "ChessMates", src: `${ASSET}1792668187145-logo-7artboard-40.png` },
  { name: "House of Pras", src: `${ASSET}1792668187213-logo-7artboard-60.png` },
  { name: "Media Barn", src: `${ASSET}1792668187280-logo-7artboard-20.png` },
  { name: "United Registrar of Systems", src: `${ASSET}1792668187361-logo-3artboard-100.png` },
  { name: "Dream Design Infra", src: `${ASSET}1792668187444-logo-3artboard-90.png` },
  { name: "Gee Carbons", src: `${ASSET}1792668187514-logo-3artboard-80.png` },
  { name: "Learning Labs & Studio", src: `${ASSET}1792668187630-learning-labsartboard-10.png` },
  { name: "C99 Media", src: `${ASSET}1792668187729-c99artboard-10.png` },
];

const reviews = [
  {
    quote: "Went with black. The engraving is sharp and the card has real weight to it. In client meetings people usually turn it over once before tapping, and my contact is saved before we get to the agenda.",
    person: "Rahul Mehta",
    role: "Chartered accountant · Mumbai",
  },
  {
    quote: "I changed my number two months after ordering. Edited the profile from my phone and kept using the same card. With paper cards that would have meant another box.",
    person: "Sneha Kulkarni",
    role: "Insurance advisor · Pune",
  },
  {
    quote: "Gold finish looks good and the tap works fine. Older clients mostly scan the QR instead of tapping, which opens the same page.",
    person: "Ankit Agarwal",
    role: "Wedding planner · Jaipur",
  },
  {
    quote: "Silver suits our office. The Exchange button is the part I did not expect to use, but at expos half the people send their details back to me from my own profile.",
    person: "Hardik Patel",
    role: "Sales manager · Ahmedabad",
  },
  {
    quote: "Paper cards kept running out halfway through site visits. Now I carry one metal card and buyers save my number and our project page from the same tap.",
    person: "Nikhil Sawant",
    role: "Real estate consultant · Thane",
  },
  {
    quote: "Card looks premium, no doubt. The tap did nothing on a colleague's older Android because NFC was switched off, so he scanned the QR on the back. Worth telling people the QR is there before they give up.",
    person: "Kavya Rao",
    role: "Architect · Bengaluru",
  },
  {
    quote: "Ordered black for me and silver for my partner. Our logo came out clean on both, and after a few months in the wallet mine still looks new apart from light marks on the edges.",
    person: "Anjali Menon",
    role: "Interior design studio · Kochi",
  },
  {
    quote: "Our logo has fine lines and I was worried it would blur, but the engraving is crisp. Only wish the box came with a sleeve so it does not scratch the other cards in my wallet.",
    person: "Jignesh Shah",
    role: "Jewellery store owner · Surat",
  },
];

const howItWorks = [
  {
    number: "01",
    title: "Select your finish",
    text: "Choose black, silver, gold or rose gold. Every card is custom engraved with your name and logo.",
    image: `${ASSET}1794896490332-illustration-how-the-team-pack-worksartboard-60.svg`,
    alt: "Metal card finish selection illustration",
  },
  {
    number: "02",
    title: "Set up your profile",
    text: "Add your number, WhatsApp, social links and photo from your account. Change any of it later without touching the card.",
    image: `${ASSET}1794896548525-illustration-how-the-team-pack-worksartboard-50.svg`,
    alt: "Digital profile setup illustration",
  },
  {
    number: "03",
    title: "Tap or scan to share",
    text: "Hold the metal card to someone's phone, or let them scan its QR code. They can save your contact in one tap.",
    image: `${ASSET}1793772483057-how-your-custom-card-is-madeartboard-40.svg`,
    alt: "Tap or scan to share an NFC profile illustration",
  },
];

const materialOptions = [
  {
    name: "Metal",
    note: "Engraved steel · premium weight",
    front: `${ASSET}1792056908846-card-metal-front.jpg`,
    back: `${ASSET}1792056915241-card-metal-back.jpg`,
    description: "Choose metal for the feel of 0.8mm stainless steel and laser engraving that is cut into the surface.",
    featured: true,
  },
  {
    name: "PVC",
    note: "Printed finish · lightweight",
    front: `${ASSET}1792056862455-card-pvc-front.jpg`,
    back: `${ASSET}1792056874436-card-pvc-back.jpg`,
    description: "Choose PVC for a lighter card and a full-colour printed design at a lower price.",
  },
  {
    name: "Wood",
    note: "Natural grain · engraved finish",
    front: `${ASSET}1792056891947-card-wood-front.jpg`,
    back: `${ASSET}1792056898962-card-wood-back.jpg`,
    description: "Choose wood for a distinctive natural grain with an engraved look and feel.",
  },
];

const cardBenefits = [
  {
    title: "Tap to Share",
    text: "A tap from an NFC phone opens your profile in a second, with your card still in their hand.",
    image: `${ASSET}1794380988677-tap-to-share.webp`,
  },
  {
    title: "QR as a Backup",
    text: "The QR code on your card opens the same profile on phones without NFC.",
    image: `${ASSET}1794376562689-qr-as-a-backup.png`,
  },
  {
    title: "Your Brand on the Profile Too",
    text: "Match the profile theme to the colours on your card.",
    image: `${ASSET}1794376460705-your-brand-on-the-profile-too.png`,
  },
  {
    title: "Save Contact and Exchange",
    text: "New contacts save you in one tap and can share their own details back.",
    image: `${ASSET}1794391569997-save-contact-.webp`,
  },
  {
    title: "Email Signature Link",
    text: "Add your profile link to your email signature, so every email opens the same profile as your card.",
    image: `${ASSET}1794378519245-metal-nfc-card-features-image-4-1-.png`,
  },
  {
    title: "Capture Leads, Track Taps",
    text: "An enquiry form turns a tap into a follow-up, and your account shows how many times your card has been tapped.",
    image: `${ASSET}1794376534680-tap-count-included.png`,
  },
  {
    title: "Update Anytime",
    text: "Your card stays the same while the profile behind it changes as often as you need.",
    image: `${ASSET}1794377061904-metal-nfc-card-features-image-1.png`,
  },
  {
    title: "High-Quality Material",
    text: "Made from durable PVC, metal or real wood, so your card keeps its look and shape through daily use.",
    image: `${ASSET}1792056908846-card-metal-front.jpg`,
  },
  {
    title: "Eco-Friendly",
    text: "One card replaces box after box of paper visiting cards. When your number or role changes, you edit the profile instead of reprinting.",
    image: `${ASSET}1794393979641-eco-1-.webp`,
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

const faqs = [
  {
    question: "What is the metal NFC card price in India?",
    answer: "It depends on the finish. Black is the lowest price, and gold and rose gold are the highest; the buy box shows the current figure for each. Whichever you pick, it is one payment that includes seven years of Pro, with no monthly fee. The metal visiting card price covers the engraving, the chip, the QR code and Pro on your profile.",
  },
  {
    question: "Where can I buy a metal NFC card in India online?",
    answer: "Choose black, silver, gold or rose gold from the product options and pay once. We engrave the card and ship it across India. It usually ships within 3 to 7 days after the design is approved.",
  },
  {
    question: "How does a premium NFC business card actually work?",
    answer: "A small NFC chip inside the card holds a link to your Blinq profile. An NFC phone held close reads the link and opens the profile in its browser, and other phones scan the QR code. There is no battery and no app. The card simply points to a page you control and can edit.",
  },
  {
    question: "Why do black, silver and gold metal NFC cards cost different prices?",
    answer: "Only the finish differs. The steel, chip, QR code and profile features are the same on all four, so the gap comes from the colour coating alone, and every colour is a one-time payment. Gold and rose gold sit at the top of the range; check that a gold finish is on steel, not coated plastic.",
  },
  {
    question: "Is the metal card durable?",
    answer: "Yes. It is a 0.8mm steel card with engraving cut into the surface, so it handles years of daily use. Keep it apart from keys and coins to avoid scratches. It is bank-card sized at 85.6 × 54 mm. Take it out of a metal holder before tapping, because surrounding metal can block the chip. Holders are not included.",
  },
  {
    question: "Do you offer custom or customized metal cards?",
    answer: "Yes. Each customized metal card is engraved with the name, designation and logo you send us. To change contact details later, edit your profile; the engraving stays as ordered. For a full-colour printed design with your logo, explore our PVC NFC Business Card.",
  },
  {
    question: "Does the black coating affect the tap?",
    answer: "No. The chip sits inside the card under the black finish, so it reads the same as silver or gold. The steel thickness is 0.8mm across the metal finishes.",
  },
  {
    question: "Silver or gold: which suits a formal setting?",
    answer: "Silver works in almost any office, which makes it a safe choice for client meetings. Gold suits people who want the card noticed. Both carry the identical chip and QR code, so the colour only changes how the card looks on the table.",
  },
  {
    question: "Is there a monthly subscription?",
    answer: "No. You pay once for the metal NFC business card, and it includes seven years of Pro, followed by the free plan. There is no monthly fee for the card.",
  },
  {
    question: "What should I check before buying a metal card?",
    answer: "Check three things: the steel thickness, whether a phone without NFC can still open it, and whether the profile has a monthly fee. This card uses 0.8mm stainless steel, includes a printed QR code, and has a one-time payment with seven years of Pro included.",
  },
  {
    question: "Can I order metal cards for my whole team?",
    answer: "Yes. The Metal NFC Business Card Team Pack includes five cards in one colour, and larger companies can request a bulk quote. Each card is engraved with one person's name and linked to that person's own profile.",
  },
  {
    question: "Metal or PVC: which should I choose?",
    answer: "Both open your profile with a tap or a scan. Pick metal for weight and engraving, or PVC if a lower price and a full-colour printed design matter more. The chip and QR experience are the same.",
  },
  {
    question: "How do I activate my metal NFC card after it arrives?",
    answer: "There is nothing to activate. The metal card is linked to your Blinq profile before it ships, so a tap opens your page from the first day. Log in, check your name, number, WhatsApp and links, then tap the card on a friend's phone once to confirm. Profile edits show on the card from then on, with no re-engraving.",
  },
];

const relatedProducts = [
  {
    name: "Metal NFC Business Card Team Pack (5 Cards)",
    price: "₹7,999",
    original: "₹9,495",
    saving: "Save ₹1,496",
    image: `${ASSET}1792056908846-card-metal-front.jpg`,
    link: "/products/metal-nfc-business-card-team-pack",
    label: "For teams",
  },
  {
    name: "Wooden NFC Business Card",
    price: "₹1,299",
    original: "₹1,899",
    saving: "Save ₹600",
    image: `${ASSET}1792056891947-card-wood-front.jpg`,
    link: "/products/wooden-nfc-business-card",
    label: "Natural finish",
  },
  {
    name: "Blinq NFC Business Card",
    price: "₹599",
    original: "₹849",
    saving: "Save ₹250",
    image: `${ASSET}1792056862455-card-pvc-front.jpg`,
    link: "/products/pvc-nfc-business-card",
    label: "Everyday choice",
  },
];

function useScrollReveal() {
  const rootRef = useRef(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const nodes = root.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return rootRef;
}

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="rp-metal-compare-check">✓</span>;
  if (value === "partial") return <span className="rp-metal-compare-partial">Partially</span>;
  return <span className="rp-metal-compare-cross">×</span>;
}

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element || !("IntersectionObserver" in window)) {
      setStarted(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setStarted(true);
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(element);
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
    <section className={`rp-metal-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="rp-metal-container rp-metal-traction__inner">
        <div className="rp-metal-traction__heading">
          <span className="rp-metal-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="rp-metal-traction__stats">
          {milestones.map((item) => {
            const Icon = item.icon;
            return (
              <article className="rp-metal-traction__item" key={item.label}>
                <span className="rp-metal-traction__icon"><Icon size={21} strokeWidth={1.8} /></span>
                <strong>{item.value}</strong>
                <h3>{item.label}</h3>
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
  return (
    <section className="rp-metal-why">
      <div className="rp-metal-container">
        <div className="rp-metal-why__heading" data-reveal>
          <span className="rp-metal-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>More than a paper card or a link page: Blinq is an NFC digital identity platform for India's small businesses, professionals and families.</p>
        </div>
        <div className="rp-metal-compare-wrap" data-reveal>
          <table className="rp-metal-compare">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="is-featured"><span className="rp-metal-compare-brand">◉ Blinq</span><small>All-in-One</small></th>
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
                    <td className={index === 0 ? "is-featured" : ""} key={`${feature.name}-${index}`}>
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

export default function MetalNfcCard() {
  const pageRef = useScrollReveal();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      <SEO
        title="Metal NFC Business Card | Blinq"
        description="A custom 0.8mm stainless steel NFC business card with laser engraving, NFC tap, QR sharing and an editable digital profile."
        path="/products/metal-nfc-business-card"
        image={`${ASSET}1792056908846-card-metal-front.jpg`}
      />
      <main className="rp-metal-page" ref={pageRef}>
        {/* DESCRIPTION + SPECIFICATIONS — PRODUCT HERO INTENTIONALLY OMITTED */}
        <section className="rp-metal-intro">
          <div className="rp-metal-container rp-metal-intro__grid">
            <div className="rp-metal-intro__copy" data-reveal>
              <span className="rp-metal-eyebrow"><span className="rp-metal-dot" /> THE DETAILS</span>
              <h2>Made to be handed over.<br /><em>Built to be remembered.</em></h2>
              <p className="rp-metal-lead">This metal NFC card is made from 0.8mm stainless steel and laser-engraved with your name and logo. Hand it over as your metal visiting card, and your profile reaches their phone through a tap or the QR code, with nothing to install.</p>
              <ul className="rp-metal-check-list">
                <li><Check size={16} /> Steel card in black, silver or gold</li>
                <li><Check size={16} /> Custom metal card that holds up to daily handling</li>
                <li><Check size={16} /> NFC tap or QR scan on almost every smartphone</li>
                <li><Check size={16} /> Update your profile anytime; every tap opens your latest details</li>
                <li><Check size={16} /> Pay once, with 7 years of Blinq Pro included</li>
              </ul>
            </div>
            <div className="rp-metal-spec-card" data-reveal>
              <div className="rp-metal-spec-card__top">
                <span className="rp-metal-eyebrow">PRODUCT SPECIFICATIONS</span>
                <span className="rp-metal-spec-card__mark"><Nfc size={19} /></span>
              </div>
              <dl>
                <div><dt>Material</dt><dd>0.8mm stainless steel</dd></div>
                <div><dt>Colours</dt><dd>Black, silver or gold</dd></div>
                <div><dt>Size</dt><dd>3.5 × 2 inch</dd></div>
                <div><dt>Technology</dt><dd>Embedded NFC chip + printed QR code</dd></div>
                <div><dt>Personalisation</dt><dd>Laser-engraved name and logo</dd></div>
                <div><dt>Profile updates</dt><dd>Unlimited, real-time edits</dd></div>
                <div><dt>Privacy</dt><dd>You choose what is shared; hide or update details anytime</dd></div>
                <div><dt>Analytics</dt><dd>Tap count</dd></div>
                <div><dt>Power</dt><dd>No battery or charging needed</dd></div>
                <div><dt>Care</dt><dd>Wipe with a soft cloth; keep away from keys and coins</dd></div>
              </dl>
              <p className="rp-metal-spec-card__foot"><ShieldCheck size={15} /> Secure, simple and ready for everyday use.</p>
            </div>
          </div>
        </section>

        {/* WHAT'S INCLUDED */}
        <section className="rp-metal-included">
          <div className="rp-metal-container rp-metal-included__grid">
            <div className="rp-metal-included__visual" data-reveal>
              <img src={`${ASSET}1792056915241-card-metal-back.jpg`} alt="Back of a metal NFC business card showing its printed QR code" loading="lazy" />
              <span className="rp-metal-included__stamp"><Nfc size={18} /> TAP + SCAN</span>
            </div>
            <div className="rp-metal-included__copy" data-reveal>
              <span className="rp-metal-eyebrow">IN THE BOX</span>
              <h2>Everything you need.<br /><em>Nothing extra to install.</em></h2>
              <p className="rp-metal-muted">Your card arrives engraved, linked and ready to connect.</p>
              <div className="rp-metal-included__rows">
                <div><span>01</span><div><b>1 × metal NFC card</b><small>Engraved with your details and linked to your Blinq profile.</small></div><Check size={17} /></div>
                <div><span>02</span><div><b>Printed QR code</b><small>A reliable fallback for phones that do not use NFC.</small></div><Check size={17} /></div>
                <div><span>03</span><div><b>Your Blinq profile</b><small>Includes 7 years of Blinq Pro.</small></div><Check size={17} /></div>
              </div>
            </div>
          </div>
        </section>

        {/* COMPATIBILITY */}
        <section className="rp-metal-compatibility">
          <div className="rp-metal-container">
            <div className="rp-metal-section-heading" data-reveal>
              <span className="rp-metal-eyebrow">MADE FOR REAL PHONES</span>
              <h2>Two ways in.<br /><em>Almost every phone works.</em></h2>
              <p>Newer phones read the NFC chip. Others can scan the printed QR code. The person you meet installs nothing either way.</p>
            </div>
            <div className="rp-metal-compat-grid">
              <article className="rp-metal-compat-card" data-reveal>
                <span className="rp-metal-compat-card__icon"><Smartphone size={23} /></span>
                <span className="rp-metal-compat-card__number">01</span>
                <h3>iPhone</h3>
                <p>iPhone XS and later read NFC from the lock screen with nothing to enable.</p>
                <small>Tap to open</small>
              </article>
              <article className="rp-metal-compat-card" data-reveal>
                <span className="rp-metal-compat-card__icon"><Wifi size={23} /></span>
                <span className="rp-metal-compat-card__number">02</span>
                <h3>Android</h3>
                <p>Most mid-range and premium phones read NFC. It may need switching on once in settings.</p>
                <small>Tap to open</small>
              </article>
              <article className="rp-metal-compat-card rp-metal-compat-card--dark" data-reveal>
                <span className="rp-metal-compat-card__icon"><QrCode size={23} /></span>
                <span className="rp-metal-compat-card__number">03</span>
                <h3>Phones without NFC</h3>
                <p>The camera scans the printed QR code, which opens the same profile in the browser.</p>
                <small>Scan to open</small>
              </article>
            </div>
          </div>
        </section>

        {/* SETUP */}
        <section className="rp-metal-setup">
          <div className="rp-metal-container rp-metal-setup__grid">
            <div className="rp-metal-setup__heading" data-reveal>
              <span className="rp-metal-eyebrow">FROM ORDER TO FIRST TAP</span>
              <h2>Personalised for you.<br /><em>Prepared before dispatch.</em></h2>
              <p>We engrave the card and link it to your profile before it leaves us. You can keep editing the profile whenever you need.</p>
            </div>
            <div className="rp-metal-setup__steps">
              {[
                ["01", "Place your order", "Choose black, silver, gold or rose gold."],
                ["02", "Send your details", "Share the name, designation and logo you want engraved."],
                ["03", "We prepare your card", "We engrave the card and link it to your profile before dispatch."],
                ["04", "Build and update", "Build or edit your profile from your Blinq account whenever you like."],
              ].map(([number, title, text]) => (
                <article className="rp-metal-setup-step" key={number} data-reveal>
                  <span>{number}</span><div><h3>{title}</h3><p>{text}</p></div><ArrowUpRight size={17} />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SHIPPING + BULK */}
        <section className="rp-metal-shipping">
          <div className="rp-metal-container rp-metal-shipping__inner" data-reveal>
            <div className="rp-metal-shipping__icon"><Truck size={25} /></div>
            <div className="rp-metal-shipping__copy">
              <span className="rp-metal-eyebrow">SHIPPING, DELIVERY & BULK ORDERS</span>
              <h2>One card or the whole team.<br /><em>We'll prepare each one.</em></h2>
              <p>Orders are prepaid and ship across India. Each card is engraved to order and delivered in 3 to 7 days after the design is approved.</p>
              <p>For team and bulk orders, several cards can share one engraving layout, each with its own name and profile, billed on a single prepaid order. Send the count and list of names for a quote.</p>
              <Link to="/contact" className="rp-metal-text-link">Discuss a team order <ArrowRight size={16} /></Link>
            </div>
            <div className="rp-metal-shipping__aside">
              <div><strong>3–7</strong><span>days after design approval</span></div>
              <div><strong>India</strong><span>prepaid shipping nationwide</span></div>
              <div><strong>Bulk</strong><span>one order, individual profiles</span></div>
            </div>
          </div>
        </section>

        {/* STORY — ONE HANDSHAKE */}
        <section className="rp-metal-story">
          <div className="rp-metal-container">
            <div className="rp-metal-section-heading rp-metal-section-heading--center" data-reveal>
              <span className="rp-metal-eyebrow">A SMALL MOMENT THAT STAYS WITH THEM</span>
              <h2>One Handshake.<br /><em>One Saved Contact.</em></h2>
              <p>A business introduction should not end when the meeting does. Give every connection a simple way to find you again.</p>
            </div>
            <div className="rp-metal-story-grid">
              {storyMoments.map((moment, index) => (
                <article className={`rp-metal-story-card rp-metal-story-card--${index + 1}`} key={moment.number} data-reveal>
                  <div className="rp-metal-story-card__image"><img src={moment.image} alt={moment.alt} loading="lazy" /></div>
                  <div className="rp-metal-story-card__body"><span>{moment.number}</span><div><h3>{moment.title}</h3><p>{moment.text}</p></div></div>
                </article>
              ))}
            </div>
            <p className="rp-metal-story__note"><Nfc size={15} /> Nobody needs an app. NFC phones tap the card; every other phone scans its QR code.</p>
          </div>
        </section>

        {/* REVIEWS */}
        <section className="rp-metal-reviews">
          <div className="rp-metal-container">
            <div className="rp-metal-reviews__heading" data-reveal>
              <div><span className="rp-metal-eyebrow">REAL PEOPLE. REAL INTRODUCTIONS.</span><h2>What Metal Card<br /><em>Owners Say</em></h2><p>Professionals across India on handing over a metal card at work.</p></div>
              <div className="rp-metal-rating"><strong>4.5</strong><span className="rp-metal-stars" aria-label="4.5 out of 5 stars">★★★★★</span><small>Rated 4.5 out of 5 · 8 reviews</small></div>
            </div>
            <div className="rp-metal-review-grid">
              {reviews.map((review, index) => (
                <article className="rp-metal-review-card" key={review.person} data-reveal>
                  <div className="rp-metal-review-card__top"><span className="rp-metal-stars">★★★★★</span><span>0{index + 1}</span></div>
                  <blockquote>“{review.quote}”</blockquote>
                  <div className="rp-metal-review-card__person"><span>{review.person.split(" ").map((part) => part[0]).join("")}</span><div><b>{review.person}</b><small>{review.role}</small></div></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="rp-metal-how">
          <div className="rp-metal-container">
            <div className="rp-metal-section-heading" data-reveal>
              <span className="rp-metal-eyebrow">A SIMPLE THREE-STEP HANDOVER</span>
              <h2>How it <em>Works</em></h2>
              <p>Pick a steel finish, set up the profile your card opens, then hand it over. A tap or a scan opens your page in the browser, with nothing to install on either phone.</p>
            </div>
            <div className="rp-metal-how-grid">
              {howItWorks.map((step) => (
                <article className="rp-metal-how-card" key={step.number} data-reveal>
                  <div className="rp-metal-how-card__visual"><span>{step.number}</span><img src={step.image} alt={step.alt} loading="lazy" /></div>
                  <h3>{step.title}</h3><p>{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* MATERIAL COMPARISON */}
        <section className="rp-metal-materials">
          <div className="rp-metal-container">
            <div className="rp-metal-materials__heading" data-reveal>
              <div><span className="rp-metal-eyebrow">SAME CONNECTIVITY. DIFFERENT MATERIALS.</span><h2>Feel the weight.<br /><em>Flip it for the QR code.</em></h2></div>
              <p>A metal NFC business card carries the same chip and back-side QR code as our PVC and wooden cards. What you pay extra for is the 0.8mm steel and an engraving that is cut into the surface, not a different feature set.</p>
            </div>
            <div className="rp-metal-material-grid">
              {materialOptions.map((material) => (
                <article className={`rp-metal-material-card ${material.featured ? "is-featured" : ""}`} key={material.name} data-reveal>
                  <div className="rp-metal-material-card__head"><div><h3>{material.name}</h3><span>{material.note}</span></div>{material.featured && <span className="rp-metal-material-card__badge">THIS CARD</span>}</div>
                  <div className="rp-metal-material-card__images"><figure><img src={material.front} alt={`${material.name} NFC card front`} loading="lazy" /><figcaption>FRONT</figcaption></figure><figure><img src={material.back} alt={`${material.name} NFC card back with QR code`} loading="lazy" /><figcaption>BACK · QR</figcaption></figure></div>
                  <p>{material.description}</p>
                </article>
              ))}
            </div>
            <div className="rp-metal-materials__foot"><span><Nfc size={15} /> Same NFC + QR experience across all three.</span><Link to="/products">Explore all cards <ArrowUpRight size={15} /></Link></div>
          </div>
        </section>

        {/* WHAT THE CARD DOES */}
        <section className="rp-metal-benefits">
          <div className="rp-metal-container">
            <div className="rp-metal-section-heading rp-metal-section-heading--center" data-reveal>
              <span className="rp-metal-eyebrow">ONE CARD. MORE WAYS TO CONNECT.</span>
              <h2>What Your NFC Business Card <em>Does</em></h2>
              <p>One tap or scan opens your live profile, with seven years of Pro included.</p>
            </div>
            <div className="rp-metal-benefit-grid">
              {cardBenefits.map((benefit, index) => (
                <article className="rp-metal-benefit-card" key={benefit.title} data-reveal>
                  <div className="rp-metal-benefit-card__image"><img src={benefit.image} alt={benefit.title} loading="lazy" /></div>
                  <div className="rp-metal-benefit-card__body"><span>0{index + 1}</span><h3>{benefit.title}</h3><p>{benefit.text}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* EARLY TRACTION */}
        <EarlyTraction />

        {/* WHY BLINQ — SAME COMPARISON CONTENT AS HOMEPAGE */}
        <WhyBlinq />

        {/* FAQS */}
        <section className="rp-metal-faq">
          <div className="rp-metal-container rp-metal-faq__grid">
            <div className="rp-metal-faq__heading" data-reveal>
              <span className="rp-metal-eyebrow">NEED TO KNOW MORE?</span>
              <h2>Metal NFC Card<br /><em>FAQs</em></h2>
              <p>Details on finishes, NFC compatibility, custom engraving, delivery and everyday use.</p>
              <div className="rp-metal-faq__aside"><Nfc size={22} /><span>Tap or scan.<br />No app required.</span></div>
            </div>
            <div className="rp-metal-faq__list" data-reveal>
              {faqs.map((faq, index) => (
                <details className="rp-metal-faq__item" key={faq.question} open={openFaq === index}>
                  <summary onClick={(event) => { event.preventDefault(); setOpenFaq(openFaq === index ? -1 : index); }}>
                    <span className="rp-metal-faq__number">{String(index + 1).padStart(2, "0")}</span><span>{faq.question}</span><span className="faq-toggle-icon" aria-hidden="true" />
                  </summary>
                  {openFaq === index && <div className="rp-metal-faq__answer">{faq.answer}</div>}
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* RELATED PRODUCTS */}
        <section className="rp-metal-related">
          <div className="rp-metal-container">
            <div className="rp-metal-related__heading" data-reveal>
              <div><span className="rp-metal-eyebrow">KEEP EXPLORING</span><h2>You May Also <em>Like</em></h2></div>
              <Link to="/products" className="rp-metal-text-link">View all products <ArrowUpRight size={15} /></Link>
            </div>
            <div className="rp-metal-related-grid">
              {relatedProducts.map((product) => (
                <article className="rp-metal-related-card" key={product.name} data-reveal>
                  <Link to={product.link} className="rp-metal-related-card__image"><img src={product.image} alt={product.name} loading="lazy" /><span>{product.label}</span></Link>
                  <div className="rp-metal-related-card__body"><h3><Link to={product.link}>{product.name}</Link></h3><div className="rp-metal-related-card__price"><strong>{product.price}</strong><del>{product.original}</del></div><small>{product.saving}</small><Link to={product.link} className="rp-metal-related-card__link">Explore product <ArrowRight size={15} /></Link></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="rp-metal-final-cta">
          <div className="rp-metal-container rp-metal-final-cta__inner">
            <div className="rp-metal-final-cta__copy" data-reveal>
              <span className="rp-metal-eyebrow">ENGRAVED TO ORDER · READY TO CONNECT</span>
              <h2>Hand over<br /><em>engraved steel.</em></h2>
              <p>An NFC metal card with your name on it and a live profile behind it. Pay once, and seven years of Pro come with it.</p>
              <div className="rp-metal-final-cta__actions"><Link to="/products/metal-nfc-business-card" className="rp-metal-button rp-metal-button--light">Choose your finish <ArrowRight size={16} /></Link><Link to="/signup" className="rp-metal-button rp-metal-button--outline">Create your free profile</Link></div>
              <div className="rp-metal-final-cta__note"><span>Engraved to order</span><i /> <span>7 years of Pro</span><i /> <span>No monthly fee</span><i /> <span>3–7 day delivery after design approval</span></div>
            </div>
            <div className="rp-metal-final-cta__visual" data-reveal>
              <img src={`${ASSET}1792056908846-card-metal-front.jpg`} alt="Custom engraved black metal NFC business card" loading="lazy" />
              <div className="rp-metal-final-cta__back"><img src={`${ASSET}1792056915241-card-metal-back.jpg`} alt="Metal NFC business card QR side" loading="lazy" /></div>
              <span className="rp-metal-final-cta__seal"><Nfc size={18} /> BLINQ METAL</span>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
