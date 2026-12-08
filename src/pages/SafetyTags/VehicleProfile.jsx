import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    ArrowUpRight,
    ShieldCheck,
    Phone,
    MessageCircle,
    Truck,
    Smartphone,
    CarFront,
    Bike,
    Users,
    Check,
    ChevronDown,
    LockKeyhole,
    QrCode,
    MapPin,
    LifeBuoy,
    Eye,
    CircleHelp,
    UserRound,
    Package,
    CalendarDays,
} from "lucide-react";
import { useCatalogProducts } from "../../common/useCatalogProducts.js";
import SEO from "../../components/common/SEO.jsx";
import "./VehicleProfile.css";

const ASSETS = {
    hero: "/src/assets/images/Vehicle/Blinq Emergency QR Vehicle Kit.png",
    sticker: "/src/assets/images/Vehicle/01.png",
    setup: "/src/assets/images/Vehicle/13.png",
    car: "/src/assets/images/Vehicle/07.png",
    bike: "/src/assets/images/Vehicle/03.png",
    commercial: "/src/assets/images/Vehicle/04.png",
    emergency: "/src/assets/images/Vehicle/12.png",
    contact: "/src/assets/images/Vehicle/09.png",
    pet: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793092106087-pet-tag-v1-.webp",
    travel: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794643573508-qr-luggage-tag.webp",
    family:
        "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/home/brandEcosystemAssets/qrKeychain.png",
};


function VehicleProductShowcase() {
    const { products } = useCatalogProducts();
    const product = products.find((item) => item.slug === "vehicle-safety-qr-sticker");
    const images = product?.images || [];

    const [activeImage, setActiveImage] = useState(0);

    if (!product || !images.length) return null;

    const discount = Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
    );

    return (
        <section className="vp-product-showcase" id="vehicle-product">
            <div className="vp-product-showcase__inner">

                <div className="vp-product-showcase__gallery">
                    <div className="vp-product-showcase__main-image">
                        <img
                            key={images[activeImage]}
                            src={images[activeImage]}
                            alt={`${product.name} - Image ${activeImage + 1}`}
                            loading="lazy"
                        />

                        <span className="vp-product-showcase__image-count">
                            {String(activeImage + 1).padStart(2, "0")}
                            <span>/</span>
                            {String(images.length).padStart(2, "0")}
                        </span>

                        <span className="vp-product-showcase__discount">
                            {discount}% OFF
                        </span>
                    </div>

                    <div className="vp-product-showcase__thumbnails">
                        {images.map((image, index) => (
                            <button
                                type="button"
                                key={image}
                                className={activeImage === index ? "is-active" : ""}
                                onClick={() => setActiveImage(index)}
                                aria-label={`Show product image ${index + 1}`}
                                aria-pressed={activeImage === index}
                            >
                                <img src={image} alt="" loading="lazy" />
                            </button>
                        ))}
                    </div>
                </div>

                <div className="vp-product-showcase__content">
                    <div className="vp-product-showcase__eyebrow">
                        <span />
                        {product.category}
                    </div>

                    <div className="vp-product-showcase__heading">
                        <span className="vp-product-showcase__number">01 / BLINQ PRODUCT</span>
                        <h2>{product.name}</h2>
                        <p>{product.description}</p>
                    </div>

                    <div className="vp-product-showcase__variant">
                        <span>AVAILABLE FINISH</span>
                        <strong>QR vehicle tag</strong>
                    </div>

                    <div className="vp-product-showcase__features">
                        <span className="vp-product-showcase__features-label">
                            PRODUCT HIGHLIGHTS
                        </span>

                        {product.features.map((feature, index) => (
                            <div className="vp-product-showcase__feature" key={feature}>
                                <span>{String(index + 1).padStart(2, "0")}</span>
                                <p>{feature}</p>
                                <Check size={15} />
                            </div>
                        ))}
                    </div>

                    <div className="vp-product-showcase__purchase">
                        <div className="vp-product-showcase__price">
                            <div>
                                <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                                <del>₹{product.originalPrice.toLocaleString("en-IN")}</del>
                            </div>
                            <span>You save ₹{product.saving.toLocaleString("en-IN")}</span>
                        </div>

                        <Link
                            to={`/products/${product.slug}`}
                            className="vp-product-showcase__button"
                        >
                            View product details
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="vp-product-showcase__footnote">
                        <ShieldCheck size={15} />
                        A smarter way to stay connected, while keeping your number private.
                    </div>
                </div>
            </div>
        </section>
    );
}
const steps = [
    {
        number: "01",
        title: "Set Up Your Profile",
        description:
            "Add your mobile number and an emergency contact directly from your phone.",
        image: ASSETS.setup,
    },
    {
        number: "02",
        title: "Stick It On",
        description:
            "Place the waterproof QR sticker on your windscreen, rear glass or a suitable vehicle panel.",
        image: ASSETS.sticker,
    },
    {
        number: "03",
        title: "Get Reached Privately",
        description:
            "Someone scans your sticker and contacts you through a masked call or message.",
        image: ASSETS.contact,
    },
];

