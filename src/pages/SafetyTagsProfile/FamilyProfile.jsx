import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  QrCode,
  ShieldCheck,
  Smartphone,
  MessageCircle,
  RefreshCw,
  Users,
  UserRound,
  Package,
  Truck,
  Check,
  LockKeyhole,
  HeartPulse,
  Droplets,
  Globe2,
  Phone,
  Stethoscope,
  School,
  Bike,
  Eye,
  Bell,
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import DirectoryCardGrid from "../../components/common/DirectoryCardGrid.jsx";
import "./FamilyProfile.css";

const FAMILY_ASSETS = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets";
const FAMILY_PAGE_ASSETS = `${FAMILY_ASSETS}/family-safety`;

const familyBundle = {
  title: "Family Safety Bundle (Pet, Kids, Elder & Luggage Tags)",
  image: `${FAMILY_ASSETS}/1784630552342-chatgpt_image_jul_21_2026_04_11_08_pm.webp`,
  price: 2599,
  originalPrice: 2793,
  saving: 194,
  href: "/products/complete-home-safety-kit",
};

const familyBenefits = [
  {
    icon: Users,
    title: "One Tag, Whole Family",
    text: "Set up a separate profile for each child, parent or family member, all under one login.",
  },
  {
    icon: Eye,
    title: "You Control What Shows",
    text: "Choose exactly which details a responder sees — contacts, blood group, allergies — and keep everything else private.",
  },
  {
    icon: RefreshCw,
    title: "Always Up-to-Date",
    text: "Change a contact number or medical note anytime; every scan shows the latest info, no re-printing.",
  },
  {
    icon: Smartphone,
    title: "Works on Any Phone",
    text: "Any phone camera scans the tag and opens the profile in a browser — nothing for you or the responder to install.",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp in One Tap",
    text: "A finder can message your emergency contact on WhatsApp instantly — no saved number needed.",
  },
  {
    icon: Droplets,
    title: "Durable & Waterproof",
    text: "Built to survive school bags, playgrounds, rain and daily wear, year after year.",
  },
  {
    icon: ShieldCheck,
    title: "Free Digital Safety Profile",
    text: "Every tag includes a free profile with basic scan analytics — no subscription, ever.",
  },
  {
    icon: HeartPulse,
    title: "Blood Group & Medical Notes",
    text: "Add blood group, allergies and conditions so help knows what to do in seconds.",
  },
  {
    icon: Globe2,
    title: "Multi-language Support",
    text: "Show the profile in the languages your family and local responders read.",
  },
];

const familyUseCases = [
  {
    eyebrow: "KIDS & SCHOOL",
    title: "Kids & school bags",
    text: "A QR ID band kids can wear, plus an emergency contact QR for school bag, lunchbox or water bottle. If your child is lost or hurt, a teacher or stranger scans the tag and reaches you in seconds.",
    image: `${FAMILY_ASSETS}/1783498928604-kids-safety-qr-bag-tag.webp`,
    imageAlt: "ProfileTap QR emergency contact tag attached to a child's school bag",
    points: ["Reach a parent instantly", "Works even when the child has no phone"],
    icon: School,
  },
  {
    eyebrow: "ELDERS",
    title: "Elderly parents",
    text: "For seniors who wander, live alone or have conditions, a QR scan shows who to call and what care they need — on a keychain, lanyard or wallet card.",
    image: `${FAMILY_ASSETS}/1784364494776-chatgpt_image_jul_18_2026_02_17_23_pm.webp`,
    imageAlt: "An older man with a family-managed emergency profile displayed on a phone",
    points: ["Reach family fast if they're disoriented", "Care notes ready for responders"],
    icon: UserRound,
  },
  {
    eyebrow: "MEDICAL",
    title: "Allergies & blood group",
    text: "For anyone with allergies, diabetes or a condition, a blood-group sticker on a band or bottle gives first responders blood group, allergies and medication in seconds.",
    image: `${FAMILY_ASSETS}/1783493453001-elder-safety-card-with-medical-id-qr.webp`,
    imageAlt: "Elder medical ID card with an emergency QR code",
    points: ["Critical info before an ambulance arrives", "Update medication anytime"],
    icon: Stethoscope,
  },
  {
    eyebrow: "CYCLING & SPORTS",
    title: "Helmets, cycles & sports",
    text: "Riding, cycling or playing? A helmet safety sticker on a helmet or cycle means a responder can reach you fast if there's a fall or accident on the road.",
    image: `${FAMILY_PAGE_ASSETS}/What-is-a-Family-Safety-Profiles.webp`,
    imageAlt: "Family safety QR profile and tags shown in a family safety use-case image",
    points: ["Stick on helmet, cycle or sports kit", "Reach emergency contacts after a fall"],
    icon: Bike,
  },
];

