import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CreditCard,
  Nfc,
  Package,
  QrCode,
  ShieldCheck,
  Smartphone,
  Truck,
  UserRound,
  Wifi,
  Zap,
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./PVCNFCBusinessCard.css";

const ASSET = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const storyMoments = [
  {
    number: "01",
    title: "Running out again",
    text: "Aditi, a freelance photographer, keeps running out of paper visiting cards at weddings. The ones left in her bag still show her old number.",
    image: `${ASSET}1793175506884-wedding-notes-beneath-marigold-lights.webp`,
    alt: "A freelance photographer at a wedding checking her remaining paper visiting cards",
  },
  {
    number: "02",
    title: "One card instead",
    text: "She switches to a white PVC card. Her portfolio, WhatsApp and Instagram live behind one profile, while the card stays in her wallet.",
    image: `${ASSET}1793175516739-photographer-s-workspace-reimagined.webp`,
    alt: "White PVC NFC business card beside a phone showing a photographer profile",
  },
  {
    number: "03",
    title: "At the next wedding",
    text: "The bride's cousin asks for her details. Aditi holds out the card, the cousin taps it, views her portfolio and saves her contact on the spot.",
    image: `${ASSET}1793175774473-festive-profiletap-phone-exchange.webp`,
    alt: "A wedding guest tapping a PVC NFC card on her phone",
  },
  {
    number: "04",
    title: "A week later",
    text: "Aditi adds the new wedding album from her phone and checks how often her profile was opened. The card in her wallet stays exactly the same.",
    image: `${ASSET}1793175784172-creative-moment-in-a-cozy-caf-.webp`,
    alt: "Photographer reviewing her digital profile at a café with the PVC card on the table",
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
    quote: "Sits on the reception desk. Clients tap it while paying, no reminder needed.",
    person: "Priya Sabnis",
    role: "Salon owner · Pune",
  },
  {
    quote: "We went with white because our clinic logo is teal and it looked washed out on dark samples. On the white card the colour came out exactly as our signage. Receptionist hands it over after billing and most patients tap it before they reach the lift.",
    person: "Dr. Anand Iyer",
    role: "Dental clinic · Coimbatore",
  },
  {
    quote: "Keep one in every bill folder. Older customers use the QR instead of tapping, which is fine, it opens the same page. Setup took me about ten minutes including finding our review link.",
    person: "Rohit Bhandari",
    role: "Cafe owner · Indore",
  },
  {
    quote: "GST invoice came through in the shop's name, which my accountant needed. Card itself feels sturdier than the plastic loyalty cards we print.",
    person: "Meenakshi Raghavan",
    role: "Boutique owner · Chennai",
  },
  {
    quote: "Card works properly, no complaints there. Delivery took longer than I expected and nobody told me production only starts after artwork approval. Also it keeps sliding on my counter, a small stand should come with it or at least be offered.",
    person: "Sandeep Kulkarni",
    role: "Car detailing studio · Nashik",
  },
  {
    quote: "Our review collection used to be me asking members at renewal time and forgetting half of them. Now the card sits at the front desk with our logo on white and people pick it up themselves while waiting. Shifted our second branch to the same setup last month.",
    person: "Farhan Qureshi",
    role: "Gym owner · Hyderabad",
  },
  {
    quote: "We put one in the takeaway bags for big orders. Works well, though I wish I had ordered more than two to start with.",
    person: "Kavita Deshmukh",
    role: "Bakery owner · Nagpur",
  },
  {
    quote: "Changed our shop address last year and reprinting everything was a headache. Here I edited the link once and the card kept working. White finish also stays visible on a dark counter, which was the main reason I picked it over black.",
    person: "Vikram Sethi",
    role: "Mobile accessories shop · Ludhiana",
  },
];

