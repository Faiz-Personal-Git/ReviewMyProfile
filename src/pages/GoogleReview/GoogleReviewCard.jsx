import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Minus,
    Plus,
    ShieldCheck,
    Truck,
    LockKeyhole,
    Smartphone,
    ScanLine,
    PackageCheck,
    Store,
    Palette,
    Link2,
    BarChart3,
    RefreshCw,
    Layers,
    Zap,
    CreditCard,
    MessageCircle,
} from "lucide-react";

import "../SafetyTags/VehicleSafetyTags.css";
import "./GoogleReviewCard.css";

/* -----------------------------------------
   GOOGLE REVIEW CARD ASSETS
----------------------------------------- */

const ASSETS = {
    hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792575447987-white-google-reivew-card-1-.gif",
    card: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1791368862829-white-google-reivew-card-.gif",
    cardFront: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792994869909-google-card-3-white-1-.webp",
    cardBack: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792994883070-google-card-2-white-1-.webp",
    cardDetail: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792995263671-google-card-4-white-1-.webp",
    cardExtra: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792994861444-google-card-5-white.webp",
    blackWhite: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793012350998-white-and-black-nfc-qr-stands.webp",
    counter: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793100158806-nfc-review-at-the-salon-counter.webp",
    analytics: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793011607445-profiletap-analytics-hero-setup.webp",
    tapScan: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792216121990-tap-or-scan-to-open-your-link.webp",
    placement: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793275021871-contactless-google-review-displays.webp",
};

/* -----------------------------------------
   PRODUCT STORY
----------------------------------------- */

const storySteps = [
    {
        number: "01",
        title: "Paid at the counter",
        description:
            "A customer finishes their purchase, pays the bill and is ready to leave. Your Google review card is right beside the counter.",
        image: ASSETS.counter,
    },
    {
        number: "02",
        title: "A quick invitation",
        description:
            "You hand them your branded Google review card and ask if they would share their experience.",
        image: ASSETS.cardFront,
    },
    {
        number: "03",
        title: "One tap or scan",
        description:
            "They tap their phone on the card or scan the QR code. Your Google review page opens directly.",
        image: ASSETS.tapScan,
    },
    {
        number: "04",
        title: "A review that stays",
        description:
            "They share their feedback while the experience is fresh. Your card is ready for the next customer.",
        image: ASSETS.placement,
    },
];

/* -----------------------------------------
   SETUP STEPS
----------------------------------------- */

const setupSteps = [
    {
        number: "01",
        title: "Share your brand",
        description:
            "Send your logo, brand colours, preferred text and Google review link to our team.",
        image: ASSETS.cardFront,
    },
    {
        number: "02",
        title: "Approve your design",
        description:
            "We design both sides of your card and share the proof. Printing begins after you approve.",
        image: ASSETS.cardDetail,
    },
    {
        number: "03",
        title: "Tap, scan and review",
        description:
            "Your card arrives programmed and ready to place at your counter or hand to customers.",
        image: ASSETS.card,
    },
];

/* -----------------------------------------
   FEATURES
----------------------------------------- */

const googleReviewFeatures = [
    {
        number: "01",
        title: "Tap or scan to open your link",
        description:
            "Customers can tap an NFC-enabled phone on the card or scan the QR code. Both take them to the same review destination without installing an app.",
        image: ASSETS.tapScan,
        icon: ScanLine,
    },
    {
        number: "02",
        title: "Custom design on both sides",
        description:
            "Make the card feel like your business. Add your logo, colours, brand message and QR code to both sides of the card.",
        image: ASSETS.cardFront,
        icon: Palette,
    },
    {
        number: "03",
        title: "Designed by our team",
        description:
            "Share your brand details and let our team create the card layout. You receive a design preview for approval before production.",
        image: ASSETS.cardDetail,
        icon: Layers,
    },
    {
        number: "04",
        title: "Pre-programmed before delivery",
        description:
            "The card is set up with your destination link before it ships, so you can begin using it when it arrives.",
        image: ASSETS.cardBack,
        icon: Zap,
    },
    {
        number: "05",
        title: "Change your destination link",
        description:
            "Update the destination link when required without having to replace the physical card.",
        image: ASSETS.cardExtra,
        icon: RefreshCw,
    },
    {
        number: "06",
        title: "Track link activity",
        description:
            "See activity and link visits from your account. Additional analytics features may depend on your plan.",
        image: ASSETS.analytics,
        icon: BarChart3,
    },
    {
        number: "07",
        title: "Share your review link anywhere",
        description:
            "Use your digital review link in WhatsApp, messages, emails or other customer communication.",
        image: ASSETS.tapScan,
        icon: Link2,
    },
    {
        number: "08",
        title: "Made for your business",
        description:
            "Use the card at billing counters, reception desks, salons, restaurants, stores and other customer touchpoints.",
        image: ASSETS.placement,
        icon: Store,
    },
];

