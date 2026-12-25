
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
    Phone,
    MessageCircle,
    ScanLine,
    CarFront,
    Siren,
    Smartphone,
    Clock3,
    Droplets,
    RefreshCw,
    Bike,
    PackageCheck,
} from "lucide-react";
import "./VehicleSafetyTags.css";

const storySteps = [
    {
        number: "01",
        title: "A quick stop",
        description:
            "You park outside a busy market for a few minutes. Your vehicle is parked safely, and your personal number is nowhere on the glass.",
        image: `/src/assets/images/Vehicle/Emergency Contact Sticker on City Car.png`,
    },
    {
        number: "02",
        title: "Someone needs to reach you",
        description:
            "A shopkeeper needs space for a delivery vehicle, but your car is blocking the way. There is no owner in sight and no number to call.",
        image: `/src/assets/images/Vehicle/Frustrated Driver and Blinq Windshield Sticker.png`,
    },
    {
        number: "03",
        title: "One simple scan",
        description:
            "They scan your vehicle sticker with their phone camera and choose to call or message you.",
        image: `/src/assets/images/Vehicle/Blinq Contact in the Market Street.png`,
    },
    {
        number: "04",
        title: "Connected, without sharing your number",
        description:
            "You receive the call, return to your vehicle and move it. Your personal number stays private.",
        image: `/src/assets/images/Vehicle/Blinq Safe Contact Street Scene.png`,
    },
];

const setupSteps = [
    {
        number: "01",
        title: "Set up your vehicle profile",
        description:
            "Add your vehicle details and emergency contacts from your phone. Your profile is ready to use.",
        image: `/src/assets/images/Vehicle/Set Up Your Vehicle Securely.png`,
    },
    {
        number: "02",
        title: "Place both stickers",
        description:
            "Keep one sticker inside the front windshield and the other on the rear glass.",
        image: `/src/assets/images/Vehicle/Blinq_Vehicle_Contact_Stickers_white_bg.png`,
    },
    {
        number: "03",
        title: "Scan and test",
        description:
            "Scan the QR code once using your own phone to confirm that your vehicle profile opens correctly.",
        image: `/src/assets/images/Vehicle/Scan to Contact Vehicle Owner.png`,
    },
];

const vehicleFeatures = [
    {
        number: "01",
        title: "Made for outdoor use",
        description:
            "The sticker is designed to handle everyday outdoor conditions with a weatherproof and UV-resistant build.",
        image: `/src/assets/images/Vehicle/Blinq Waterproof Vehicle Contact Sticker.png`,
        icon: Droplets,
    },
    {
        number: "02",
        title: "Update your profile anytime",
        description:
            "Change your contact details or add another driver without replacing the physical QR stickers.",
        image: `/src/assets/images/Vehicle/Blinq Smart Vehicle Contact Sticker.png`,
        icon: RefreshCw,
    },
    {
        number: "03",
        title: "For cars, bikes and scooters",
        description:
            "Use the same vehicle safety concept across different types of personal vehicles.",
        image: `/src/assets/images/Vehicle/Blinq Vehicle car bike Contact Stickers.png`,
        icon: CarFront,
    },
];

