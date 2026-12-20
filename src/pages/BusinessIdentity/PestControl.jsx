
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  X,
  Nfc,
  MessageCircle,
  Phone,
  Languages,
  BarChart3,
  RefreshCw,
  ShieldCheck,
  Bug,
  Home,
  Building2,
  Users,
  FileCheck,
  ClipboardList,
  Clock3,
  PackageCheck,
  UserRound,
  Truck
} from "lucide-react";

import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./PestControl.css";

/* ORIGINAL REFERENCE IMAGES */

const images = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785412751985-pest-control-visiting-card-hero.webp",

  oldWay:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785413355437-old-way-card-2-.webp",

  newWay:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785413427477-new-way-profiletap-card.webp",

  why:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785413757746-why-pest-control.png",

  door:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785415822893-at-the-door.webp",

  society:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785415855808-societies-amc.webp",

  referrals:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785417654477-referrals-4-.webp",

  white:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp",

  black:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",

  metal:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp"
};

/* PROFILE FEATURES */

const features = [
  {
    icon: Nfc,
    title: "Tap or scan, any phone",
    text: "Every NFC card has an embedded chip and printed QR code. Customers can tap newer phones or scan the QR code to open your profile."
  },
  {
    icon: MessageCircle,
    title: "Call and WhatsApp buttons",
    text: "Give customers a direct way to contact you about pest problems, treatment charges and re-treatment requirements."
  },
  {
    icon: Bug,
    title: "Treatments, warranty and licence",
    text: "Display cockroach, termite, bed bug, rodent and mosquito control services, along with your licence and warranty details."
  },
  {
    icon: Languages,
    title: "Multi-language support",
    text: "Present your service information in the language your customers are most comfortable reading."
  },
  {
    icon: BarChart3,
    title: "Tap analytics",
    text: "Understand how often your profile gets opened after a society visit, quotation or door-to-door service round."
  },
  {
    icon: RefreshCw,
    title: "Editable anytime",
    text: "Update your charges, service areas, offers and AMC details without printing a new batch of visiting cards."
  }
];

/* PROBLEMS AND SOLUTIONS */

const problems = [
  {
    title: "A number to type",
    solution: "One tap to a chat",
    description: "A paper card sits in a kitchen drawer and customers may forget your number.",
    result: "A WhatsApp button opens a direct conversation while the problem is still fresh."
  },
  {
    title: "Leads that go cold",
    solution: "Leads that convert",
    description: "A referral arrives as a bare phone number without your treatment details.",
    result: "A forwarded profile link shows treatments, warranty and contact information together."
  },
  {
    title: "Outdated charges",
    solution: "Always current",
    description: "Service charges and coverage areas change, making printed cards outdated.",
    result: "Update your service details once. Existing cards continue opening the latest profile."
  },
  {
    title: "No service information",
    solution: "Complete service details",
    description: "A traditional card does not explain which pests you treat or what warranty you offer.",
    result: "Show treatments, licence details, safety information and warranty terms."
  }
];

/* USE CASES */

const useCases = [
  {
    eyebrow: "AT THE DOOR",
    title: "The technician's twenty minutes",
    image: images.door,
    description:
      "Your technician finishes a cockroach treatment and the customer asks about termites. One tap and your full treatment list is on their phone, with a WhatsApp button they can use when the next problem starts.",
    points: [
      "The enquiry continues after the visit",
      "No number typed, nothing lost"
    ]
  },
  {
    eyebrow: "SOCIETIES & AMC",
    title: "Housing societies and facility contracts",
    image: images.society,
    description:
      "A society secretary is comparing three vendors for an annual contract. A QR on your quotation opens a profile showing your licence, treatments and warranty.",
    points: [
      "Works on a noticeboard or quotation",
      "Analytics show profile engagement"
    ]
  },
  {
    eyebrow: "REFERRALS",
    title: "After the bed bugs finally went",
    image: images.referrals,
    description:
      "A neighbour asks who handled the treatment. Instead of sharing just a phone number, your customer forwards your profile link with treatments, warranty and WhatsApp contact.",
    points: [
      "One link forwarded in seconds",
      "Shows current service information"
    ]
  }
];

/* PRODUCT OPTIONS */

