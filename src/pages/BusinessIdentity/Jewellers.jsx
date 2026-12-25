
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  X,
  Nfc,
  Gem,
  RefreshCw,
  MessageCircle,
  Languages,
  MousePointerClick,
  UserRound,
  Package,
  Truck,
  Phone,
  Images,
  MapPin,
  Star,
  CalendarDays,
  Sparkles,
  ShieldCheck,
  CreditCard,
  Globe,
  Heart,
  Store
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./Jewellers.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785156553670-jwellary-hero.webp",
  goldCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785581008505-product-image-gold-metal-card-2-2-.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785157177842-jwellars-multi-feature.webp",
  handover: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785157868180-jwellary-dilivery.webp",
  family: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785217691766-family-referal.webp",
  festive: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785218264356-jwellary-fastival.webp",
  metalCards: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  blackWhiteCards: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785585282771-chatgpt-image-aug-1-2026-05_22_42-pm-1-.webp"
};

const products = [
  {
    name: "Gold Metal NFC Business Card",
    price: 2199,
    originalPrice: 2699,
    saving: 500,
    badge: "PREMIUM",
    variant: "Gold",
    image: ASSETS.goldCard,
    link: "/products/gold-metal-card"
  },
  {
    name: "Metal NFC Business Card",
    price: 1999,
    originalPrice: 2499,
    saving: 500,
    badge: "PREMIUM",
    variant: "Metal",
    image: ASSETS.metalCards,
    link: "/products/metal-nfc-business-card"
  },
  {
    name: "PVC NFC Business Card",
    price: 999,
    originalPrice: 1299,
    saving: 300,
    badge: "BESTSELLER",
    variant: "PVC",
    image: ASSETS.blackWhiteCards,
    link: "/products/pvc-nfc-business-card?variant=white"
  }
];

const benefits = [
  {
    number: "01",
    icon: Nfc,
    title: "NFC Tap + QR Share",
    description:
      "Newer phones tap, older phones scan. Customers can open your jewellery profile right at the showroom counter."
  },
  {
    number: "02",
    icon: Images,
    title: "Collections & Catalogue",
    description:
      "Show bridal sets, festive ranges, daily wear and custom work. Customers can browse your designs before visiting."
  },
  {
    number: "03",
    icon: MessageCircle,
    title: "WhatsApp Enquiry Button",
    description:
      "New designs, gold rates and appointment requests reach you on WhatsApp in one tap."
  },
  {
    number: "04",
    icon: MapPin,
    title: "Always-current Showroom Details",
    description:
      "New branch, new number or festive timings? Update once and every card you've shared shows the latest details."
  },
  {
    number: "05",
    icon: Languages,
    title: "Multi-language Profile",
    description:
      "Show your store in Hindi or the regional language your customers read best."
  },
  {
    number: "06",
    icon: MousePointerClick,
    title: "Tap & Click Analytics",
    description:
      "See who opened your collections after a visit and follow up before the next wedding or festive season."
  }
];

const useCases = [
  {
    number: "01",
    tag: "AT THE COUNTER",
    title: "The showroom handover",
    description:
      "A customer finishes a purchase and taps your card. Your collections and contact details are saved, so the next festive purchase starts with you.",
    points: [
      "Saved correctly in one tap",
      "Collections visible for next time"
    ],
    image: ASSETS.handover,
    icon: Store
  },
  {
    number: "02",
    tag: "WEDDINGS",
    title: "Bridal & family referrals",
    description:
      "One happy bridal customer forwards your profile in the family WhatsApp group. Your collections travel with your name to every relative planning a wedding.",
    points: [
      "One link carries your full catalogue",
      "Families share you with confidence"
    ],
    image: ASSETS.family,
    icon: Heart
  },
  {
    number: "03",
    tag: "FESTIVE SEASON",
    title: "The festive-season return",
    description:
      "Dhanteras, Akshaya Tritiya and wedding dates — customers who saved your profile open it, tap Call and buy from you first.",
    points: [
      "First call every festive season",
      "New designs shared on WhatsApp"
    ],
    image: ASSETS.festive,
    icon: Sparkles
  }
];

