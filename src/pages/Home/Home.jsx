import { notifyError, notifySuccess, useNotificationMessage } from '../../common/notifications.js';
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Nfc,
  UserRound,
  Globe,
  CarFront,
  PawPrint,
  Luggage,
  Users,
  Store,
  Package,
  Truck,
  BookOpen
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCatalogProducts } from "../../common/useCatalogProducts.js";
import { apiRequest } from "../../api/client.js";
import Loader from "../../components/common/Loader.jsx";
import CatalogProductActions from "../../components/common/CatalogProductActions.jsx";
import { useAuth } from "../../auth/AuthContext.jsx";
import SEO from "../../components/common/SEO.jsx";
import Contact from "../Contact/Contact.jsx";
import businessProfileImage from "../../assets/images/Blinq Scan to Review Desk Display.png";
import professionalProfileImage from "../../assets/images/Professional Blinq NFC Card Close-Up.png";
import creatorProfileImage from "../../assets/images/digital-business-card-for-freelancer.webp";
import vehicleSafetyImage from "../../assets/images/Vehicle/carSticker.png";
import petSafetyImage from "../../assets/images/petDog.png";
import luggageSafetyImage from "../../assets/images/blinq_luggage_logo_replaced.png";
import familySafetyImage from "../../assets/images/blinq_qr_keychain_logo_replaced.png";
import claimProfileImage from "../../assets/images/digital-business-card-for-freelancer.webp";
import claimCardImage from "../../assets/images/Professional Blinq NFC Card Close-Up.png";
import "./Home.css";

const identities = [
  {
    title: "Business identity",
    description: "NFC visiting cards, lead capture, and Google reviews for professionals and teams.",
    image: "/src/assets/images/Blinq Scan to Review Desk Display.png",
    icon: Store,
    link: "/business-identity"
  },
  {
    title: "Professionals",
    description: "Tap or scan to share your professional profile in seconds, always up to date.",
    image: "/src/assets/images/Professional Blinq NFC Card Close-Up.png",
    icon: UserRound,
    link: "/professional-profile"
  },
  {
    title: "Creator identity",
    description: "A link-in-bio that taps to share, with every link and social in one place.",
    image: "/src/assets/images/digital-business-card-for-freelancer.webp",
    icon: Globe,
    link: "/creator-identity"
  },
  {
    title: "Vehicle profile",
    description: "A windshield QR so people can reach you about your parked car.",
    image: "/src/assets/images/Vehicle/carSticker.png",
    icon: CarFront,
    link: "/vehicle-profile"
  },
  {
    title: "Pet ID profile",
    description: "A scannable tag that helps a lost pet get home fast.",
    image: "/src/assets/images/petDog.png",
    icon: PawPrint,
    link: "/pet-profile"
  },
  {
    title: "Travel profile",
    description: "Smart luggage tags so your bags find their way back to you.",
    image: "/src/assets/images/blinq_luggage_logo_replaced.png",
    icon: Luggage,
    link: "/travel-profile"
  },
  {
    title: "Family safety profile",
    description: "Emergency-ready QR tags for kids and loved ones.",
    image: "/src/assets/images/blinq_qr_keychain_logo_replaced.png",
    icon: Users,
    link: "/family-profile"
  },
  {
    title: "Collections",
    description: "Emergency-ready QR tags for kids and loved ones.",
    image: "/src/assets/images/Blinq NFC Product Collection Showcase.png",
    icon: Users,
    link: "/collections"
  }
];

const useCases = [
  {
    number: "01",
    title: "Retail & cafés",
    text: "At checkout, pickup or the point of service."
  },
  {
    number: "02",
    title: "Clinics & studios",
    text: "At reception or after an appointment."
  },
  {
    number: "03",
    title: "Service businesses",
    text: "After a successful visit or completed job."
  }
];

const planImages = {
  business_profile: businessProfileImage,
  creator_profile: creatorProfileImage,
  family_safety_tag: familySafetyImage,
  google_review_card: businessProfileImage,
  luggage_safety_tag: luggageSafetyImage,
  pet_safety_tag: petSafetyImage,
  professional_profile: professionalProfileImage,
  social_media_card: creatorProfileImage,
  vehicle_safety_tag: vehicleSafetyImage,
};

