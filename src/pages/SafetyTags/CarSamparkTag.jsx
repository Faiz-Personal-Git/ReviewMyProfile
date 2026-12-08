
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ShieldCheck,
  Phone,
  MessageCircle,
  CloudRain,
  Smartphone,
  RefreshCw,
  CarFront,
  ParkingCircle,
  Building2,
  Siren,
  Truck,
  Eye,
  Clock3,
  QrCode,
  CreditCard,
  FileCheck,
  ScanLine,
  LockKeyhole,
  Zap,
} from "lucide-react";

import { useCatalogProducts } from "../../common/useCatalogProducts.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import "./CarSamparkTag.css";

const ASSETS = {
  hero: "/src/assets/images/Vehicle/carSticker.png",
  profile:
    "/src/assets/images/Vehicle/Blinq_Vehicle_Privacy.png",
  wrongParking:
    "/src/assets/images/Vehicle/07.png",
  society:
    "/src/assets/images/Vehicle/02.png",
  emergency:
    "/src/assets/images/Vehicle/12.png",
  fleet:
    "/src/assets/images/Vehicle/1783161662544-fleet.webp",
  sticker:
    "/src/assets/images/Vehicle/10.png",
};

const features = [
  {
    icon: Phone,
    title: "Anonymous masked calls",
    text: "People can reach you through a privacy number. Your personal mobile number is never displayed on your vehicle.",
  },
  {
    icon: ParkingCircle,
    title: "Solves wrong parking",
    text: "Someone blocked by your vehicle can scan the tag and contact you quickly, without leaving a phone number in public.",
  },
  {
    icon: RefreshCw,
    title: "Always up to date",
    text: "Change your contact details or emergency information whenever you need. Your existing QR sticker keeps working.",
  },
  {
    icon: MessageCircle,
    title: "Private WhatsApp messages",
    text: "A person scanning your tag can send a WhatsApp message without seeing or saving your personal number.",
  },
  {
    icon: CreditCard,
    title: "One-time purchase",
    text: "Buy the sticker pack once. No monthly subscription is required to keep your vehicle tag active.",
  },
  {
    icon: Smartphone,
    title: "No app required",
    text: "Any smartphone camera can scan the QR code and open your vehicle profile directly in a browser.",
  },
  {
    icon: CloudRain,
    title: "Weatherproof sticker",
    text: "Designed for everyday outdoor use, including exposure to sunlight, rain and dust.",
  },
  {
    icon: ScanLine,
    title: "Scan count",
    text: "See how many times your vehicle tag has been scanned through your profile dashboard.",
  },
];

const differences = [
  {
    number: "01",
    icon: LockKeyhole,
    title: "Privacy comes first",
    text: "Masked calls and WhatsApp messages help keep your personal mobile number away from strangers.",
  },
  {
    number: "02",
    icon: Siren,
    title: "Ready for emergencies",
    text: "Your vehicle profile can display emergency contacts so someone can reach your chosen contacts when needed.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Made for everyday roads",
    text: "A weatherproof QR sticker designed for regular vehicle use, parking and outdoor conditions.",
  },
  {
    number: "04",
    icon: RefreshCw,
    title: "Update without reprinting",
    text: "Keep your information current online. You do not need a new sticker whenever your details change.",
  },
];

