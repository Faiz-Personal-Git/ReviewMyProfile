import { useState,useRef,useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Minus,
  Plus,
  Smartphone,
  ScanLine,
  Palette,
  RefreshCw,
  Leaf,
  Layers,
  Link2,
  BarChart3,
  ShieldCheck,
  Truck,
  CreditCard,
  PackageCheck,
  Globe,
  Zap,
  LockKeyhole,
} from "lucide-react";

import "../SafetyTags/VehicleSafetyTags.css";
import "./WoodenNFCCard.css";

/* =========================================
   ASSETS
========================================= */

const WOOD_ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795187562305-wooden-cardartboard-10-2000.webp",
  animated: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792407360113-final-wooden-card-1-.gif",
  design: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794814517839-wooden-images-.webp",
  double: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794814525187-wooden-images-2.webp",
  bambooBirch: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793087938788-bamboo-and-birch-nfc-cards.webp",
  why: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795169876662-wooden-card-image.webp",
  designProcess: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795169885310-wooden-card-image-2.webp",
  eco: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794914716655-connect-more.webp",
  showcase: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793085544288-profiletap-at-the-design-showcase.webp",
  showcase2: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793085553014-profiletap-at-the-design-showcase-1-.webp",
  networking: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793086170968-nfc-networking-in-a-design-showroom.webp",
  executive: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793086178407-thoughtful-executive-with-profiletap-card.webp",
  tapShare: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794380988677-tap-to-share.webp",
};

/* =========================================
   PRODUCT GALLERY
========================================= */

const woodenGallery = [
  WOOD_ASSETS.hero,
  WOOD_ASSETS.animated,
  WOOD_ASSETS.design,
  WOOD_ASSETS.double,
  WOOD_ASSETS.bambooBirch,
  WOOD_ASSETS.why,
  WOOD_ASSETS.showcase,
  WOOD_ASSETS.showcase2,
  WOOD_ASSETS.networking,
  WOOD_ASSETS.executive,
  WOOD_ASSETS.tapShare,
];

/* =========================================
   STORY
========================================= */

const woodenStory = [
  {
    number: "01",
    title: "A card worth keeping",
    description:
      "A warm wooden finish creates a different first impression. Your name and logo are engraved into a card that feels personal from the moment someone picks it up.",
    image: WOOD_ASSETS.showcase,
  },
  {
    number: "02",
    title: "It gets noticed",
    description:
      "The texture of real wood gives people something to notice, hold and ask about—before the conversation even begins.",
    image: WOOD_ASSETS.showcase2,
  },
  {
    number: "03",
    title: "One tap, your profile",
    description:
      "A compatible phone taps the NFC card and opens your digital profile. Contact details, portfolio and links are ready to share.",
    image: WOOD_ASSETS.networking,
  },
  {
    number: "04",
    title: "Always up to date",
    description:
      "Change your role, phone number or portfolio online. Your physical wooden card stays the same while your profile evolves.",
    image: WOOD_ASSETS.executive,
  },
];

/* =========================================
   SETUP
========================================= */

const woodenSetup = [
  {
    number: "01",
    title: "Create your profile",
    description:
      "Add your contact details, social links, portfolio and other information to your digital profile.",
    image: WOOD_ASSETS.bambooBirch,
  },
  {
    number: "02",
    title: "Personalise your card",
    description:
      "Share your name and logo. The card is engraved and prepared with your NFC link and QR code.",
    image: WOOD_ASSETS.designProcess,
  },
  {
    number: "03",
    title: "Tap or scan to share",
    description:
      "Receive your wooden card and start sharing your profile with a tap or QR scan.",
    image: WOOD_ASSETS.tapShare,
  },
];

/* =========================================
   FEATURES
========================================= */