const blogPosts = [
  {
    category: "BUSINESS GROWTH",
    title: "How NFC Business Cards Are Changing Professional Networking",
    excerpt: "A smarter way to share your contact details and make every introduction count.",
    date: "5 min read",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85",
    link: "/blog/nfc-business-cards"
  },
  {
    category: "GOOGLE REVIEWS",
    title: "Why Customer Reviews Matter for Local Businesses",
    excerpt: "Build trust, improve your online presence and make it easier for customers to share feedback.",
    date: "4 min read",
    image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85",
    link: "/blog/customer-reviews"
  },
  {
    category: "DIGITAL IDENTITY",
    title: "Your Digital Profile Is More Than Just a Visiting Card",
    excerpt: "Bring your professional details, social links and online presence together in one place.",
    date: "6 min read",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85",
    link: "/blog/digital-profile"
  }
];

const comparisonFeatures = [
  {
    name: "Updated live, no reprinting",
    values: ["yes", "no", "yes", "yes"]
  },
  {
    name: "NFC tap + QR + link sharing",
    values: ["yes", "no", "no", "partial"]
  },
  {
    name: "Multiple profile types",
    values: ["yes", "no", "no", "partial"]
  },
  {
    name: "Multi-language profile",
    values: ["yes", "no", "partial", "no"]
  },
  {
    name: "Lead capture",
    values: ["yes", "no", "no", "no"]
  },
  {
    name: "Team / multi-user dashboard",
    values: ["yes", "no", "partial", "partial"]
  },
  {
    name: "Real-time analytics",
    values: ["yes", "no", "yes", "yes"]
  },
  {
    name: "One-time payment, no subscription",
    values: ["partial", "no", "yes", "yes"]
  }
];

function ComparisonValue({ value }) {
  if (value === "yes") {
    return <span className="rp-compare-check">✓</span>;
  }

  if (value === "partial") {
    return <span className="rp-compare-partial">Partially</span>;
  }

  return <span className="rp-compare-cross">×</span>;
}

