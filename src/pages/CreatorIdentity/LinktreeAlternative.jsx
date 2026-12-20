
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Nfc,
  Smartphone,
  MessageCircle,
  BarChart3,
  Globe,
  UserRound,
  Package,
  Truck,
  Check,
  X,
  Link2,
  QrCode
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./LinktreeAlternative.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/digital/creators/Your%20Creator%20Identity%20%281%29.webp",
  white: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795187562297-profiletap-card-whiteartboard-840-2000.webp",
  black: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796366936521-black-pvc-card-custom.webp",
  wood: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796385770643-wooden-nfc-card.webp",
  metalBlack: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381022092-black-metal-cardartboard-60.webp",
  metalSilver: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1796381097767-silver-metal-cardartboard-60.webp"
};

const products = [
  {
    name: "ProfileTap NFC Business Card",
    price: 599,
    originalPrice: 849,
    saving: 250,
    image: ASSETS.white,
    slug: "pvc-nfc-business-card"
  },
  {
    name: "Custom NFC Business Card",
    price: 999,
    originalPrice: 1399,
    saving: 400,
    image: ASSETS.black,
    slug: "custom-nfc-business-card"
  },
  {
    name: "Wooden NFC Business Card",
    price: 1299,
    originalPrice: 1899,
    saving: 600,
    image: ASSETS.wood,
    slug: "wooden-nfc-business-card"
  },
  {
    name: "Metal NFC Business Card – Black",
    price: 1899,
    originalPrice: 2599,
    saving: 700,
    image: ASSETS.metalBlack,
    slug: "metal-nfc-business-card"
  },
  {
    name: "Metal NFC Business Card – Silver",
    price: 2099,
    originalPrice: 2899,
    saving: 800,
    image: ASSETS.metalSilver,
    slug: "metal-nfc-business-card"
  }
];

const comparisonFeatures = [
  {
    name: "Live link in bio",
    values: ["yes", "yes", "yes", "yes"]
  },
  {
    name: "NFC tap sharing",
    values: ["yes", "no", "no", "partial"]
  },
  {
    name: "QR code sharing",
    values: ["yes", "yes", "yes", "yes"]
  },
  {
    name: "Native WhatsApp button",
    values: ["yes", "partial", "partial", "partial"]
  },
  {
    name: "Save contact (vCard)",
    values: ["yes", "no", "no", "partial"]
  },
  {
    name: "Multiple profile types",
    values: ["yes", "no", "no", "partial"]
  },
  {
    name: "Multi-language profiles",
    values: ["yes", "partial", "no", "partial"]
  },
  {
    name: "One-time card payment",
    values: ["yes", "no", "no", "partial"]
  }
];