const comparisonFeatures = [
  "One-tap NFC sharing",
  "QR sharing",
  "Collections & catalogue built in",
  "Lead capture to WhatsApp",
  "Live analytics",
  "Update without reprinting",
  "Multi-language support",
  "One-time price (no monthly)"
];

const faqs = [
  {
    question: "What is the best digital visiting card for jewellers in India?",
    answer:
      "The best digital visiting card for jewellers in India is one customers keep: an NFC + QR card that opens your collections, showroom, gold-rate updates and one-tap Call and WhatsApp, all editable forever without reprinting. Blinq includes this with a one-time card price and 7 years of Pro included."
  },
  {
    question: "How do jewellers share contact details with customers?",
    answer:
      "Usually a shop card ends up in a drawer, or a number gets saved incorrectly at a busy counter. With Blinq, a jeweller taps their card or forwards one profile link. Collections, showroom details and WhatsApp arrive together and can be saved correctly in seconds."
  },
  {
    question: "Do customers need an app to see my collections?",
    answer:
      "No app is needed on either side. A customer taps the NFC card or scans the QR and your profile opens in their phone's browser — collections, Save Contact, Call and WhatsApp are ready. It works on iPhones and Android phones."
  },
  {
    question: "What happens if I open a new branch or my number changes?",
    answer:
      "Nothing needs to be reprinted. Add a new branch, update your number or festive timings once in the dashboard, and every card you've handed out points to the updated details."
  },
  {
    question: "Which card suits a jeweller — PVC or metal?",
    answer:
      "A gold-toned metal NFC card is a natural choice for a jewellery showroom because its premium finish complements the store. A PVC card works well as an everyday card for counter staff."
  },
  {
    question: "Is there a free plan before I buy a card?",
    answer:
      "Yes. Start with a free profile — a live digital visiting card with QR and link sharing at no cost. The physical NFC card is an optional one-time purchase with a GST invoice, and it includes 7 years of the Pro plan."
  },
  {
    question: "Can my profile be shown in Hindi?",
    answer:
      "Yes. Blinq profiles support multiple languages, so your store and collections can be shown in Hindi or the regional language your customers prefer."
  },
  {
    question: "Do I get a jewellery shop visiting card design with it?",
    answer:
      "Yes. When you order a physical card, the design team sets up your jewellery shop visiting card design with your showroom name, logo and brand colours before printing. A deep jewellery background with gold accents is a popular choice. The free plan includes the digital profile only."
  }
];

function Eyebrow({ children, light = false }) {
  return (
    <span className={`jw-eyebrow ${light ? "jw-eyebrow--light" : ""}`}>
      <i />
      {children}
    </span>
  );
}

