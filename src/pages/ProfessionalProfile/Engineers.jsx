import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Check, UserRound, Package, Truck,
  Layers3, Clock3, MessageCircle, Eye, HardHat, Ruler,
  FileCheck2, RefreshCw, ShieldCheck
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./Engineers.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785223822492-digital-visiting-card-for-engineers.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785223882145-why-engineers.webp",
  oldWay: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785566933704-old-way-card-engineers.webp",
  newWay: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785569279353-new-way-profiletap-card.webp",
  onSite: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785223965795-uc-site.webp",
  referrals: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785224000287-uc-referrals-2-.webp",
  repeat: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785224026594-uc-repeat.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  silver: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785581379173-product-image-silver-metal-card-2-3-.webp",
  pvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582930295-product-images-6-4-.webp"
};

const products = [
  {
    name: "Metal NFC Business Card",
    price: "₹1,999",
    oldPrice: "₹2,499",
    saving: "₹500",
    label: "Premium",
    image: ASSETS.metal,
    href: "/products/metal-nfc-business-card"
  },
  {
    name: "Silver Metal NFC Business Card",
    price: "₹2,199",
    oldPrice: "₹2,699",
    saving: "₹500",
    label: "Classic",
    image: ASSETS.silver,
    href: "/products/metal-nfc-business-card?variant=silver"
  },
  {
    name: "PVC NFC Business Card",
    price: "₹999",
    oldPrice: "₹1,299",
    saving: "₹300",
    label: "Bestseller",
    image: ASSETS.pvc,
    href: "/products/pvc-nfc-business-card"
  }
];

const features = [
  {
    icon: Layers3,
    title: "NFC tap + QR share",
    text: "Newer phones tap, older phones scan; the same card works at the site office, in a design review and at the client's boardroom table."
  },
  {
    icon: Ruler,
    title: "Specialisation up front",
    text: "Civil, mechanical, electrical, structural or software — list your discipline and services so a prospective client instantly knows you handle their project."
  },
  {
    icon: MessageCircle,
    title: "WhatsApp & Save Contact",
    text: "Drawings, BOQs and site updates move on WhatsApp. One tap opens the chat, and Save Contact keeps you findable when the next project starts."
  },
  {
    icon: RefreshCw,
    title: "Always-current details",
    text: "New company, new site office, new designation — update once and every card you have handed out over the years shows it."
  },
  {
    icon: ShieldCheck,
    title: "Professional, credible design",
    text: "A clean profile that presents you the way a client expects an engineer to look — organised, precise and easy to verify."
  },
  {
    icon: Eye,
    title: "Tap & click analytics",
    text: "See when your profile was opened after a site visit or meeting — a quiet signal of which projects are moving toward a contract."
  }
];

const useCases = [
  {
    number: "01",
    eyebrow: "ON SITE",
    title: "Site visits & client walkthroughs",
    text: "A client asks for your card during a walkthrough — one tap and your projects, specialisation and contact are saved before you reach the next floor.",
    bullets: ["Saved in seconds, no typing", "Looks as credible as your work"],
    image: ASSETS.onSite
  },
  {
    number: "02",
    eyebrow: "REFERRALS",
    title: "Referrals from architects & contractors",
    text: "Much of an engineer's work arrives by referral — an architect, contractor or PMC forwards your profile link, and it lands with your projects and credentials intact.",
    bullets: ["One link carries your full profile", "Referrers look good sending it"],
    image: ASSETS.referrals
  },
  {
    number: "03",
    eyebrow: "REPEAT WORK",
    title: "Clients who return for the next project",
    text: "Projects recur — an extension this year, a new site the next. A saved live profile means the client reaches you, not whichever engineer a search engine suggests.",
    bullets: ["Details stay current even if you change companies", "WhatsApp keeps the project moving"],
    image: ASSETS.repeat
  }
];

const comparison = [
  ["One-tap NFC sharing", "yes", "no", "no"],
  ["QR sharing", "yes", "no", "partial"],
  ["Save to phone contacts", "yes", "no", "partial"],
  ["One-tap Call & WhatsApp", "yes", "partial", "yes"],
  ["Live tap analytics", "yes", "no", "partial"],
  ["Update without reprinting", "yes", "no", "partial"],
  ["Multi-language support", "yes", "no", "partial"],
  ["One-time price (no monthly)", "yes", "yes", "partial"]
];