const useCases = [
  {
    number: "01",
    tag: "PARKING",
    title: "Wrong parking & blocked gates",
    image: ASSETS.wrongParking,
    icon: ParkingCircle,
    text: "Someone needs your car moved? They scan the tag and contact you without having to search for your phone number.",
    points: ["Private move-my-car contact", "Quick communication"],
  },
  {
    number: "02",
    tag: "EVERYDAY PARKING",
    title: "Society & mall parking",
    image: ASSETS.society,
    icon: Building2,
    text: "Guards, neighbours and visitors can reach you when your vehicle needs attention, without your number being displayed publicly.",
    points: ["No number exposed in public", "Useful for visitor parking"],
  },
  {
    number: "03",
    tag: "SAFETY",
    title: "Accidents & roadside help",
    image: ASSETS.emergency,
    icon: Siren,
    text: "If you cannot respond after an incident, someone scanning the tag can find the emergency contact information on your profile.",
    points: ["Emergency contact information", "Useful when you cannot answer"],
  },
  {
    number: "04",
    tag: "BUSINESS",
    title: "Fleets, taxis & delivery vehicles",
    image: ASSETS.fleet,
    icon: Truck,
    text: "Keep business vehicles reachable while avoiding the need to display each driver's personal phone number.",
    points: ["Driver privacy", "One profile per vehicle"],
  },
];

const faqs = [
  {
    q: "What is a car sampark tag?",
    a: "A car sampark tag is a QR sticker placed on your vehicle. Anyone can scan it to open your vehicle profile and contact you through the available contact options, without your personal number being displayed.",
  },
  {
    q: "How can someone contact the car owner without knowing their number?",
    a: "They scan the QR code using their phone camera and choose an available contact option. Your personal number is not displayed on the sticker or public profile. Masked calling and WhatsApp availability depend on the configured service.",
  },
  {
    q: "Where can I buy a car QR code sticker in India?",
    a: "You can order the Vehicle Safety QR Sticker from the Blinq product page. The product listing shows the current price and available purchase details.",
  },
  {
    q: "Does it work as a QR code for wrong parking?",
    a: "Yes. Someone who needs your vehicle moved can scan the QR sticker and use the available contact options to reach you.",
  },
  {
    q: "How is this different from ordinary sampark tags?",
    a: "Blinq connects the physical QR sticker to an editable digital vehicle profile. This lets you manage the information behind the QR code without printing a new sticker whenever your details change.",
  },
  {
    q: "Is a car sampark tag the same as a no-parking QR sticker?",
    a: "No. A no-parking sticker is generally used to communicate parking restrictions. A car sampark tag is placed on your own vehicle so someone can contact you about parking or a vehicle-related situation.",
  },
  {
    q: "What happens if my car is in an accident?",
    a: "A person who scans the tag can view the emergency contact information you have added to your vehicle profile and use the available contact options.",
  },
  {
    q: "Can I buy the car sampark tag with cash on delivery?",
    a: "Please check the available payment methods at checkout. Payment and delivery options shown there are the current options for your order.",
  },
];