/* -----------------------------------------
   FAQ
----------------------------------------- */

const faqs = [
    {
        question: "What is a custom Google review card?",
        answer:
            "A custom Google review card is a branded NFC and QR card that directs customers to your Google review page. Customers can tap a compatible phone or scan the QR code to open your review link.",
    },
    {
        question: "Can I customise both sides of the card?",
        answer:
            "Yes. Your card can be customised on both sides with your logo, brand colours, text and QR code. The design proof is shared for approval before printing.",
    },
    {
        question: "Do customers need an app to use the card?",
        answer:
            "No app is required. Customers can tap using a compatible NFC-enabled smartphone or scan the printed QR code with their camera.",
    },
    {
        question: "Does the Google review card work with iPhone and Android?",
        answer:
            "The QR code can be scanned using the phone camera. NFC functionality is available on compatible smartphones, including supported iPhone and Android devices.",
    },
    {
        question: "Can I change the link after receiving the card?",
        answer:
            "The destination link can be updated without replacing the physical card, where supported through the linked account and service.",
    },
    {
        question: "Can I use the card for something other than Google reviews?",
        answer:
            "The card can be linked to a supported destination such as a website, Google review link or another page. The destination can be configured for your use case.",
    },
    {
        question: "How long does delivery take?",
        answer:
            "The card is customised and prepared before dispatch. Delivery timelines vary depending on design approval, dispatch and delivery location.",
    },
    {
        question: "Can I order cards for multiple locations?",
        answer:
            "Yes. Multiple cards can be arranged for branches, outlets or locations. Each card can be configured to the appropriate destination link.",
    },
];

/* -----------------------------------------
   RELATED PRODUCTS
----------------------------------------- */

const relatedProducts = [
    {
        title: "Custom Google Review Standee",
        description:
            "A countertop NFC and QR display for customers to leave reviews.",
        image: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792575440171-white-google-reivew-standee-1-.gif",
        link: "/products/custom-google-review-standee",
    },
    {
        title: "Google Review Standee & Card Combo",
        description:
            "Two review touchpoints for your counter and customer interactions.",
        image: ASSETS.blackWhite,
        link: "/products/google-review-standee-card-combo",
    },
    {
        title: "NFC Business Card",
        description:
            "A digital business card that makes sharing your contact details easy.",
        image: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792575447987-white-google-reivew-card-1-.gif",
        link: "/products/custom-nfc-business-card",
    },
];

/* -----------------------------------------
   FORMAT
----------------------------------------- */

const formatPrice = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

/* -----------------------------------------
   SECTION HEADING
----------------------------------------- */

function SectionHeading({ eyebrow, title, description, align = "left" }) {
    return (
        <div className={`vp-heading vp-heading--${align}`}>
            {eyebrow && <span className="vp-eyebrow">{eyebrow}</span>}
            <h2>{title}</h2>
            {description && <p>{description}</p>}
        </div>
    );
}

/* =========================================
   PRODUCT DETAILS
========================================= */