const useCases = [
    {
        number: "01",
        category: "PRIVATE CARS",
        title: "Family cars",
        description:
            "A simple way to let someone reach you when your parked car is blocking a driveway or another vehicle.",
        points: [
            "Wrong parking sorted quickly",
            "Neighbours reach you, not your number",
        ],
        image: ASSETS.car,
        icon: CarFront,
    },
    {
        number: "02",
        category: "TWO-WHEELERS",
        title: "Bikes and scooters",
        description:
            "A compact QR profile for two-wheelers parked in busy streets, societies and public spaces.",
        points: [
            "Riders reached in one scan",
            "Masked calls and WhatsApp",
        ],
        image: ASSETS.bike,
        icon: Bike,
    },
    {
        number: "03",
        category: "COMMERCIAL",
        title: "Trucks, taxis and vans",
        description:
            "Help security staff, customers and other drivers reach the right person without exposing driver numbers.",
        points: [
            "One QR profile per vehicle",
            "Drivers keep their numbers private",
        ],
        image: ASSETS.commercial,
        icon: Truck,
    },
    {
        number: "04",
        category: "EMERGENCY",
        title: "Accidents and breakdowns",
        description:
            "When you cannot answer, someone scanning the QR can reach the emergency contact you have added.",
        points: [
            "Emergency contact on the profile",
            "Family can be reached sooner",
        ],
        image: ASSETS.emergency,
        icon: LifeBuoy,
    },
];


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

const moreLinks = [
    {
        title: "Vehicle Safety QR Sticker",
        description: "Explore the vehicle sticker product.",
        icon: QrCode,
        link: "/products/vehicle-safety-qr-sticker",
    },
    {
        title: "Car Sampark Tag",
        description: "Learn how a QR tag helps with parking.",
        icon: CarFront,
        link: "/car-sampark-tag",
    },
    {
        title: "QR Tags for Bikes",
        description: "Explore QR identification for two-wheelers.",
        icon: Bike,
        link: "/vehicle-profile",
    },
    {
        title: "Fixing Wrong Parking",
        description: "A better way to contact a parked vehicle owner.",
        icon: MapPin,
        link: "/vehicle-profile",
    },
    {
        title: "Emergency Sticker Guide",
        description: "Understand emergency contact profiles.",
        icon: ShieldCheck,
        link: "/vehicle-profile",
    },
    {
        title: "Family Safety Tags",
        description: "Explore safety profiles for your family.",
        icon: Users,
        link: "/products",
    },
];


function SectionHeading({
    eyebrow,
    title,
    description,
    centered = false,
}) {
    return (
        <div className={`vp-heading ${centered ? "vp-heading--center" : ""}`}>
            <span className="vp-eyebrow">
                <span className="vp-eyebrow__dot" />
                {eyebrow}
            </span>

            <h2>{title}</h2>

            {description && <p>{description}</p>}
        </div>
    );
}

/* -----------------------------------------
   HERO
----------------------------------------- */