function SectionHeading({ eyebrow, title, description, align = "left" }) {
  return (
    <div className={`cst-heading cst-heading--${align}`}>
      <span className="cst-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function CarSamparkHero({ product }) {
  return (
    <section className="cst-hero">
      <div className="cst-hero__inner">
        <div className="cst-hero__content">
          <span className="cst-eyebrow">
            <span className="cst-eyebrow__dot" />
            VEHICLE SAFETY / CAR SAMPARK
          </span>

          <h1>
            Reachable for parking.
            <br />
            <em>Private by default.</em>
          </h1>

          <p>
            A smarter way to stay connected to your parked car.
            Let people reach you through a QR sticker, without
            displaying your personal phone number.
          </p>

          <div className="cst-hero__actions">
            <Link
              to={`/products/${product.slug}`}
              className="cst-button cst-button--dark"
            >
              Get your car tag <ArrowRight size={16} />
            </Link>

            <a href="#how-it-works" className="cst-button cst-button--outline">
              Discover how it works
            </a>
          </div>

          <div className="cst-hero__benefits">
            <span><Phone size={14} /> Masked contact</span>
            <span><CloudRain size={14} /> Weatherproof sticker</span>
            <span><Smartphone size={14} /> No app needed</span>
            <span><MessageCircle size={14} /> WhatsApp contact</span>
          </div>
        </div>

        <div className="cst-hero__visual">
          <img
            src={ASSETS.hero}
            alt="Car with a Blinq vehicle safety QR sticker"
            fetchPriority="high"
          />
          <span className="cst-hero__image-label">
            A smarter connection for every vehicle
          </span>
        </div>
      </div>
    </section>
  );
}

function ProductShowcase({ product }) {
  const images = product.images || [];

  const [activeImage, setActiveImage] = useState(0);
  const galleryImages = images;
  const currentImage = galleryImages[activeImage] || galleryImages[0];

  const discount = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : 0;

  return (
    <section className="cst-product" id="how-it-works">
      <div className="cst-product__inner">
        <div className="cst-product__gallery">
          <div className="cst-product__main-image">
            {currentImage && (
              <img
                key={currentImage}
                src={currentImage}
                alt={product.name}
              />
            )}
            <span className="cst-product__discount">
              SAVE {discount}%
            </span>
            <span className="cst-product__image-count">
              {String(activeImage + 1).padStart(2, "0")} /{" "}
              {String(galleryImages.length).padStart(2, "0")}
            </span>
          </div>

          {galleryImages.length > 1 && (
            <div className="cst-product__thumbs">
              {galleryImages.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={activeImage === index ? "is-active" : ""}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={activeImage === index}
                >
                  <img src={image} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="cst-product__details">
          <span className="cst-eyebrow">
            <span className="cst-eyebrow__dot" />
            {product.category}
          </span>

          <span className="cst-product__index">BLINQ PRODUCT / 01</span>
          <h2>{product.name}</h2>
          <p className="cst-product__description">{product.description}</p>

          <div className="cst-product__features">
            {[
              "QR sticker for your vehicle",
              "Editable vehicle contact profile",
              "Scan and connect without an app",
              "One-time product purchase",
            ].map((item, index) => (
              <div key={item}>
                <span>0{index + 1}</span>
                <p>{item}</p>
                <Check size={15} />
              </div>
            ))}
          </div>

          <div className="cst-product__purchase">
            <div className="cst-product__price">
              <strong>
                ₹{Number(product.price).toLocaleString("en-IN")}
              </strong>
              {product.originalPrice && (
                <del>
                  ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                </del>
              )}
              {product.saving > 0 && (
                <small>
                  You save ₹{Number(product.saving).toLocaleString("en-IN")}
                </small>
              )}
            </div>

            <Link
              to={`/products/${product.slug}`}
              className="cst-button cst-button--dark"
            >
              View product details <ArrowRight size={16} />
            </Link>
          </div>

          <p className="cst-product__note">
            <ShieldCheck size={15} />
            Your vehicle. Your information. Your privacy.
          </p>
        </div>
      </div>
    </section>
  );
}

function WhatIsSection() {
  return (
    <section className="cst-intro">
      <div className="cst-container cst-intro__grid">
        <div className="cst-intro__visual">
          <img
            src={ASSETS.profile}
            alt="Vehicle QR profile and contact features"
            loading="lazy"
          />
          <span>ONE SCAN. A MORE CONNECTED VEHICLE.</span>
        </div>

        <div className="cst-intro__content">
          <span className="cst-eyebrow">A SIMPLE IDEA, MADE USEFUL</span>
          <h2>
            What is a <em>Car Sampark Tag?</em>
          </h2>
          <p>
            A Car Sampark Tag is a QR sticker for your vehicle that
            connects to a digital vehicle profile. Someone can scan
            the sticker with a phone camera and find the contact
            options and information you choose to share.
          </p>
          <p>
            It is useful when your car blocks a driveway, someone
            needs to reach you in a parking area, or a vehicle-related
            emergency requires a contact.
          </p>

          <Link to="/vehicle-profile" className="cst-text-link">
            Explore vehicle profile <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section className="cst-features">
      <div className="cst-container">
        <SectionHeading
          eyebrow="MORE THAN A QR STICKER"
          title={<>Small tag. <em>Useful features.</em></>}
          description="Everything that makes your vehicle easier to reach, while keeping your personal information under your control."
        />

        <div className="cst-features__grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <article className="cst-feature" key={feature.title}>
                <div className="cst-feature__top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <Icon size={21} strokeWidth={1.5} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function DifferenceSection() {
  return (
    <section className="cst-difference">
      <div className="cst-container cst-difference__inner">
        <div className="cst-difference__heading">
          <span className="cst-eyebrow">BUILT FOR INDIAN ROADS</span>
          <h2>
            What makes it <em>different?</em>
          </h2>
          <p>
            A practical combination of private contact, vehicle
            information and everyday convenience.
          </p>
          <img
            src={ASSETS.sticker}
            alt="Vehicle QR safety sticker being applied"
            loading="lazy"
          />
        </div>

        <div className="cst-difference__list">
          {differences.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.number} className="cst-difference__item">
                <span className="cst-difference__number">{item.number}</span>
                <div className="cst-difference__icon">
                  <Icon size={19} strokeWidth={1.6} />
                </div>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function UseCasesSection() {
  return (
    <section className="cst-usecases">
      <div className="cst-container">
        <SectionHeading
          eyebrow="WHERE IT WORKS"
          title={<>One tag. <em>Many situations.</em></>}
          description="From society parking to roadside situations, a vehicle tag gives people a simple way to reach you."
        />

        <div className="cst-usecases__grid">
          {useCases.map((item) => {
            const Icon = item.icon;
            return (
              <article className="cst-use-card" key={item.number}>
                <div className="cst-use-card__image">
                  <img src={item.image} alt={item.title} loading="lazy" />
                  <span className="cst-use-card__tag">{item.tag}</span>
                  <span className="cst-use-card__icon">
                    <Icon size={18} />
                  </span>
                </div>
                <div className="cst-use-card__content">
                  <span className="cst-use-card__number">{item.number}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <ul>
                    {item.points.map((point) => (
                      <li key={point}>
                        <Check size={13} /> {point}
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

function FAQSection() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <section className="cst-faq" id="faqs">
      <div className="cst-container cst-faq__grid">
        <div className="cst-faq__heading">
          <span className="cst-eyebrow">NEED TO KNOW MORE?</span>
          <h2>
            Questions,
            <br />
            answered <em>clearly.</em>
          </h2>
          <p>
            Everything you need to know about the Car Sampark Tag
            and your Blinq vehicle profile.
          </p>

          <div className="cst-faq__help">
            <ShieldCheck size={22} />
            <div>
              <strong>Still have a question?</strong>
              <a href="mailto:hello@blinq.in">
                Talk to our team <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>

        <div className="cst-faq__list">
          {faqs.map((faq, index) => (
            <article className="cst-faq__item" key={faq.q}>
              <button
                type="button"
                aria-expanded={openFaq === index}
                onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
              >
                <span className="cst-faq__number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <strong>{faq.q}</strong>
                <span className="cst-faq__toggle">
                  {openFaq === index ? "−" : "+"}
                </span>
              </button>
              {openFaq === index && (
                <div className="cst-faq__answer">{faq.a}</div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CompleteSetup({ product }) {
  const image = product.images?.[0] || ASSETS.sticker;

  return (
    <section className="cst-setup">
      <div className="cst-container">
        <div className="cst-setup__header">
          <div>
            <span className="cst-eyebrow">COMPLETE YOUR VEHICLE SETUP</span>
            <h2>
              Your vehicle's <em>smart connection.</em>
            </h2>
          </div>
          <Link to="/products" className="cst-text-link">
            Explore all products <ArrowUpRight size={15} />
          </Link>
        </div>

        <article className="cst-setup-card">
          <Link
            to={`/products/${product.slug}`}
            className="cst-setup-card__image"
          >
            <img src={image} alt={product.name} loading="lazy" />
          </Link>

          <div className="cst-setup-card__content">
            <span className="cst-eyebrow">{product.category}</span>
            <h3>{product.name}</h3>
            <p>{product.description}</p>

            <div className="cst-setup-card__price">
              <strong>₹{Number(product.price).toLocaleString("en-IN")}</strong>
              {product.originalPrice && (
                <del>
                  ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                </del>
              )}
              {product.saving > 0 && (
                <span>
                  Save ₹{Number(product.saving).toLocaleString("en-IN")}
                </span>
              )}
            </div>

            <Link
              to={`/products/${product.slug}`}
              className="cst-button cst-button--dark"
            >
              Explore product <ArrowRight size={16} />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}

function MoreSafetyLinks() {
  const links = [
    {
      number: "01",
      title: "Vehicle Profile",
      description: "Understand the digital profile behind your vehicle tag.",
      to: "/vehicle-profile",
      icon: CarFront,
    },
    {
      number: "02",
      title: "Vehicle QR Sticker",
      description: "Explore the sticker pack for your car or two-wheeler.",
      to: "/products/vehicle-safety-qr-sticker",
      icon: QrCode,
    },
    {
      number: "03",
      title: "All Safety Tags",
      description: "Discover QR identity and safety products from Blinq.",
      to: "/products",
      icon: ShieldCheck,
    },
  ];

  return (
    <section className="cst-more">
      <div className="cst-container">
        <div className="cst-more__heading">
          <span className="cst-eyebrow">EXPLORE BLINQ</span>
          <h2>
            More on <em>vehicle safety.</em>
          </h2>
        </div>

        <div className="cst-more__grid">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link to={item.to} className="cst-more-card" key={item.number}>
                <span>{item.number}</span>
                <Icon size={20} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                <ArrowUpRight size={17} />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FinalCTA({ product }) {
  return (
    <section className="cst-final">
      <div className="cst-container cst-final__inner">
        <div className="cst-final__content">
          <span className="cst-eyebrow">A MORE THOUGHTFUL WAY TO CONNECT</span>
          <h2>
            Put a Car Sampark Tag
            <br />
            on your <em>windscreen.</em>
          </h2>
          <p>
            Stay reachable for parking and vehicle-related situations,
            while keeping your personal number private.
          </p>

          <div className="cst-final__notes">
            <span>One-time purchase</span>
            <i />
            <span>No subscription</span>
            <i />
            <span>Editable profile</span>
          </div>

          <Link
            to={`/products/${product.slug}`}
            className="cst-button cst-button--light"
          >
            Get your vehicle tag <ArrowRight size={16} />
          </Link>
        </div>

        <div className="cst-final__visual">
          <img
            src={ASSETS.profile}
            alt="Blinq vehicle safety QR profile"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

export default function CarSamparkTag() {
  const { products, loading } = useCatalogProducts();
  const product = products.find((item) => item.slug === "vehicle-safety-qr-sticker");

  if (loading) return <Loader />;

  if (!product) {
    return (
      <main className="cst-page">
        <div className="cst-missing">
          Vehicle Safety QR Sticker is currently unavailable.
        </div>
      </main>
    );
  }

  return (
    <>
      <SEO
        title="Car Sampark Tag | Blinq Vehicle Safety QR Sticker"
        description="Stay reachable for parking and vehicle-related situations with a Blinq Car Sampark Tag. Connect through a QR vehicle profile while keeping your number private."
        path="/car-sampark-tag"
        image={ASSETS.hero}
      />

      <main className="cst-page">
        <CarSamparkHero product={product} />
        <ProductShowcase product={product} />
        <WhatIsSection />
        <FeaturesSection />
        <DifferenceSection />
        <UseCasesSection />
        <FAQSection />
        <CompleteSetup product={product} />
        <MoreSafetyLinks />
        <FinalCTA product={product} />
      </main>
    </>
  );
}