const responderFeatures = [
  {
    icon: Phone,
    title: "ICE contacts ready to call",
    text: "One scan reaches your In-Case-of-Emergency contacts first — no scrolling through a stranger's phone.",
  },
  {
    icon: HeartPulse,
    title: "Blood group & allergies",
    text: "The tag shows blood group, allergies and key medical notes up front, so help knows what to do before an ambulance arrives.",
  },
  {
    icon: Stethoscope,
    title: "Medical notes & conditions",
    text: "Add ongoing conditions, medication and care instructions, visible the instant someone scans.",
  },
  {
    icon: LockKeyhole,
    title: "You control every detail",
    text: "Decide exactly what's visible on each profile and keep the rest private. Nothing personal is printed on the tag itself.",
  },
  {
    icon: Smartphone,
    title: "No app, any phone",
    text: "Any phone camera opens the profile in a browser — nothing to install for you or the person helping.",
  },
  {
    icon: Bell,
    title: "Free profile, scan analytics",
    text: "Every tag includes a free digital safety profile with basic scan analytics — a one-time purchase, no subscription.",
  },
];

const familySteps = [
  {
    number: "01",
    title: "Create a Free Profile for Each Member",
    text: "Sign up free and add a profile for each family member — contacts, blood group, allergies and any medical notes. Choose what's visible. Takes about 2 minutes, no app.",
    image: `${FAMILY_PAGE_ASSETS}/What-is-a-Family-Safety-Profiles.webp`,
    alt: "Family safety profile shown on a smartphone after scanning a QR tag",
  },
  {
    number: "02",
    title: "Attach the QR Tag",
    text: "Fix the durable QR tag to a school bag, keychain, band, helmet or bottle. It's built to survive daily wear, playgrounds and rain, year after year.",
    image: `${FAMILY_ASSETS}/1783498928604-kids-safety-qr-bag-tag.webp`,
    alt: "QR emergency contact tag attached to a school backpack",
  },
  {
    number: "03",
    title: "Anyone Scans, You're Reached",
    text: "If a family member is lost, hurt or in an accident, anyone scans the tag with a phone — no app — and instantly sees who to call and the medical info you shared.",
    image: `${FAMILY_ASSETS}/1783493453001-elder-safety-card-with-medical-id-qr.webp`,
    alt: "Elder safety medical ID card with QR code and NFC sharing",
  },
];

const emergencyProducts = [
  {
    title: "Kids Safety QR+NFC Bag Tag",
    image: `${FAMILY_ASSETS}/1783498928604-kids-safety-qr-bag-tag.webp`,
    price: 499,
    originalPrice: 549,
    saving: 50,
    href: "/products/kids-bag-tag",
    status: "Out of stock",
  },
  {
    title: "Elder Safety Medical ID QR+NFC Card",
    image: `${FAMILY_ASSETS}/1783493453001-elder-safety-card-with-medical-id-qr.webp`,
    price: 799,
    originalPrice: 999,
    saving: 200,
    href: "/products/elder-safety-card",
    status: "Out of stock",
  },
  {
    title: "Senior NFC Wristband (Pack of 3)",
    image: `${FAMILY_ASSETS}/1784367728933-chatgpt_image_jul_18_2026_03_10_43_pm.webp`,
    price: 999,
    href: "/products/senior-nfc-wristband",
    status: "Out of stock",
  },
  {
    title: "Blinq NFC Wristband (Pack of 3)",
    image: `${FAMILY_ASSETS}/1784368219346-chatgpt_image_jul_18_2026_03_17_57_pm.webp`,
    price: 999,
    href: "/products/nfc-wristband-india",
    status: "Out of stock",
  },
];