const howItWorks = [
  {
    number: "01",
    title: "Select your product",
    text: "Choose the ProfileTap card, tag or standee that fits your style and needs.",
    image: `${ASSET}1794917363379-illustration-how-the-team-pack-works-artboard-100.svg`,
    alt: "Illustration showing how to choose a ProfileTap product",
  },
  {
    number: "02",
    title: "Set up your link",
    text: "Build your ProfileTap profile from your account, or send us the link you want the product to open.",
    image: `${ASSET}1794896548525-illustration-how-the-team-pack-worksartboard-50.svg`,
    alt: "Illustration showing a profile being set up",
  },
  {
    number: "03",
    title: "Tap or scan to share",
    text: "Hold it to someone's phone, or let them scan the QR code. Your page opens in their browser, no app needed.",
    image: `${ASSET}1793772483057-how-your-custom-card-is-madeartboard-40.svg`,
    alt: "Illustration showing a smart card being tapped or scanned",
  },
];

const cardExamples = [
  {
    name: "PVC · Profile",
    image: `${ASSET}1792058924345-profiletap.io_u_pt-demo-vinay-sharma-90-iphone-16-pro-max-.webp`,
    alt: "Profile opened from a PVC NFC card",
    note: "A live profile that can be edited anytime.",
  },
  {
    name: "Wood · Profile",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792061373826-profiletap.io_u_rajat-kapoor-21.webp&w=2560",
    alt: "Digital profile example opened from a wooden NFC card",
    note: "One profile link works across card finishes.",
  },
  {
    name: "Metal · Profile",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792067976595-profiletap.io_u_pt-demo-jatin-seth-38-iphone-16-pro-max-.png&w=2560",
    alt: "Digital profile example opened from a metal NFC card",
    note: "The same browser-based profile experience.",
  },
];

const materialOptions = [
  {
    name: "PVC",
    note: "Printed finish · lightweight",
    front: `${ASSET}1792056862455-card-pvc-front.jpg`,
    back: `${ASSET}1792056874436-card-pvc-back.jpg`,
    description: "A bank-card-sized, 0.76mm PVC card with a pre-printed ProfileTap design in black or white.",
    featured: true,
  },
  {
    name: "Wood",
    note: "Natural grain · engraved finish",
    front: `${ASSET}1792056891947-card-wood-front.jpg`,
    back: `${ASSET}1792056898962-card-wood-back.jpg`,
    description: "A natural-looking alternative for people who prefer a distinctive wood-grain finish.",
  },
  {
    name: "Metal",
    note: "Engraved finish · premium weight",
    front: `${ASSET}1792056908846-card-metal-front.jpg`,
    back: `${ASSET}1792056915241-card-metal-back.jpg`,
    description: "A metal option with an engraved finish and the same NFC plus QR way to share.",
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
    image: `${ASSET}1794393986712-image-5-.png`,
  },
  {
    title: "Eco-Friendly",
    text: "One card replaces box after box of paper visiting cards. When your number or role changes, edit the profile instead of reprinting, so old cards do not end up in the bin.",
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
    question: "What is a PVC visiting card?",
    answer: "A PVC visiting card is printed on plastic instead of paper, at the same size and thickness as a bank card, so it does not bend or soak up water. This ProfileTap PVC visiting card also has an NFC chip and a QR code, so one tap or scan opens your live profile on the other person's phone.",
  },
  {
    question: "Which is the best PVC NFC business card in India with a one-time price?",
    answer: "Look for an NFC chip and a QR code on the same card, a profile you can edit after the card is made, and no monthly fee. This card has all of that, with seven years of Pro included for one payment. It is a smart NFC card for anyone who wants to buy PVC NFC card India-wide without signing up for a subscription.",
  },
  {
    question: "What is the PVC NFC card price in India?",
    answer: "The buy box shows the live figure: white is the lower-priced colour and black costs slightly more. The PVC NFC card price Indian customers pay here is one payment that includes seven years of Pro, so the profile never sends you a monthly bill. Some PVC business card NFC listings charge a yearly fee for the profile, so check before you compare. To buy white PVC NFC card India-wide at the lowest price, choose White.",
  },
  {
    question: "Should I choose a white or a black PVC business card?",
    answer: "Choose by look, because they work identically. A white digital business card feels light and clean in the hand, while a black digital business card looks more formal. The black one also suits people who want a black NFC business card for professionals meeting clients, and a white NFC business card for professionals works just as well in bright, open offices. Choose Black in the buy box to buy black PVC NFC card India-wide.",
  },
  {
    question: "Can my logo and design be printed in full colour on a PVC NFC card?",
    answer: "No. This card comes pre-printed in a ProfileTap design, in black or white. For your own logo and name in full colour, order the Custom NFC Business Card, which our team designs and you approve before printing. Either card can open a profile that carries your logo and brand colours.",
  },
  {
    question: "How long does the print on a PVC NFC card last?",
    answer: "Years of normal wallet use. The design is UV printed onto the PVC, so it does not smudge or peel the way ink on paper can. Sharp keys can scratch it, so give it its own slot. Black and white PVC NFC cards use the same durable material.",
  },
  {
    question: "Is a PVC NFC card waterproof and safe in a wallet?",
    answer: "Yes for everyday use. PVC does not soak up water like paper, so rain or a spilled drink will not ruin it. It is the same size and thickness as a bank card, so it sits safely in any wallet slot.",
  },
  {
    question: "What is an electronic business card?",
    answer: "An electronic business card is a contact card that opens on someone's phone, with your details kept online. This NFC digital business card is a physical version of it: tap or scan the card and your profile opens. In India it is often called an electronic visiting card.",
  },
  {
    question: "What happens if I lose my NFC business card?",
    answer: "Your details stay under your control, because they live on your profile. Log in to hide anything you would rather not show, then order a replacement card for the same profile. Whoever finds the lost card sees only what your profile shows publicly.",
  },
  {
    question: "Do people need an app to open it?",
    answer: "No. The digital business card NFC chip opens your profile in the phone's browser, and the QR code covers phones without NFC. That makes it an easy NFC card for business meetings, events and first introductions.",
  },
  {
    question: "Can I order cards for my whole team?",
    answer: "Yes. Order one card per person and each is encoded to its own profile. For a smart digital business card setup across a company, contact the team for a bulk order.",
  },
  {
    question: "How do I activate my PVC NFC card after it arrives?",
    answer: "There is nothing to activate. The card is written to your ProfileTap profile before it ships, so a tap opens your page from the first day. Log in, check that your name, number, WhatsApp and links are filled in, then tap the card on a friend's phone once to confirm. Any later edit to the profile shows on the card without touching it.",
  },
];