const googleReviewDetails = [
    {
        title: "Description",
        content: (
            <>
                <p>
                    Make it easier for customers to leave a Google review with
                    a personalised NFC and QR review card. The card is customised
                    with your business identity and linked to your review page.
                </p>
                <ul>
                    <li>Custom artwork with your logo and brand colours</li>
                    <li>Personalised design printed on both sides</li>
                    <li>NFC tap and QR scan functionality</li>
                    <li>Customers can open the review link without an app</li>
                    <li>Made for counters, receptions and customer-facing businesses</li>
                </ul>
            </>
        ),
    },
    {
        title: "Specifications",
        content: (
            <div className="vp-details-specs">
                <p><strong>Product:</strong> Custom Google Review Card</p>
                <p><strong>Material:</strong> PVC card</p>
                <p><strong>Customisation:</strong> Front and back design</p>
                <p><strong>Connectivity:</strong> NFC and QR</p>
                <p><strong>Destination:</strong> Google review link or supported URL</p>
                <p><strong>App:</strong> No app required for customers</p>
                <p><strong>Power:</strong> Passive NFC, no battery</p>
            </div>
        ),
    },
    {
        title: "What's included",
        content: (
            <ul>
                <li>Custom Google Review Card</li>
                <li>Personalised artwork and design</li>
                <li>NFC chip programmed with your destination link</li>
                <li>QR code linked to your review page</li>
            </ul>
        ),
    },
    {
        title: "Compatibility",
        content: (
            <p>
                The QR code can be scanned using smartphone cameras. NFC
                functionality works with compatible NFC-enabled iPhone and Android
                smartphones. Customers open the destination in their browser.
            </p>
        ),
    },
    {
        title: "Setup",
        content: (
            <ol>
                <li>Place your order and provide your logo and review link.</li>
                <li>Our team creates your personalised card design.</li>
                <li>Review and approve the design proof.</li>
                <li>Your card is produced and programmed before dispatch.</li>
                <li>Place it at your counter and invite customers to tap or scan.</li>
            </ol>
        ),
    },
    {
        title: "Shipping & bulk orders",
        content: (
            <p>
                Custom cards are prepared after the design is finalised. Delivery
                depends on the dispatch schedule and destination. Businesses
                ordering cards for multiple counters or branches can enquire
                about bulk order pricing.
            </p>
        ),
    },
];

/* -----------------------------------------
   DETAILS ACCORDION
----------------------------------------- */

