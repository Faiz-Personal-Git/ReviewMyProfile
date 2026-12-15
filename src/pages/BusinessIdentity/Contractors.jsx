
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Nfc,
  MessageCircle,
  BriefcaseBusiness,
  HardHat,
  Building2,
  Languages,
  RefreshCw,
  ContactRound,
  UserRound,
  Package,
  Truck,
  ChevronDown,
  Phone,
  Globe,
  Users,
  Ruler,
  ClipboardList,
  MapPin
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Contractors.css";

import SEO from "../../components/common/SEO.jsx";

const ASSETS = {
  hero:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785394101828-contractor-hero-profile.webp",

  site:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785223965795-uc-site.webp",

  architect:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782997730862-ps-new.webp",

  society:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783158393856-agent-sells-property.webp",

  pvcWhite:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793616813811-customised-business-nfc-card-white-pvc.webp",

  metalBlack:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381022092-black-metal-cardartboard-60.webp"
};

const products = [
  {
    name: "ProfileTap NFC Business Card",
    variant: "White PVC",
    price: 599,
    originalPrice: 849,
    saving: 250,
    image: ASSETS.pvcWhite,
    badge: "EVERYDAY CARD",
    link: "/products/pvc-nfc-business-card?variant=white"
  },
  {
    name: "ProfileTap NFC Business Card",
    variant: "Black PVC",
    price: 649,
    originalPrice: 899,
    saving: 250,
    image: ASSETS.pvcWhite,
    badge: "",
    link: "/products/pvc-nfc-business-card?variant=black"
  },
  {
    name: "Custom NFC Business Card",
    variant: "White",
    price: 899,
    originalPrice: 1249,
    saving: 350,
    image: ASSETS.pvcWhite,
    badge: "YOUR FIRM LOGO",
    link: "/products/custom-nfc-business-card?variant=white"
  },
  {
    name: "Custom NFC Business Card",
    variant: "Black",
    price: 999,
    originalPrice: 1399,
    saving: 400,
    image: ASSETS.metalBlack,
    badge: "",
    link: "/products/custom-nfc-business-card?variant=black"
  },
  {
    name: "Metal NFC Business Card",
    variant: "Black",
    price: 1899,
    originalPrice: 2599,
    saving: 700,
    image: ASSETS.metalBlack,
    badge: "PREMIUM",
    link: "/products/metal-nfc-business-card?variant=black"
  }
];

const features = [
  {
    number: "01",
    icon: BriefcaseBusiness,
    title: "Trades and project sizes",
    description:
      "List civil, interiors, waterproofing or turnkey work and the size of job you take."
  },
  {
    number: "02",
    icon: MessageCircle,
    title: "Site coordination on WhatsApp",
    description:
      "Clients, architects and site engineers reach you in one tap, without copying a number."
  },
  {
    number: "03",
    icon: ContactRound,
    title: "Contact exchange",
    description:
      "The site owner saves your number and can send theirs back in the same step."
  },
  {
    number: "04",
    icon: Nfc,
    title: "Works without the card",
    description:
      "Show the QR on your phone screen when the card is left in the vehicle."
  },
  {
    number: "05",
    icon: Languages,
    title: "Multi-language support",
    description:
      "Add a second language for clients and site teams, switched with the globe button."
  },
  {
    number: "06",
    icon: RefreshCw,
    title: "Current years later",
    description:
      "A new trade or office number is one edit, and every card from past sites shows it."
  }
];

const useCases = [
  {
    number: "01",
    eyebrow: "ON SITE",
    title: "The site walk-through",
    description:
      "A client visiting the site asks what else you handle. The QR on your phone gets scanned in seconds and your full scope of work opens on their phone, with no card to pull out of a dusty pocket.",
    points: [
      "Your full scope of work opens instantly",
      "No physical card needed at the site"
    ],
    image: ASSETS.site
  },
  {
    number: "02",
    eyebrow: "ARCHITECT & BUILDER NETWORK",
    title: "The relationship that brings repeat work",
    description:
      "Most contract work arrives through an architect or builder who trusts you. Tap your card into their phone once and your trades sit alongside your number, ready to be forwarded when their next project needs a contractor.",
    points: [
      "Your trades stay with your contact",
      "One profile can be forwarded to the next client"
    ],
    image: ASSETS.architect
  },
  {
    number: "03",
    eyebrow: "SOCIETY PROJECTS",
    title: "When a committee is comparing contractors",
    description:
      "Society repainting and repair work gets decided in a group chat you are not in. A profile link forwarded into that group carries your trades and your contact together, so the committee knows exactly who you are.",
    points: [
      "One link carries your services and contact",
      "Your details reach the whole committee"
    ],
    image: ASSETS.society
  }
];