const relatedProducts = [
  {
    name: "Custom NFC Business Card",
    price: "₹899",
    original: "₹1,249",
    saving: "Save ₹350",
    image: `${ASSET}1792056862455-card-pvc-front.jpg`,
    link: "/products/custom-nfc-business-card",
    label: "Your logo, your design",
  },
  {
    name: "Metal NFC Business Card",
    price: "₹1,899",
    original: "₹2,599",
    saving: "Save ₹700",
    image: `${ASSET}1792056908846-card-metal-front.jpg`,
    link: "/products/metal-nfc-business-card",
    label: "Premium finish",
  },
  {
    name: "Wooden NFC Business Card",
    price: "₹1,299",
    original: "₹1,899",
    saving: "Save ₹600",
    image: `${ASSET}1792056891947-card-wood-front.jpg`,
    link: "/products/wooden-nfc-business-card",
    label: "Natural grain",
  },
];

function useScrollReveal() {
  const rootRef = useRef(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return undefined;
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
  if (value === "yes") return <span className="rp-pvc-compare-check">✓</span>;
  if (value === "partial") return <span className="rp-pvc-compare-partial">Partially</span>;
  return <span className="rp-pvc-compare-cross">×</span>;
}

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element || !("IntersectionObserver" in window)) {
      setStarted(true);
      return undefined;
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
        Math.round(1000 * eased),
        Math.round(750 * eased),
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
    <section className={`rp-pvc-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="rp-pvc-container rp-pvc-traction__inner">
        <div className="rp-pvc-traction__heading">
          <span className="rp-pvc-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="rp-pvc-traction__stats">
          {milestones.map((item) => {
            const Icon = item.icon;
            return (
              <article className="rp-pvc-traction__item" key={item.label}>
                <span className="rp-pvc-traction__icon"><Icon size={21} strokeWidth={1.8} /></span>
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
    <section className="rp-pvc-why">
      <div className="rp-pvc-container">
        <div className="rp-pvc-why__heading" data-reveal>
          <span className="rp-pvc-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>More than a paper card or a link page: Blinq is an NFC digital identity platform for India's small businesses, professionals and families.</p>
        </div>
        <div className="rp-pvc-compare-wrap" data-reveal>
          <table className="rp-pvc-compare">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="is-featured"><span className="rp-pvc-compare-brand">◉ Blinq</span><small>All-in-One</small></th>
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
                    <td key={`${feature.name}-${index}`} className={index === 0 ? "is-featured" : ""}>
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

export default function PVCNFCBusinessCard() {
  const pageRef = useScrollReveal();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      <SEO
        title="PVC NFC Business Card | Black or White | Blinq"
        description="A pre-printed 0.76mm PVC NFC business card in black or white. Tap or scan to share your live profile, with 7 years of Pro included and no monthly fee."
        path="/products/pvc-nfc-business-card"
        image={`${ASSET}1792056862455-card-pvc-front.jpg`}
      />
      <main className="rp-pvc-page" ref={pageRef}>
        {/* PRODUCT DESCRIPTION + SPECIFICATIONS — PRODUCT HERO INTENTIONALLY OMITTED */}
        <section className="rp-pvc-intro">
          <div className="rp-pvc-container rp-pvc-intro__grid">
            <div className="rp-pvc-intro__copy" data-reveal>
              <span className="rp-pvc-eyebrow"><span className="rp-pvc-dot" /> THE EVERYDAY SMART CARD</span>
              <h2>From paper cards to a <em>profile that stays current.</em></h2>
              <p className="rp-pvc-lead">The easiest way to go from a paper card to a live digital profile. Tap or scan to share your contact, portfolio and links instantly — the affordable smart card for anyone just getting started.</p>
              <ul className="rp-pvc-check-list">
                <li><Check size={16} /> Durable 0.76mm PVC, pre-printed in black or white</li>
                <li><Check size={16} /> NFC chip + printed QR — tap or scan, no app needed</li>
                <li><Check size={16} /> Update your number, links and portfolio anytime</li>
                <li><Check size={16} /> Real-time analytics to see profile activity</li>
                <li><Check size={16} /> One-time payment, no subscription — 7 years of Pro included</li>
                <li><Check size={16} /> Made for freelancers, students and small businesses</li>
              </ul>
              <div className="rp-pvc-intro__notes">
                <span><ShieldCheck size={15} /> One-time price</span>
                <span><Nfc size={15} /> NFC + QR</span>
                <span><Truck size={15} /> Free shipping across India</span>
              </div>
            </div>
            <div className="rp-pvc-spec-card" data-reveal>
              <div className="rp-pvc-spec-card__top">
                <span className="rp-pvc-eyebrow">PRODUCT SPECIFICATIONS</span>
                <span className="rp-pvc-spec-card__mark"><CreditCard size={21} /></span>
              </div>
              <dl>
                <div><dt>Material</dt><dd>Durable 0.76mm PVC</dd></div>
                <div><dt>Size</dt><dd>3.5 × 2 inch</dd></div>
                <div><dt>Technology</dt><dd>NFC chip + printed QR (dual mode)</dd></div>
                <div><dt>Design</dt><dd>Pre-printed ProfileTap design, black or white</dd></div>
                <div><dt>Profile updates</dt><dd>Unlimited, real-time edits anytime</dd></div>
                <div><dt>Analytics</dt><dd>Tap count</dd></div>
                <div><dt>In the box</dt><dd>1 PVC NFC card + linked ProfileTap profile</dd></div>
              </dl>
              <p className="rp-pvc-spec-card__foot"><Zap size={15} /> No battery. No charging. No app to install.</p>
            </div>
          </div>
        </section>

        {/* WHAT'S INCLUDED */}
        <section className="rp-pvc-included">
          <div className="rp-pvc-container rp-pvc-included__grid">
            <div className="rp-pvc-included__visual" data-reveal>
              <img src={`${ASSET}1792056874436-card-pvc-back.jpg`} alt="Back of the PVC NFC business card with its printed QR code" loading="lazy" />
              <span className="rp-pvc-included__stamp"><QrCode size={17} /> NFC + QR</span>
            </div>
            <div className="rp-pvc-included__copy" data-reveal>
              <span className="rp-pvc-eyebrow">IN THE BOX</span>
              <h2>One card. A complete <em>digital handover.</em></h2>
              <p className="rp-pvc-muted">Buy the card once. Your digital identity layer is included, and you only ever pay more if you choose to.</p>
              <div className="rp-pvc-included__rows">
                <div><span>01</span><div><b>1 × pre-printed PVC NFC card</b><small>Encoded to your ProfileTap profile and ready to use.</small></div><Check size={17} /></div>
                <div><span>02</span><div><b>Printed QR code</b><small>A fallback for phones without NFC or when NFC is switched off.</small></div><Check size={17} /></div>
                <div><span>03</span><div><b>Your linked digital profile</b><small>Edit contact details, business information and links from your account.</small></div><Check size={17} /></div>
              </div>
            </div>
          </div>
        </section>

        {/* COMPATIBILITY */}
        <section className="rp-pvc-compatibility">
          <div className="rp-pvc-container">
            <div className="rp-pvc-section-heading" data-reveal>
              <span className="rp-pvc-eyebrow">MADE FOR REAL PHONES</span>
              <h2>Two ways in.<br /><em>Almost every phone works.</em></h2>
              <p>The card works with NFC on most modern phones. If NFC is unavailable or switched off, the printed QR code opens the same profile.</p>
            </div>
            <div className="rp-pvc-compat-grid">
              <article className="rp-pvc-compat-card" data-reveal>
                <span className="rp-pvc-compat-card__icon"><Smartphone size={23} /></span><span className="rp-pvc-compat-card__number">01</span>
                <h3>iPhone</h3><p>iPhone XS and later read NFC from the lock screen with nothing to enable.</p><small>Tap to open</small>
              </article>
              <article className="rp-pvc-compat-card" data-reveal>
                <span className="rp-pvc-compat-card__icon"><Wifi size={23} /></span><span className="rp-pvc-compat-card__number">02</span>
                <h3>Android</h3><p>Most mid-range and premium phones read NFC. It may need switching on once in settings.</p><small>Tap to open</small>
              </article>
              <article className="rp-pvc-compat-card rp-pvc-compat-card--dark" data-reveal>
                <span className="rp-pvc-compat-card__icon"><QrCode size={23} /></span><span className="rp-pvc-compat-card__number">03</span>
                <h3>Phones without NFC</h3><p>The camera scans the printed QR code, which opens the same profile in the browser.</p><small>Scan to open</small>
              </article>
            </div>
            <p className="rp-pvc-compat-note"><ShieldCheck size={15} /> The person receiving your details does not need an app or a ProfileTap account.</p>
          </div>
        </section>

        {/* SETUP */}
        <section className="rp-pvc-setup">
          <div className="rp-pvc-container rp-pvc-setup__grid">
            <div className="rp-pvc-setup__heading" data-reveal>
              <span className="rp-pvc-eyebrow">SETUP</span>
              <h2>Live digitally in minutes.<br /><em>Card in days.</em></h2>
              <p>Create your ProfileTap profile from your account and add your contact details, business information and links. Choose a theme that suits your brand.</p>
              <p>The card arrives pre-printed. We encode it to your profile before it ships, so it is ready to tap the day it reaches you.</p>
              <p>For your own logo and name on the card, choose the Custom NFC Business Card. Changed something later? Update the profile from your account. The card itself never needs to be reprinted or re-encoded.</p>
            </div>
            <div className="rp-pvc-setup__steps">
              {[
                ["01", "Create your profile", "Add your contact details, business information and links from your account."],
                ["02", "Choose a profile theme", "Pick a look that suits your brand and arrange the information you want to share."],
                ["03", "We link your card", "Your pre-printed PVC card is encoded to your profile before it ships."],
                ["04", "Keep it up to date", "Change your number, links or portfolio anytime. Your existing card keeps working."],
              ].map(([number, title, text]) => (
                <article className="rp-pvc-setup-step" key={number} data-reveal>
                  <span>{number}</span><div><h3>{title}</h3><p>{text}</p></div><ArrowUpRight size={17} />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SHIPPING + BULK */}
        <section className="rp-pvc-shipping">
          <div className="rp-pvc-container rp-pvc-shipping__inner" data-reveal>
            <div className="rp-pvc-shipping__icon"><Truck size={25} /></div>
            <div className="rp-pvc-shipping__copy">
              <span className="rp-pvc-eyebrow">SHIPPING, DELIVERY & BULK ORDERS</span>
              <h2>One card or the whole team.<br /><em>One simple order.</em></h2>
              <p>Ships across India with free shipping on prepaid orders. Delivery is usually in 3 to 7 days.</p>
              <p>Bulk orders: order cards for a whole team in one go, with each card encoded to its own person's profile. Send the headcount for a quote.</p>
              <Link to="/contact" className="rp-pvc-text-link">Discuss a team order <ArrowRight size={16} /></Link>
            </div>
            <div className="rp-pvc-shipping__aside">
              <div><strong>3–7</strong><span>days delivery</span></div>
              <div><strong>India</strong><span>prepaid shipping nationwide</span></div>
              <div><strong>Bulk</strong><span>each card linked to its own profile</span></div>
            </div>
          </div>
        </section>

        {/* STORY */}
        <section className="rp-pvc-story">
          <div className="rp-pvc-container">
            <div className="rp-pvc-section-heading rp-pvc-section-heading--center" data-reveal>
              <span className="rp-pvc-eyebrow">A SMALL CHANGE IN THE WAY YOU SHARE</span>
              <h2>From a stack of paper<br /><em>to one card in the wallet.</em></h2>
              <p>One working day, one useful introduction, and a profile that can keep changing long after the card is printed.</p>
            </div>
            <div className="rp-pvc-story-grid">
              {storyMoments.map((moment, index) => (
                <article className={`rp-pvc-story-card rp-pvc-story-card--${index + 1}`} key={moment.number} data-reveal>
                  <div className="rp-pvc-story-card__image"><img src={moment.image} alt={moment.alt} loading="lazy" /></div>
                  <div className="rp-pvc-story-card__body"><span>{moment.number}</span><div><h3>{moment.title}</h3><p>{moment.text}</p></div></div>
                </article>
              ))}
            </div>
            <p className="rp-pvc-story__note"><Nfc size={15} /> A pre-printed PVC visiting card with an NFC chip and QR code. One tap opens your profile, and you edit it whenever something changes.</p>
          </div>
        </section>

        {/* CUSTOMER LOGOS */}
        <section className="rp-pvc-logos">
          <div className="rp-pvc-container">
            <div className="rp-pvc-logos__heading" data-reveal>
              <span className="rp-pvc-eyebrow">TRUSTED BY PROFESSIONALS & BUSINESSES</span>
              <h2>Professionals and businesses <em>using Blinq.</em></h2>
            </div>
          </div>
          <div className="rp-pvc-logos__viewport" aria-label="Businesses using Blinq">
            <div className="rp-pvc-logos__track">
              {[...customerLogos, ...customerLogos].map((logo, index) => (
                <div className="rp-pvc-logo" key={`${logo.name}-${index}`}><img src={logo.src} alt={logo.name} loading="lazy" /></div>
              ))}
            </div>
          </div>
        </section>

        {/* REVIEWS */}
        <section className="rp-pvc-reviews">
          <div className="rp-pvc-container">
            <div className="rp-pvc-reviews__heading" data-reveal>
              <div><span className="rp-pvc-eyebrow">REAL PEOPLE. REAL EVERYDAY USE.</span><h2>What our customers <em>say.</em></h2><p>Professionals and businesses across India on using ProfileTap day to day.</p></div>
              <div className="rp-pvc-rating"><strong>4.5</strong><span className="rp-pvc-stars" aria-label="4.5 out of 5 stars">★★★★★</span><small>Rated 4.5 out of 5 · 8 reviews</small></div>
            </div>
            <div className="rp-pvc-review-grid">
              {reviews.map((review, index) => (
                <article className="rp-pvc-review-card" key={review.person} data-reveal>
                  <div className="rp-pvc-review-card__top"><span className="rp-pvc-stars">★★★★★</span><span>0{index + 1}</span></div>
                  <blockquote>“{review.quote}”</blockquote>
                  <div className="rp-pvc-review-card__person"><span>{review.person.split(" ").map((part) => part[0]).join("")}</span><div><b>{review.person}</b><small>{review.role}</small></div></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="rp-pvc-how">
          <div className="rp-pvc-container">
            <div className="rp-pvc-section-heading" data-reveal>
              <span className="rp-pvc-eyebrow">A SIMPLE THREE-STEP HANDOVER</span>
              <h2>How it <em>works.</em></h2>
              <p>Choose the product that suits you, set up the page it should open, and share it with a tap or scan. The page opens in the browser with nothing to install.</p>
            </div>
            <div className="rp-pvc-how-grid">
              {howItWorks.map((step) => (
                <article className="rp-pvc-how-card" key={step.number} data-reveal>
                  <div className="rp-pvc-how-card__visual"><span>{step.number}</span><img src={step.image} alt={step.alt} loading="lazy" /></div>
                  <h3>{step.title}</h3><p>{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PROFILE + CARD IMAGE COLLAGE FROM THE SOURCE PAGE */}
        <section className="rp-pvc-gallery">
          <div className="rp-pvc-container">
            <div className="rp-pvc-gallery__heading" data-reveal>
              <div><span className="rp-pvc-eyebrow">ONE PROFILE. DIFFERENT CARD FINISHES.</span><h2>The card is physical.<br /><em>Your identity stays live.</em></h2></div>
              <p>Each card points to a profile you control. The card finish can change; the digital details can keep evolving.</p>
            </div>
            <div className="rp-pvc-gallery__grid">
              <figure className="rp-pvc-gallery-tile rp-pvc-gallery-tile--large" data-reveal><img src={cardExamples[0].image} alt={cardExamples[0].alt} loading="lazy" /><figcaption><b>{cardExamples[0].name}</b><span>{cardExamples[0].note}</span></figcaption></figure>
              <figure className="rp-pvc-gallery-tile" data-reveal><img src={cardExamples[1].image} alt={cardExamples[1].alt} loading="lazy" /><figcaption><b>{cardExamples[1].name}</b><span>{cardExamples[1].note}</span></figcaption></figure>
              <figure className="rp-pvc-gallery-tile" data-reveal><img src={cardExamples[2].image} alt={cardExamples[2].alt} loading="lazy" /><figcaption><b>{cardExamples[2].name}</b><span>{cardExamples[2].note}</span></figcaption></figure>
            </div>
            <div className="rp-pvc-material-grid">
              {materialOptions.map((material) => (
                <article className={`rp-pvc-material-card ${material.featured ? "is-featured" : ""}`} key={material.name} data-reveal>
                  <div className="rp-pvc-material-card__head"><div><h3>{material.name}</h3><span>{material.note}</span></div>{material.featured && <span className="rp-pvc-material-card__badge">THIS CARD</span>}</div>
                  <div className="rp-pvc-material-card__images"><figure><img src={material.front} alt={`${material.name} card front`} loading="lazy" /><figcaption>FRONT</figcaption></figure><figure><img src={material.back} alt={`${material.name} card back with QR code`} loading="lazy" /><figcaption>BACK · QR</figcaption></figure></div>
                  <p>{material.description}</p>
                </article>
              ))}
            </div>
            <div className="rp-pvc-gallery__foot"><span><Nfc size={15} /> Tap or scan. The profile opens in the phone's browser.</span><Link to="/products">Explore all cards <ArrowUpRight size={15} /></Link></div>
          </div>
        </section>

        {/* WHAT THE CARD DOES */}
        <section className="rp-pvc-benefits">
          <div className="rp-pvc-container">
            <div className="rp-pvc-section-heading rp-pvc-section-heading--center" data-reveal>
              <span className="rp-pvc-eyebrow">ONE CARD. MORE WAYS TO CONNECT.</span>
              <h2>What your NFC business card <em>does.</em></h2>
              <p>One tap or scan opens your live profile, with seven years of Pro included.</p>
            </div>
            <div className="rp-pvc-benefit-grid">
              {cardBenefits.map((benefit, index) => (
                <article className="rp-pvc-benefit-card" key={benefit.title} data-reveal>
                  <div className="rp-pvc-benefit-card__image"><img src={benefit.image} alt={benefit.title} loading="lazy" /></div>
                  <div className="rp-pvc-benefit-card__body"><span>{String(index + 1).padStart(2, "0")}</span><h3>{benefit.title}</h3><p>{benefit.text}</p></div>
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
        <section className="rp-pvc-faq">
          <div className="rp-pvc-container rp-pvc-faq__grid">
            <div className="rp-pvc-faq__heading" data-reveal>
              <span className="rp-pvc-eyebrow">NEED TO KNOW MORE?</span>
              <h2>PVC NFC Card<br /><em>FAQs.</em></h2>
              <p>Answers on PVC material, NFC compatibility, QR sharing, updates, delivery and everyday use.</p>
              <div className="rp-pvc-faq__aside"><Nfc size={22} /><span>Tap or scan.<br />No app required.</span></div>
            </div>
            <div className="rp-pvc-faq__list" data-reveal>
              {faqs.map((faq, index) => (
                <details className="rp-pvc-faq__item" key={faq.question} open={openFaq === index}>
                  <summary onClick={(event) => { event.preventDefault(); setOpenFaq(openFaq === index ? -1 : index); }}>
                    <span className="rp-pvc-faq__number">{String(index + 1).padStart(2, "0")}</span><span>{faq.question}</span><span className="faq-toggle-icon" aria-hidden="true" />
                  </summary>
                  {openFaq === index && <div className="rp-pvc-faq__answer">{faq.answer}</div>}
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* RELATED PRODUCTS */}
        <section className="rp-pvc-related">
          <div className="rp-pvc-container">
            <div className="rp-pvc-related__heading" data-reveal>
              <div><span className="rp-pvc-eyebrow">COMPARE OTHER CARDS</span><h2>Explore another <em>finish.</em></h2><p>Compare finishes and pick the NFC business card that suits your style and budget — each is a one-time buy with no monthly fee, and your digital profile is included.</p></div>
              <Link to="/products" className="rp-pvc-text-link">View all products <ArrowUpRight size={15} /></Link>
            </div>
            <div className="rp-pvc-related-grid">
              {relatedProducts.map((product) => (
                <article className="rp-pvc-related-card" key={product.name} data-reveal>
                  <Link to={product.link} className="rp-pvc-related-card__image"><img src={product.image} alt={product.name} loading="lazy" /><span>{product.label}</span></Link>
                  <div className="rp-pvc-related-card__body"><h3><Link to={product.link}>{product.name}</Link></h3><div className="rp-pvc-related-card__price"><strong>{product.price}</strong><del>{product.original}</del></div><small>{product.saving}</small><Link to={product.link} className="rp-pvc-related-card__link">Explore product <ArrowRight size={15} /></Link></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="rp-pvc-final-cta">
          <div className="rp-pvc-container rp-pvc-final-cta__inner">
            <div className="rp-pvc-final-cta__copy" data-reveal>
              <span className="rp-pvc-eyebrow">PRE-PRINTED IN BLACK OR WHITE · READY TO SHARE</span>
              <h2>Start sharing<br /><em>with one tap.</em></h2>
              <p>A pre-printed PVC visiting card with your live profile behind it. Pay once and get seven years of Pro, with no monthly fee.</p>
              <div className="rp-pvc-final-cta__actions"><Link to="/products/pvc-nfc-business-card" className="rp-pvc-button rp-pvc-button--light">Choose your PVC card <ArrowRight size={16} /></Link><Link to="/signup" className="rp-pvc-button rp-pvc-button--outline">Create your free profile</Link></div>
              <div className="rp-pvc-final-cta__note"><span>Pre-printed in black or white</span><i /> <span>7 years of Pro</span><i /> <span>No monthly fee</span><i /> <span>3–7 day delivery</span></div>
            </div>
            <div className="rp-pvc-final-cta__visual" data-reveal>
              <img src={`${ASSET}1792056862455-card-pvc-front.jpg`} alt="Front of a pre-printed PVC NFC business card" loading="lazy" />
              <div className="rp-pvc-final-cta__back"><img src={`${ASSET}1792056874436-card-pvc-back.jpg`} alt="Back of the PVC NFC business card with a QR code" loading="lazy" /></div>
              <span className="rp-pvc-final-cta__seal"><Nfc size={18} /> BLINQ PVC</span>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
