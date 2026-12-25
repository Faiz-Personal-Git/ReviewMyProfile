
import { useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Minus,
  Plus,
  Smartphone,
  Link2,
  Palette,
  BarChart3,
  Store,
  PackageCheck,
  ShieldCheck,
  Layers,
  QrCode,
  MessageSquare,
  Star,
  Zap,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./GoogleReviewCombo.css";

const ASSET =
  "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const images = {
  card: `${ASSET}1792575447987-white-google-reivew-card-1-.gif`,
  standee: `${ASSET}1792575440171-white-google-reivew-standee-1-.gif`,
  colours: `${ASSET}1793012350998-white-and-black-nfc-qr-stands.webp`,
  design: `${ASSET}1793012454588-profiletap-standee-details-mockup-2-.webp`,
  test: `${ASSET}1793013141987-profiletap-qr-review-standee.webp`,
  step1: `${ASSET}1792999350359-profiletap-standee-design-mockup.webp`,
  step2: `${ASSET}1793010849509-profiletap-standee-and-setup-phone.webp`,
  step3: `${ASSET}1793010997041-standee-link-product-mockup.webp`,
  analytics: `${ASSET}1793011607445-profiletap-analytics-hero-setup.webp`,
  placement: `${ASSET}1793275021871-contactless-google-review-displays.webp`,
  tap: `${ASSET}1792216121990-tap-or-scan-to-open-your-link.webp`,
};

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

/* =========================================================
   PRODUCT OVERVIEW
========================================================= */