function GoogleReviewDetailsSection() {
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
                {googleReviewDetails.map((item, index) => {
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
                                    0{index + 1}
                                </span>

                                <span className="vp-details-title">
                                    {item.title}
                                </span>

                                <span className="vp-details-icon">
                                    <ChevronDown size={17} />
                                </span>
                            </button>

                            <div
                                className="vp-details-panel"
                                aria-hidden={!isOpen}
                            >
                                <div className="vp-details-content">
                                    {item.content}
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}

/* -----------------------------------------
   PRODUCT STORY
----------------------------------------- */

function GoogleReviewStory() {
    return (
        <section className="vp-story vp-container">
            <div className="vp-story-header">
                <div>
                    <span className="vp-eyebrow">
                        PAID AT THE COUNTER. REVIEWED BEFORE THE DOOR.
                    </span>
                    <h2>Make the moment count.</h2>
                </div>

                <p>
                    A simple interaction at checkout makes it easier for
                    customers to share their experience.
                </p>
            </div>

            <div className="vp-story-grid">
                {storySteps.map((step) => (
                    <article className="vp-story-card" key={step.number}>
                        <div className="vp-story-card-image">
                            <img
                                src={step.image}
                                alt={step.title}
                                loading="lazy"
                            />
                            <span className="vp-story-card-number">
                                {step.number}
                            </span>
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
                    No app installation required. NFC tap or QR scan takes
                    customers directly to your chosen review destination.
                </p>
            </div>
        </section>
    );
}

/* -----------------------------------------
   SETUP
----------------------------------------- */

function SetupSection() {
    return (
        <section className="vp-setup vp-container">
            <div className="vp-setup-grid">
                {setupSteps.map((step) => (
                    <article className="vp-setup-card" key={step.number}>
                        <div className="vp-setup-image">
                            <img
                                src={step.image}
                                alt={step.title}
                                loading="lazy"
                            />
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

/* -----------------------------------------
   FEATURES
----------------------------------------- */

function FeaturesSection() {
    return (
        <section className="vp-features">
            <div className="vp-container">
                <SectionHeading
                    eyebrow="THOUGHTFUL DETAILS"
                    title="More than just a review card."
                    description="A personalised card that connects your customers with your business online."
                    align="center"
                />

                <div className="vp-feature-grid">
                    {googleReviewFeatures.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <article
                                className="vp-feature-card"
                                key={feature.number}
                            >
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

                                    <span className="vp-feature-number">
                                        {feature.number}
                                    </span>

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

/* -----------------------------------------
   TRACTION
----------------------------------------- */

function TractionSection() {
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
                    <span className="vp-eyebrow">OUR JOURNEY SO FAR</span>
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

/* -----------------------------------------
   FAQ
----------------------------------------- */

function FAQSection() {
    const [openIndex, setOpenIndex] = useState(0);

    return (
        <section className="vp-faq vp-container">
            <div className="vp-faq-intro">
                <span className="vp-eyebrow">GOOD TO KNOW</span>
                <h2>Questions, answered.</h2>
                <p>
                    Everything you may want to know before ordering
                    a custom Google review card.
                </p>
            </div>

            <div className="vp-faq-list">
                {faqs.map((faq, index) => {
                    const isOpen = openIndex === index;

                    return (
                        <div
                            className={`vp-faq-item ${isOpen ? "is-open" : ""}`}
                            key={faq.question}
                        >
                            <button
                                type="button"
                                className="vp-faq__question"
                                onClick={() =>
                                    setOpenIndex(isOpen ? -1 : index)
                                }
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

/* -----------------------------------------
   RELATED PRODUCTS
----------------------------------------- */

function RelatedProducts() {
    return (
        <section className="vp-related">
            <div className="vp-container">
                <div className="vp-related__heading">
                    <SectionHeading
                        eyebrow="EXPLORE MORE"
                        title={
                            <>
                                Make every customer
                                <br />
                                <em>touchpoint count.</em>
                            </>
                        }
                        description="Discover more smart NFC and QR products from Blinq."
                    />

                    <Link to="/products" className="vp-text-link">
                        Explore all products <ArrowUpRight size={16} />
                    </Link>
                </div>

                <div className="vp-related__grid">
                    {relatedProducts.map((product, index) => (
                        <article className="vp-related-card" key={product.title}>
                            <Link
                                to={product.link}
                                className="vp-related-card__image"
                            >
                                <img
                                    src={product.image}
                                    alt={product.title}
                                    loading="lazy"
                                />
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

/* -----------------------------------------
   FINAL CTA
----------------------------------------- */

function FinalCTA() {
    return (
        <section className="vp-profile-cta">
            <div className="vp-profile-cta__inner">
                <div className="vp-profile-cta__content">
                    <span className="vp-profile-cta__eyebrow">
                        BLINQ / GOOGLE REVIEWS
                    </span>

                    <h2>
                        Turn happy customers
                        <br />
                        <em>into reviews.</em>
                    </h2>

                    <p>
                        Make it easier for customers to find your review page.
                        A custom card, your brand, and one simple tap or scan.
                    </p>

                    <div className="vp-profile-cta__features">
                        <span>01 — Custom design</span>
                        <span>02 — NFC + QR</span>
                        <span>03 — No app needed</span>
                    </div>

                    <div className="vp-profile-cta__actions">
                        <a
                            href="#google-review-product"
                            className="vp-button vp-button--light"
                            onClick={(e) => {
                                e.preventDefault();
                                document
                                    .getElementById("google-review-product")
                                    ?.scrollIntoView({
                                        behavior: "smooth",
                                        block: "start",
                                    });
                            }}
                        >
                            View Review Card <ArrowRight size={16} />
                        </a>

                        <Link to="/products" className="vp-profile-cta__view-button">
                            Explore Blinq
                        </Link>
                    </div>

                </div>

                <div className="vp-profile-cta__visual">
                    <img
                        src={ASSETS.hero}
                        alt="Custom Google review NFC card"
                        loading="lazy"
                    />
                </div>
            </div>
        </section>
    )
}

/* -----------------------------------------
   MAIN PRODUCT PAGE
----------------------------------------- */

export default function GoogleReviewCard({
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

    const variantImages = variant?.images?.length
        ? variant.images
        : variant?.image
            ? [variant.image]
            : [];

    const gallery = [
        ...new Set([
            ...variantImages,
            ...variants.flatMap((item) =>
                item.images?.length
                    ? item.images
                    : item.image
                        ? [item.image]
                        : []
            ),
        ]),
    ];

    const currentImage = gallery[activeImage] || product?.image || ASSETS.hero;

    const price = Number(product?.price || 0);
    const originalPrice = Number(product?.originalPrice || price);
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

        setActiveImage((current) => {
            if (direction === "next") {
                return (current + 1) % gallery.length;
            }

            return (current - 1 + gallery.length) % gallery.length;
        });
    };

    return (
        <div className="vp-page google-review-card-page">

            {/* PRODUCT OVERVIEW */}

            <section
                className="pd-product vp-overview"
                id="google-review-product"
            >
                <div className="pd-gallery">
                    <div className="pd-gallery__main">
                        {currentImage ? (
                            <img src={currentImage} alt={product?.name || "Custom Google Review Card"} />
                        ) : (
                            <div className="pd-gallery__placeholder">
                                {product?.name}
                            </div>
                        )}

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
                            {String(gallery.length || 1).padStart(2, "0")}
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
                                    <img src={image} alt="Blinq Google Review NFC card" />
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="pd-gallery__caption">
                        <span>BLINQ GOOGLE REVIEW COLLECTION</span>
                        <span>DESIGNED FOR YOUR BUSINESS</span>
                    </div>
                </div>

                <div className="pd-buy">
                    <span className="pd-eyebrow">BLINQ / GOOGLE REVIEWS</span>

                    <h1>{product?.name || "Custom Google Review Card"}</h1>

                    <div className="pd-rating">
                        <span>✦</span>
                        <small>Make reviews easier for your customers.</small>
                    </div>

                    <p className="pd-short-description">
                        {product?.description ||
                            "A custom NFC and QR Google review card designed with your brand. Let customers tap or scan to open your review page."}
                    </p>

                    <div className="pd-price">
                        <strong>{formatPrice(price)}</strong>

                        {originalPrice > price && (
                            <del>{formatPrice(originalPrice)}</del>
                        )}

                        {saving > 0 && (
                            <span>You save {formatPrice(saving)}</span>
                        )}
                    </div>

                    {variants.length > 1 && (
                        <div className="pd-variant">
                            <div className="pd-variant__label">
                                <span>Choose design</span>
                                <strong>{variant?.name}</strong>
                            </div>

                            <div className="pd-variant__options">
                                {variants.map((item) => {
                                    const image = item.images?.[0] || item.image || "";
                                    const selected = item.name === variant?.name;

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
                                            {image ? (
                                                <img src={image} alt="Blinq Google Review NFC card" />
                                            ) : (
                                                <span>{item.name}</span>
                                            )}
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
                            <strong>{formatPrice(total)}</strong>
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
                            onClick={() =>
                                onAddToCart?.({ variant: selectedVariant, quantity })
                            }
                        >
                            Add to Cart <ArrowRight size={15} />
                        </button>

                        <button
                            type="button"
                            className="pd-button pd-button--outline"
                            onClick={() =>
                                onBuyNow?.({ variant: selectedVariant, quantity })
                            }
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
                        <div>
                            <Truck size={17} />
                            <span>Shipping across India</span>
                        </div>
                        <div>
                            <ShieldCheck size={17} />
                            <span>Custom branding</span>
                        </div>
                        <div>
                            <ScanLine size={17} />
                            <span>NFC + QR scan</span>
                        </div>
                        <div>
                            <PackageCheck size={17} />
                            <span>Ready to use</span>
                        </div>
                    </div>

                    <p className="pd-secure-note">
                        <ShieldCheck size={13} />
                        Secure ordering experience
                    </p>
                </div>
            </section>

            {/* DETAILS */}

            <GoogleReviewDetailsSection />

            {/* STORY */}

            <GoogleReviewStory />

            {/* SETUP */}

            <SetupSection />

            {/* FEATURES */}

            <FeaturesSection />

            {/* TRACTION */}

            <TractionSection />

            {/* FAQ */}

            <FAQSection />

            {/* RELATED */}

            <RelatedProducts />

            {/* CTA */}

            <FinalCTA />

        </div>
    );
}