function VehicleHero() {
    return (
        <section className="vp-hero">
            <img
                className="vp-hero__image"
                src={ASSETS.hero}
                alt="Blinq Emergency QR Vehicle Kit"
                fetchPriority="high"
            />

            <div className="vp-hero__copy">
                <span className="vp-eyebrow">
                    <span className="vp-eyebrow__dot" />
                    SMART VEHICLE IDENTITY
                </span>

                <h1>
                    Your vehicle.
                    <br />
                    Your <em>privacy.</em>
                </h1>

                <p>
                    A smarter way to stay reachable when your car or bike is parked.
                    Let people contact you with one QR scan, without displaying your
                    personal phone number.
                </p>

                <div className="vp-hero__benefits">
                    <span>
                        <Phone size={15} />
                        Masked calls
                    </span>

                    <span>
                        <MessageCircle size={15} />
                        Private messages
                    </span>

                    <span>
                        <ShieldCheck size={15} />
                        Emergency contact
                    </span>

                    <span>
                        <Smartphone size={15} />
                        No app required
                    </span>
                </div>

                <div className="vp-hero__actions">
                    <Link
                        to="/products/vehicle-safety-qr-sticker"
                        className="vp-button vp-button--dark"
                    >
                        Explore vehicle sticker <ArrowRight size={16} />
                    </Link>

                    <a href="#how-it-works" className="vp-button vp-button--outline">
                        How it works
                    </a>
                </div>

                <div className="vp-hero__note">
                    <LockKeyhole size={15} />
                    YOUR NUMBER STAYS PRIVATE
                </div>
            </div>
        </section>
    );
}

/* -----------------------------------------
   HOW IT WORKS
----------------------------------------- */