const familyFAQs = [
  {
    question: "What is a QR emergency contact tag?",
    answer: "A QR emergency contact tag is a small, durable QR tag for a bag, band or keychain that links to a live digital safety profile. Anyone can scan it with a phone — no app — to see who to call and key medical details, while you stay in control of what's shown.",
  },
  {
    question: "Is there a child safety tag for school bags?",
    answer: "Yes. The child safety QR tag works as an emergency contact QR for a school bag, water bottle or kids' wristband — so a teacher or stranger can reach you fast if your child is lost or hurt.",
  },
  {
    question: "What medical details can a responder see?",
    answer: "Each profile can show blood group, allergies, conditions and ICE contacts — only the details you choose to share.",
  },
  {
    question: "Can I use it on a helmet for cycling and sports?",
    answer: "Yes. Stick the helmet safety sticker onto a helmet, cycle or sports kit so a responder can reach your emergency contacts quickly after a fall or accident.",
  },
  {
    question: "Does the tag need an app to scan?",
    answer: "No. The tag opens in any phone camera or browser — nothing to install for you or the person helping.",
  },
  {
    question: "What does it cost and how is it delivered?",
    answer: "You buy the tag once — there's no subscription. Prepaid checkout, INR billing with a GST invoice, and shipping across India. Set up your free profile in minutes.",
  },
  {
    question: "Can one account protect my whole family?",
    answer: "Yes. Add a separate profile and unique QR tag for each child, parent or family member, all under one login.",
  },
  {
    question: "How do families usually set this up?",
    answer: "One account works for school bags, an elder's keychain or a helmet. Each family safety QR tag links to its own member profile, so a responder always sees the right details.",
  },
];