const faqs = [
  {
    question:
      "What is the best digital visiting card for contractors in India?",
    answer:
      "One that shows your trades and project sizes, survives site conditions and can be edited as your work changes. That is what most firms want from the best digital visiting card for contractors in India, and the PVC card does it at a one-time price."
  },
  {
    question: "How do contractors share contact details on site?",
    answer:
      "Usually a paper card that gets dusty and lost, or a number written in a site diary. With Blinq you tap the card or show the QR on your phone, and your trades and WhatsApp arrive together. That is how contractors share contact details that still work two years later."
  },
  {
    question: "What should a contractor visiting card include?",
    answer:
      "Your firm name and logo, your role, your main trades, a phone and WhatsApp number and the areas you work in. Keep project sizes, past sites and team details on the profile, where you can update them as each job closes."
  },
  {
    question: "How much does a contractor visiting card cost in India?",
    answer:
      "White PVC is ₹599, the custom card with your firm logo starts at ₹899 and black metal is ₹1,899. Each is a one-time price with 7 years of Pro, and we ship the NFC card India-wide with free delivery."
  },
  {
    question:
      "Can I list my trades and project sizes on a contractor visiting card?",
    answer:
      "Yes, on the profile behind it. Spell out civil, interiors, turnkey, renovation or waterproofing and the size of job you take, so enquiries arrive already qualified and nobody wastes a site visit. A painting contractor visiting card, for example, can list the finishes and paint brands you work with."
  },
  {
    question:
      "Can a site owner save my number and send me theirs from my card?",
    answer:
      "Yes. One tap opens your profile, where the owner saves your contact and can send their own details back in the same step. You leave the site with their number too, with no paper slip to lose."
  },
  {
    question: "Do I get a civil or labour contractor visiting card design?",
    answer:
      "Yes, with the custom card. Our team prepares your contractor visiting card design before printing. A civil contractor visiting card design lists trades such as RCC and waterproofing, while a labour contractor visiting card lists crew size and skills, so tell us which you need."
  },
  {
    question:
      "Does it work as a building contractor visiting card for a whole firm?",
    answer:
      "Yes. A building contractor visiting card can carry the firm's scope and enquiry number, and each site engineer can carry a card with their own profile. A team pack gives the team matching cards."
  }
];

const teamProducts = [
  {
    name: "Metal NFC Business Card Team Pack (5 Cards)",
    variant: "Black",
    price: 7999,
    originalPrice: 9495,
    saving: 1496,
    image: ASSETS.metalBlack,
    link: "/products/metal-nfc-business-card-team-pack?variant=black"
  },
  {
    name: "Metal NFC Business Card",
    variant: "Silver",
    price: 2099,
    originalPrice: 2899,
    saving: 800,
    image: ASSETS.metalBlack,
    link: "/products/metal-nfc-business-card?variant=silver"
  }
];

const relatedLinks = [
  {
    title: "Digital Visiting Card for Builders",
    link: "/digital-visiting-card-for-builders"
  },
  {
    title: "Digital Visiting Card for Electricians",
    link: "/digital-visiting-card-for-electricians"
  },
  {
    title: "Digital Visiting Card for Interior Designers",
    link: "/digital-visiting-card-for-interior-designers"
  },
  {
    title: "Digital Visiting Card for Architects",
    link: "/digital-visiting-card-for-architects"
  },
  {
    title: "NFC Card Price in India",
    link: "/nfc-card-price-india"
  }
];

function CTEyebrow({ children, light = false }) {
  return (
    <span className={`ct-eyebrow ${light ? "ct-eyebrow--light" : ""}`}>
      <i />
      {children}
    </span>
  );
}