const faqs = [
    {
        question: "What is a Vehicle Safety QR Sticker?",
        answer:
            "It is a QR sticker that helps someone contact a vehicle owner when their car or bike is parked, blocking access or involved in an emergency. Scanning the code opens the linked vehicle profile.",
    },
    {
        question: "How many stickers come in one pack?",
        answer:
            "Each pack includes two QR stickers. One is intended for the front windshield and the other for the rear glass. Both connect to the same vehicle profile.",
    },
    {
        question: "Does it reveal my personal mobile number?",
        answer:
            "The contact options are designed to help people reach you without displaying your personal number through the masked contact flow.",
    },
    {
        question: "Does it work without installing an app?",
        answer:
            "Yes. Anyone with a smartphone camera can scan the QR code. The linked profile opens in the phone's browser.",
    },
    {
        question: "Can I add emergency contacts?",
        answer:
            "Yes. You can add the emergency contacts you want to make available through your vehicle profile.",
    },
    {
        question: "Is the sticker waterproof?",
        answer:
            "The sticker is designed for outdoor use and has a weather-resistant build. The recommended placement is inside the windshield and rear glass.",
    },
    {
        question: "Can I use it on a bike or scooter?",
        answer:
            "Yes. The vehicle QR sticker can also be used on bikes and scooters. Choose a clean, flat surface where the QR code remains easy to scan.",
    },
    {
        question: "Can I update my details later?",
        answer:
            "Yes. You can update your linked vehicle profile when your contact details or emergency information changes. You do not need to replace the stickers for profile updates.",
    },
    {
        question: "Where should I place the stickers?",
        answer:
            "Place one sticker inside the front windshield and the other on the rear glass. Choose a visible position where someone outside can scan the QR code.",
    },
    {
        question: "How long does delivery take?",
        answer:
            "Delivery timelines depend on the destination and dispatch schedule. You can check the current estimated delivery details during checkout.",
    },
];

const ASSETS = {
    pet: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793092106087-pet-tag-v1-.webp",
    travel: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794643573508-qr-luggage-tag.webp",
    family:
        "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/home/brandEcosystemAssets/qrKeychain.png",
};

const relatedProducts = [
    {
        title: "Pet Safety Tag",
        description: "A smart QR tag to help lost pets get back home.",
        image: ASSETS.pet,
        link: "/products",
    },
    {
        title: "Travel Safety Kit",
        description: "Smart luggage tags for bags that travel with you.",
        image: ASSETS.travel,
        link: "/products",
    },
    {
        title: "Family Safety Tags",
        description: "QR identification tags for children and loved ones.",
        image: ASSETS.family,
        link: "/products",
    },
];

const formatPrice = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

function SectionHeading({ eyebrow, title, description, align = "left" }) {
    return (
        <div className={`vp-heading vp-heading--${align}`}>
            {eyebrow && <span className="vp-eyebrow">{eyebrow}</span>}
            <h2>{title}</h2>
            {description && <p>{description}</p>}
        </div>
    );
}


const vehicleDetails = [
    {
        title: "Description",
        content: (
            <>
                <p>
                    A pack of two QR stickers, one for the windshield and one for the
                    rear, so anyone can reach you about your parked car or bike
                    without seeing your number.
                </p>
                <ul>
                    <li>2 QR stickers: windshield and rear, scannable from either side</li>
                    <li>Masked calls and WhatsApp messages, so your real number stays private</li>
                    <li>Emergency contacts on one scan</li>
                    <li>Waterproof, made for cars parked outside</li>
                    <li>One-time price; update your details anytime without a new sticker</li>
                </ul>
            </>
        ),
    },
    {
        title: "Specifications",
        content: (
            <div className="vp-details-specs">
                <p><strong>In the pack:</strong> 2 QR stickers — windshield and rear</p>
                <p><strong>Best for:</strong> Car and bike owners</p>
                <p><strong>Scan method:</strong> QR code — no app required</p>
                <p><strong>Privacy:</strong> Masked call and WhatsApp relay</p>
                <p><strong>Profile shows:</strong> Emergency contacts</p>
                <p><strong>Build:</strong> Tamper-evident, UV-resistant, weatherproof</p>
                <p><strong>Updates:</strong> Edit live profile anytime, no replacement</p>
            </div>
        ),
    },
    {
        title: "What's included",
        content: (
            <ul>
                <li>2 QR stickers (windshield and rear)</li>
                <li>A live vehicle profile with your emergency contacts</li>
                <li>Masked call and WhatsApp relay</li>
            </ul>
        ),
    },
    {
        title: "Compatibility",
        content: (
            <p>
                Any phone with a camera can scan the sticker, Android or iPhone,
                and the profile opens in the browser. Nobody needs to install an
                app. Works on cars, bikes and scooters.
            </p>
        ),
    },
    {
        title: "Setup",
        content: (
            <ol>
                <li>
                    Your vehicle profile goes live as soon as you order. Add your
                    emergency contacts and vehicle details from your phone.
                </li>
                <li>
                    When the pack arrives, stick one sticker inside the windshield
                    and one on the rear glass.
                </li>
                <li>
                    Scan it once with your own phone to check it opens your profile.
                </li>
            </ol>
        ),
    },
    {
        title: "Shipping & bulk orders",
        content: (
            <p>
                Orders are prepaid. Stickers are dispatched within 3 to 7 business
                days and usually arrive 3 to 5 business days later in metro cities,
                or within 10 in remote areas. For fleets or housing societies
                ordering many packs, contact us for bulk pricing.
            </p>
        ),
    },
];