const faqs = [
  [
    "What is the best digital visiting card for engineers in India?",
    "The best digital visiting card for engineers in India pairs a durable NFC + QR card with a credible work profile: projects, specialisation, company details, one-tap Call, WhatsApp and Save Contact, and details you can update without reprinting. The card includes a one-time price and 7 years of Pro."
  ],
  [
    "Is this an NFC card for engineers in India, with a GST invoice?",
    "Yes. Choose PVC or metal, with an NFC chip and printed QR code. It is priced in rupees with a GST invoice your firm can book. It ships nationwide, and the profile behind it moves with you if you change companies."
  ],
  [
    "How do engineers share contact details?",
    "A digital visiting card replaces paper cards, scribbled numbers and forwarded WhatsApp contacts that go stale when a company or number changes. One tap or scan opens a live profile with Save Contact, Call and WhatsApp built in, and it stays current."
  ],
  [
    "Can I add site photos and project drawings to the profile?",
    "Yes. Upload site photos, completed-project shots and links to drawings or a portfolio PDF. Keep confidential drawings off the public profile; share those through WhatsApp once the relevant NDA is signed."
  ],
  [
    "What happens if I change companies or my number changes?",
    "Nothing needs reprinting. Change companies, shift to a new site office or update your designation once in the dashboard, and every card you have handed out points to the new details — including profiles clients saved years ago."
  ],
  [
    "Which card suits an engineer — PVC or metal?",
    "Many engineers carry both: the metal NFC card for client meetings and consultancy pitches, and a PVC card as the everyday workhorse for site visits — light, durable and easy to replace."
  ],
  [
    "Is there a free plan before I buy a card?",
    "Yes. Start with a free profile — a live digital visiting card with QR and link sharing at no cost. The physical NFC card is an optional one-time purchase with a GST invoice, and it includes 7 years of the Pro plan."
  ],
  [
    "Can contractors on site read my profile in their own language?",
    "Yes. The profile supports multiple languages, so a site supervisor can read your scope in Hindi or Telugu while the PMC reads English on the same card. This is useful when one project draws a team from multiple states."
  ],
  [
    "Do I get a civil engineer visiting card design with it?",
    "Yes. The design team sets up your civil engineer visiting card design with your name, specialisation and branding before the card is printed. The free plan gives you the digital profile only, so the design service applies when you order a physical card."
  ]
];

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setStarted(true);
    }, { threshold: 0.3 });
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
      setCounts([Math.round(5000 * eased), Math.round(3000 * eased)]);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  const milestones = [
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped" },
    { icon: Truck, value: "7–10", label: "Days to deliver" }
  ];

  return (
    <section className="dt-traction" ref={sectionRef}>
      <div className="dt-traction__container">
        <div className="dt-traction__heading">
          <span className="dt-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="dt-traction__timeline">
          {milestones.map(({ icon: Icon, value, label }) => (
            <article className="dt-traction__item" key={label}>
              <div className="dt-traction__icon"><Icon size={22} strokeWidth={1.8} /></div>
              <strong>{value}</strong>
              <h3>{label}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyBlinq() {
  const renderValue = (value) => value === "yes"
    ? <span className="dt-compare-check">✓</span>
    : value === "partial"
      ? <span className="dt-compare-partial">Partially</span>
      : <span className="dt-compare-cross">×</span>;

  return (
    <section className="dt-why">
      <div className="dt-why__container">
        <div className="dt-why__heading">
          <span className="dt-eyebrow">THE ENGINEER'S CARD, REIMAGINED</span>
          <h2>Drawings, Paper Cards, and One Better Way</h2>
          <p>A printed card fits a name and a firm; a link-in-bio fits your portfolio but lives on a social profile. A live digital card keeps projects, specialisation and credentials one tap away — without monthly fees or reprinting.</p>
        </div>
        <div className="dt-compare-wrap">
          <table className="dt-compare">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="dt-compare-featured"><span className="dt-compare-brand">◉ Blinq</span><small>All-in-One</small></th>
                <th>Paper Card<small>Printed</small></th>
                <th>Link-in-Bio<small>Linktree, etc.</small></th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(([label, ...values]) => (
                <tr key={label}>
                  <td>{label}</td>
                  {values.map((value, index) => (
                    <td className={index === 0 ? "dt-compare-featured" : ""} key={`${label}-${index}`}>
                      {renderValue(value)}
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

function ProductCard({ product }) {
  return (
    <article className="dt-product">
      <Link to={product.href} className="dt-product__image">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span>{product.label}</span>
      </Link>
      <div className="dt-product__info">
        <h3><Link to={product.href}>{product.name}</Link></h3>
        <div className="dt-product__price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div>
        <small>Save {product.saving}</small>
      </div>
    </article>
  );
}

export default function Engineers() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Digital Visiting Card for Engineers",
    description: "NFC and QR digital visiting card for engineers with projects, specialisation, company details and one-tap contact sharing.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/professional-profile/engineers`
  };

  return (
    <>
      <SEO
        title="Digital Visiting Card for Engineers | Blinq"
        description="A digital visiting card for engineers with projects, specialisation, company details and one-tap Call, WhatsApp and Save Contact."
        path="/professional-profile/engineers"
        image={ASSETS.hero}
        structuredData={schema}
      />

      <main className="rp-engineers">
        <section className="dt-hero">
          <div className="dt-hero__copy">
            <span className="dt-eyebrow"><i /> DIGITAL IDENTITY FOR ENGINEERS</span>
            <h1>A Chartered Engineer Visiting Card That <em>Shows Your Work</em> in One Tap</h1>
            <p>A client or contractor taps your card and sees your projects, specialisation, company details and one-tap Call, WhatsApp and Save Contact buttons — a first impression as solid as the work you deliver.</p>
            <div className="dt-hero__points">
              <span><Check size={14} /> NFC Tap + QR</span>
              <span><Check size={14} /> One-Tap WhatsApp</span>
              <span><Check size={14} /> Always Up to Date</span>
              <span><Check size={14} /> Built for Site & Office</span>
            </div>
            <div className="dt-hero__actions">
              <Link to="/signup" className="dt-button dt-button--dark">Create your free profile <ArrowRight size={16} /></Link>
              <a href="#cards" className="dt-button dt-button--outline">Explore cards</a>
            </div>
          </div>
          <div className="dt-hero__visual">
            <img src={ASSETS.hero} alt="Engineer sharing a digital visiting card with a client at a project site" fetchPriority="high" />
            <div className="dt-hero__note">
              <span>ONE TAP. YOUR WORK, ALWAYS WITH YOU.</span>
              <b>Work that speaks for itself.</b>
            </div>
          </div>
        </section>

        <section className="dt-intro">
          <div>
            <span className="dt-eyebrow">BUILT FOR ENGINEERING WORK</span>
            <p>Your work is your credential.<br /><em>Put it one tap away.</em></p>
          </div>
          <div className="dt-intro__steps">
            <span>01</span><i /><span>02</span><i /><span>03</span><small>TAP · SHOW · CONNECT</small>
          </div>
        </section>

        <section className="dt-products" id="cards">
          <div className="dt-section-head">
            <div>
              <span className="dt-eyebrow">PICK THE CARD FOR SITE VISITS AND REVIEWS</span>
              <h2>A card that fits <em>your work.</em></h2>
              <p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice — metal for client meetings, PVC for everyday site work.</p>
            </div>
            <span className="dt-count">03 CARD OPTIONS</span>
          </div>
          <div className="dt-products__grid">
            {products.map((product) => <ProductCard key={product.name} product={product} />)}
          </div>
        </section>

        <section className="dt-proof">
          <div className="dt-proof__heading">
            <span className="dt-eyebrow">WHY ENGINEERS CHOOSE A LIVE PROFILE</span>
            <h2>Your work is your credential. <em>Let it travel.</em></h2>
          </div>
          <div className="dt-proof__logos">
            <span>PROJECT PORTFOLIO</span>
            <span>SPECIALISATION</span>
            <span>COMPANY DETAILS</span>
            <span>WHATSAPP</span>
            <span>SAVE CONTACT</span>
            <span>LIVE UPDATES</span>
          </div>
        </section>

        <section className="dt-features">
          <div className="dt-section-head">
            <div>
              <span className="dt-eyebrow">BUILT FOR ENGINEERING WORK</span>
              <h2>What Your Engineer Visiting Card <em>Includes</em></h2>
              <p>Everything an engineer needs to be found, trusted and hired.</p>
            </div>
          </div>
          <div className="dt-feature-grid">
            {features.map(({ icon: Icon, title, text }, index) => (
              <article className="dt-feature" key={title}>
                <span className="dt-feature__number">0{index + 1}</span>
                <div className="dt-feature__icon"><Icon size={19} strokeWidth={1.7} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="dt-before-after">
          <div className="dt-before-after__heading">
            <span className="dt-eyebrow">THE OLD WAY VS THE LIVE PROFILE</span>
            <h2>A Paper Card Can't <em>Show Your Projects</em></h2>
            <p>Your work sells you — a smart visiting card for engineers puts it one tap away.</p>
          </div>
          <div className="dt-before-after__grid">
            <article>
              <span className="dt-before-after__label">THE OLD WAY</span>
              <h3>Just a name and a number</h3>
              <img src={ASSETS.oldWay} alt="A worn stack of paper visiting cards on an engineer's desk" loading="lazy" />
              <ul>
                <li>No projects or credentials shown.</li>
                <li>Cards run out at the site visit that mattered.</li>
                <li>A reprint every time you change companies.</li>
                <li>You never know which client looked you up.</li>
              </ul>
              <b>FLAT. STATIC. FORGETTABLE.</b>
            </article>
            <article>
              <span className="dt-before-after__label">THE BLINQ WAY</span>
              <h3>A live profile that carries your work</h3>
              <img src={ASSETS.newWay} alt="An engineer sharing a live ProfileTap profile with a client at a project site" loading="lazy" />
              <ul>
                <li>Projects, specialisation and credentials in one tap.</li>
                <li>See when a client opened your profile after a meeting.</li>
                <li>Clients and contractors reach you on WhatsApp.</li>
                <li>Update details anytime — no reprint, ever.</li>
              </ul>
              <b>CREDIBLE. LIVE. ALWAYS CURRENT.</b>
            </article>
          </div>
        </section>

        <section className="dt-features dt-benefit">
          <div className="dt-section-head">
            <div>
              <span className="dt-eyebrow">WHY A DIGITAL CARD WORKS</span>
              <h2>Why a Chartered Engineer Visiting Card <em>From Blinq</em></h2>
              <p>Your work is your credential — but a paper card can't show it. Put your projects, specialisation and company details one tap away.</p>
            </div>
          </div>
          <div className="dt-feature-grid">
            <article className="dt-feature">
              <span className="dt-feature__number">01</span><div className="dt-feature__icon"><FileCheck2 size={19} /></div>
              <h3>Projects that speak for you</h3><p>Completed projects, site photos and specialisations — a client sees your work before the first call.</p>
            </article>
            <article className="dt-feature">
              <span className="dt-feature__number">02</span><div className="dt-feature__icon"><ShieldCheck size={19} /></div>
              <h3>Credentials clients can trust</h3><p>Your degree, discipline, firm and role presented cleanly — the credibility an engineering engagement expects.</p>
            </article>
            <article className="dt-feature">
              <span className="dt-feature__number">03</span><div className="dt-feature__icon"><HardHat size={19} /></div>
              <h3>Tap or scan, any phone</h3><p>Tap on newer phones or scan the QR on any device — works on iPhone and Android, no app to download.</p>
            </article>
          </div>
        </section>

        <EarlyTraction />

        <section className="dt-use">
          <div className="dt-use__heading">
            <span className="dt-eyebrow">WHERE YOU'LL USE IT</span>
            <h2>Where Engineers Use ProfileTap <em>Every Day</em></h2>
            <p>From the site visit to the repeat project — the card works at every stage of the job.</p>
          </div>
          <div className="dt-use__list">
            {useCases.map((item) => (
              <article className="dt-use__item" key={item.number}>
                <div className="dt-use__image"><img src={item.image} alt={item.title} loading="lazy" /></div>
                <div className="dt-use__copy">
                  <span>{item.eyebrow}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <WhyBlinq />

        <section className="dt-cta">
          <div className="dt-cta__copy">
            <span className="dt-eyebrow">BE THE ENGINEER CLIENTS CAN ALWAYS REACH</span>
            <h2>Be the engineer clients can <em>always reach.</em></h2>
            <p>When the next project gets approved, make sure your client already has your work and contact saved.</p>
            <div>
              <Link to="/signup" className="dt-button dt-button--light">Start free <ArrowRight size={16} /></Link>
              <a href="mailto:info@profiletap.io" className="dt-button dt-button--white-outline">Contact us</a>
            </div>
            <small>One-time card price · 7 years of Pro · No app needed</small>
          </div>
          <div className="dt-cta__visual">
            <img src={ASSETS.profile} alt="Engineer digital profile showing projects and contact details" loading="lazy" />
          </div>
        </section>

        <section className="dt-faq" id="faqs">
          <div className="dt-faq__container">
            <div className="dt-faq__heading">
              <span className="dt-eyebrow">NEED TO KNOW MORE?</span>
              <h2>Chartered Engineer Visiting Card FAQs</h2>
              <p>What engineers ask before switching from paper.</p>
            </div>
            <div className="dt-faq__list">
              {faqs.map(([question, answer]) => (
                <details key={question} className="dt-faq__item">
                  <summary>{question}<span className="faq-toggle-icon" aria-hidden="true" /></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="dt-contact">
          <div>
            <span className="dt-eyebrow">STILL HAVE QUESTIONS?</span>
            <h2>Let's find the right <em>card for your work.</em></h2>
            <p>We usually reply within a few hours.</p>
          </div>
          <a href="mailto:info@profiletap.io" className="dt-button dt-button--light">Email our team <ArrowUpRight size={16} /></a>
        </section>
      </main>
    </>
  );
}