function SectionHeading({ eyebrow, title, description, light = false }) {
  return (
    <div className={`jw-section-heading ${light ? "is-light" : ""}`}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function ProductCard({ product, index }) {
  return (
    <article className="jw-product-card">
      <Link
        to={product.link}
        className="jw-product-card__image"
        aria-label={`View ${product.name}`}
      >
        {product.badge && (
          <span className="jw-product-badge">{product.badge}</span>
        )}
        <span className="jw-product-number">
          0{index + 1}
        </span>
        <img
          src={product.image}
          alt={`${product.name} by Blinq`}
          loading="lazy"
          decoding="async"
        />
        <span className="jw-product-arrow">
          <ArrowUpRight size={17} />
        </span>
      </Link>

      <div className="jw-product-card__content">
        <div className="jw-product-title-row">
          <h3>{product.name}</h3>
          <span>{product.variant}</span>
        </div>

        <div className="jw-product-price">
          <strong>₹{product.price.toLocaleString("en-IN")}</strong>
          <del>₹{product.originalPrice.toLocaleString("en-IN")}</del>
        </div>

        <p className="jw-product-saving">
          Save ₹{product.saving.toLocaleString("en-IN")}
        </p>

        <Link to={product.link} className="jw-product-link">
          Explore product <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}

function Hero() {
  return (
    <section className="jw-hero">
      <div className="jw-hero__copy">
        <Eyebrow>MADE FOR JEWELLERY BUSINESSES</Eyebrow>

        <h1>
          The Jewellery Shop
          <br />
          Visiting Card
          <br />
          <em>Every Customer Keeps.</em>
        </h1>

        <p>
          A Blinq jeweller visiting card is an NFC + QR smart card:
          a customer taps it and your collections, showroom location
          and one-tap Call and WhatsApp are saved — so at the next
          wedding or festive purchase, they return to you, not the
          showroom next door.
        </p>

        <p className="jw-hero__secondary">
          The smart visiting card for jewellers whose business is built
          on trust and returning families — now that trust travels in
          every customer's phone.
        </p>

        <div className="jw-hero__chips">
          <span><Nfc size={14} /> NFC Tap + QR</span>
          <span><Phone size={14} /> One-Tap Call & WhatsApp</span>
          <span><Gem size={14} /> Collections & Catalogue</span>
          <span><Languages size={14} /> Multi-Language Profile</span>
        </div>

        <div className="jw-hero__actions">
          <a href="#jw-products" className="jw-button jw-button--dark">
            Choose Your Card <ArrowRight size={15} />
          </a>
          <a href="#jw-benefits" className="jw-button jw-button--outline">
            Explore Features
          </a>
        </div>

        <div className="jw-hero__footnote">
          <Nfc size={16} />
          TAP OR SCAN. NO APP REQUIRED.
        </div>
      </div>

      <div className="jw-hero__visual">
        <img
          src={ASSETS.hero}
          alt="Jeweller sharing a digital visiting card with a customer in a showroom"
          fetchPriority="high"
        />
        <div className="jw-hero__visual-note">
          <span>ONE SMART PROFILE</span>
          <strong>Your showroom. In their phone.</strong>
        </div>
        <span className="jw-hero__nfc">NFC + QR</span>
      </div>
    </section>
  );
}

function IntroStrip() {
  return (
    <section className="jw-intro-strip">
      <div>
        <Eyebrow light>BUILT ON TRUST. DESIGNED FOR RETURNING CUSTOMERS.</Eyebrow>
        <p>
          One smart card.
          <br />
          <em>Your collections, always close.</em>
        </p>
      </div>

      <div className="jw-intro-strip__right">
        <span>01</span><i />
        <span>02</span><i />
        <span>03</span>
        <small>TAP · BROWSE · RETURN</small>
      </div>
    </section>
  );
}

function FeaturedProduct() {
  return (
    <section className="jw-featured">
      <div className="jw-featured__visual">
        <img
          src={ASSETS.goldCard}
          alt="Gold metal NFC business card"
          loading="lazy"
        />
        <span className="jw-featured__stamp">THE SIGNATURE CARD</span>
      </div>

      <div className="jw-featured__content">
        <Eyebrow>THE PREMIUM PICK</Eyebrow>
        <span className="jw-featured__label">GOLD METAL NFC BUSINESS CARD</span>
        <h2>
          Luxury in your
          <br />
          <em>pocket.</em>
        </h2>
        <p>
          Luxe gold finish that makes the first impression unforgettable.
          A premium metal card for jewellery businesses where every detail
          reflects quality.
        </p>

        <ul className="jw-spec-list">
          <li><Check size={15} /> PVD gold-coated 0.8mm stainless steel</li>
          <li><Check size={15} /> 3.5 × 2 inch card size</li>
          <li><Check size={15} /> NFC chip + printed QR (dual mode)</li>
          <li><Check size={15} /> Laser-engraved name & logo</li>
          <li><Check size={15} /> Unlimited real-time profile edits</li>
          <li><Check size={15} /> Gold metal card + linked digital profile</li>
        </ul>

        <div className="jw-featured__price">
          <strong>₹2,199</strong>
          <del>₹2,699</del>
          <span>You save ₹500</span>
        </div>

        <Link to="/products/gold-metal-card" className="jw-button jw-button--dark">
          Explore Gold Card <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}

function WhyBlinq() {
  const points = [
    {
      number: "01",
      title: "Lead with your collections",
      text: "Point your card to your bridal, festive and daily-wear designs — one tap opens the pieces that bring a customer in, not just a number."
    },
    {
      number: "02",
      title: "A card as premium as your store",
      text: "Choose a finish worthy of a jewellery showroom — from clean PVC to gold-toned metal — and let the card itself signal quality."
    },
    {
      number: "03",
      title: "Tap or scan, any phone",
      text: "Tap on newer phones or scan the QR on any device — works on iPhone and Android, with no app to download."
    },
    {
      number: "04",
      title: "Update rates & designs anytime",
      text: "Add a new collection or update your details once and the same card stays current — no reprint."
    }
  ];

  return (
    <section className="jw-why">
      <div className="jw-why__visual">
        <img
          src={ASSETS.profile}
          alt="Jeweller digital profile displayed on a phone"
          loading="lazy"
        />
        <div className="jw-why__visual-caption">
          <span>YOUR DIGITAL SHOWROOM</span>
          <strong>Every collection, one tap away.</strong>
        </div>
      </div>

      <div className="jw-why__content">
        <Eyebrow>WHY BLINQ FOR JEWELLERS</Eyebrow>
        <h2>
          Why a Jewellery Shop
          <br />
          Visiting Card
          <br />
          <em>Works Harder.</em>
        </h2>
        <p className="jw-why__intro">
          In jewellery, trust brings customers back — and the card keeps
          you top of mind. A Blinq digital business card turns one tap or
          scan into your collections, showroom and WhatsApp, with no app
          to install and nothing to reprint when a new collection drops.
        </p>

        <div className="jw-why__points">
          {points.map((point) => (
            <article key={point.number}>
              <span>{point.number}</span>
              <div>
                <h3>{point.title}</h3>
                <p>{point.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function OldVsNew() {
  const oldWay = [
    "No collections, no showroom, nothing to see.",
    "Cards forgotten in a drawer until the next wedding.",
    "A reprint for every festive season's new range.",
    "You never know which customer kept your card."
  ];

  const newWay = [
    "Collections and showroom open in one tap.",
    "Customers enquire on WhatsApp about new pieces.",
    "Add a new collection anytime — no reprint.",
    "See who viewed your designs and came back."
  ];

  return (
    <section className="jw-old-new">
      <div className="jw-old-new__heading">
        <Eyebrow>THE DIFFERENCE IS IN THE DETAILS</Eyebrow>
        <h2>
          A Paper Card Can't
          <br />
          <em>Show a Single Design.</em>
        </h2>
        <p>
          Your collections bring customers back. A name and number
          on card stock can't.
        </p>
      </div>

      <div className="jw-old-new__grid">
        <article className="jw-old-card">
          <div className="jw-old-card__top">
            <span>THE OLD WAY</span>
            <X size={18} />
          </div>
          <h3>Just a name. Just a number.</h3>
          <ul>
            {oldWay.map((item) => (
              <li key={item}><X size={14} /> {item}</li>
            ))}
          </ul>
          <strong>STATIC. FORGETTABLE.</strong>
        </article>

        <article className="jw-new-card">
          <div className="jw-new-card__top">
            <span>THE BLINQ WAY</span>
            <Check size={18} />
          </div>
          <h3>Your showroom, one tap away.</h3>
          <ul>
            {newWay.map((item) => (
              <li key={item}><Check size={14} /> {item}</li>
            ))}
          </ul>
          <strong>LIVE. CURRENT. ALWAYS OPEN.</strong>
        </article>
      </div>
    </section>
  );
}

function Benefits() {
  return (
    <section className="jw-benefits" id="jw-benefits">
      <div className="jw-benefits__header">
        <div>
          <Eyebrow light>BUILT FOR JEWELLERY BUSINESSES</Eyebrow>
          <h2>
            Everything your
            <br />
            jewellery profile
            <br />
            <em>needs.</em>
          </h2>
        </div>

        <div className="jw-benefits__intro">
          <p>
            Everything a jewellery business needs to turn one purchase
            into a lifetime customer — from your collections and showroom
            details to WhatsApp enquiries and profile analytics.
          </p>
          <span>01 — 06 / BUILT INTO YOUR PROFILE</span>
        </div>
      </div>

      <div className="jw-benefits__grid">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <article className="jw-benefit-card" key={benefit.number}>
              <div className="jw-benefit-card__top">
                <span>{benefit.number}</span>
                <Icon size={21} strokeWidth={1.5} />
              </div>
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function UseCases() {
  return (
    <section className="jw-usecases">
      <div className="jw-usecases__heading">
        <Eyebrow>WHERE YOU'LL USE IT</Eyebrow>
        <h2>
          Where Jewellers Use Blinq
          <br />
          <em>Every Season.</em>
        </h2>
        <p>
          From the showroom counter to the bride's family group —
          the card keeps you their jeweller.
        </p>
      </div>

      <div className="jw-usecases__grid">
        {useCases.map((item) => {
          const Icon = item.icon;

          return (
            <article className="jw-usecase-card" key={item.number}>
              <div className="jw-usecase-card__image">
                <img src={item.image} alt={item.title} loading="lazy" />
                <span>{item.number}</span>
              </div>

              <div className="jw-usecase-card__body">
                <div className="jw-usecase-card__tag">
                  <Icon size={13} /> {item.tag}
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <ul>
                  {item.points.map((point) => (
                    <li key={point}><Check size={14} /> {point}</li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Products() {
  return (
    <section className="jw-products" id="jw-products">
      <div className="jw-products__header">
        <div>
          <Eyebrow>THE BLINQ COLLECTION</Eyebrow>
          <h2>
            Choose Your
            <br />
            <em>Shop Card.</em>
          </h2>
          <p>
            Every card comes with your full digital profile, 7 years
            of Pro and a GST invoice — a finish that matches your store.
          </p>
        </div>

        <Link to="/products" className="jw-view-all">
          View all products <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="jw-products__grid">
        {products.map((product, index) => (
          <ProductCard
            key={product.name}
            product={product}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
        }
      },
      { threshold: 0.35 }
    );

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

      setCounts([
        Math.round(1000 * eased),
        Math.round(750 * eased),
        Math.round(7 * eased)
      ]);

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  const milestones = [
    {
      icon: UserRound,
      value: `${counts[0].toLocaleString("en-IN")}+`,
      label: "Identities created",
      note: "As of Nov 2026"
    },
    {
      icon: Package,
      value: `${counts[1].toLocaleString("en-IN")}+`,
      label: "Products shipped",
      note: "As of Nov 2026"
    },
    {
      icon: Truck,
      value: `${counts[2]}–10`,
      label: "Days to deliver",
      note: "Order to doorstep"
    }
  ];

  return (
    <section
      className={`jw-traction ${started ? "is-active" : ""}`}
      ref={sectionRef}
    >
      <div className="jw-traction__container">
        <div className="jw-traction__heading">
          <span className="jw-eyebrow jw-eyebrow--light">
            <i /> OUR JOURNEY SO FAR
          </span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>

        <div className="jw-traction__timeline">
          <div className="jw-traction__track" />
          <div className="jw-traction__progress" />

          {milestones.map((item, index) => {
            const Icon = item.icon;

            return (
              <article
                className={`jw-traction__item jw-traction__item--${index + 1}`}
                key={item.label}
              >
                <div className="jw-traction__icon">
                  <Icon size={23} strokeWidth={1.8} />
                </div>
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

function Comparison() {
  return (
    <section className="jw-comparison">
      <div className="jw-comparison__heading">
        <Eyebrow light>THE DIFFERENCE IS CLEAR</Eyebrow>
        <h2>
          Shop Card vs Paper
          <br />
          <em>vs Link-in-Bio.</em>
        </h2>
        <p>
          A link-in-bio suits a social bio, but it isn't built to tap
          into a customer's phone at the counter. Here's what your
          jewellery business can keep together in one profile.
        </p>
      </div>

      <div className="jw-comparison__layout">
        <div className="jw-comparison__brand">
          <Gem size={24} />
          <strong>BLINQ</strong>
          <span>ALL-IN-ONE</span>
        </div>

        <div className="jw-comparison__features">
          {comparisonFeatures.map((feature, index) => (
            <div className="jw-comparison__row" key={feature}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{feature}</strong>
              <Check size={16} />
            </div>
          ))}
        </div>

        <div className="jw-comparison__alternatives">
          <div>
            <span>PAPER CARD</span>
            <p>Printed</p>
          </div>
          <div>
            <span>LINK-IN-BIO</span>
            <p>Linktree, etc.</p>
          </div>
        </div>
      </div>
      <p className="jw-comparison__note">
        The reference page lists these capabilities for comparison; it
        does not expose the individual competitor status for every row.
      </p>
    </section>
  );
}

function FAQ() {
  const [activeFaq, setActiveFaq] = useState(0);

  return (
    <section className="jw-faq">
      <div className="jw-faq__heading">
        <Eyebrow>NEED TO KNOW MORE?</Eyebrow>
        <h2>
          Jewellery Shop
          <br />
          Visiting Card
          <br />
          <em>FAQs.</em>
        </h2>
        <p>What jewellers ask before going digital.</p>
        <div className="jw-faq__decoration">?</div>
      </div>

      <div className="jw-faq__list">
        {faqs.map((faq, index) => {
          const isActive = activeFaq === index;

          return (
            <article
              className={`jw-faq__item ${isActive ? "is-active" : ""}`}
              key={faq.question}
            >
              <button
                type="button"
                aria-expanded={isActive}
                onClick={() => setActiveFaq(isActive ? -1 : index)}
              >
                <span>{faq.question}</span>
                <span className="jw-faq__toggle">
                  {isActive ? "−" : "+"}
                </span>
              </button>

              <div className="jw-faq__answer">
                <p>{faq.answer}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ExploreMore() {
  const links = [
    { title: "Digital Business Card for Professionals", to: "/professional-profile" },
    { title: "NFC Business Card India", to: "/products" },
    { title: "Digital Visiting Card for Boutiques", to: "/business/boutiques" }
  ];

  return (
    <section className="jw-explore">
      <div className="jw-explore__heading">
        <Eyebrow>EXPLORE MORE</Eyebrow>
        <h2>
          More for Retail
          <br />
          <em>& Business.</em>
        </h2>
      </div>

      <div className="jw-explore__links">
        {links.map((link, index) => (
          <Link to={link.to} key={link.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{link.title}</strong>
            <ArrowUpRight size={16} />
          </Link>
        ))}
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="jw-final-cta">
      <div className="jw-final-cta__inner">
        <div className="jw-final-cta__copy">
          <Eyebrow light>YOUR SHOWROOM. ONE SMART IDENTITY.</Eyebrow>
          <h2>
            Be the Jeweller
            <br />
            Every Family
            <br />
            <em>Comes Back To.</em>
          </h2>
          <p>
            Get the smart visiting card for jewellers whose customers
            return for every wedding and festival — one tap today,
            their jeweller for life.
          </p>

          <div className="jw-final-cta__actions">
            <Link to="/signup" className="jw-cta-button jw-cta-button--light">
              Start Free <ArrowRight size={15} />
            </Link>
            <Link to="/products" className="jw-cta-button jw-cta-button--outline">
              Shop Cards <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="jw-final-cta__note">
            One-time card price <i /> 7 years of Pro <i /> GST invoice
          </div>
        </div>

        <div className="jw-final-cta__visual">
          <img
            src={ASSETS.hero}
            alt="Jeweller sharing his digital business profile"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

export default function Jewellers() {
  return (
    <main className="jw-page">
      <SEO
        title="NFC Digital Business Card for Jewellers & Showrooms"
        description="Showcase jewellery collections, showroom location, WhatsApp catalogue, and Google reviews in one tap with Blinq smart NFC cards for jewellers."
        path="/business-identity/jewellers"
      />
      <Hero />
      <IntroStrip />
      <FeaturedProduct />
      <WhyBlinq />
      <OldVsNew />
      <Benefits />
      <UseCases />
      <Products />
      <EarlyTraction />
      <Comparison />
      <FAQ />
      <ExploreMore />
      <FinalCTA />
    </main>
  );
}