const products = [
  {
    name: "White PVC NFC Business Card",
    type: "SIGNATURE",
    price: 899,
    original: 1299,
    saving: 400,
    discount: 31,
    image: images.white,
    slug: "white-pvc-nfc-business-card"
  },
  {
    name: "Black PVC NFC Digital Business Card",
    type: "BLACK EDITION",
    price: 999,
    original: 1299,
    saving: 300,
    discount: 23,
    image: images.black,
    slug: "black-pvc-nfc-business-card"
  },
  {
    name: "Metal NFC Business Card",
    type: "PREMIUM",
    price: 1999,
    original: 2499,
    saving: 500,
    discount: 20,
    image: images.metal,
    slug: "metal-nfc-business-card"
  }
];

/* COMPARISON */

const comparison = [
  ["One-tap NFC sharing", "yes", "no", "no"],
  ["One-tap WhatsApp enquiry", "yes", "no", "partial"],
  ["Treatments and warranty details", "yes", "no", "partial"],
  ["Save to phone contacts", "yes", "no", "partial"],
  ["Live tap analytics", "yes", "no", "yes"],
  ["Update without reprinting", "yes", "no", "yes"],
  ["Multi-language support", "yes", "no", "partial"],
  ["One-time price (no monthly fee)", "yes", "yes", "no"]
];

/* FAQ */

const faqs = [
  {
    q: "What is the best digital visiting card for pest control operators in India?",
    a: "An NFC + QR card that opens a profile containing your treatments, licence details, warranty terms and a one-tap WhatsApp button. It gives customers the information they need while making it easier to contact you."
  },
  {
    q: "How do pest control businesses share contact details today?",
    a: "Many businesses leave a paper card on the kitchen counter or write a phone number on the service receipt. A digital profile provides a shareable link that customers can save or forward to neighbours and housing society groups."
  },
  {
    q: "Do I get a pest control visiting card design with it?",
    a: "Yes. You can customise the card with your company logo, name and branding. Your digital profile can also display your photo, treatment list, contact details and other business information."
  },
  {
    q: "Does the customer need an app to open my profile?",
    a: "No. Customers can tap the NFC card using a compatible phone or scan its printed QR code. The profile opens in their normal mobile browser."
  },
  {
    q: "Can my whole team of technicians use this, not just me?",
    a: "Yes. Individual technicians can carry their own cards, or your company can use a shared business profile with common treatments and enquiry information."
  },
  {
    q: "Can I show my licence and chemical safety details on the profile?",
    a: "Yes. You can display relevant registration and licence details, treatments you are certified to perform, and appropriate chemical safety information, including precautions around children and pets."
  },
  {
    q: "What happens when my charges or service areas change?",
    a: "Update your information through the dashboard. Your existing NFC card and QR code continue pointing to the same profile, which displays the updated information."
  },
  {
    q: "Is it a one-time purchase, and do I get a GST invoice?",
    a: "The reference offer describes a one-time card purchase with 7 years of Pro and a GST invoice. Confirm the current Blinq product and package inclusions before publishing pricing."
  },
  {
    q: "Can customers contact me directly for AMC renewals?",
    a: "Yes. You can display your WhatsApp and phone contact buttons along with your AMC and warranty information so customers can reach you when they need a renewal or follow-up."
  }
];

function Eyebrow({ children }) {
  return (
    <span className="pc-eyebrow">
      <i />
      {children}
    </span>
  );
}