function formatPrice(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function ComparisonValue({ value }) {
  if (value === "yes") {
    return <span className="rp-compare-check"><Check size={14} /></span>;
  }

  if (value === "partial") {
    return <span className="rp-compare-partial">Partial</span>;
  }

  return <span className="rp-compare-cross"><X size={14} /></span>;
}

function ProductCard({ product }) {
  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  return (
    <article className="catalog-product">
      <Link
        to={`/products/${product.slug}`}
        className="catalog-product__image"
        aria-label={`View ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
        />
        <span className="catalog-product__discount">
          SAVE {discount}%
        </span>
      </Link>

      <div className="catalog-product__info">
        <h3>
          <Link to={`/products/${product.slug}`}>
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
      </div>
    </article>
  );
}

function ProductCatalogue() {
  return (
    <section className="rp-catalogue" id="products">
      <div className="rp-catalogue__container">
        <div className="rp-catalogue__header">
          <div>
            <span className="rp-eyebrow">THE BLINQ STORE</span>
            <h2>Give Your Digital Identity a Physical Touch</h2>
            <p>
              Start with your free creator profile. Add an NFC card
              whenever you want to share it in person.
            </p>
          </div>

          <span className="rp-catalogue__count">
            {products.length} PRODUCTS
          </span>
        </div>

        <div className="rp-catalogue__grid">
          {products.map((product) => (
            <ProductCard key={product.name} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

function IntroStrip() {
  return (
    <section className="rp-intro-strip">
      <div>
        <span className="rp-eyebrow">MADE FOR THE CREATOR ECONOMY</span>
        <p>
          Your content.
          <br />
          <em>Your identity. Everywhere.</em>
        </p>
      </div>

      <div className="rp-intro-strip__right">
        <span>01</span>
        <i />
        <span>02</span>
        <i />
        <span>03</span>
        <small>TAP · SCAN · CONNECT</small>
      </div>
    </section>
  );
}

function CreatorBenefits() {
  const benefits = [
    {
      number: "01",
      title: "Your social links, all in one place",
      text: "Bring Instagram, YouTube, Facebook, portfolio and all your important links together."
    },
    {
      number: "02",
      title: "WhatsApp in one tap",
      text: "Let followers, clients and potential collaborators contact you directly."
    },
    {
      number: "03",
      title: "Share offline with NFC and QR",
      text: "Turn an in-person introduction into a digital connection instantly."
    },
    {
      number: "04",
      title: "Know when people connect",
      text: "See profile tap activity and understand how your digital identity is being discovered."
    }
  ];

  return (
    <section className="creator-benefits">
      <div className="creator-benefits__photo">
        <img
          src={ASSETS.hero}
          alt="Creators sharing a digital profile with an NFC card"
          loading="lazy"
        />
      </div>

      <div className="creator-benefits__content">
        <span className="rp-eyebrow">BUILT FOR MODERN CREATORS</span>

        <h2>
          More than a link.
          <br />
          <em>A complete identity.</em>
        </h2>

        <p>
          Your audience should find more than a list of links.
          Give them one place to discover your work, connect with
          you and save your details.
        </p>

        <div className="creator-benefits__list">
          {benefits.map((item) => (
            <div key={item.number}>
              <span>{item.number}</span>
              <b>{item.title}</b>
              <small>{item.text}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LinktreeComparison() {
  const rows = [
    {
      oldTitle: "A list of links",
      oldText: "A vertical list built primarily for online clicks.",
      newTitle: "NFC, QR and link",
      newText: "Share instantly by tap, QR or your live profile link."
    },
    {
      oldTitle: "No native WhatsApp button",
      oldText: "Extra steps to start a direct conversation.",
      newTitle: "WhatsApp, Call and Save",
      newText: "Make it easy for people to reach and save you."
    },
    {
      oldTitle: "Monthly Pro plan",
      oldText: "Advanced features sit behind recurring subscriptions.",
      newTitle: "Start free, add a card once",
      newText: "Keep your profile free and buy a physical card optionally."
    },
    {
      oldTitle: "Separate Linktrees",
      oldText: "Additional identities need separate setups.",
      newTitle: "Multiple identities",
      newText: "Keep creator, business and personal profiles together."
    }
  ];

  return (
    <section className="rp-linktree-difference">
      <div className="rp-linktree-difference__container">
        <div className="rp-linktree-difference__heading">
          <span className="rp-eyebrow">A BETTER WAY TO CONNECT</span>
          <h2>More Than a Link in Bio</h2>
          <p>
            A link list is a starting point. Your digital identity
            should help people discover, contact and connect with you.
          </p>
        </div>

        <div className="rp-linktree-difference__grid">
          {rows.map((item, index) => (
            <article key={item.oldTitle}>
              <div className="difference-number">{`0${index + 1}`}</div>

              <div className="difference-old">
                <span>THE OLD WAY</span>
                <h3>{item.oldTitle}</h3>
                <p>{item.oldText}</p>
              </div>

              <div className="difference-arrow">
                <ArrowRight size={19} />
              </div>

              <div className="difference-new">
                <span>THE BLINQ WAY</span>
                <h3>{item.newTitle}</h3>
                <p>{item.newText}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function LinktreeCompareTable() {
  return (
    <section className="rp-linktree-compare">
      <div className="rp-linktree-compare__container">
        <div className="rp-linktree-compare__heading">
          <span className="rp-eyebrow">THE FEATURE BREAKDOWN</span>
          <h2>Blinq vs Linktree</h2>
          <p>
            Compare the features that matter when building and
            sharing your creator identity.
          </p>
        </div>

        <div className="rp-compare-wrap">
          <table className="rp-compare">
            <thead>
              <tr>
                <th>CAPABILITY</th>
                <th className="rp-compare-featured">
                  <span className="rp-compare-brand">◉ Blinq</span>
                  <small>All-in-one identity</small>
                </th>
                <th>
                  Linktree
                  <small>Free plan</small>
                </th>
                <th>
                  Linktree Pro
                  <small>Paid plan</small>
                </th>
                <th>
                  Other NFC Apps
                  <small>Typical features</small>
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

        <p className="comparison-note">
          Feature availability and plan terms can change. Check
          each provider's current plan before purchasing.
        </p>
      </div>
    </section>
  );
}

function CreatorGuides() {
  const guides = [
    {
      category: "CREATOR TOOLS",
      title: "Best Link in Bio Tools for Indian Creators in 2026",
      description:
        "A comparison of popular link-in-bio tools for Indian creators.",
      date: "5 min read",
      link: "/blog/best-link-in-bio-tools"
    },
    {
      category: "INSTAGRAM GUIDE",
      title: "How to Add Link in Instagram Bio",
      description:
        "A simple guide to adding and organising your important links.",
      date: "3 min read",
      link: "/blog/how-to-add-link-in-instagram-bio"
    },
    {
      category: "CREATOR GROWTH",
      title: "Best Instagram Bio Ideas for Creators in 2026",
      description:
        "Ideas for building a bio that helps people understand your work.",
      date: "7 min read",
      link: "/blog/instagram-bio-ideas"
    }
  ];

  return (
    <section className="rp-blog">
      <div className="rp-blog__container">
        <div className="rp-blog__header">
          <div>
            <span className="rp-eyebrow">IDEAS, INSIGHTS & UPDATES</span>
            <h2>Link in Bio Guides</h2>
            <p>Useful resources for creators building their digital presence.</p>
          </div>

          <Link to="/blog" className="rp-blog__all">
            View all articles <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="rp-blog__grid">
          {guides.map((guide) => (
            <article className="rp-blog-card" key={guide.title}>
              <div className="rp-blog-card__placeholder">
                <span>{guide.category}</span>
                <Link2 size={34} strokeWidth={1.2} />
              </div>

              <div className="rp-blog-card__content">
                <div className="rp-blog-card__meta">
                  <Globe size={13} />
                  {guide.date}
                </div>

                <h3>
                  <Link to={guide.link}>{guide.title}</Link>
                </h3>

                <p>{guide.description}</p>

                <Link to={guide.link} className="rp-blog-card__link">
                  Read article <ArrowUpRight size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* SAME WORKING EARLY TRACTION ANIMATION AS HOMEPAGE */

function EarlyTraction() {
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
          <span className="rp-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>

        <div className="rp-traction__timeline">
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

/* SAME WHY BLINQ COMPARISON SECTION AS HOMEPAGE */

const whyBlinqFeatures = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "NFC tap + QR + link sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Multiple profile types", values: ["yes", "no", "no", "partial"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "no"] },
  { name: "Lead capture", values: ["yes", "no", "no", "no"] },
  { name: "Team / multi-user dashboard", values: ["yes", "no", "partial", "partial"] },
  { name: "Real-time analytics", values: ["yes", "no", "yes", "yes"] },
  { name: "One-time payment, no subscription", values: ["partial", "no", "yes", "yes"] }
];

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
                <th>Paper Card<small>Printed</small></th>
                <th>Link-in-Bio<small>Linktree</small></th>
                <th>Other NFC Apps<small>Bling, Popl, etc.</small></th>
              </tr>
            </thead>

            <tbody>
              {whyBlinqFeatures.map((feature) => (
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

const faqs = [
  {
    question: "What is the best Linktree alternative in India?",
    answer:
      "Blinq gives creators a digital profile with NFC tap-to-share, QR sharing, WhatsApp and Save Contact buttons. You can start with a free digital profile and optionally add a physical NFC card."
  },
  {
    question: "Is there a free Linktree alternative?",
    answer:
      "Blinq lets you start with a free digital profile. You do not need to purchase an NFC card to create and share your profile."
  },
  {
    question: "What is the difference between Blinq and Linktree?",
    answer:
      "A traditional link-in-bio page focuses on sharing a list of links. Blinq combines a digital identity profile with NFC sharing, QR access, contact options and profile analytics."
  },
  {
    question: "Can I add my Instagram and YouTube links?",
    answer:
      "Yes. You can bring your social media links, portfolio and other important destinations together in your digital profile."
  },
  {
    question: "Does Blinq work without an NFC card?",
    answer:
      "Yes. You can share your profile using its direct link or QR code. An NFC card is optional."
  },
  {
    question: "Can people contact me through WhatsApp?",
    answer:
      "Yes. Add your WhatsApp details to your profile so visitors can start a conversation directly."
  },
  {
    question: "Can I move my existing Linktree links to Blinq?",
    answer:
      "Yes. Create your Blinq profile and add the same social media and website links you already use."
  },
  {
    question: "Do people need to install an app?",
    answer:
      "No. Your profile opens in the visitor's normal mobile browser through NFC, QR or a shared link."
  }
];

function FAQSection() {
  return (
    <section className="rp-faq" id="faqs">
      <div className="rp-faq__container">
        <div className="rp-faq__heading">
          <span className="rp-eyebrow">NEED TO KNOW MORE?</span>
          <h2>Frequently Asked Questions</h2>
          <p>Everything you need to know about your creator profile.</p>
        </div>

        <div className="rp-faq__list">
          {faqs.map((faq) => (
            <details className="rp-faq__item" key={faq.question}>
              <summary>
                <span>{faq.question}</span>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </summary>
              <div className="rp-faq__answer">{faq.answer}</div>
            </details>
          ))}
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
          <span className="rp-eyebrow">YOUR CREATOR IDENTITY, REIMAGINED</span>
          <h2>Everything you create. One identity.</h2>
          <p>
            Bring your content, links and contact details together.
            Start your digital identity with Blinq.
          </p>

          <div className="rp-identity-cta__actions">
            <Link to="/products" className="rp-cta-button rp-cta-button--light">
              Explore products <ArrowRight size={16} />
            </Link>

            <Link to="/signup" className="rp-cta-button rp-cta-button--outline">
              Create your profile
            </Link>
          </div>

          <div className="rp-identity-cta__note">
            Start free <span>·</span> NFC optional <span>·</span>
            No app required
          </div>
        </div>

        <div className="rp-identity-cta__visual">
          <img
            src={ASSETS.hero}
            alt="Creators sharing a digital identity"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

export default function LinktreeAlternative() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Linktree Alternative for Creators",
    description:
      "A digital identity and link-in-bio alternative for creators with NFC, QR, WhatsApp and profile sharing.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/linktree-alternative-for-creators`
  };

  return (
    <>
      <SEO
        title="Linktree Alternative for Creators | Blinq"
        description="Build your creator identity with Blinq. Share social links, WhatsApp, portfolio and contact details using one digital profile, NFC or QR."
        path="/linktree-alternative-for-creators"
        image={ASSETS.hero}
        structuredData={schema}
      />

      <main className="rp-home creator-linktree-page">
        <section className="rp-hero">
          <div className="rp-hero__copy">
            <div className="rp-eyebrow">
              <span className="rp-eyebrow__dot" />
              A BETTER LINK IN BIO FOR CREATORS
            </div>

            <h1>
              Your links.
              <br />
              Your <em>identity.</em>
            </h1>

            <p>
              A link in bio alternative that shares your profile
              through NFC tap, QR or WhatsApp. Bring your social
              links, portfolio and contact details together.
            </p>

            <div className="rp-hero__actions">
              <Link to="/signup" className="rp-button rp-button--dark">
                Start for free <ArrowRight size={16} />
              </Link>

              <a href="#products" className="rp-button rp-button--outline">
                Explore NFC cards
              </a>
            </div>

            <div className="rp-hero__footnote">
              <Nfc size={15} />
              NFC + QR · WHATSAPP · TAP ANALYTICS
            </div>
          </div>

          <div className="rp-hero__visual">
            <img
              src={ASSETS.hero}
              alt="Creators sharing a ProfileTap digital profile with an NFC card"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />

            <div className="rp-hero__image-note">
              <span>ONE PROFILE. EVERY CONNECTION.</span>
              <b>Create. Connect. Grow.</b>
            </div>
          </div>
        </section>

        <IntroStrip />
        <ProductCatalogue />
        <CreatorBenefits />
        <LinktreeComparison />
        <LinktreeCompareTable />
        <CreatorGuides />
        <EarlyTraction />
        <WhyBlinq />
        <FAQSection />
        <BlinqCTA />
      </main>
    </>
  );
}
