
import React, { useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  X,
  Nfc,
  ContactRound,
  RefreshCw,
  Star,
  MousePointerClick,
  Users,
  Languages,
  CreditCard,
  ShieldCheck,
  Sparkles,
  ChevronDown,
  Globe,
  UserRound,
  Package,
  Truck,
  Menu
} from "lucide-react";
import { Link } from "react-router-dom";
import DirectoryCardGrid from "../../components/common/DirectoryCardGrid.jsx";
import SEO from "../../components/common/SEO.jsx";
import "./BusinessIdentity.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794311171036-teams.webp",

  reviewCard:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794644107243-custom-google-review-card.webp",

  reviewStandee:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796446161957-custom-acrylic-google-review-standee.webp",

  combo:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794643002895-standee-and-card-combo.webp",

  blackMetal:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381022092-black-metal-cardartboard-60.webp",

  goldMetal:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381118239-gold-metal-cardartboard-60.webp",

  roseGoldMetal:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381138349-rose-gold-metal-cardartboard-60.webp",

  tapReview:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792216121990-tap-or-scan-to-open-your-link.webp",

  frontBack:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792669616804-floating-front-and-back-review-cards.webp",

  designProof:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793096099455-your-design-proof-app-mockup.webp",

  cardSetup:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793096393340-card-setup_-review-link-ready.webp",

  analytics:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793096938263-profiletap-analytics-nfc-review-card.webp"
};

const products = [
  {
    name: "Custom Google Review Card",
    price: 699,
    originalPrice: 999,
    saving: 300,
    badge: "POPULAR",
    variant: "White",
    image: ASSETS.reviewCard,
    link: "/products/custom-google-review-card?variant=white"
  },
  {
    name: "Custom Google Review Standee",
    price: 1299,
    originalPrice: 1799,
    saving: 500,
    variant: "White",
    image: ASSETS.reviewStandee,
    link: "/products/custom-google-review-standee?variant=white"
  },
  {
    name: "Google Review Standee + Card Combo",
    price: 1699,
    originalPrice: 1998,
    saving: 299,
    badge: "VALUE COMBO",
    variant: "Black",
    image: ASSETS.combo,
    link: "/products/google-review-standee-card-combo?variant=black"
  },
  {
    name: "Metal NFC Business Card",
    price: 1899,
    originalPrice: 2599,
    saving: 700,
    badge: "PREMIUM",
    variant: "Black",
    image: ASSETS.blackMetal,
    link: "/products/metal-nfc-business-card?variant=black"
  },
  {
    name: "Metal NFC Business Card",
    price: 2299,
    originalPrice: 3199,
    saving: 900,
    variant: "Gold",
    image: ASSETS.goldMetal,
    link: "/products/metal-nfc-business-card?variant=gold"
  },
  {
    name: "Metal NFC Business Card",
    price: 2299,
    originalPrice: 3199,
    saving: 900,
    variant: "Rose Gold",
    image: ASSETS.roseGoldMetal,
    link: "/products/metal-nfc-business-card?variant=rose-gold"
  }
];

const clients = [
  {
    name: "Axis Bank",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792668186767-logo-7artboard-30.png&w=2560"
  },
  {
    name: "ChessMates",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792668187145-logo-7artboard-40.png&w=2560"
  },
  {
    name: "House of Pras",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792668187213-logo-7artboard-60.png&w=2560"
  },
  {
    name: "Media Barn",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792668187280-logo-7artboard-20.png&w=2560"
  },
  {
    name: "United Registrar of Systems",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792668187361-logo-3artboard-100.png&w=2560"
  },
  {
    name: "Dream Design Infra",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792668187444-logo-3artboard-90.png&w=2560"
  },
  {
    name: "Gee Carbons",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792668187514-logo-3artboard-80.png&w=2560"
  },
  {
    name: "Learning Labs",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792668187630-learning-labsartboard-10.png&w=2560"
  },
  {
    name: "C99 Media",
    image: "https://profiletap.io/_next/image?q=75&url=https%3A%2F%2Fprofiletap-asset.s3.ap-south-1.amazonaws.com%2Fwebsite-assets%2F1792668187729-c99artboard-10.png&w=2560"
  }
];