function ProductOverview({
  product,
  onAddToCart,
  onBuyNow,
  purchaseError,
  startingPurchase,
}) {
  const variants = product?.variants || [];

  const [selectedVariant, setSelectedVariant] = useState(
    variants[0]?.name || variants[0]?.label || "White"
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const currentVariant =
    variants.find((v) => (v.name || v.label) === selectedVariant) ||
    variants[0];

  const gallery = [
    ...new Set(
      [
        ...(currentVariant?.images || []),
        ...(product?.images || []),
        product?.image,
        images.standee,
        images.card,
        images.colours,
        images.design,
        images.test,
      ].filter(Boolean)
    ),
  ];

  const currentImage = gallery[activeImage] || images.standee;

  const price = Number(currentVariant?.price ?? product?.price ?? 1299);

  const originalPrice = Number(
    currentVariant?.originalPrice ??
      product?.originalPrice ??
      product?.comparePrice ??
      1799
  );

  const discount =
    originalPrice > price && originalPrice > 0
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const total = price * quantity;

  const goImage = (direction) => {
    if (!gallery.length) return;

    setActiveImage((prev) =>
      direction === "next"
        ? (prev + 1) % gallery.length
        : (prev - 1 + gallery.length) % gallery.length
    );
  };

  const selection = {
    variant: currentVariant?.name || currentVariant?.label || selectedVariant,
    quantity,
  };

  return (
    <section className="grc-overview" id="grc-product">
      <div className="grc-overview-grid section-shell">

        {/* Gallery */}
        <div className="grc-gallery">
          <div className="grc-gallery-main">
            <img
              src={currentImage}
              alt={product?.name || "Google Review Standee and Card Combo"}
            />

            {discount > 0 && (
              <span className="grc-discount">
                SAVE {discount}%
              </span>
            )}

            <button
              type="button"
              className="grc-gallery-arrow grc-gallery-prev"
              onClick={() => goImage("prev")}
              aria-label="Previous image"
            >
              <ChevronLeft />
            </button>

            <button
              type="button"
              className="grc-gallery-arrow grc-gallery-next"
              onClick={() => goImage("next")}
              aria-label="Next image"
            >
              <ChevronRight />
            </button>

            <span className="grc-gallery-count">
              {activeImage + 1} / {gallery.length}
            </span>
          </div>

          <div className="grc-gallery-thumbs">
            {gallery.map((image, index) => (
              <button
                type="button"
                key={image}
                className={activeImage === index ? "active" : ""}
                onClick={() => setActiveImage(index)}
                aria-label={`View image ${index + 1}`}
              >
                <img src={image} alt="Blinq Google Review card and standee combo" />
              </button>
            ))}
          </div>

          <div className="grc-gallery-note">
            <span>MADE FOR YOUR BUSINESS</span>
            <span>NFC + QR TECHNOLOGY</span>
          </div>
        </div>

        {/* Purchase Panel */}
        <div className="grc-buy-panel">
          <span className="grc-eyebrow">GOOGLE REVIEW ESSENTIALS</span>

          <h1>
            Google Review
            <br />
            Standee & Card Combo
          </h1>

          <div className="grc-rating-line">
            <span className="grc-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={13} fill="currentColor" />
              ))}
            </span>
            <span>Built for everyday customer feedback</span>
          </div>

          <p className="grc-short-description">
            A counter standee and a review card, both branded for your business.
            Customers can tap or scan to open your Google review page.
          </p>

          <div className="grc-price">
            <strong>{money(price)}</strong>
            {originalPrice > price && (
              <del>{money(originalPrice)}</del>
            )}
            {discount > 0 && (
              <span className="grc-save">-{discount}%</span>
            )}
          </div>

          <p className="grc-price-caption">
            One-time payment. No monthly subscription.
          </p> 

          <div className="grc-purchase-divider" />

          <div className="grc-quantity">
            <span className="grc-field-label">Quantity</span>
            <div className="grc-quantity-control">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
              >
                <Plus size={14} />
              </button>
            </div>
            <strong className="grc-quantity-total">{money(total)}</strong>
          </div>

          <div className="grc-stock">
            <span className="grc-stock-dot" />
            Custom made after order confirmation
          </div>

          <div className="grc-actions">
            <button
              type="button"
              className="grc-button grc-button-dark"
              disabled={startingPurchase}
              onClick={() => onAddToCart?.(selection)}
            >
              {startingPurchase ? "Processing..." : "Add to Cart"}
            </button>

            <button
              type="button"
              className="grc-button grc-button-outline"
              disabled={startingPurchase}
              onClick={() => onBuyNow?.(selection)}
            >
              Buy Now <ArrowRight size={16} />
            </button>
          </div>

          {purchaseError && (
            <div className="grc-purchase-error">{purchaseError}</div>
          )}

          <div className="grc-benefits">
            <div>
              <ShieldCheck size={17} />
              <span>Secure checkout</span>
            </div>
            <div>
              <PackageCheck size={17} />
              <span>Free shipping across India</span>
            </div>
            <div>
              <Zap size={17} />
              <span>Design & setup included</span>
            </div>
          </div>

          <div className="grc-secure-note">
            <span>ONE-TIME PURCHASE</span>
            <span>NFC + QR</span>
            <span>NO APP NEEDED</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   DETAILS & DESCRIPTION
========================================================= */

const detailItems = [
  {
    title: "What is included in the combo?",
    content:
      "The combo includes one custom Google Review standee and one Google Review card. Both are customised with your business identity and configured to open your review link.",
  },
  {
    title: "How does it work?",
    content:
      "Customers can tap an NFC-enabled phone on the standee or card. They can also scan the QR code using their phone camera. Both methods open your Google review page directly.",
  },
  {
    title: "Personalisation & design",
    content:
      "Your business name, logo and review link are used to prepare the artwork. The design is shared for confirmation before production.",
  },
  {
    title: "Technical specifications",
    content:
      "The standee and card use NFC technology and QR codes. No batteries, charging or app installation are required. The pieces are designed for everyday use at your counter.",
  },
  {
    title: "Compatibility",
    content:
      "Compatible NFC phones can tap to open the review page. Any phone with a camera can scan the QR code as an alternative.",
  },
  {
    title: "Delivery & order process",
    content:
      "After your order, share your logo and Google review link. Artwork is prepared for approval and the customised pieces are produced and shipped after confirmation.",
  },
];