function VehicleDetailsSection() {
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
                {vehicleDetails.map((item, index) => {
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

function VehicleStory() {
    return (
        <section className="vp-story vp-container">
            <div className="vp-story-header">
                <div>
                    <span className="vp-eyebrow">
                        A SMALL MOMENT. A BETTER WAY TO CONNECT.
                    </span>
                    <h2>Blocked in. Sorted in two minutes.</h2>
                </div>

                <p>
                    A familiar parking situation, made easier with
                    one simple scan.
                </p>
            </div>

            <div className="vp-story-grid">
                {storySteps.map((step) => (
                    <article
                        className="vp-story-card"
                        key={step.number}
                    >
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
                    Anyone can scan the sticker to reach you through
                    the available contact options, while your personal
                    number stays private.
                </p>
            </div>
        </section>
    );
}

function SetupSection() {
    return (
        <section className="vp-setup vp-container">

            <div className="vp-setup-grid">
                {setupSteps.map((step) => (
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

function FeaturesSection() {
    return (
        <section className="vp-features">
            <div className="vp-container">
                <SectionHeading
                    eyebrow="THOUGHTFUL DETAILS"
                    title="More than just a QR sticker."
                    description="A simple physical sticker connected to useful digital features for your vehicle."
                    align="center"
                />

                <div className="vp-feature-grid">
                    {vehicleFeatures.map((feature) => {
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

function FAQSection() {
    const [openIndex, setOpenIndex] = useState(0);

    return (
        <section className="vp-faq vp-container">
            <div className="vp-faq-intro">
                <span className="vp-eyebrow">GOOD TO KNOW</span>
                <h2>Questions, answered.</h2>
                <p>
                    Everything you may want to know before adding a Vehicle Safety
                    QR Sticker to your vehicle.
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

function RelatedProducts() {
    return (
        <section className="vp-related">
            <div className="vp-container">
                <div className="vp-related__heading">
                    <SectionHeading
                        eyebrow="SAFETY FOR EVERYDAY LIFE"
                        title={
                            <>
                                Safety doesn't stop <em>at your vehicle.</em>
                            </>
                        }
                        description="Explore more smart QR identity products from Blinq."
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

export default function VehicleSafetyTags({ product, onAddToCart, onBuyNow, purchaseError, startingPurchase }) {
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

    const currentImage = gallery[activeImage] || product?.image || "";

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
        <div className="vp-page">
            {/* PRODUCT OVERVIEW */}

            <section className="pd-product vp-overview">
                <div className="pd-gallery">
                    <div className="pd-gallery__main">
                        {currentImage ? (
                            <img src={currentImage} alt={product.name} />
                        ) : (
                            <div className="pd-gallery__placeholder">
                                {product.name}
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
                                    <img src={image} alt="Blinq Vehicle Safety QR sticker" />
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="pd-gallery__caption">
                        <span>BLINQ SAFETY COLLECTION</span>
                        <span>DESIGNED FOR EVERYDAY USE</span>
                    </div>
                </div>

                <div className="pd-buy">
                    <span className="pd-eyebrow">BLINQ VEHICLE SAFETY</span>

                    <h1>{product.name || "Vehicle Safety QR Sticker"}</h1>

                    <div className="pd-rating">
                        <span>✦</span>
                        <small>Simple contact. Greater peace of mind.</small>
                    </div>

                    <p className="pd-short-description">
                        {product.description ||
                            "A pair of QR stickers that helps people reach you about your parked car or bike, without displaying your personal number."}
                    </p>

                    <div className="pd-price">
                        <strong>{formatPrice(price)}</strong>
                        {originalPrice > price && (
                            <del>{formatPrice(originalPrice)}</del>
                        )}
                        {saving > 0 && <span>You save {formatPrice(saving)}</span>}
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
                                                <img src={image} alt="Blinq Vehicle Safety QR sticker" />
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
                                    onClick={() =>
                                        setQuantity((value) => Math.max(1, value - 1))
                                    }
                                    disabled={quantity <= 1}
                                    aria-label="Decrease quantity"
                                >
                                    <Minus size={14} />
                                </button>

                                <span>{quantity}</span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setQuantity((value) => Math.min(99, value + 1))
                                    }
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
                    {purchaseError && <p className="pd-purchase-error" role="alert">{purchaseError}</p>}

                    <div className="vp-benefits">
                        <div>
                            <Truck size={17} />
                            <span>Shipping across India</span>
                        </div>
                        <div>
                            <ShieldCheck size={17} />
                            <span>Privacy focused</span>
                        </div>
                        <div>
                            <ScanLine size={17} />
                            <span>No app required to scan</span>
                        </div>
                        <div>
                            <PackageCheck size={17} />
                            <span>Pack of 2 stickers</span>
                        </div>
                    </div>

                    <p className="pd-secure-note">
                        <ShieldCheck size={13} />
                        Secure ordering experience
                    </p>
                </div>
            </section>

            {/* SECTIONS AFTER OVERVIEW */}

            <VehicleDetailsSection />

            <VehicleStory />

            <SetupSection />

            <FeaturesSection />

            <TractionSection />

            <FAQSection />

            <RelatedProducts />

            {/* FINAL VEHICLE PROFILE CTA */}

            <section className="vp-profile-cta">
                <div className="vp-profile-cta__inner">

                    <div className="vp-profile-cta__content">
                        <span className="vp-profile-cta__eyebrow">
                            BLINQ / VEHICLE SAFETY
                        </span>

                        <h2>
                            Stay reachable.
                            <br />
                            <em>Keep your number private.</em>
                        </h2>

                        <p>
                            A simple QR sticker connected to your vehicle profile.
                            Let people contact you when needed, without displaying
                            your personal phone number.
                        </p>

                        <div className="vp-profile-cta__features">
                            <span>01 — Two QR stickers</span>
                            <span>02 — Private contact</span>
                            <span>03 — 8 years validity</span>
                        </div>

                        <div className="vp-profile-cta__actions">
                            <Link
                                to="/signup"
                                className="pd-button pd-button--dark"
                            >
                                Get your vehicle stickers
                            </Link>

                            <Link
                                to="/vehicle-profile"
                                className="vp-profile-cta__link"
                            >
                                Explore vehicle profile
                            </Link>
                        </div>
                    </div>

                    <div className="vp-profile-cta__visual">
                        <div className="vp-profile-cta__image">
                            <img
                                src={setupSteps[1].image}
                                alt="Blinq vehicle QR stickers"
                                loading="lazy"
                            />
                        </div>

                        <span className="vp-profile-cta__caption">
                            A SMALL DETAIL. A BETTER WAY TO CONNECT.
                        </span>
                    </div>

                </div>
            </section>

        </div>
    );
}