const features = [
  {
    number: "01",
    icon: ContactRound,
    title: "Save Contact in One Tap",
    description:
      "Your details go straight into the other person's phone, so nobody has to type your number by hand.",
    image: ASSETS.tapReview
  },
  {
    number: "02",
    icon: RefreshCw,
    title: "Always Up to Date",
    description:
      "Edit once and every card, QR and link you have already shared shows the new details.",
    image: ASSETS.cardSetup
  },
  {
    number: "03",
    icon: Star,
    title: "Collect Google Reviews",
    description:
      "Add your Google review link so happy customers can leave a review in one tap, using simple review collection tools.",
    image: ASSETS.reviewCard
  },
  {
    number: "04",
    icon: MousePointerClick,
    title: "Tap Count",
    description:
      "Your profile keeps a tap count, so you can see how often your card is being opened.",
    image: ASSETS.analytics
  },
  {
    number: "05",
    icon: Users,
    title: "Capture Leads",
    description:
      "An enquiry form on your profile collects details from people who want a call back, and Exchange lets them send you their contact.",
    image: ASSETS.hero
  },
  {
    number: "06",
    icon: Languages,
    title: "Multi-Language Support",
    description:
      "Multi-language support lets you show your profile in the language your customer reads.",
    image: ASSETS.frontBack
  }
];

const pricingBenefits = [
  {
    number: "01",
    icon: CreditCard,
    title: "One-Time Price, No Monthly Fee",
    description:
      "Pay once for your card and your profile stays live. There is no recurring charge to keep it online."
  },
  {
    number: "02",
    icon: Sparkles,
    title: "7 Years of Pro Included",
    description:
      "Every card comes with 7 years of Pro at no extra cost, including lead capture, brand themes and the Exchange button."
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Free Plan, Too",
    description:
      "Prefer to start free? The free plan lets you build and share your profile before you order a card."
  },
  {
    number: "04",
    icon: ArrowUpRight,
    title: "Upgrade Only If You Need To",
    description:
      "If you need more later, you can upgrade at any time. It is optional."
  }
];

const comparisonRows = [
  {
    name: "Update details live, no reprinting",
    values: ["yes", "no", "yes"]
  },
  {
    name: "Share by QR and NFC",
    values: ["yes", "no", "varies"]
  },
  {
    name: "Catalogue and services on the profile",
    values: ["yes", "limited", "limited"]
  },
  {
    name: "Built-in review collection tools",
    values: ["yes", "no", "no"]
  },
  {
    name: "Lead capture",
    values: ["yes", "no", "varies"]
  },
  {
    name: "Multi-language support",
    values: ["yes", "no", "sometimes"]
  },
  {
    name: "One-time price, no subscription",
    values: ["yes", "per print run", "usually subscription"]
  },
  {
    name: "Tap count on your profile",
    values: ["yes", "no", "varies"]
  }
];

const faqs = [
  {
    question: "What is a business identity card?",
    answer:
      "A business identity card is a PVC, wooden or metal card with an NFC chip and a printed QR that opens your business digital profile. That profile holds your contact details, links, catalogue and review link, and anyone who taps or scans it can save you to their phone without installing an app."
  },
  {
    question: "What should a business identity card include?",
    answer:
      "Your name, business name, phone, WhatsApp and email, plus the links customers use most: your Google Maps location, website, catalogue and Google review link. On Blinq you can add all of these to one profile and change any of them later without reprinting the card."
  },
  {
    question: "Is a business identity card the same as an employee ID card?",
    answer:
      "No. An employee ID card is a photo badge for office entry. A Blinq business identity card is for sharing your business: one tap or scan opens your profile with contact details, links, catalogue and reviews, and the other person can save it to their phone without an app."
  },
  {
    question: "Is Blinq good for small business owners?",
    answer:
      "Yes. Prices are in INR and paid once, customers can reach you on WhatsApp straight from your profile, the profile supports multiple languages, and you can change your details anytime without reprinting."
  },
  {
    question: "Is there a digital profile for small business in India?",
    answer:
      "Yes. Blinq is a digital profile for small business India-wide: pay once for the card and the profile holds your contact details, catalogue, links and review link, with lead capture and a tap count included. Customers open it by tapping your NFC card, scanning the QR or opening a link you send on WhatsApp."
  },
  {
    question: "Who is Blinq's business identity card for?",
    answer:
      "Shop owners, solo professionals and growing teams. Blinq works as a professional identity platform: a solo consultant starts with a digital profile for professionals, and as the business adds people it becomes an identity platform for businesses, with each person keeping their own profile."
  },
  {
    question: "Do people need an app to open my card?",
    answer:
      "No. They tap your NFC card or scan your QR and your profile opens in the browser. You can also send a plain link over WhatsApp or email."
  },
  {
    question: "Can I update my details after sharing?",
    answer:
      "Yes. Change your number, catalogue or links once, and every QR, card and link you have already shared shows the new version. You don't need to reprint or resend anything."
  },
  {
    question: "Does it support languages other than English?",
    answer:
      "Yes. With multi-language support, customers can switch your profile to the language they read best."
  },
  {
    question: "Can restaurants and salons collect Google reviews with Blinq?",
    answer:
      "Yes. Customers tap or scan to leave a review using simple review collection tools, without installing an app."
  },
  {
    question: "Which types of businesses use Blinq visiting cards?",
    answer:
      "Retail and service businesses use it, including boutiques, marketing agencies and network marketing professionals. Each shares a live business profile by QR or NFC and can update it anytime without reprinting. Property teams and event and wedding teams can also use their own setup."
  },
  {
    question: "Can my staff get their own Blinq cards under my business?",
    answer:
      "Yes. Blinq Teams gives each employee their own NFC card and profile, while the business manages all of them from one dashboard. Customers save the staff member they actually dealt with, and enquiries from every tap can be collected through a lead form."
  }
];