function DetailsSection() {
  const [open, setOpen] = useState(0);

  return (
    <section className="grc-details section-shell">
      <div className="grc-details-heading">
        <span className="grc-eyebrow">PRODUCT INFORMATION</span>
        <h2>Details & Description</h2>
        <p>
          Everything you need to know about your custom review standee and card.
        </p>
      </div>

      <div className="grc-details-list">
        {detailItems.map((item, index) => (
          <div
            className={`grc-details-item ${open === index ? "open" : ""}`}
            key={item.title}
          >
            <button
              type="button"
              className="grc-details-trigger"
              onClick={() => setOpen(open === index ? -1 : index)}
            >
              <span className="grc-details-number">
                0{index + 1}
              </span>
              <span className="grc-details-title">{item.title}</span>
              <span className="grc-details-icon">
                <ChevronDown size={17} />
              </span>
            </button>

            {open === index && (
              <div className="grc-details-panel">
                <div className="grc-details-content">
                  <p>{item.content}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   WORKS THROUGH THE RUSH
========================================================= */

const rushStories = [
  {
    number: "01",
    label: "SATURDAY RUSH",
    title: "The counter is busy.",
    description:
      "Orders are moving. Bills are printing. Customers are waiting. Asking every person to leave a review is the last thing on anyone's mind.",
    image: images.placement,
  },
  {
    number: "02",
    label: "WHILE THE BILL PRINTS",
    title: "The standee does the asking.",
    description:
      "A customer notices the standee while paying. The review request is right there, without a staff member needing to interrupt.",
    image: images.standee,
  },
  {
    number: "03",
    label: "TAP OR SCAN",
    title: "One small action.",
    description:
      "One customer taps their phone. Another scans the QR code. Both are taken straight to the Google review page in their browser.",
    image: images.tap,
  },
  {
    number: "04",
    label: "BEFORE OPENING",
    title: "The reviews are already there.",
    description:
      "The next morning, the owner checks new reviews. The standee stayed on the counter. Nobody needed to remember to ask.",
    image: images.analytics,
  },
];

function RushSection() {
  return (
    <section className="grc-rush">
      <div className="section-shell">
        <div className="grc-rush-heading">
          <span className="grc-eyebrow">WORKS THROUGH THE RUSH</span>
          <h2>
            It stands there.
            <br />
            So you don't have to ask.
          </h2>
          <p>
            A review request that keeps working during the moments your business
            gets busiest.
          </p>
        </div>

        <div className="grc-rush-grid">
          {rushStories.map((item) => (
            <article className="grc-rush-card" key={item.number}>
              <div className="grc-rush-image">
                <img src={item.image} alt={item.title} loading="lazy" />
                <span className="grc-rush-number">{item.number}</span>
              </div>

              <div className="grc-rush-content">
                <span className="grc-rush-label">{item.label}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="grc-rush-note">
          <MessageSquare size={18} />
          <p>
            Customers tap or scan while paying. Google reviews open in the browser.
            No app. No staff reminder. Just a standee and a card, ready when
            customers are.
          </p>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   ORDER & SETUP
========================================================= */

const journey = [
  {
    number: "01",
    title: "Choose your colour",
    description:
      "Select black or white for your standee and card combo. Pick the look that works best with your counter and brand.",
    image: images.colours,
  },
  {
    number: "02",
    title: "Send your logo & review link",
    description:
      "Share your business logo and Google review link. The custom artwork is prepared before production.",
    image: images.step1,
  },
  {
    number: "03",
    title: "Place. Tap. Test.",
    description:
      "Your customised pieces arrive ready to use. Put the standee on your counter and keep the card near billing.",
    image: images.step2,
  },
];

function JourneySection() {
  return (
    <section className="grc-journey">
      <div className="section-shell">
        <div className="grc-section-heading">
          <span className="grc-eyebrow">FROM ORDER TO COUNTER</span>
          <h2>Three steps. Ready to collect reviews.</h2>
          <p>Three steps, from checkout to the first tap at your counter.</p>
        </div>

        <div className="grc-journey-grid">
          {journey.map((item) => (
            <article className="grc-journey-card" key={item.number}>
              <div className="grc-journey-image">
                <img src={item.image} alt={item.title} loading="lazy" />
                <span className="grc-number">{item.number}</span>
              </div>
              <div className="grc-journey-text">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   FEATURES
========================================================= */

const featureItems = [
  {
    title: "Tap or Scan, Either Piece",
    description:
      "NFC phones open your review page with a tap on the standee or card. Other phones scan the QR code.",
    image: images.test,
    icon: Smartphone,
  },
  {
    title: "Designed Around Your Logo",
    description:
      "Your standee and card are customised with your logo and brand details. The design is confirmed before production.",
    image: images.design,
    icon: Palette,
  },
  {
    title: "Set Up Before Delivery",
    description:
      "Share your review link with your order. Both pieces arrive programmed and ready to use.",
    image: images.step2,
    icon: PackageCheck,
  },
  {
    title: "Change the Link Anytime",
    description:
      "Update the destination link from your ProfileTap account without replacing your physical pieces.",
    image: images.step3,
    icon: Link2,
  },
  {
    title: "Visit Counts Included",
    description:
      "Keep track of taps and scans from both pieces. The optional Business Plan adds deeper analytics.",
    image: images.analytics,
    icon: BarChart3,
  },
  {
    title: "Two Spots, One Review Page",
    description:
      "Keep the standee on the counter and the card at billing. Both can open the same review page.",
    image: images.placement,
    icon: Layers,
  },
];

function FeaturesSection() {
  return (
    <section className="grc-features">
      <div className="section-shell">
        <div className="grc-section-heading">
          <span className="grc-eyebrow">THE COMBO ADVANTAGE</span>
          <h2>Google Review Standee and Card Combo Features</h2>
          <p>Two ways to ask for a review, paid for once.</p>
        </div>

        <div className="grc-feature-grid">
          {featureItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <article className="grc-feature-card" key={item.title}>
                <div className="grc-feature-media">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>

                <div className="grc-feature-info">
                  <div className="grc-feature-meta">
                    <span>0{index + 1}</span>
                    <Icon size={19} strokeWidth={1.6} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   TRACTION
========================================================= */

function TractionSection() {
  return (
    <section className="grc-traction">
      <div className="grc-traction-inner section-shell">
        <div className="grc-traction-heading">
          <span className="grc-eyebrow">EARLY TRACTION</span>
          <h2>
            Small tools.
            <br />
            Real-world reach.
          </h2>
        </div>

        <div className="grc-traction-stats">
          <div className="grc-traction-stat">
            <strong>
              1000<span>+</span>
            </strong>
            <p>Identities created</p>
            <small>As of Nov 2026</small>
          </div>

          <div className="grc-traction-stat">
            <strong>
              750<span>+</span>
            </strong>
            <p>Products shipped</p>
            <small>As of Nov 2026</small>
          </div>

          <div className="grc-traction-stat">
            <strong>7–10</strong>
            <p>Days to deliver</p>
            <small>Order to doorstep</small>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   FAQ
========================================================= */

const faqs = [
  {
    question: "What is included in the Google review standee and card combo?",
    answer:
      "One acrylic Google review standee and one Google review card in your selected colour. Both are customised with your logo, carry NFC and QR functionality, and are configured with your Google review link.",
  },
  {
    question: "Do the standee and card open the same review page?",
    answer:
      "Yes. Both pieces can be configured to open the same Google review page, making the experience consistent at the counter and during billing.",
  },
  {
    question: "How can customers use the standee?",
    answer:
      "Customers with compatible NFC phones can tap their phone on the standee. Alternatively, they can scan its QR code using their camera.",
  },
  {
    question: "Do customers need to install an app?",
    answer:
      "No app is required. The NFC tap or QR scan opens the review link in the phone's browser.",
  },
  {
    question: "Can I customise it with my business logo?",
    answer:
      "Yes. Your business logo and details are included in the design. Artwork is prepared for your confirmation before production.",
  },
  {
    question: "Can I change the link later?",
    answer:
      "The destination can be changed through the associated ProfileTap setup, subject to your product configuration, without replacing the physical pieces.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Delivery generally takes around 7–10 days, depending on the order and design approval timeline.",
  },
  {
    question: "Is there a monthly subscription?",
    answer:
      "The combo is a one-time purchase. The optional Business Plan may provide additional analytics or account features.",
  },
  {
    question: "Can I order multiple combos for my branches?",
    answer:
      "Yes. You can order multiple units for different locations. Share the relevant branding and review link details when placing your order.",
  },
];

function FAQSection() {
  const [open, setOpen] = useState(0);

  return (
    <section className="grc-faq">
      <div className="section-shell grc-faq-layout">
        <div className="grc-faq-left">
          <span className="grc-eyebrow">GOOD TO KNOW</span>
          <h2>Questions, answered.</h2>
          <p>
            Everything about customisation, setup, compatibility and delivery.
          </p>

          <div className="grc-faq-aside">
            <MessageSquare size={18} />
            <span>Still have a question?</span>
            <a href="#grc-product">
              Talk to our team <ArrowRight size={14} />
            </a>
          </div>
        </div>

        <div className="grc-faq-list">
          {faqs.map((item, index) => (
            <div
              className={`grc-faq-item ${open === index ? "open" : ""}`}
              key={item.question}
            >
              <button
                type="button"
                className="grc-faq-trigger"
                aria-expanded={open === index}
                onClick={() => setOpen(open === index ? -1 : index)}
              >
                <span>{item.question}</span>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </button>

              {open === index && (
                <div className="grc-faq-answer">
                  <p>{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   RELATED PRODUCTS
========================================================= */

const relatedProducts = [
  {
    title: "Custom Google Review Card",
    saving: "A review card for on-the-go",
    image: images.card,
  },
  {
    title: "Google Review Standee",
    saving: "A standee for your counter",
    image: images.standee,
  },
  {
    title: "Custom NFC Business Card",
    saving: "Share your business in a tap",
    image: images.tap,
  },
];

function RelatedProductsSection() {
  return (
    <section className="grc-related">
      <div className="section-shell">
        <div className="grc-related-heading">
          <span className="grc-eyebrow">COMPLETE YOUR SETUP</span>
          <h2>More ways to connect.</h2>
        </div>

        <div className="grc-related-grid">
          {relatedProducts.map((item) => (
            <a
              href="#grc-product"
              className="grc-related-card"
              key={item.title}
            >
              <div className="grc-related-image">
                <img src={item.image} alt={item.title} loading="lazy" />
                <span className="grc-related-cta">
                  <ArrowRight size={16} />
                </span>
              </div>
              <div className="grc-related-content">
                <h3>{item.title}</h3>
                <small>{item.saving}</small>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   FINAL CTA
========================================================= */

function FinalCTA() {
  return (
    <section className="grc-final">
      <div className="grc-final-image">
        <img
          src={images.colours}
          alt="Google Review standee and card combo in black and white"
          loading="lazy"
        />
      </div>

      <div className="grc-final-content">
        <span className="grc-eyebrow">PUT THE ASK ON YOUR COUNTER</span>
        <h2>Ask for reviews in two places.</h2>
        <p>
          A standee for the counter and a card for everywhere else, both designed
          around your logo and paid for in one go.
        </p>

        <div className="grc-final-checks">
          <span><Check size={15} /> Same colour for both</span>
          <span><Check size={15} /> Designed around your logo</span>
          <span><Check size={15} /> One payment</span>
          <span><Check size={15} /> Delivered after design approval</span>
        </div>

        <a href="#grc-product" className="grc-final-button">
          Get the Combo <ArrowRight size={17} />
        </a>

        <small>Black or white acrylic · NFC + QR · No subscription</small>
      </div>
    </section>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function GoogleReviewCombo({
  product,
  onAddToCart,
  onBuyNow,
  purchaseError,
  startingPurchase,
}) {
  return (
    <main className="google-review-combo">
      <ProductOverview
        product={product}
        onAddToCart={onAddToCart}
        onBuyNow={onBuyNow}
        purchaseError={purchaseError}
        startingPurchase={startingPurchase}
      />

      <DetailsSection />
      <RushSection />
      <JourneySection />
      <FeaturesSection />
      <TractionSection />
      <FAQSection />
      <RelatedProductsSection />
      <FinalCTA />
    </main>
  );
}