const woodenFeatures = [
  {
    number: "01",
    title: "NFC tap sharing",
    description:
      "Tap a compatible phone on your card to open your digital profile instantly.",
    image: WOOD_ASSETS.tapShare,
    icon: Smartphone,
  },
  {
    number: "02",
    title: "QR code backup",
    description:
      "A printed QR code provides another way to open your profile on smartphones.",
    image: WOOD_ASSETS.double,
    icon: ScanLine,
  },
  {
    number: "03",
    title: "Engraved personalisation",
    description:
      "Personalise the card with your name, logo and design for a distinctive finish.",
    image: WOOD_ASSETS.design,
    icon: Palette,
  },
  {
    number: "04",
    title: "Bamboo or birch finish",
    description:
      "Choose a natural wooden look with a warm grain and tactile surface.",
    image: WOOD_ASSETS.bambooBirch,
    icon: Leaf,
  },
  {
    number: "05",
    title: "Update your profile anytime",
    description:
      "Your card points to a digital profile that can be updated without replacing the card.",
    image: WOOD_ASSETS.why,
    icon: RefreshCw,
  },
  {
    number: "06",
    title: "Share more than a phone number",
    description:
      "Share contact information, social profiles, websites, portfolio and other links.",
    image: WOOD_ASSETS.networking,
    icon: Link2,
  },
  {
    number: "07",
    title: "Save and exchange contacts",
    description:
      "Let new contacts save your details and share their own information back with you.",
    image: WOOD_ASSETS.tapShare,
    icon: Layers,
  },
  {
    number: "08",
    title: "Track profile engagement",
    description:
      "View profile activity and access supported analytics from your account.",
    image: WOOD_ASSETS.why,
    icon: BarChart3,
  },
  {
    number: "09",
    title: "Reduce repeat printing",
    description:
      "Keep your contact details online instead of reprinting cards every time they change.",
    image: WOOD_ASSETS.eco,
    icon: Leaf,
  },
];

/* =========================================
   FAQ
========================================= */

const woodenFAQs = [
  {
    question: "What is a wooden NFC business card?",
    answer:
      "It is a wooden business card with an embedded NFC chip and QR code. When tapped or scanned, it opens your digital profile with contact details, links and other information.",
  },
  {
    question: "Is it made from real wood?",
    answer:
      "The card uses a wooden finish made from bamboo or birch, depending on the available material option.",
  },
  {
    question: "How does NFC sharing work?",
    answer:
      "Tap the card on a compatible NFC-enabled phone. Your digital profile opens in the phone's browser without requiring an app.",
  },
  {
    question: "What if someone's phone doesn't support NFC?",
    answer:
      "They can scan the QR code printed on the card to access the same digital profile.",
  },
  {
    question: "Can I update my details after receiving the card?",
    answer:
      "Yes. You can edit your digital profile online. Your card does not need to be reprinted when your contact information or links change.",
  },
  {
    question: "Can I add my logo and name?",
    answer:
      "Yes. The card is personalised with your name and logo, which are engraved into the wooden surface as part of the custom design.",
  },
  {
    question: "Do I need an app?",
    answer:
      "No. The profile opens in a regular browser. The person receiving your details does not need to install an app or create an account.",
  },
  {
    question: "Does the card have a subscription?",
    answer:
      "The reference product is offered as a one-time purchase with no monthly subscription, including the stated profile benefits.",
  },
  {
    question: "Can I order cards for my team?",
    answer:
      "Yes. Team and bulk orders can be arranged with individual names and profiles. Contact the team for quantity-based pricing.",
  },
];

/* =========================================
   RELATED PRODUCTS
========================================= */

const woodenRelated = [
  {
    title: "Metal NFC Business Card",
    description: "A sleek metal finish for a more refined business introduction.",
    image:
      "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794814517839-wooden-images-.webp",
    link: "/products/metal-nfc-business-card",
  },
  {
    title: "Custom NFC Business Card",
    description: "Customise your card with your brand identity and digital profile.",
    image: WOOD_ASSETS.double,
    link: "/products/custom-nfc-business-card",
  },
  {
    title: "NFC Business Card",
    description: "Share your digital contact profile with one simple tap.",
    image: WOOD_ASSETS.tapShare,
    link: "/products/nfc-business-card",
  },
];

/* =========================================
   HELPERS
========================================= */

const formatWoodPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

/* =========================================
   SECTION HEADING
========================================= */

function WoodenSectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}) {
  return (
    <div className={`vp-heading vp-heading--${align}`}>
      {eyebrow && <span className="vp-eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

/* =========================================
   DETAILS ACCORDION
========================================= */

const woodenDetails = [
  {
    title: "Description",
    content: (
      <>
        <p>
          Hand someone a card they'll actually want to hold — warm, engraved
          wood that taps to open your live digital profile.
        </p>
        <ul>
          <li>Natural bamboo or birch wooden finish</li>
          <li>Custom name and logo engraving</li>
          <li>NFC tap and printed QR functionality</li>
          <li>Works with compatible iPhone and Android phones</li>
          <li>Digital profile for contact details, links and portfolio</li>
          <li>Update your details without reprinting the card</li>
        </ul>
      </>
    ),
  },
  {
    title: "Specifications",
    content: (
      <div className="vp-details-specs">
        <p><strong>Material:</strong> Bamboo / Birch wood</p>
        <p><strong>Technology:</strong> NFC chip + printed QR</p>
        <p><strong>Customisation:</strong> Engraved name and logo</p>
        <p><strong>Profile:</strong> Linked digital profile</p>
        <p><strong>Updates:</strong> Online profile edits</p>
        <p><strong>Compatibility:</strong> NFC-enabled iOS and Android devices</p>
        <p><strong>Subscription:</strong> No monthly subscription (reference offer)</p>
      </div>
    ),
  },
  {
    title: "What's included",
    content: (
      <ul>
        <li>1 × wooden NFC business card</li>
        <li>Personalised name and logo engraving</li>
        <li>NFC chip programmed to your profile</li>
        <li>Printed QR code on the card</li>
        <li>Linked digital profile</li>
      </ul>
    ),
  },
  {
    title: "Compatibility",
    content: (
      <p>
        NFC sharing works with compatible NFC-enabled smartphones. The
        receiving person does not need a dedicated app or ProfileTap account.
        If NFC is unavailable, the QR code on the card can be scanned to
        open the profile.
      </p>
    ),
  },
  {
    title: "Setup",
    content: (
      <ol>
        <li>Create your digital profile and add your details.</li>
        <li>Provide the name and logo for engraving.</li>
        <li>Review and approve your personalised design.</li>
        <li>Your card is engraved and programmed before dispatch.</li>
        <li>Tap or scan to share your profile.</li>
      </ol>
    ),
  },
  {
    title: "Shipping & bulk orders",
    content: (
      <p>
        The reference product is prepaid and ships across India. Cards are
        engraved to order. Bulk orders for teams can be arranged with
        individual names and profiles on one order.
      </p>
    ),
  },
];

function WoodenDetailsSection() {
  const [openItems, setOpenItems] = useState([0]);

  const toggleItem = (index) => {
    setOpenItems((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index]
    );
  };

  return (
    <section className="vp-details vp-container">
      <div className="vp-details-list">
        {woodenDetails.map((item, index) => {
          const isOpen = openItems.includes(index);

          return (
            <article
              className={`vp-details-item ${isOpen ? "is-open" : ""}`}
              key={item.title}
            >
              <button
                type="button"
                className="vp-details-trigger"
                onClick={() => toggleItem(index)}
                aria-expanded={isOpen}
              >
                <span className="vp-details-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="vp-details-title">{item.title}</span>
                <span className="vp-details-icon">
                  <ChevronDown size={17} />
                </span>
              </button>

              <div className="vp-details-panel" aria-hidden={!isOpen}>
                <div className="vp-details-content">{item.content}</div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* =========================================
   STORY
========================================= */

function WoodenStorySection() {
  return (
    <section className="vp-story vp-container">
      <div className="vp-story-header">
        <div>
          <span className="vp-eyebrow">
            A DIFFERENT KIND OF FIRST IMPRESSION
          </span>
          <h2>The card they turned over twice.</h2>
        </div>

        <p>
          A natural finish, a thoughtful design and a profile that stays
          current long after the conversation ends.
        </p>
      </div>

      <div className="vp-story-grid">
        {woodenStory.map((step) => (
          <article className="vp-story-card" key={step.number}>
            <div className="vp-story-card-image">
              <img
                src={step.image}
                alt={step.title}
                loading="lazy"
              />
              <span className="vp-story-card-number">{step.number}</span>
            </div>

            <div className="vp-story-card-content">
              <span className="vp-story-card-label">
                STEP {step.number}
              </span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="vp-story-note">
        <LockKeyhole size={17} />
        <p>
          Your physical card stays with you. Your digital profile can be
          updated whenever your details change.
        </p>
      </div>
    </section>
  );
}

/* =========================================
   SETUP
========================================= */

function WoodenSetupSection() {
  return (
    <section className="vp-setup vp-container">
      <div className="vp-setup-heading">
        <WoodenSectionHeading
          eyebrow="FROM ORDER TO FIRST TAP"
          title="How your wooden card works."
          description="Three simple steps to your personalised NFC business card."
          align="center"
        />
      </div>

      <div className="vp-setup-grid">
        {woodenSetup.map((step) => (
          <article className="vp-setup-card" key={step.number}>
            <div className="vp-setup-image">
              <img src={step.image} alt={step.title} loading="lazy" />
              <span>{step.number}</span>
            </div>

            <div className="vp-setup-content">
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* =========================================
   FEATURES
========================================= */

function WoodenFeaturesSection() {
  return (
    <section className="vp-features wooden-features">
      <div className="vp-container">
        <WoodenSectionHeading
          eyebrow="A CARD THAT DOES MORE"
          title="Your introduction. Beyond the card."
          description="One tap or scan opens a digital profile built to make sharing easier."
          align="center"
        />

        <div className="vp-feature-grid">
          {woodenFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <article className="vp-feature-card" key={feature.number}>
                <div className="vp-feature-image">
                  <img
                    src={feature.image}
                    alt={feature.title}
                    loading="lazy"
                  />
                </div>

                <div className="vp-feature-content">
                  <span className="vp-feature-icon">
                    <Icon size={17} />
                  </span>
                  <span className="vp-feature-number">{feature.number}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =========================================
   ECO SECTION
========================================= */

function WoodenEcoSection() {
  return (
    <section className="wooden-eco vp-container">
      <div className="wooden-eco__visual">
        <img src={WOOD_ASSETS.eco} alt="Reusable NFC card and reduced paper printing" loading="lazy" />
      </div>
      <div className="wooden-eco__content">
        <span className="vp-eyebrow">GOOD FOR YOU & THE PLANET</span>
        <h2>Connect more. Print less. Waste less.</h2>
        <p>
          Keep your details online and use the same card again and again.
          When your contact information changes, update your profile instead
          of printing another batch of cards.
        </p>
        <div className="wooden-eco__points">
          <div>
            <Leaf size={19} />
            <span>No repeated paper cards</span>
          </div>
          <div>
            <RefreshCw size={19} />
            <span>Update details anytime</span>
          </div>
          <div>
            <Zap size={19} />
            <span>One card, reusable</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================
   TRACTION
========================================= */

function WoodenTractionSection() {
    const sectionRef = useRef(null);
    const [started, setStarted] = useState(false);
    const [counts, setCounts] = useState([0, 0, 0]);

    useEffect(() => {
        const element = sectionRef.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setStarted(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.35 }
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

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
                Math.round(7 * eased),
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
            number: `${counts[0].toLocaleString("en-IN")}+`,
            label: "Identities created",
            note: "As of Nov 2026",
            icon: "01",
        },
        {
            number: `${counts[1].toLocaleString("en-IN")}+`,
            label: "Products shipped",
            note: "As of Nov 2026",
            icon: "02",
        },
        {
            number: `${counts[2]}–10`,
            label: "Days to deliver",
            note: "Order to doorstep",
            icon: "03",
        },
    ];

    return (
        <section
            className={`vp-traction ${started ? "is-active" : ""}`}
            ref={sectionRef}
        >
            <div className="vp-traction__inner">
                <div className="vp-traction__heading">
                    <span className="vp-eyebrow">
                        OUR JOURNEY SO FAR
                    </span>

                    <h2>Early Traction</h2>
                    <p>Small steps. Meaningful connections.</p>
                </div>

                <div className="vp-traction__stats">
                    {milestones.map((item) => (
                        <article
                            className="vp-traction__item"
                            key={item.label}
                        >
                            <span className="vp-traction__index">
                                {item.icon}
                            </span>

                            <div className="vp-traction__content">
                                <strong>{item.number}</strong>
                                <h3>{item.label}</h3>
                                <p>{item.note}</p>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* =========================================
   FAQ
========================================= */

function WoodenFAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="vp-faq vp-container wooden-faq">
      <div className="vp-faq-intro">
        <span className="vp-eyebrow">GOOD TO KNOW</span>
        <h2>Questions, answered.</h2>
        <p>Everything you need to know about your wooden NFC card.</p>
      </div>

      <div className="vp-faq-list">
        {woodenFAQs.map((faq, index) => {
          const isOpen = openIndex === index;

          return (
            <div
              className={`vp-faq-item ${isOpen ? "is-open" : ""}`}
              key={faq.question}
            >
              <button
                type="button"
                className="vp-faq__question"
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
                aria-expanded={isOpen}
              >
                <span>{faq.question}</span>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </button>

              {isOpen && <p>{faq.answer}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* =========================================
   RELATED PRODUCTS
========================================= */

function WoodenRelatedProducts() {
  return (
    <section className="vp-related wooden-related">
      <div className="vp-container">
        <div className="vp-related__heading">
          <WoodenSectionHeading
            eyebrow="EXPLORE MORE"
            title={
              <>
                Find your way
                <br />
                <em>to connect.</em>
              </>
            }
            description="Explore more NFC business cards from Blinq."
          />

          <Link to="/products" className="vp-text-link">
            Explore all products <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="vp-related__grid">
          {woodenRelated.map((product, index) => (
            <article className="vp-related-card" key={product.title}>
              <Link to={product.link} className="vp-related-card__image">
                <img src={product.image} alt={product.title} loading="lazy" />
                <span>0{index + 1}</span>
              </Link>

              <div className="vp-related-card__content">
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <Link to={product.link}>
                  Explore product <ArrowUpRight size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================
   FINAL CTA
========================================= */

function WoodenFinalCTA() {
  return (
    <section className="vp-profile-cta wooden-final-cta">
      <div className="vp-profile-cta__inner">
        <div className="vp-profile-cta__content">
          <span className="vp-profile-cta__eyebrow">
            BLINQ / WOOD COLLECTION
          </span>

          <h2>
            A lasting first impression.
            <br />
            <em>One simple tap.</em>
          </h2>

          <p>
            Natural wood, your identity and a digital profile that stays
            up to date. Designed for the way you connect.
          </p>

          <div className="vp-profile-cta__features">
            <span>01 — Engraved finish</span>
            <span>02 — NFC + QR</span>
            <span>03 — No reprinting</span>
          </div>

          <div className="vp-profile-cta__actions">
            <a
              href="#wooden-product"
              className="vp-button vp-button--light"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("wooden-product")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }}
            >
              View Wooden Card <ArrowRight size={16} />
            </a>

            <Link to="/products" className="vp-profile-cta__view-button">
              Explore Blinq
            </Link>
          </div>
        </div>

        <div className="vp-profile-cta__visual">
          <img
            src={WOOD_ASSETS.hero}
            alt="Wooden NFC business card"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

/* =========================================
   PRODUCT PAGE
========================================= */

export default function WoodenNFCCard({
  product,
  onAddToCart,
  onBuyNow,
  purchaseError,
  startingPurchase,
}) {
  const variants = product?.variants || [];

  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(
    variants[0]?.name || ""
  );

  const variant =
    variants.find((item) => item.name === selectedVariant) || variants[0];

  const gallery = woodenGallery;

  const currentImage = gallery[activeImage] || WOOD_ASSETS.hero;

  const price = Number(product?.price || 1299);
  const originalPrice = Number(product?.originalPrice || 1899);
  const saving = Number(
    product?.saving || Math.max(0, originalPrice - price)
  );

  const total = price * quantity;
  const discount =
    originalPrice > 0 && saving > 0
      ? Math.round((saving / originalPrice) * 100)
      : 0;

  const changeImage = (direction) => {
    if (!gallery.length) return;

    setActiveImage((current) =>
      direction === "next"
        ? (current + 1) % gallery.length
        : (current - 1 + gallery.length) % gallery.length
    );
  };

  return (
    <div className="vp-page wooden-nfc-business-card">
      {/* PRODUCT OVERVIEW */}
      <section className="pd-product vp-overview" id="wooden-product">
        <div className="pd-gallery">
          <div className="pd-gallery__main">
            <img
              src={currentImage}
              alt={product?.name || "Wooden NFC Business Card"}
            />

            {discount > 0 && (
              <span className="pd-gallery__discount">
                SAVE {discount}%
              </span>
            )}

            {gallery.length > 1 && (
              <>
                <button
                  className="vp-gallery-arrow vp-gallery-arrow--left"
                  type="button"
                  onClick={() => changeImage("prev")}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  className="vp-gallery-arrow vp-gallery-arrow--right"
                  type="button"
                  onClick={() => changeImage("next")}
                  aria-label="Next image"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}

            <span className="pd-gallery__index">
              {String(activeImage + 1).padStart(2, "0")} /{" "}
              {String(gallery.length).padStart(2, "0")}
            </span>
          </div>

          {gallery.length > 1 && (
            <div className="pd-gallery__thumbs">
              {gallery.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={activeImage === index ? "is-active" : ""}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={activeImage === index}
                >
                  <img src={image} alt="Blinq Wooden NFC business card" />
                </button>
              ))}
            </div>
          )}

          <div className="pd-gallery__caption">
            <span>BLINQ / WOOD COLLECTION</span>
            <span>NATURAL. PERSONAL. CONNECTED.</span>
          </div>
        </div>

        <div className="pd-buy">
          <span className="pd-eyebrow">BLINQ / NFC BUSINESS CARDS</span>

          <h1>{product?.name || "Wooden NFC Business Card"}</h1>

          <div className="pd-rating">
            <span>✦</span>
            <small>Natural wood. Digital connection.</small>
          </div>

          <p className="pd-short-description">
            {product?.description ||
              "A personalised wooden NFC business card with engraved name and logo. Tap or scan to share your digital profile."}
          </p>

          <div className="pd-price">
            <strong>{formatWoodPrice(price)}</strong>
            {originalPrice > price && <del>{formatWoodPrice(originalPrice)}</del>}
            {saving > 0 && <span>You save {formatWoodPrice(saving)}</span>}
          </div>

          {variants.length > 1 && (
            <div className="pd-variant">
              <div className="pd-variant__label">
                <span>Choose design</span>
                <strong>{variant?.name}</strong>
              </div>

              <div className="pd-variant__options">
                {variants.map((item) => {
                  const selected = item.name === variant?.name;
                  const image = item.images?.[0] || item.image || "";

                  return (
                    <button
                      type="button"
                      key={item.name}
                      className={selected ? "is-active" : ""}
                      onClick={() => {
                        setSelectedVariant(item.name);
                        setActiveImage(0);
                      }}
                      aria-label={`Select ${item.name}`}
                      aria-pressed={selected}
                    >
                      {image ? <img src={image} alt="Blinq Wooden NFC business card" /> : <span>{item.name}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pd-purchase-divider" />

          <div className="pd-quantity">
            <div>
              <span className="pd-field-label">Quantity</span>
              <div className="pd-quantity__control">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(99, value + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="pd-quantity__total">
              <span className="pd-field-label">Total</span>
              <strong>{formatWoodPrice(total)}</strong>
            </div>
          </div>

          <div className="pd-stock">
            <span />
            In stock, ready to ship
          </div>

          <div className="pd-actions">
            <button
              type="button"
              className="pd-button pd-button--dark"
              onClick={() => onAddToCart?.({ variant: selectedVariant, quantity })}
            >
              Add to Cart <ArrowRight size={15} />
            </button>

            <button
              type="button"
              className="pd-button pd-button--outline"
              onClick={() => onBuyNow?.({ variant: selectedVariant, quantity })}
              disabled={startingPurchase}
            >
              {startingPurchase ? "Preparing…" : "Buy Now"}
            </button>
          </div>

          {purchaseError && (
            <p className="pd-purchase-error" role="alert">
              {purchaseError}
            </p>
          )}

          <div className="vp-benefits">
            <div><Truck size={17} /><span>Shipping across India</span></div>
            <div><Leaf size={17} /><span>Natural wood finish</span></div>
            <div><ScanLine size={17} /><span>NFC + QR</span></div>
            <div><PackageCheck size={17} /><span>Ready to use</span></div>
          </div>

          <p className="pd-secure-note">
            <ShieldCheck size={13} /> Secure ordering experience
          </p>
        </div>
      </section>

      {/* DETAILS */}
      <WoodenDetailsSection />

      {/* STORY */}
      <WoodenStorySection />

      {/* SETUP */}
      <WoodenSetupSection />

      {/* FEATURES */}
      <WoodenFeaturesSection />

      {/* ECO */}
      <WoodenEcoSection />

      {/* CONNECTION / BENEFITS */}
      <WoodenTractionSection />

      {/* FAQ */}
      <WoodenFAQSection />

      {/* RELATED */}
      <WoodenRelatedProducts />

      {/* CTA */}
      <WoodenFinalCTA />
    </div>
  );
}