function SectionHeading({ eyebrow, title, text, center = false }) {
  return (
    <div className={`pc-heading ${center ? "pc-heading--center" : ""}`}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

/* PRODUCT CARD */

function ProductCard({ product }) {
  return (
    <article className="pc-product-card">
      <Link
        to={`/products/${product.slug}`}
        className="pc-product-card__image"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
        />

        <span>SAVE {product.discount}%</span>
      </Link>

      <div className="pc-product-card__content">
        <span className="pc-product-card__type">
          {product.type}
        </span>

        <h3>{product.name}</h3>

        <div className="pc-product-card__price">
          <strong>
            ₹{product.price.toLocaleString("en-IN")}
          </strong>

          <del>
            ₹{product.original.toLocaleString("en-IN")}
          </del>
        </div>

        <p>
          You save ₹{product.saving.toLocaleString("en-IN")}
        </p>

        <Link
          to={`/products/${product.slug}`}
          className="pc-product-card__link"
        >
          Explore card <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}

/* FEATURE CARD */

function FeatureCard({ feature }) {
  const Icon = feature.icon;

  return (
    <article className="pc-feature-card">
      <div className="pc-feature-card__icon">
        <Icon size={20} strokeWidth={1.7} />
      </div>

      <h3>{feature.title}</h3>
      <p>{feature.text}</p>
    </article>
  );
}

/* USE CASE CARD */

function UseCaseCard({ item, index }) {
  return (
    <article className="pc-use-card">
      <div className="pc-use-card__image">
        <img src={item.image} alt={item.title} loading="lazy" />
        <span>0{index + 1}</span>
      </div>

      <div className="pc-use-card__content">
        <Eyebrow>{item.eyebrow}</Eyebrow>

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
}

/* COMPARISON VALUE */

function ComparisonValue({ value }) {
  if (value === "yes") {
    return (
      <span className="pc-comparison-check">
        <Check size={14} />
      </span>
    );
  }

  if (value === "partial") {
    return <span className="pc-comparison-partial">Partial</span>;
  }

  return (
    <span className="pc-comparison-cross">
      <X size={14} />
    </span>
  );
}

/* EARLY TRACTION — HOMEPAGE ANIMATION */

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
      icon: PackageCheck,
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
      className={`pc-traction ${started ? "is-active" : ""}`}
      ref={sectionRef}
    >
      <div className="pc-traction__container">

        <div className="pc-traction__heading">
          <Eyebrow>OUR JOURNEY SO FAR</Eyebrow>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>

        <div className="pc-traction__timeline">
          <div className="pc-traction__track" />
          <div className="pc-traction__progress" />

          {milestones.map((item, index) => {
            const Icon = item.icon;

            return (
              <article
                className={`pc-traction__item pc-traction__item--${index + 1}`}
                key={item.label}
              >
                <div className="pc-traction__icon">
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

/* FAQ */

function FAQSection() {
  return (
    <section className="pc-faq" id="pest-control-faqs">
      <div className="pc-container pc-faq__layout">

        <div className="pc-faq__heading">
          <Eyebrow>NEED TO KNOW MORE?</Eyebrow>

          <h2>
            Questions pest control operators ask before getting started.
          </h2>

          <p>
            Everything you need to know about NFC cards,
            digital profiles and business connections.
          </p>
        </div>

        <div className="pc-faq__list">
          {faqs.map((faq, index) => (
            <details
              className="pc-faq__item"
              key={faq.q}
              open={index === 0}
            >
              <summary>
                <span>{faq.q}</span>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </summary>

              <p>{faq.a}</p>
            </details>
          ))}
        </div>

      </div>
    </section>
  );
}

/* MAIN PAGE */

export default function PestControl() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Digital Visiting Card for Pest Control",
    description:
      "Digital NFC visiting cards and QR profiles for pest control businesses, technicians and service providers.",
    url: `${
      import.meta.env.VITE_SITE_URL || window.location.origin
    }/digital-visiting-card-for-pest-control`
  };

  return (
    <>
      <SEO
        title="Digital Visiting Card for Pest Control | Blinq"
        description="Smart NFC and QR visiting cards for pest control businesses. Share treatments, licence details, warranty and WhatsApp contact in one tap."
        path="/digital-visiting-card-for-pest-control"
        image={images.hero}
        structuredData={schema}
      />

      <main className="pc-page">

        {/* HERO */}

        <section className="pc-hero">
          <div className="pc-hero__copy">
            <Eyebrow>
              DIGITAL IDENTITY FOR PEST CONTROL BUSINESSES
            </Eyebrow>

            <h1>
              The pest control visiting card
              <br />
              <em>that keeps the next treatment booked.</em>
            </h1>

            <p>
              A smarter way to share your treatments, licence,
              safety details and warranty terms. Give every
              customer a direct WhatsApp connection — instead
              of a paper card forgotten in a kitchen drawer.
            </p>

            <div className="pc-hero__actions">
              <Link to="/products" className="pc-button pc-button--dark">
                Explore NFC cards <ArrowRight size={16} />
              </Link>

              <a href="#pc-features" className="pc-button pc-button--outline">
                Explore features
              </a>
            </div>

            <div className="pc-hero__benefits">
              <span><Nfc size={15} /> NFC Tap + QR</span>
              <span><MessageCircle size={15} /> One-Tap WhatsApp</span>
              <span><RefreshCw size={15} /> Edit Anytime</span>
            </div>
          </div>

          <div className="pc-hero__visual">
            <img
              src={images.hero}
              alt="Pest control technician sharing a digital visiting card at a customer's door"
              loading="eager"
            />

            <div className="pc-hero__caption">
              <span>YOUR SERVICE. YOUR CONNECTION.</span>
              <strong>Be remembered when pests return.</strong>
            </div>
          </div>
        </section>

        {/* INTRO STRIP */}

        <section className="pc-intro">
          <div>
            <Eyebrow>BUILT FOR REPEAT SERVICE BUSINESS</Eyebrow>

            <p>
              One visit today.
              <br />
              <em>The next booking tomorrow.</em>
            </p>
          </div>

          <div className="pc-intro__steps">
            <span>01</span><i />
            <span>02</span><i />
            <span>03</span>
            <small>TAP · OPEN · CONNECT</small>
          </div>
        </section>

        {/* PRODUCT INTRO / CATALOGUE */}

        <section className="pc-catalogue">
          <div className="pc-container">
            <div className="pc-catalogue__heading">
              <div>
                <Eyebrow>THE BLINQ STORE</Eyebrow>
                <h2>Pick your NFC business card.</h2>
                <p>
                  PVC for daily service rounds. Metal for
                  professional meetings and client presentations.
                </p>
              </div>

              <Link to="/products" className="pc-text-link">
                View all products <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="pc-catalogue__grid">
              {products.map((product) => (
                <ProductCard
                  key={product.name}
                  product={product}
                />
              ))}
            </div>
          </div>
        </section>

        {/* PROBLEM VS SOLUTION */}

        <section className="pc-problems">
          <div className="pc-container">
            <div className="pc-problems__heading">
              <SectionHeading
                eyebrow="THE OLD WAY VS THE SMARTER WAY"
                title="Most pest control leads die in a society WhatsApp group."
                text="A number without context is easy to forget. A complete digital profile makes it easier to remember, trust and contact your service."
              />
            </div>

            <div className="pc-problems__visuals">
              <article>
                <div className="pc-problems__image">
                  <img src={images.oldWay} alt="Forgotten pest control paper visiting card" loading="lazy" />
                  <span>PRINTED CARD</span>
                </div>

                <div className="pc-problems__visual-content">
                  <h3>A number to type</h3>
                  <p>Slow. Static. Easily lost.</p>
                  <ul>
                    <li><X size={14} /> Card disappears into a kitchen drawer.</li>
                    <li><X size={14} /> No treatments or warranty details.</li>
                    <li><X size={14} /> Old charges stay on printed cards.</li>
                    <li><X size={14} /> Referrals arrive without service context.</li>
                  </ul>
                </div>
              </article>

              <article>
                <div className="pc-problems__image">
                  <img src={images.newWay} alt="Customer sharing pest control digital profile" loading="lazy" />
                  <span>YOUR BLINQ PROFILE</span>
                </div>

                <div className="pc-problems__visual-content">
                  <h3>One tap to a chat</h3>
                  <p>Instant. Complete. Always current.</p>
                  <ul>
                    <li><Check size={14} /> WhatsApp opens a direct conversation.</li>
                    <li><Check size={14} /> QR works on quotations and noticeboards.</li>
                    <li><Check size={14} /> Treatments and warranty arrive together.</li>
                    <li><Check size={14} /> Update charges without reprinting.</li>
                  </ul>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* WHY BLINQ */}

        <section className="pc-why">
          <div className="pc-container pc-why__layout">

            <div className="pc-why__visual">
              <img
                src={images.why}
                alt="Pest control operator digital profile on smartphone"
                loading="lazy"
              />
              <span>BUILT FOR PEST CONTROL BUSINESSES</span>
            </div>

            <div className="pc-why__content">
              <Eyebrow>THE BLINQ DIFFERENCE</Eyebrow>

              <h2>
                Pest control is won on trust
                <em> and repeat visits.</em>
              </h2>

              <p>
                Your technician may spend twenty minutes at a
                customer's door, but the next treatment could be
                six months away. Keep your business details,
                licence, warranty and contact information available
                long after the first service.
              </p>

              <div className="pc-why__points">
                <div>
                  <MessageCircle />
                  <span>
                    <strong>Enquiries land on WhatsApp</strong>
                    <small>Customers can contact you directly.</small>
                  </span>
                </div>

                <div>
                  <Bug />
                  <span>
                    <strong>Every treatment you actually do</strong>
                    <small>Show your complete service list.</small>
                  </span>
                </div>

                <div>
                  <ShieldCheck />
                  <span>
                    <strong>Warranty and AMC terms</strong>
                    <small>Keep your service terms current.</small>
                  </span>
                </div>
              </div>

              <Link to="/products" className="pc-text-link">
                Find your card <ArrowUpRight size={15} />
              </Link>
            </div>

          </div>
        </section>

        {/* FEATURES */}

        <section className="pc-features" id="pc-features">
          <div className="pc-container">

            <SectionHeading
              eyebrow="BUILT FOR PEST CONTROL BUSINESSES"
              title="What your pest control profile includes."
              text="Everything a household or facility manager needs to book today — and everything you need to keep it current as charges and coverage change."
            />

            <div className="pc-features__grid">
              {features.map((feature) => (
                <FeatureCard
                  key={feature.title}
                  feature={feature}
                />
              ))}
            </div>

            <div className="pc-features__note">
              <ShieldCheck size={19} />
              <p>
                Present your business professionally with your
                treatments, licence, safety details and warranty
                information in one place.
              </p>
            </div>

          </div>
        </section>

        {/* EARLY TRACTION */}

        <EarlyTraction />

        {/* USE CASES */}

        <section className="pc-use-cases">
          <div className="pc-container">

            <SectionHeading
              eyebrow="WHERE IT WORKS"
              title="Where pest control teams share their card."
              text="At the door, on the society quotation, and in the building group after a job done well."
            />

            <div className="pc-use-cases__grid">
              {useCases.map((item, index) => (
                <UseCaseCard
                  key={item.title}
                  item={item}
                  index={index}
                />
              ))}
            </div>

          </div>
        </section>

        {/* COMPARISON */}

        <section className="pc-comparison">
          <div className="pc-container">

            <SectionHeading
              eyebrow="THE SMARTER WAY TO NETWORK"
              title="Pamphlet, paper card or a saved number?"
              text="A link-in-bio suits a social page, but it does not replace a card that can tap into a customer's phone at their doorstep."
            />

            <div className="pc-comparison__wrap">
              <table className="pc-comparison__table">
                <thead>
                  <tr>
                    <th>CAPABILITY</th>
                    <th className="is-blinq">
                      BLINQ
                      <small>ALL-IN-ONE</small>
                    </th>
                    <th>
                      PAPER CARD
                      <small>PRINTED</small>
                    </th>
                    <th>
                      LINK-IN-BIO
                      <small>LINKTREE ETC.</small>
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {comparison.map(([name, ...values]) => (
                    <tr key={name}>
                      <td>{name}</td>

                      {values.map((value, index) => (
                        <td
                          key={index}
                          className={index === 0 ? "is-blinq" : ""}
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

        {/* PRODUCT CTA */}

        <section className="pc-cta">
          <div className="pc-cta__inner">

            <div className="pc-cta__content">
              <Eyebrow>YOUR SERVICE. YOUR IDENTITY.</Eyebrow>

              <h2>
                Be the number they still have
                <em> next season.</em>
              </h2>

              <p>
                Get a smart visiting card for your pest control
                business. One tap at the door, a booking when
                the problem comes back.
              </p>

              <div className="pc-cta__actions">
                <Link to="/products" className="pc-button pc-button--light">
                  Explore Blinq cards <ArrowRight size={16} />
                </Link>

                <Link to="/signup" className="pc-button pc-button--cta-outline">
                  Start free
                </Link>
              </div>

              <div className="pc-cta__note">
                NFC + QR <i />
                Editable profile <i />
                Direct WhatsApp
              </div>
            </div>

            <div className="pc-cta__visual">
              <img
                src={images.hero}
                alt="Pest control technician presenting digital business profile"
                loading="lazy"
              />
            </div>

          </div>
        </section>

        {/* FAQ */}

        <FAQSection />

        {/* CONTACT */}

        <section className="pc-contact">
          <div className="pc-container pc-contact__inner">

            <div>
              <Eyebrow>READY FOR YOUR NEXT BOOKING?</Eyebrow>

              <h2>
                Keep every customer
                <br />
                <em>one tap away.</em>
              </h2>
            </div>

            <div className="pc-contact__action">
              <p>
                Make it easier for households, societies and
                facility managers to find your services again.
              </p>

              <Link to="/products" className="pc-button pc-button--light">
                Find your Blinq card <ArrowUpRight size={16} />
              </Link>
            </div>

          </div>
        </section>

      </main>
    </>
  );
}