function WhyBlinq() {
  return (
    <section className="rp-why">
      <div className="rp-why__container">
        <div className="rp-why__heading">
          <span className="rp-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>
            More than a paper card or a link page: Blinq is an NFC
            digital identity platform for India's small businesses,
            professionals and families.
          </p>
        </div>

        <div className="rp-compare-wrap">
          <table className="rp-compare">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="rp-compare-featured">
                  <span className="rp-compare-brand">◉ Blinq</span>
                  <small>All-in-One</small>
                </th>
                <th>
                  Paper Card
                  <small>Printed</small>
                </th>
                <th>
                  Link-in-Bio
                  <small>Linktree</small>
                </th>
                <th>
                  Other NFC Apps
                  <small>Bling, Popl, etc.</small>
                </th>
              </tr>
            </thead>

            <tbody>
              {comparisonFeatures.map((feature) => (
                <tr key={feature.name}>
                  <td>{feature.name}</td>

                  {feature.values.map((value, index) => (
                    <td
                      key={`${feature.name}-${index}`}
                      className={index === 0 ? "rp-compare-featured" : ""}
                    >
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

function BlinqCTA() {
  return (
    <section className="rp-identity-cta">
      <div className="rp-identity-cta__inner">
        <div className="rp-identity-cta__content">
          <span className="rp-eyebrow">YOUR IDENTITY, REIMAGINED</span>

          <h2>Your whole identity, one tap away</h2>

          <p>
            Create your Blinq profile and start sharing in minutes.
            One smart card. A complete digital identity.
          </p>

          <div className="rp-identity-cta__actions">
            <Link
              to="/products"
              className="rp-cta-button rp-cta-button--light"
            >
              Explore products <ArrowRight size={16} />
            </Link>

            <Link
              to="/products"
              className="rp-cta-button rp-cta-button--outline"
            >
              Get an NFC card
            </Link>
          </div>

          <div className="rp-identity-cta__note">
            Built for India <span>·</span> GST invoicing <span>·</span>
            Multi-language support
          </div>
        </div>

        <div className="rp-identity-cta__visual">
          <img
            src="/src/assets/images/digital-business-card-for-freelancer.webp"
            alt="Blinq digital identity profile"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

const faqs = [
  {
    question: "What is Blinq?",
    answer:
      "Blinq is a digital identity platform that combines NFC cards, QR sharing and digital profiles. It helps businesses and professionals share their information with a simple tap or scan."
  },
  {
    question: "Is Blinq a digital business card app?",
    answer:
      "Yes. Blinq lets you share your digital business profile using an NFC card, QR code or shareable link."
  },
  {
    question: "How much does Blinq cost?",
    answer:
      "Pricing depends on the product and design you choose. Visit our products page to explore available cards, stands and other products."
  },
  {
    question: "Do I need an app to share or receive a Blinq profile?",
    answer:
      "No. The recipient can open your profile through their phone browser using NFC or a QR code. No app installation is required."
  },
  {
    question: "What profile types can a single Blinq account hold?",
    answer:
      "Blinq is designed to support different identity types, including business, professional, creator and personal profiles. Availability depends on the product and plan."
  },
  {
    question: "Does Blinq work in multiple languages?",
    answer:
      "Blinq is designed with multi-language profile support so you can make your information accessible to a wider audience."
  },
  {
    question: "How does an NFC card work with Blinq?",
    answer:
      "Simply bring an NFC-enabled smartphone close to your card. The phone opens your digital profile in its browser. You can also share the same profile using its QR code."
  },
  {
    question: "Can I update my profile after I've shared it?",
    answer:
      "Yes. You can update your profile information from your account. Your existing NFC card and QR code continue to open the same profile link."
  }
];

function FAQSection() {
  return (
    <section className="rp-faq" id="faqs">
      <div className="rp-faq__container">
        <div className="rp-faq__heading">
          <span className="rp-eyebrow">NEED TO KNOW MORE?</span>
          <h2>Frequently Asked Questions</h2>
        </div>

        <div className="rp-faq__list">
          {faqs.map((faq) => (
            <details className="rp-faq__item" key={faq.question}>
              <summary>
                <span>{faq.question}</span>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </summary>

              <div className="rp-faq__answer">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

/* PRODUCT CARD */
function ProductCard({ product }) {
  const activeImage = product.images?.[0] || product.image;

  const discount = product.originalPrice
    ? Math.round(
      ((product.originalPrice - product.price) / product.originalPrice) * 100
    )
    : 0;

  const productUrl = `/products/${product.slug}`;

  return (
    <article className="catalog-product">
      <Link
        to={productUrl}
        className="catalog-product__image"
        aria-label={`View ${product.name}`}
      >
        <img
          src={activeImage}
          alt={`${product.name} by Blinq`}
          loading="lazy"
          decoding="async"
        />

        <span className="catalog-product__discount">
          SAVE {discount}%
        </span>
      </Link>

      <div className="catalog-product__info">
        <h3>
          <Link to={productUrl}>
            {product.name}
          </Link>
        </h3>

        <div className="catalog-product__price">
          <strong>{formatPrice(product.price)}</strong>
          <del>{formatPrice(product.originalPrice)}</del>
        </div>

        <div className="catalog-product__saving">
          Save {formatPrice(product.saving)}
        </div>
        <CatalogProductActions product={product} />
      </div>
    </article>
  );
}

/* PRODUCT CATALOGUE */
function ProductCatalogue() {
  const { products, loading } = useCatalogProducts();
  return (
    <section className="rp-catalogue" id="products">
      <div className="rp-catalogue__container">
        <div className="rp-catalogue__header">
          <div>
            <span className="rp-eyebrow">
              THE BLINQ STORE
            </span>

            <h2>Pick Your NFC & QR Products</h2>

            <p>
              Business cards, review cards and smart safety tags.
              Every product connects the physical and digital world.
            </p>
          </div>

          <span className="rp-catalogue__count">
            {products.length} PRODUCTS
          </span>
        </div>

        {loading ? <Loader variant="compact" label="Loading products" /> : <div className="rp-catalogue__grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>}
      </div>
    </section>
  );
}

function PlansSection() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useNotificationMessage('error');
  const [purchaseError, setPurchaseError] = useNotificationMessage('error');
  const [plansLoadFailed, setPlansLoadFailed] = useState(false);
  const [startingPlan, setStartingPlan] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiRequest("/catalog")
      .then(({ data = [] }) => {
        const availablePlans = data.flatMap((product) => (product.plans || [])
          .filter((plan) => product.isActive && plan.isActive && plan.billingType === "recurring" && plan.billingInterval === "monthly" && plan.recurringPrice === 99)
          .map((plan) => ({ ...product, plan })));
        if (!cancelled) setPlans(availablePlans);
      })
      .catch((requestError) => {
        if (!cancelled) { setPlansLoadFailed(true); setError(requestError.message || "Plans are temporarily unavailable."); }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  async function beginPurchase(plan) {
    setPurchaseError("");
    setStartingPlan(plan._id);
    try {
      const created = await apiRequest("/catalog/purchase-intents", { method: "POST", body: { planId: plan._id } });
      const token = created.data.token;
      if (session?.accessToken) {
        await apiRequest("/catalog/purchase-intents/claim", { method: "POST", token: session.accessToken, body: { token } });
        navigate(`/payment?purchaseToken=${encodeURIComponent(token)}`);
      } else {
        navigate(`/signup?purchaseToken=${encodeURIComponent(token)}`);
      }
    } catch (requestError) {
      setPurchaseError(requestError.message || "Could not start this purchase. Please try again.");
    } finally {
      setStartingPlan("");
    }
  }

  return (
    <section className="rp-plans" id="plans">
      <div className="rp-plans__container">
        <div className="rp-plans__heading">
          <div>
            <span className="rp-eyebrow">BLINQ PLANS & PACKAGES</span>
            <h2>Choose the tools <em>that fit.</em></h2>
            <p>Every package has its own workspace for the profile, card and insights it supports.</p>
          </div>
          <Link to="/products" className="rp-plans__all">Explore physical cards <ArrowUpRight size={15} /></Link>
        </div>

        {loading ? <Loader variant="inline" label="Loading available plans..." />
          : plansLoadFailed ? <p className="rp-plans__state">Plans could not be loaded. Please try again shortly.</p>
            : plans.length ? <div className="rp-plans__grid">
              {plans.map((item, index) => {
                const image = item.images?.[0] || item.image || planImages[item.productType] || creatorProfileImage;
                const price = Number(item.plan.billingType === "recurring" ? item.plan.recurringPrice : item.plan.setupPrice);
                return (
                  <article className="rp-plan-card" key={item.plan._id}>
                    <div className="rp-plan-card__visual">
                      <img src={image} alt={`${item.name} profile and package`} loading="lazy" decoding="async" />
                      <span className="rp-plan-card__index">{String(index + 1).padStart(2, "0")} <i /> BLINQ PLAN</span>
                      <span className="rp-plan-card__visual-icon" aria-hidden="true"><Nfc size={17} /></span>
                    </div>
                    <div className="rp-plan-card__content">
                      <p className="rp-plan-card__type">{item.productType?.replaceAll("_", " ") || "BLINQ PACKAGE"}</p>
                      <h3>{item.plan.planName || item.name}</h3>
                      <p className="rp-plan-card__description">{item.description}</p>
                      <div className="rp-plan-card__price-row">
                        <p className="rp-plan-card__price">₹{price.toLocaleString("en-IN")}<span>{item.plan.billingType === "recurring" ? ` / ${item.plan.billingInterval === "yearly" ? "year" : "month"}` : " · one time"}</span></p>
                        <span className="rp-plan-card__price-note">{item.plan.billingType === "recurring" ? "FLEXIBLE PLAN" : "ONE-TIME"}</span>
                      </div>
                      <ul>{(item.plan.features || []).map((feature) => <li key={feature}>{feature}</li>)}</ul>
                      <button className="rp-plan-card__action" type="button" onClick={() => beginPurchase(item.plan)} disabled={Boolean(startingPlan)}>{startingPlan === item.plan._id ? "Preparing checkout…" : "Get started"} <ArrowRight size={15} /></button>
                    </div>
                  </article>
                );
              })}
            </div> : <p className="rp-plans__state">Plans will appear here as soon as they are available.</p>}
        {purchaseError && <p className="rp-plans__state" role="alert">{purchaseError}</p>}
      </div>
    </section>
  );
}

/* IDENTITY CARD */
function IdentityCard({ identity }) {
  const Icon = identity.icon;

  return (
    <article className="rp-identity-card">
      <Link
        to={identity.link}
        className="rp-identity-card__image"
        aria-label={`Explore ${identity.title}`}
      >
        <img
          src={identity.image}
          alt={`${identity.title} digital identity solution by Blinq`}
          loading="lazy"
          decoding="async"
        />
      </Link>

      <div className="rp-identity-card__content">
        <div className="rp-identity-card__title">
          <span className="rp-identity-card__icon">
            <Icon size={16} strokeWidth={1.8} />
          </span>

          <h3>{identity.title}</h3>
        </div>

        <p>{identity.description}</p>

        <Link
          to={identity.link}
          className="rp-identity-card__link"
        >
          Explore <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}

/* IDENTITY SECTION */
function IdentitySection() {
  return (
    <section className="rp-identities" id="identities">
      <div className="rp-identities__container">
        <div className="rp-identities__heading">
          <span className="rp-eyebrow rp-eyebrow--green">
            <span className="rp-eyebrow__dot" />
            ONE PLATFORM, EVERY IDENTITY
          </span>

          <h2>Find your Blinq</h2>

          <p>
            Whoever you are, pick your identity and set it up
            in the digital profile builder in a few minutes.
          </p>
        </div>

        <div className="rp-identity-grid">
          {identities.map((identity) => (
            <IdentityCard
              key={identity.title}
              identity={identity}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* EARLY TRACTION */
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

/* BLOG SECTION */
function BlogSection() {
  return (
    <section className="rp-blog" id="blogs">
      <div className="rp-blog__container">
        <div className="rp-blog__header">
          <div>
            <span className="rp-eyebrow">
              IDEAS, INSIGHTS & UPDATES
            </span>

            <h2>From the Blog</h2>

            <p>
              Useful insights to help you build a smarter digital presence.
            </p>
          </div>

          <a href="/blog" className="rp-blog__all">
            View all articles <ArrowUpRight size={15} />
          </a>
        </div>

        <div className="rp-blog__grid">
          {blogPosts.map((post) => (
            <article className="rp-blog-card" key={post.title}>
              <a href={post.link} className="rp-blog-card__image">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  decoding="async"
                />

                <span>{post.category}</span>
              </a>

              <div className="rp-blog-card__content">
                <div className="rp-blog-card__meta">
                  <BookOpen size={13} />
                  {post.date}
                </div>

                <h3>
                  <a href={post.link}>
                    {post.title}
                  </a>
                </h3>

                <p>{post.excerpt}</p>

                <a href={post.link} className="rp-blog-card__link">
                  Read article <ArrowUpRight size={15} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}



/* HOME PAGE */
export default function Home() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${import.meta.env.VITE_SITE_URL || window.location.origin}/#organization`,
        name: "Blinq",
        url: import.meta.env.VITE_SITE_URL || window.location.origin,
        description:
          "Smart NFC cards, QR products and digital identity solutions."
      },
      {
        "@type": "WebSite",
        "@id": `${import.meta.env.VITE_SITE_URL || window.location.origin}/#website`,
        name: "Blinq",
        url: import.meta.env.VITE_SITE_URL || window.location.origin,
        publisher: {
          "@id": `${import.meta.env.VITE_SITE_URL || window.location.origin}/#organization`
        }
      }
    ]
  };

  async function subscribeToNewsletter(event) {
    event.preventDefault();
    setNewsletterSubmitting(true);
    try {
      const result = await apiRequest("/newsletter/subscribe", { method: "POST", body: { email: newsletterEmail } });
      notifySuccess(result.message || "You’re subscribed to the Blinq newsletter.");
      setNewsletterEmail("");
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "We could not save your email. Please try again.");
    } finally { setNewsletterSubmitting(false); }
  }

  return (
    <>
      <SEO
        title="Smart NFC Business Cards & Google Review Cards"
        description="Discover premium NFC business cards, Google review cards, QR stands and digital profiles with Blinq. Share your business information with one simple tap or scan."
        path="/"
        image="/src/assets/images/Gold Blinq Card on Concrete.png"
        structuredData={homeSchema}
      />

      <main className="rp-home">
        {/* HERO */}
        <section className="rp-hero">
          <div className="rp-hero__copy">
            <div className="rp-eyebrow">
              <span className="rp-eyebrow__dot" />
              NFC & QR PRODUCTS FOR BUSINESS
            </div>

            <h1>
              Make every
              <br />
              <em>connection</em> count.
            </h1>

            <p>
              Smart cards and digital profiles that help customers
              connect, review and discover more about your business.
            </p>

            <div className="rp-hero__actions">

              <Link to="/products" className="rp-button rp-button--dark">
                Explore products <ArrowRight size={16} />
              </Link>

              <Link to="/collections" className="rp-button rp-button--outline">
                Explore collection <ArrowRight size={16} />
              </Link>
            </div>

            <div className="rp-hero__footnote">
              <Nfc size={15} />
              TAP OR SCAN. NO APP REQUIRED.
            </div>
          </div>

          <div className="rp-hero__visual">
            <img
              src="/src/assets/images/Gold Blinq Card on Concrete.png"
              alt="Gold metal NFC business card by Blinq"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />

            <div className="rp-hero__image-note">
              <span>SMART CARDS. SIMPLE CONNECTIONS.</span>
              <b>Simple by design.</b>
            </div>
          </div>
        </section>

        {/* INTRO STRIP */}
        <section className="rp-intro-strip">
          <div>
            <span className="rp-eyebrow">
              MADE FOR EVERYDAY BUSINESS
            </span>

            <p>
              Physical products.
              <br />
              <em>Useful digital experiences.</em>
            </p>
          </div>

          <div className="rp-intro-strip__right">
            <span>01</span>
            <i />
            <span>02</span>
            <i />
            <span>03</span>
            <small>TAP · OPEN · CONNECT</small>
          </div>
        </section>

        {/* PRODUCT CATALOGUE */}
        <ProductCatalogue />

        {/* IDENTITY SECTION */}
        <IdentitySection />

        {/* EARLY TRACTION */}
        <EarlyTraction />

        {/* REAL WORLD USE */}
        <section className="rp-use">
          <div className="rp-use__photo">
            <img
              src="/src/assets/images/Blinq Scan to Review Desk Display.png"
              alt="NFC review standee"
              loading="lazy"
            />
          </div>

          <div className="rp-use__content">
            <span className="rp-eyebrow">
              DESIGNED FOR REAL-WORLD USE
            </span>

            <h2>
              Fits naturally
              <br />
              into your <em>business.</em>
            </h2>

            <p>
              Use a review card wherever a good customer experience
              happens — at the counter, at reception or after a service.
            </p>

            <div className="rp-use__list">
              {useCases.map((item) => (
                <div key={item.number}>
                  <span>{item.number}</span>
                  <b>{item.title}</b>
                  <small>{item.text}</small>
                </div>
              ))}
            </div>

            <a
              className="rp-text-link"
              href="mailto:hello@blinq.com"
            >
              Find your setup <ArrowUpRight size={15} />
            </a>
          </div>
        </section>


        {/* FREE DIGITAL PROFILE CTA */}
        <section className="rp-claim" aria-labelledby="rp-claim-title">
          <div className="rp-claim__copy">
            <span className="rp-eyebrow"><i /> YOUR BLINQ PROFILE</span>
            <h2 id="rp-claim-title">Your next hello is <em>one tap away.</em></h2>
            <p>Create your free profile and share it by link, QR code, or NFC.</p>
            <div className="rp-claim__url">
              <span><small>YOUR PROFILE LINK</small><strong>blinq.com/<em>yourname</em></strong></span>
              <Link to="/signup" aria-label="Claim your free Blinq profile">Claim it <ArrowRight size={16} /></Link>
            </div>
            <ul className="rp-claim__benefits">
              <li>No app needed to view</li>
              <li>Free digital profile</li>
              <li>Share by link, QR or NFC</li>
            </ul>
          </div>
          <div className="rp-claim__visual" aria-label="Preview of a Blinq digital profile and NFC card">
            <img className="rp-claim__profile-image" src={claimProfileImage} alt="A digital profile displayed on a phone" loading="lazy" decoding="async" />
            <span className="rp-claim__visual-label">YOUR DIGITAL PROFILE <i /> LIVE & READY</span>
            <div className="rp-claim__card-image"><img src={claimCardImage} alt="Blinq NFC card" loading="lazy" decoding="async" /></div>
            <div className="rp-claim__visual-note"><Nfc size={15} /><span>ONE PROFILE<small>Link · QR · NFC</small></span></div>
          </div>
        </section>

        {/* BLOG */}
        <BlogSection />

        {/* WHY BLINQ COMPARISON */}
        <WhyBlinq />

        <PlansSection />

        {/* DIGITAL IDENTITY CTA */}
        <BlinqCTA />

        <section className="rp-newsletter" aria-labelledby="rp-newsletter-title">
          <div className="rp-newsletter__copy"><span className="rp-eyebrow">THE BLINQ LETTER</span><h2 id="rp-newsletter-title">A little more <em>signal.</em></h2><p>Get product news, useful ideas and updates from Blinq in your inbox.</p></div>
          <form className="rp-newsletter__form" onSubmit={subscribeToNewsletter}>
            <label htmlFor="rp-newsletter-email">Email address</label>
            <div><input id="rp-newsletter-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} value={newsletterEmail} onChange={(event) => setNewsletterEmail(event.target.value)} /><button type="submit" disabled={newsletterSubmitting}>{newsletterSubmitting ? "Joining…" : "Subscribe"}<ArrowRight size={16} /></button></div>
            <small>Occasional updates. Every email includes an unsubscribe link.</small>
          </form>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <FAQSection />

        <Contact embedded />
      </main>
    </>
  );
}