function StepsSection() {
    return (
        <section className="vp-steps" id="how-it-works">
            <div className="vp-container">
                <SectionHeading
                    eyebrow="SIMPLE BY DESIGN"
                    title={
                        <>
                            From sticker to <em>scan.</em>
                        </>
                    }
                    description="Get your vehicle profile ready in three straightforward steps."
                />

                <div className="vp-steps__grid">
                    {steps.map((step) => (
                        <article className="vp-step" key={step.number}>
                            <div className="vp-step__image">
                                <img
                                    src={step.image}
                                    alt={step.title}
                                    loading="lazy"
                                />
                                <span>{step.number}</span>
                            </div>

                            <div className="vp-step__content">
                                <span className="vp-step__label">
                                    STEP {step.number}
                                </span>

                                <h3>{step.title}</h3>
                                <p>{step.description}</p>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* -----------------------------------------
   EARLY TRACTION
   Same animated counter behaviour as homepage
----------------------------------------- */

function TractionSection() {
    const sectionRef = useRef(null);
    const animationRef = useRef(null);
    const [started, setStarted] = useState(false);
    const [counts, setCounts] = useState({
        identities: 0,
        shipped: 0,
    });

    useEffect(() => {
        const section = sectionRef.current;

        if (!section || started) return undefined;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;

                setStarted(true);
                observer.disconnect();
            },
            { threshold: 0.35 }
        );

        observer.observe(section);

        return () => observer.disconnect();
    }, [started]);

    useEffect(() => {
        if (!started) return undefined;

        const duration = 1800;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-out cubic — same counter motion as homepage
            const eased = 1 - Math.pow(1 - progress, 3);

            setCounts({
                identities: Math.round(1000 * eased),
                shipped: Math.round(750 * eased),
            });

            if (progress < 1) {
                animationRef.current = requestAnimationFrame(animate);
            }
        };

        animationRef.current = requestAnimationFrame(animate);

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [started]);

    return (
        <section className="vp-traction" ref={sectionRef}>
            <div className="vp-traction__inner">
                <div className="vp-traction__heading">
                    <span className="vp-eyebrow">
                        <span className="vp-eyebrow__dot" />
                        OUR JOURNEY SO FAR
                    </span>

                    <h2>
                        Early <em>Traction.</em>
                    </h2>

                    <p>Small steps. Meaningful connections.</p>
                </div>

                <div className="vp-traction__stats">
                    <article className="vp-traction__item">
                        <span className="vp-traction__icon">
                            <UserRound size={19} />
                        </span>

                        <div className="vp-traction__content">
                            <strong>{counts.identities.toLocaleString("en-IN")}+</strong>
                            <span>Identities created</span>
                            <small>As of Nov 2026</small>
                        </div>
                    </article>

                    <article className="vp-traction__item">
                        <span className="vp-traction__icon">
                            <Package size={19} />
                        </span>

                        <div className="vp-traction__content">
                            <strong>{counts.shipped.toLocaleString("en-IN")}+</strong>
                            <span>Products shipped</span>
                            <small>Across our product range</small>
                        </div>
                    </article>

                    <article className="vp-traction__item">
                        <span className="vp-traction__icon">
                            <Truck size={19} />
                        </span>

                        <div className="vp-traction__content">
                            <strong>7–10</strong>
                            <span>Days to deliver</span>
                            <small>Order to doorstep</small>
                        </div>
                    </article>
                </div>
            </div>
        </section>
    );
}

/* -----------------------------------------
   USE CASES
----------------------------------------- */

function UseCasesSection() {
    return (
        <section className="vp-usecases" id="use-cases">
            <div className="vp-container">
                <SectionHeading
                    eyebrow="WHERE IT WORKS"
                    title={
                        <>
                            One sticker for every <em>journey.</em>
                        </>
                    }
                    description="From your family car to a commercial fleet, keep the right people connected."
                />

                <div className="vp-usecases__grid">
                    {useCases.map((item) => {
                        const Icon = item.icon;

                        return (
                            <article className="vp-use-card" key={item.number}>
                                <div className="vp-use-card__image">
                                    <img
                                        src={item.image}
                                        alt={item.title}
                                        loading="lazy"
                                    />

                                    <span className="vp-use-card__category">
                                        {item.category}
                                    </span>

                                    <span className="vp-use-card__icon">
                                        <Icon size={19} />
                                    </span>
                                </div>

                                <div className="vp-use-card__content">
                                    <span className="vp-use-card__number">
                                        {item.number}
                                    </span>

                                    <h3>{item.title}</h3>
                                    <p>{item.description}</p>

                                    <ul>
                                        {item.points.map((point) => (
                                            <li key={point}>
                                                <Check size={14} />
                                                {point}
                                            </li>
                                        ))}
                                    </ul>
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
   RELATED PRODUCTS
----------------------------------------- */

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

/* -----------------------------------------
   MORE RESOURCES
----------------------------------------- */

function ResourcesSection() {
    return (
        <section className="vp-resources">
            <div className="vp-container">
                <div className="vp-resources__heading">
                    <span className="vp-eyebrow">
                        <span className="vp-eyebrow__dot" />
                        EXPLORE MORE
                    </span>

                    <h2>
                        More on vehicle <em>safety.</em>
                    </h2>
                </div>

                <div className="vp-resources__grid">
                    {moreLinks.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                to={item.link}
                                className="vp-resource"
                                key={item.title}
                            >
                                <span className="vp-resource__number">
                                    0{index + 1}
                                </span>

                                <span className="vp-resource__icon">
                                    <Icon size={17} />
                                </span>

                                <span className="vp-resource__text">
                                    <strong>{item.title}</strong>
                                    <small>{item.description}</small>
                                </span>

                                <ArrowUpRight
                                    className="vp-resource__arrow"
                                    size={16}
                                />
                            </Link>
                        );
                    })}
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
    <section className="vp-final-cta">
      <div className="vp-final-cta__inner">
        <div className="vp-final-cta__content">
          <span className="vp-eyebrow">
            <span className="vp-eyebrow__dot" />
            BLINQ VEHICLE SAFETY
          </span>

          <h2>
            Put a Vehicle QR Code
            <br />
            Sticker on Your Car Today
          </h2>

          <p>
            Stay reachable for parking and emergencies
            while your personal number stays private.
          </p>

          <div className="vp-final-cta__actions">
            <Link
              to="/products/vehicle-safety-qr-sticker"
              className="vp-button vp-button--light"
            >
              Buy Tag <ArrowRight size={16} />
            </Link>

            <a
              href="#vehicle-product"
              className="vp-final-cta__view-button"
              onClick={(e) => {
                e.preventDefault();

                document
                  .getElementById("vehicle-product")
                  ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
              }}
            >
              View Sticker
            </a>
          </div>

          <small>
            YOUR VEHICLE. YOUR PRIVACY.
          </small>
        </div>

        <div className="vp-final-cta__visual">
          <img
            src={ASSETS.hero}
            alt="Blinq vehicle QR safety sticker"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}



/* -----------------------------------------
   PAGE
----------------------------------------- */

export default function VehicleProfile() {
    return (
        <>
            <SEO
                title="Vehicle Profile | Blinq Smart QR Vehicle Safety Sticker"
                description="Stay reachable when your vehicle is parked. Blinq vehicle QR stickers help people contact you while keeping your personal number private."
                path="/vehicle-profile"
                image={ASSETS.hero}
            />

            <main className="vp-page">
                <VehicleHero />
                <VehicleProductShowcase />
                <StepsSection />
                <TractionSection />
                <UseCasesSection />
                <RelatedProducts />
                <ResourcesSection />
                <FinalCTA />
            </main>
        </>
    );
}