const familyGuides = [
  {
    category: "CHILD SAFETY GUIDE",
    title: "Best Child Safety Tags for School Bags in India (2026)",
    description: "A guide to child safety tags in India — embroidered, metal, silicone and QR smart tags, with an honest comparison and age-based recommendations.",
    date: "11 Apr 2026 · Updated 27 Aug 2026",
    href: "/blog/child-safety-tags-guide-india",
  },
  {
    category: "FAMILY SAFETY GUIDE",
    title: "Emergency Contact Card for Kids: QR Safety Guide",
    description: "How to create a QR-powered emergency contact card for kids, what information to include and how privacy controls help protect parents.",
    date: "11 Apr 2026 · Updated 27 Aug 2026",
    href: "/blog/emergency-contact-card-for-kids",
  },
  {
    category: "MEDICAL ID GUIDE",
    title: "Medical Emergency QR Code: How It Works and Why Every Family Needs One",
    description: "What a medical emergency QR code is, what information to include, who needs one and how to set it up with a family safety profile.",
    date: "11 Apr 2026 · Updated 29 Aug 2026",
    href: "/blog/medical-emergency-qr-code-guide",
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

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="rp-compare-check">✓</span>;
  if (value === "partial") return <span className="rp-compare-partial">Partially</span>;
  return <span className="rp-compare-cross">×</span>;
}

/* Same Why Blinq comparison structure used on the homepage. */
function WhyBlinq() {
  return (
    <section className="rp-why">
      <div className="rp-why__container">
        <div className="rp-why__heading">
          <span className="rp-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>
            More than a paper card or a link page: Blinq is an NFC digital identity platform for India's small businesses, professionals and families.
          </p>
        </div>
        <div className="rp-compare-wrap">
          <table className="rp-compare">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="rp-compare-featured"><span className="rp-compare-brand">◉ Blinq</span><small>All-in-One</small></th>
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
                    <td key={`${feature.name}-${index}`} className={index === 0 ? "rp-compare-featured" : ""}>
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

/* Same working scroll-triggered counters and values used on Home.jsx. */
function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) setStarted(true);
      },
      { threshold: 0.35 }
    );
    const element = sectionRef.current;
    if (element) observer.observe(element);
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
    <section className={`rp-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="rp-traction__container">
        <div className="rp-traction__heading">
          <span className="rp-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="rp-traction__timeline">
          <div className="rp-traction__track" />
          <div className="rp-traction__progress" />
          {milestones.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className={`rp-traction__item rp-traction__item--${index + 1}`} key={item.label}>
                <div className="rp-traction__icon"><Icon size={23} strokeWidth={1.8} /></div>
                <strong>{item.value}</strong>
                <h3>{item.label}</h3>
                <p>{item.note}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FamilyBundle() {
  return (
    <section className="family-bundle" id="family-bundle">
      <div className="family-bundle__container">
        <div className="family-bundle__visual">
          <img src={familyBundle.image} alt="Family Safety Bundle with pet, kids, elder and luggage tags" loading="lazy" decoding="async" />
          <span className="family-bundle__discount">SAVE ₹{familyBundle.saving}</span>
        </div>
        <div className="family-bundle__content">
          <span className="rp-eyebrow">ONE SETUP FOR THE WHOLE HOUSEHOLD</span>
          <h2>{familyBundle.title}</h2>
          <p>Smart safety tags for every family member in one bundle.</p>
          <ul>
            <li><Check size={15} /> Smart Pet QR Tags: 1</li>
            <li><Check size={15} /> Kids Bag Tags: 2</li>
            <li><Check size={15} /> Elder Safety Card: 1</li>
            <li><Check size={15} /> Smart Luggage Tag: 1</li>
            <li><Check size={15} /> Unified family dashboard included — manage all tags together</li>
            <li><Check size={15} /> You control exactly what each tag shows a finder</li>
          </ul>
          <div className="family-bundle__price">
            <strong>₹{familyBundle.price.toLocaleString("en-IN")}</strong>
            <del>₹{familyBundle.originalPrice.toLocaleString("en-IN")}</del>
            <span>You save ₹{familyBundle.saving.toLocaleString("en-IN")}</span>
          </div>
          <div className="family-bundle__actions">
            <Link to={familyBundle.href} className="rp-button rp-button--dark">Explore the family bundle <ArrowRight size={15} /></Link>
          </div>
          <small>One-time purchase · No subscription</small>
        </div>
      </div>
    </section>
  );
}

function WhatIsFamilySafety() {
  return (
    <section className="family-intro" id="what-is-family-safety">
      <div className="family-intro__container">
        <div className="family-intro__copy">
          <span className="rp-eyebrow">A LIVE DIGITAL SAFETY PROFILE</span>
          <h2>What Is a QR Emergency Contact Tag?</h2>
          <p>A Blinq QR emergency contact tag links a small, durable QR tag — on a bag, band, keychain or sticker — to a live digital safety profile you control. Anyone with a smartphone can scan it, with no app, and instantly see the emergency contacts, blood group and medical notes you've chosen to share for that family member.</p>
          <div className="family-intro__signals">
            <span><HeartPulse size={16} /> Blood group & allergies</span>
            <span><Phone size={16} /> ICE contacts on scan</span>
            <span><Smartphone size={16} /> No app · 2-min setup</span>
            <span><MessageCircle size={16} /> WhatsApp + multi-language</span>
          </div>
        </div>
        <div className="family-intro__visual">
          <img src={`${FAMILY_PAGE_ASSETS}/What-is-a-Family-Safety-Profiles.webp`} alt="Family safety profile on a smartphone with emergency contacts and QR code" loading="lazy" decoding="async" />
        </div>
      </div>
      <div className="family-benefits__container">
        <div className="family-benefits__grid">
          {familyBenefits.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className="family-benefit" key={item.title}>
                <span className="family-benefit__number">0{index + 1}</span>
                <div className="family-benefit__icon"><Icon size={19} strokeWidth={1.7} /></div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FamilyPrivacyCompare() {
  return (
    <section className="family-compare">
      <div className="family-compare__container">
        <div className="family-section-heading family-section-heading--split">
          <div>
            <span className="rp-eyebrow">PRIVACY THAT MOVES WITH YOU</span>
            <h2>Reachable in an Emergency — Without Printing Your Details in the Open</h2>
          </div>
          <p>A phone number written on a bag or a paper ID card is exposed to everyone and out of date the moment you change it. A scannable tag keeps the right people reachable in an emergency while you stay in control of what's shown.</p>
        </div>
        <div className="family-compare__grid">
          <article className="family-compare-card family-compare-card--old">
            <div className="family-compare-card__image"><img src={`${FAMILY_PAGE_ASSETS}/the-old-way.webp`} alt="Traditional exposed emergency details on a paper card" loading="lazy" /></div>
            <div className="family-compare-card__content">
              <span className="family-compare-card__eyebrow">THE OLD WAY</span>
              <h3>Details written on a card</h3>
              <h4>Anyone can read them</h4>
              <ul>
                <li>Name, number and address printed on a bag for all to see.</li>
                <li>No privacy — a stranger reads everything at a glance.</li>
                <li>Number or medication changes? Re-write or re-print every time.</li>
                <li>No blood group or allergy info when seconds matter.</li>
              </ul>
              <strong className="family-compare-card__verdict">EXPOSED. RISKY. OUTDATED.</strong>
            </div>
          </article>
          <article className="family-compare-card family-compare-card--new">
            <div className="family-compare-card__image"><img src={`${FAMILY_PAGE_ASSETS}/the-new-way.webp`} alt="QR emergency contact tag showing selected information on a mobile profile" loading="lazy" /></div>
            <div className="family-compare-card__content">
              <span className="family-compare-card__eyebrow">THE NEW WAY</span>
              <h3>One scan, the right info</h3>
              <h4>You control what shows</h4>
              <ul>
                <li>A responder scans the tag and sees emergency contacts instantly.</li>
                <li>Blood group, allergies and medical notes are ready when seconds matter.</li>
                <li>You choose what's visible — nothing personal is printed in the open.</li>
                <li>Update any detail anytime, no re-printing the tag.</li>
              </ul>
              <strong className="family-compare-card__verdict">PRIVATE. INSTANT. ALWAYS CURRENT.</strong>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function FamilyUseCases() {
  return (
    <section className="family-use" id="family-members">
      <div className="family-use__container">
        <div className="family-section-heading">
          <span className="rp-eyebrow">FOR EVERY FAMILY MEMBER</span>
          <h2>A QR Emergency Contact Tag for Every Family Member</h2>
          <p>From a child's school bag to an elderly parent's keychain — one simple tag keeps every family member reachable in an emergency.</p>
        </div>
        <div className="family-use__grid">
          {familyUseCases.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className="family-use-card" key={item.eyebrow}>
                <div className="family-use-card__image"><img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" /></div>
                <div className="family-use-card__content">
                  <span className="family-use-card__eyebrow"><Icon size={14} /> {item.eyebrow}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <ul>{item.points.map((point) => <li key={point}><Check size={13} /> {point}</li>)}</ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ResponderFeatures() {
  return (
    <section className="family-responder">
      <div className="family-responder__container">
        <div className="family-section-heading family-section-heading--dark">
          <span className="rp-eyebrow">WHAT A RESPONDER SEES</span>
          <h2>Everything a Responder Needs, the Moment They Scan</h2>
          <p>A scan opens a clean profile with exactly the emergency details you chose to share — nothing more, nothing less.</p>
        </div>
        <div className="family-responder__grid">
          {responderFeatures.map((item) => {
            const Icon = item.icon;
            return (
              <article className="family-responder-card" key={item.title}>
                <div className="family-responder-card__icon"><Icon size={20} strokeWidth={1.7} /></div>
                <div><h3>{item.title}</h3><p>{item.text}</p></div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FamilyHowItWorks() {
  return (
    <section className="family-how" id="how-it-works">
      <div className="family-how__container">
        <div className="family-section-heading">
          <span className="rp-eyebrow">THREE SIMPLE STEPS</span>
          <h2>How a Family Safety Tag Works</h2>
        </div>
        <div className="family-how__grid">
          {familySteps.map((step) => (
            <article className="family-how-card" key={step.number}>
              <div className="family-how-card__image"><img src={step.image} alt={step.alt} loading="lazy" decoding="async" /></div>
              <div className="family-how-card__content">
                <span>{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function EmergencyProducts() {
  return (
    <section className="family-products" id="safety-tags">
      <div className="family-products__container">
        <div className="family-products__heading">
          <div>
            <span className="rp-eyebrow">THE FAMILY SAFETY COLLECTION</span>
            <h2>Emergency Contact Tags for the Whole Family</h2>
            <p>One scan links a helpful stranger straight to your emergency contacts. Pick the right QR safety tag for kids, elders and medical needs.</p>
          </div>
          <span className="family-products__count">4 PRODUCTS</span>
        </div>
        <div className="family-products__grid">
          {emergencyProducts.map((product) => {
            const discount = product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : null;
            return (
              <article className="family-product-card" key={product.title}>
                <Link to={product.href} className="family-product-card__image" aria-label={`View ${product.title}`}>
                  <img src={product.image} alt={product.title} loading="lazy" decoding="async" />
                  <span className="family-product-card__type">SAFETY</span>
                  {discount !== null && <span className="family-product-card__discount">SAVE {discount}%</span>}
                </Link>
                <div className="family-product-card__content">
                  <h3><Link to={product.href}>{product.title}</Link></h3>
                  <div className="family-product-card__price"><strong>₹{product.price.toLocaleString("en-IN")}</strong>{product.originalPrice && <del>₹{product.originalPrice.toLocaleString("en-IN")}</del>}</div>
                  {product.saving && <span className="family-product-card__saving">Save ₹{product.saving}</span>}
                  <div className="family-product-card__footer">
                    <span>{product.status}</span>
                    <Link to={product.href} aria-label={`View ${product.title}`}><ArrowUpRight size={15} /></Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FamilyFAQ() {
  return (
    <section className="rp-faq family-faq" id="faqs">
      <div className="rp-faq__container">
        <div className="rp-faq__heading">
          <span className="rp-eyebrow">NEED TO KNOW MORE?</span>
          <h2>Frequently Asked Questions</h2>
        </div>
        <div className="rp-faq__list">
          {familyFAQs.map((faq) => (
            <details className="rp-faq__item" key={faq.question}>
              <summary><span>{faq.question}</span><span className="faq-toggle-icon" aria-hidden="true" /></summary>
              <div className="rp-faq__answer">{faq.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FamilyGuides() {
  return (
    <section className="family-guides">
      <div className="family-guides__container">
        <div className="family-guides__heading">
          <div>
            <span className="rp-eyebrow">DISCOVER OUR BLOG</span>
            <h2>Guides for Family Safety</h2>
            <p>Practical advice for school bags, emergency contact cards and medical QR profiles.</p>
          </div>
          <span className="family-guides__note">FAMILY SAFETY RESOURCES</span>
        </div>
        <div className="family-guides__grid">
          {familyGuides.map((guide) => (
            <article className="family-guide-card" key={guide.title}>
              <span className="family-guide-card__category">{guide.category}</span>
              <h3><Link to={guide.href}>{guide.title}</Link></h3>
              <p>{guide.description}</p>
              <div className="family-guide-card__footer"><span>{guide.date}</span><Link to={guide.href} aria-label={`Read ${guide.title}`}><ArrowUpRight size={16} /></Link></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FamilyResources() {
  const resources = [
    { title: "QR Safety Tags Collection", subtitle: "Safety collection", href: "/collections/qr-tags" },
    { title: "Pet ID Profile", subtitle: "Pet safety", href: "/pet-id-profile" },
    { title: "Vehicle Profile", subtitle: "Vehicle safety", href: "/vehicle-profile" },
    { title: "Travel Profile", subtitle: "Travel safety", href: "/travel-profile" },
    { title: "Complete Home Safety Kit", subtitle: "Family bundle", href: "/products/complete-home-safety-kit" },
    { title: "Child Safety Tags Guide", subtitle: "Helpful guide", href: "/blog/child-safety-tags-guide-india" },
  ];
  return <DirectoryCardGrid eyebrow="EXPLORE MORE" title="More Family Safety" accentTitle="from Blinq." description="Explore profiles, products and helpful resources for keeping your family connected and safe." countLabel={`${resources.length} RESOURCES`} items={resources} />;
}

function FamilyCTA() {
  return (
    <section className="rp-identity-cta family-final-cta">
      <div className="rp-identity-cta__inner">
        <div className="rp-identity-cta__content">
          <span className="rp-eyebrow">A LITTLE MORE PEACE OF MIND</span>
          <h2>Keep Your Family One Scan Away From Help</h2>
          <p>Give every family member a safety profile that is easy to reach and simple to keep up to date. One account, separate profiles, and the details you choose to share.</p>
          <div className="rp-identity-cta__actions">
            <Link to="/products/complete-home-safety-kit" className="rp-cta-button rp-cta-button--light">Explore family safety bundle <ArrowRight size={15} /></Link>
            <Link to="/products" className="rp-cta-button rp-cta-button--outline">Explore safety tags</Link>
          </div>
          <div className="rp-identity-cta__note">One-time price <span>·</span> No subscription <span>·</span> Multi-language profiles</div>
        </div>
        <div className="rp-identity-cta__visual">
          <img src={`${FAMILY_ASSETS}/1784630552342-chatgpt_image_jul_21_2026_04_11_08_pm.webp`} alt="Family safety tags for pets, children, elders and luggage" loading="lazy" decoding="async" />
        </div>
      </div>
    </section>
  );
}

export default function FamilyProfile() {
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "QR Emergency Contact Tag for Every Family Member",
    description: "QR emergency contact tags for children, elderly parents and family members, linked to live safety profiles with emergency contacts and medical information.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/family-safety-profile`,
  };

  return (
    <>
      <SEO
        title="Family Safety QR Tags | Emergency Contact Profile for Every Member"
        description="Put a QR emergency contact tag on a school bag, keychain or medical band. Anyone can scan it to see the contacts and medical details you choose to share. No app required."
        path="/family-safety-profile"
        image={`${FAMILY_PAGE_ASSETS}/Family%2Bsafety%2Bprofile-hero-image.webp`}
        structuredData={pageSchema}
      />
      <main className="rp-family-page">
        <section className="rp-hero family-hero">
          <div className="rp-hero__copy">
            <div className="rp-eyebrow"><span className="rp-eyebrow__dot" />FAMILY SAFETY QR TAGS</div>
            <h1>The QR Emergency Contact Tag for <em>Every Family Member.</em></h1>
            <p>Put a QR emergency contact tag on your child's school bag, your parents' keychain or a medical band. Anyone who finds them — a teacher, a neighbour, a first responder — scans it with any phone and instantly sees who to call, blood group and allergies. No app to install, one-time price, GST invoice.</p>
            <div className="rp-hero__actions">
              <a href="#family-bundle" className="rp-button rp-button--dark">Explore family safety <ArrowRight size={16} /></a>
              <a href="#how-it-works" className="rp-button rp-button--outline">See how it works</a>
            </div>
            <div className="rp-hero__footnote"><QrCode size={15} />SCAN TO OPEN A SAFETY PROFILE · NO APP REQUIRED</div>
            <div className="family-hero__assurances">
              <span><HeartPulse size={14} /> Blood group & allergies</span>
              <span><Phone size={14} /> ICE contacts on scan</span>
              <span><MessageCircle size={14} /> WhatsApp + multi-language</span>
            </div>
          </div>
          <div className="rp-hero__visual family-hero__visual">
            <img src="https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/family-safety/Family+safety+profile-hero-image.webp" alt="A parent attaching a QR emergency contact tag to a child's school bag" loading="eager" fetchPriority="high" decoding="async" />
            <div className="rp-hero__image-note"><span>FOR EVERY GENERATION</span><b>Help, one scan away.</b></div>
          </div>
        </section>

        <section className="rp-intro-strip family-intro-strip">
          <div><span className="rp-eyebrow">SAFETY THAT STAYS CONNECTED</span><p>One family.<br /><em>Every profile protected.</em></p></div>
          <div className="rp-intro-strip__right"><span>01</span><i /><span>02</span><i /><span>03</span><small>SCAN · CONNECT · HELP</small></div>
        </section>

        <FamilyBundle />
        <WhatIsFamilySafety />
        <FamilyPrivacyCompare />
        <FamilyUseCases />
        <ResponderFeatures />
        <FamilyHowItWorks />
        <EmergencyProducts />
        <EarlyTraction />
        <FamilyFAQ />
        <FamilyGuides />
        <FamilyResources />
        <WhyBlinq />
        <FamilyCTA />
      </main>
    </>
  );
}