function CTSectionHeading({ eyebrow, title, description, light = false }) {
  return (
    <div className={`ct-section-heading ${light ? "is-light" : ""}`}>
      <CTEyebrow light={light}>{eyebrow}</CTEyebrow>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function CTProductCard({ product, index }) {
  return (
    <article className="ct-product-card">
      <Link
        to={product.link}
        className="ct-product-card__image"
        aria-label={`View ${product.name} ${product.variant}`}
      >
        {product.badge && (
          <span className="ct-product-card__badge">{product.badge}</span>
        )}

        <span className="ct-product-card__number">
          {String(index + 1).padStart(2, "0")}
        </span>

        <img src={product.image} alt={`${product.name} ${product.variant}`} loading="lazy" />

        <span className="ct-product-card__arrow">
          <ArrowUpRight size={17} />
        </span>
      </Link>

      <div className="ct-product-card__content">
        <div className="ct-product-card__title">
          <h3>{product.name}</h3>
          <span>{product.variant}</span>
        </div>

        <div className="ct-product-card__price">
          <strong>₹{product.price.toLocaleString("en-IN")}</strong>
          <del>₹{product.originalPrice.toLocaleString("en-IN")}</del>
        </div>

        <p className="ct-product-card__saving">
          Save ₹{product.saving.toLocaleString("en-IN")}
        </p>

        <Link to={product.link} className="ct-product-card__link">
          Explore card <ArrowRight size={14} />
        </Link>
      </div>
    </article>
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

function ContractorFeatures() {
  return (
    <section className="ct-features" id="ct-features">
      <div className="ct-features__container">
        <div className="ct-features__heading">
          <div>
            <CTEyebrow>BUILT FOR SITE WORK</CTEyebrow>
            <h2>
              What your contractor
              <br />
              visiting card <em>includes.</em>
            </h2>
          </div>

          <p>
            A QR code profile for contractors that opens on any phone,
            on site or in an architect's office.
          </p>
        </div>

        <div className="ct-features__grid">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article className="ct-feature-card" key={feature.number}>
                <div className="ct-feature-card__top">
                  <span>{feature.number}</span>
                  <Icon size={22} strokeWidth={1.5} />
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ContractorUseCases() {
  return (
    <section className="ct-use-cases">
      <div className="ct-use-cases__header">
        <CTEyebrow>WHERE CONTRACTORS SHARE THEIR CARD</CTEyebrow>
        <h2>
          One card.
          <br />
          <em>Every worksite connection.</em>
        </h2>
        <p>
          On a running site, in an architect's office, and in the
          society meeting deciding who gets the work.
        </p>
      </div>

      <div className="ct-use-cases__list">
        {useCases.map((item, index) => (
          <article
            className={`ct-use-case ${index % 2 ? "ct-use-case--reverse" : ""}`}
            key={item.number}
          >
            <div className="ct-use-case__image">
              <img src={item.image} alt={item.title} loading="lazy" />
              <span>{item.eyebrow}</span>
            </div>

            <div className="ct-use-case__content">
              <span className="ct-use-case__number">{item.number}</span>
              <CTEyebrow>{item.eyebrow}</CTEyebrow>
              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <ul>
                {item.points.map((point) => (
                  <li key={point}>
                    <Check size={15} />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ContractorProducts() {
  return (
    <section className="ct-products" id="ct-products">
      <div className="ct-products__container">
        <div className="ct-products__header">
          <div>
            <CTEyebrow>THE BLINQ COLLECTION</CTEyebrow>
            <h2>
              Cards that survive
              <br />
              <em>the site.</em>
            </h2>
            <p>
              PVC holds up to site dust far better than paper.
              The custom card prints your firm logo, and metal
              suits client meetings.
            </p>
          </div>

          <Link to="/products" className="ct-view-all">
            View all products <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="ct-products__grid">
          {products.map((product, index) => (
            <CTProductCard
              product={product}
              index={index}
              key={`${product.name}-${product.variant}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamProducts() {
  return (
    <section className="ct-team-products">
      <div className="ct-team-products__intro">
        <CTEyebrow>FOR SITE ENGINEERS AND SUPERVISORS</CTEyebrow>
        <h2>
          One firm.
          <br />
          <em>A connected team.</em>
        </h2>
        <p>
          A team pack gives your engineers matching cards,
          and silver metal suits the office.
        </p>
      </div>

      <div className="ct-team-products__grid">
        {teamProducts.map((product, index) => (
          <CTProductCard
            key={product.name}
            product={product}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}

function ContractorFAQ() {
  const [activeFaq, setActiveFaq] = useState(0);

  return (
    <section className="ct-faq" id="ct-faq">
      <div className="ct-faq__heading">
        <CTEyebrow>NEED TO KNOW MORE?</CTEyebrow>
        <h2>
          Contractor
          <br />
          <em>visiting card FAQs.</em>
        </h2>
        <p>What contractors ask before ordering.</p>
        <span className="ct-faq__mark">?</span>
      </div>

      <div className="ct-faq__list">
        {faqs.map((faq, index) => {
          const isActive = activeFaq === index;

          return (
            <article
              className={`ct-faq__item ${isActive ? "is-active" : ""}`}
              key={faq.question}
            >
              <button
                type="button"
                aria-expanded={isActive}
                onClick={() => setActiveFaq(isActive ? -1 : index)}
              >
                <span>{faq.question}</span>
                <span className="ct-faq__toggle">
                  {isActive ? "−" : "+"}
                </span>
              </button>

              <div className="ct-faq__answer">
                <p>{faq.answer}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function RelatedPages() {
  return (
    <section className="ct-related">
      <div className="ct-related__heading">
        <CTEyebrow>EXPLORE MORE</CTEyebrow>
        <h2>
          More for building
          <br />
          <em>and construction.</em>
        </h2>
      </div>

      <div className="ct-related__links">
        {relatedLinks.map((item, index) => (
          <Link to={item.link} key={item.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{item.title}</strong>
            <ArrowUpRight size={17} />
          </Link>
        ))}
      </div>
    </section>
  );
}

function ContractorCTA() {
  return (
    <section className="ct-final-cta">
      <div className="ct-final-cta__inner">
        <div className="ct-final-cta__copy">
          <CTEyebrow light>YOUR NEXT PROJECT STARTS WITH A CONNECTION</CTEyebrow>

          <h2>
            Win the next job
            <br />
            <em>from this site.</em>
          </h2>

          <p>
            A smart visiting card for contractors that keeps
            your trades and WhatsApp one tap away.
          </p>

          <div className="ct-final-cta__actions">
            <Link to="/signup" className="ct-cta-button ct-cta-button--light">
              Create Your Free Profile <ArrowRight size={15} />
            </Link>

            <Link to="/contact" className="ct-cta-button ct-cta-button--outline">
              Contact us <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="ct-final-cta__note">
            One-time card price <i /> 7 years of Pro <i /> GST invoice
          </div>
        </div>

        <div className="ct-final-cta__visual">
          <img
            src={ASSETS.hero}
            alt="Contractor digital visiting card profile on a phone"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

export default function Contractors() {
  return (
    <main className="ct-page">
      <SEO
        title="Contractor Visiting Card | NFC + QR Digital Card | Blinq"
        description="Share your trades, project sizes and WhatsApp with one tap. A digital visiting card built for contractors and site teams."
      />

      {/* HERO */}
      <section className="ct-hero">
        <div className="ct-hero__copy">
          <CTEyebrow>BUILT FOR SITE WORK</CTEyebrow>

          <h1>
            The Contractor
            <br />
            Visiting <em>Card.</em>
          </h1>

          <p>
            One tap shows your trades, project sizes and WhatsApp,
            so architects and site owners know what you take on
            before the first call.
          </p>

          <div className="ct-hero__actions">
            <a href="#ct-products" className="ct-button ct-button--dark">
              Choose Your Card <ArrowRight size={15} />
            </a>

            <a href="#ct-features" className="ct-button ct-button--outline">
              Explore Features
            </a>
          </div>

          <div className="ct-hero__footnote">
            <Nfc size={16} />
            TAP OR SCAN. NO APP REQUIRED.
          </div>
        </div>

        <div className="ct-hero__visual">
          <img
            src={ASSETS.hero}
            alt="Contractor sharing a digital visiting card at a project site"
            fetchPriority="high"
          />

          <div className="ct-hero__image-note">
            <span>ONE PROFILE. EVERY PROJECT.</span>
            <b>Ready for the next site.</b>
          </div>

          <span className="ct-hero__nfc">NFC</span>
        </div>
      </section>

      {/* INTRO STRIP */}
      <section className="ct-intro-strip">
        <div>
          <CTEyebrow light>MADE FOR THE WAY CONTRACTORS WORK</CTEyebrow>
          <p>
            Your trades.
            <br />
            <em>Your work. One tap away.</em>
          </p>
        </div>

        <div className="ct-intro-strip__right">
          <span>01</span>
          <i />
          <span>02</span>
          <i />
          <span>03</span>
          <small>TAP · OPEN · CONNECT</small>
        </div>
      </section>

      {/* FEATURES */}
      <ContractorFeatures />

      {/* EARLY TRACTION */}
      <EarlyTraction />

      {/* REAL-WORLD USE */}
      <ContractorUseCases />

      {/* PRODUCTS */}
      <ContractorProducts />

      {/* TEAM PRODUCTS */}
      <TeamProducts />

      {/* FAQ */}
      <ContractorFAQ />

      {/* RELATED PAGES */}
      <RelatedPages />

      {/* FINAL CTA */}
      <ContractorCTA />
    </main>
  );
}