const businessTypes = [
  { name: "Salon Owners", slug: "salon-owners" },
  { name: "Jewellers", slug: "jewellers" },
  { name: "Contractors", slug: "contractors" },
  { name: "Gym Trainers", slug: "gym-trainers" },
  { name: "Fashion Designers", slug: "fashion-designers" },
  { name: "Pest Control", slug: "pest-control" },
  { name: "DJs", slug: "djs" },
  { name: "Wedding Planners", slug: "wedding-planners" },
  { name: "Travel Agents", slug: "travel-agents" },
  { name: "Tiffin Services", slug: "tiffin-services" },
  { name: "Caterers", slug: "caterers" },
  { name: "Electricians", slug: "electricians" },
  { name: "Plumbers", slug: "plumbers" }
];

function Eyebrow({ children, light = false }) {
  return (
    <span className={`bi-eyebrow ${light ? "bi-eyebrow--light" : ""}`}>
      <i />
      {children}
    </span>
  );
}

function SectionHeading({ eyebrow, title, description, light = false }) {
  return (
    <div className={`bi-section-heading ${light ? "is-light" : ""}`}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function ProductCard({ product, index }) {
  return (
    <article className="bi-product-card">
      <Link
        to={product.link}
        className="bi-product-card__image"
        aria-label={`View ${product.name}`}
      >
        {product.badge && (
          <span className="bi-product-badge">{product.badge}</span>
        )}

        <span className="bi-product-number">
          0{index + 1}
        </span>

        <img
          src={product.image}
          alt={`${product.name} ${product.variant} by Blinq`}
          loading="lazy"
          decoding="async"
        />

        <span className="bi-product-arrow">
          <ArrowUpRight size={17} />
        </span>
      </Link>

      <div className="bi-product-card__content">
        <div className="bi-product-title-row">
          <h3>{product.name}</h3>
          <span>{product.variant}</span>
        </div>

        <div className="bi-product-price">
          <strong>₹{product.price.toLocaleString("en-IN")}</strong>
          <del>₹{product.originalPrice.toLocaleString("en-IN")}</del>
        </div>

        <p className="bi-product-saving">
          Save ₹{product.saving.toLocaleString("en-IN")}
        </p>

        <Link to={product.link} className="bi-product-link">
          Explore product <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}

function ClientLogos() {
  return (
    <section className="bi-clients">
      <div className="bi-clients__heading">
        <Eyebrow>TRUSTED BY PROFESSIONALS</Eyebrow>
        <h2>Professionals and businesses using Blinq</h2>
      </div>

      <div className="bi-clients__grid">
        {clients.map((client) => (
          <div className="bi-client-logo" key={client.name}>
            <img
              src={client.image}
              alt={client.name}
              loading="lazy"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function FeatureSection() {
  return (
    <section className="bi-features" id="bi-features">
      <div className="bi-features__top">
        <div>
          <Eyebrow>INCLUDED WITH EVERY CARD</Eyebrow>
          <h2>
            Everything your
            <br />
            smart business profile
            <br />
            <em>does.</em>
          </h2>
        </div>

        <div className="bi-features__intro">
          <p>
            Blinq is a professional identity platform: your contact card,
            links, catalogue, review link and tap count live in one profile
            you control, and seven years of Pro come with every card.
          </p>
          <span>01 — 06 / BUILT INTO YOUR PROFILE</span>
        </div>
      </div>

      <div className="bi-features__grid">
        {features.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <article className="bi-feature-card" key={feature.number}>
              <div className="bi-feature-card__image">
                <img
                  src={feature.image}
                  alt={feature.title}
                  loading="lazy"
                />
                <span className="bi-feature-number">
                  {feature.number}
                </span>
              </div>

              <div className="bi-feature-card__body">
                <div className="bi-feature-card__title">
                  <span><Icon size={17} /></span>
                  <h3>{feature.title}</h3>
                </div>
                <p>{feature.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function PricingSection() {
  return (
    <section className="bi-pricing">
      <div className="bi-pricing__header">
        <Eyebrow>PRICING MADE SIMPLE</Eyebrow>
        <h2>
          One-time price.
          <br />
          <em>Seven years of Pro included.</em>
        </h2>
        <p>
          Buy your business identity card once and keep using it for years
          with no monthly fee. Upgrading later is optional.
        </p>
      </div>

      <div className="bi-pricing__grid">
        {pricingBenefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <article className="bi-pricing-card" key={benefit.number}>
              <div className="bi-pricing-card__top">
                <span>{benefit.number}</span>
                <Icon size={22} strokeWidth={1.5} />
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

    if (element) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;

    const duration = 1800;
    const startTime = performance.now();
    let frame;

    const animate = (now) => {
      const progress = Math.min(
        (now - startTime) / duration,
        1
      );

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
      className={`rp-traction ${started ? "is-active" : ""}`}
      ref={sectionRef}
    >
      <div className="rp-traction__container">
        <div className="rp-traction__heading">
          <span className="rp-eyebrow">
            OUR JOURNEY SO FAR
          </span>

          <h2>Early Traction</h2>

          <p>Small steps. Meaningful connections.</p>
        </div>

        <div className="rp-traction__timeline">
          <div className="rp-traction__track" />
          <div className="rp-traction__progress" />

          {milestones.map((item, index) => {
            const Icon = item.icon;

            return (
              <article
                className={`rp-traction__item rp-traction__item--${index + 1}`}
                key={item.label}
              >
                <div className="rp-traction__icon">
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

function ComparisonValue({ value }) {
  if (value === "yes") {
    return <span className="bi-comparison-check"><Check size={14} /></span>;
  }

  if (value === "no") {
    return <span className="bi-comparison-cross"><X size={14} /></span>;
  }

  return <span className="bi-comparison-partial">{value}</span>;
}

function ComparisonSection() {
  return (
    <section className="bi-comparison">
      <div className="bi-comparison__heading">
        <Eyebrow light>THE DIFFERENCE IS CLEAR</Eyebrow>
        <h2>
          Business identity card
          <br />
          vs paper vs generic apps.
        </h2>
        <p>
          How a Blinq card compares with a printed card and a generic
          profile app. If you only need a single link, a simpler tool
          may be enough.
        </p>
      </div>

      <div className="bi-comparison__table-wrap">
        <table className="bi-comparison__table">
          <thead>
            <tr>
              <th>Capability</th>
              <th className="bi-comparison__featured">
                <strong>◉ Blinq</strong>
                <small>Business identity card</small>
              </th>
              <th>
                <strong>Paper card</strong>
                <small>Printed</small>
              </th>
              <th>
                <strong>Generic profile apps</strong>
                <small>Link-in-bio / vCard</small>
              </th>
            </tr>
          </thead>

          <tbody>
            {comparisonRows.map((row) => (
              <tr key={row.name}>
                <td>{row.name}</td>
                {row.values.map((value, index) => (
                  <td
                    key={`${row.name}-${index}`}
                    className={index === 0 ? "bi-comparison__featured" : ""}
                  >
                    <ComparisonValue value={value} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FAQSection() {
  const [activeFaq, setActiveFaq] = useState(0);

  return (
    <section className="bi-faq" id="bi-faq">
      <div className="bi-faq__heading">
        <Eyebrow>NEED TO KNOW MORE?</Eyebrow>
        <h2>
          Business Identity
          <br />
          Card FAQs
        </h2>
        <p>
          Everything you need to know about smart business cards,
          digital profiles and how Blinq works.
        </p>
        <div className="bi-faq__decoration">?</div>
      </div>

      <div className="bi-faq__list">
        {faqs.map((faq, index) => {
          const isActive = activeFaq === index;

          return (
            <article
              className={`bi-faq__item ${isActive ? "is-active" : ""}`}
              key={faq.question}
            >
              <button
                type="button"
                aria-expanded={isActive}
                onClick={() => setActiveFaq(isActive ? -1 : index)}
              >
                <span>{faq.question}</span>
                <span className="bi-faq__toggle">
                  {isActive ? "−" : "+"}
                </span>
              </button>

              <div className="bi-faq__answer">
                <p>{faq.answer}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function BusinessCategories() {
  return <DirectoryCardGrid
    eyebrow="EXPLORE MORE"
    title="Digital visiting cards"
    accentTitle="for business owners."
    description="See how local businesses use a digital visiting card to win customers."
    countLabel={`${businessTypes.length} BUSINESS TYPES`}
    items={businessTypes.map((type) => ({ title: type.name, subtitle: "Business profile", href: `/business-identity/${type.slug}` }))}
  />;
}

function FinalCTA() {
  return (
    <section className="bi-final-cta">
      <div className="bi-final-cta__inner">
        <div className="bi-final-cta__copy">
          <Eyebrow light>YOUR BUSINESS. ONE SMART IDENTITY.</Eyebrow>

          <h2>
            Get your
            <br />
            Business Identity
            <br />
            <em>Card.</em>
          </h2>

          <p>
            Build your profile in minutes, pick a card, and share it
            with one tap. Edit it whenever your details change.
          </p>

          <div className="bi-final-cta__actions">
            <Link to="/signup" className="bi-cta-button bi-cta-button--light">
              Create Your Free Profile <ArrowRight size={15} />
            </Link>

            <Link to="/products" className="bi-cta-button bi-cta-button--outline">
              Shop Products <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="bi-final-cta__note">
            Lead capture <i /> Tap count <i /> Multi-language support
          </div>
        </div>

        <div className="bi-final-cta__visual">
          <img
            src={ASSETS.hero}
            alt="Blinq digital business profiles on smartphones"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

export default function BusinessIdentity() {
  return (
    <main className="bi-page">
      <SEO
        title="NFC Business Identity Cards for Teams & Owners"
        description="Launch a smart Blinq business identity card with instant contact sharing, WhatsApp, team profiles, analytics, and QR backup. No app required."
        path="/business-identity"
      />
      {/* HERO */}
      <section className="bi-hero">
        <div className="bi-hero__copy">
          <Eyebrow>NFC BUSINESS IDENTITY</Eyebrow>

          <h1>
            Business Identity
            <br />
            <em>Card.</em>
          </h1>

          <p>
            A business identity card from Blinq opens your business
            digital profile with one tap or scan: contact details,
            links, catalogue and your Google review link in one place.
            Pick a PVC, wooden or metal card, pay once, and edit the
            profile whenever your number, offer or address changes.
            The people you meet save you to their phone without
            installing an app.
          </p>

          <div className="bi-hero__actions">
            <a href="#bi-products" className="bi-button bi-button--dark">
              Choose Your Card <ArrowRight size={15} />
            </a>

            <a href="#bi-features" className="bi-button bi-button--outline">
              Explore Features
            </a>
          </div>

          <div className="bi-hero__footnote">
            <Nfc size={16} />
            TAP OR SCAN. NO APP REQUIRED.
          </div>
        </div>

        <div className="bi-hero__visual">
          <img
            src={ASSETS.hero}
            alt="Business digital identity profiles on smartphones"
            fetchPriority="high"
          />

          <div className="bi-hero__visual-note">
            <span>ONE SMART PROFILE</span>
            <strong>Everything connected.</strong>
          </div>

          <span className="bi-hero__nfc">NFC</span>
        </div>
      </section>

      {/* INTRO STRIP */}
      <section className="bi-intro-strip">
        <div>
          <Eyebrow light>THE NEW WAY TO CONNECT</Eyebrow>
          <p>
            One smart card.
            <br />
            <em>Your entire business identity.</em>
          </p>
        </div>

        <div className="bi-intro-strip__right">
          <span>01</span><i />
          <span>02</span><i />
          <span>03</span>
          <small>TAP · OPEN · CONNECT</small>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="bi-products" id="bi-products">
        <div className="bi-products__header">
          <div>
            <Eyebrow>THE BLINQ COLLECTION</Eyebrow>
            <h2>
              Choose Your
              <br />
              <em>Business Identity Card.</em>
            </h2>
            <p>
              Pick a card that represents your business. Every card
              connects to your smart digital identity profile.
            </p>
          </div>

          <Link to="/products" className="bi-view-all">
            View all products <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="bi-products__grid">
          {products.map((product, index) => (
            <ProductCard
              key={`${product.name}-${product.variant}`}
              product={product}
              index={index}
            />
          ))}
        </div>
      </section>

      {/* CLIENT LOGOS */}
      <ClientLogos />

      {/* PROFILE FEATURES */}
      <FeatureSection />

      {/* PRICING */}
      <PricingSection />

      {/* EARLY TRACTION */}
      <EarlyTraction />

      {/* COMPARISON */}
      <ComparisonSection />

      {/* FAQ */}
      <FAQSection />

      {/* INDUSTRIES */}
      <BusinessCategories />

      {/* FINAL CTA */}
      <FinalCTA />
    </main>
  );
}
