
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  ScanLine,
  Smartphone,
  Nfc,
} from "lucide-react";

import "./VehicleSafetyTags.css";
import "./ChildSafetyTags.css";

const ASSETS =
  "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const images = {
  product: `${ASSETS}1783498928604-kids-safety-qr-bag-tag.webp`,
  lifestyle: `${ASSETS}1782823490985-uc-kids.webp`,
  tags: `${ASSETS}1792581591010-kides-tag-1-.webp`,

  story: [
    `${ASSETS}1793185114432-school-field-trip-to-space-museum.webp`,
    `${ASSETS}1793185123822-lost-in-the-space-museum.webp`,
    `${ASSETS}1793185133949-profiletap-at-the-planetarium.webp`,
    `${ASSETS}1793185585686-school-trip-boarding-day.webp`,
  ],

  setup: [
    `${ASSETS}1793186392610-child-safety-profile-mockup.webp`,
    `${ASSETS}1793186404951-kids-school-gear-trio-with-qr-tags.webp`,
    `${ASSETS}1793186417493-smart-child-safety-tag-demo.webp`,
  ],

  features: [
    `${ASSETS}1793186417493-smart-child-safety-tag-demo.webp`,
    `${ASSETS}1793186392610-child-safety-profile-mockup.webp`,
    `${ASSETS}1793188205002-child-safety-profile-app-mockup.webp`,
    `${ASSETS}1793188593868-customizable-privacy-settings-mockup.webp`,
    `${ASSETS}1793188874531-edit-profile-panda-tag-promo.webp`,
    `${ASSETS}1793188882313-bpa-free-blue-backpack-with-panda-tag.webp`,
  ],

  logos: [
    `${ASSETS}1792668186767-logo-7artboard-30.png`,
    `${ASSETS}1792668187145-logo-7artboard-40.png`,
    `${ASSETS}1792668187213-logo-7artboard-60.png`,
    `${ASSETS}1792668187280-logo-7artboard-20.png`,
    `${ASSETS}1792668187361-logo-3artboard-100.png`,
    `${ASSETS}1792668187444-logo-3artboard-90.png`,
    `${ASSETS}1792668187514-logo-3artboard-80.png`,
    `${ASSETS}1792668187630-learning-labsartboard-10.png`,
  ],

  related: [
    `${ASSETS}1793092106087-pet-tag-v1-.webp`,
    `${ASSETS}1784628678982-chatgpt_image_jul_21_2026_03_40_01_pm.webp`,
    "/src/assets/Vehicle/01.PNG",
  ],
};

const storyItems = [
  {
    title: "Forty children. One school trip.",
    description:
      "Forty children, two teachers and one crowded science museum. Every school bag has its tag clipped on the outside.",
  },
  {
    title: "One wrong turn.",
    description:
      "Aarav stays at the rocket model a minute too long. When he looks up, his class has moved on and every face around him is a stranger's.",
  },
  {
    title: "One scan is all it takes.",
    description:
      "A museum guard kneels beside him and scans the tag on his bag. Aarav's photo opens, with the number you chose to share.",
  },
  {
    title: "Back with his class.",
    description:
      "The guard calls you, you call his teacher, and Aarav is back with his group before the bus leaves.",
  },
];

const setupItems = [
  {
    title: "Fill In the Profile",
    description:
      "Add your child's photo, the contact a finder can reach and anything else you want shown.",
  },
  {
    title: "Clip the Tags On",
    description:
      "Clip each child tag onto the school bag, tiffin or bottle, wherever your child carries them.",
  },
  {
    title: "Test With Your Phone",
    description:
      "Scan one and tap one to check the page opens.",
  },
];

const featureItems = [
  {
    title: "Tap or Scan",
    description:
      "Any phone camera scans the QR code, and NFC phones open the page with a tap. Nobody installs an app.",
  },
  {
    title: "Your Child's Photo",
    description:
      "One scan shows your child's photo, so a teacher or passer-by can confirm who they have found.",
  },
  {
    title: "No Address on Show",
    description:
      "The page shows only what you add. Leave your address off, and a finder can still reach you with one tap.",
  },
  {
    title: "You Choose the Contact",
    description:
      "Pick which number a finder can call or WhatsApp, and what else is shown.",
  },
  {
    title: "Update Anytime",
    description:
      "New class teacher or a second guardian's number: edit the profile and the tag stays put.",
  },
  {
    title: "Made for School Bags",
    description:
      "Clip-on tags in cat, panda and bunny designs, BPA-free and built to survive school-bag life.",
  },
];

const faqs = [
  {
    question: "What comes in a pack of child safety tags?",
    answer:
      "Each tag carries a QR code and an NFC chip linked to your child's safety profile. The profile can include a photo, allergy and medical notes, and the contact you choose to share.",
  },
  {
    question: "Where do I attach the child safety tag?",
    answer:
      "Clip it to the outside of a school bag, tiffin box or water bottle, facing out. It should be visible and easy to scan.",
  },
  {
    question: "Does the child safety tag work by NFC tap as well as QR scan?",
    answer:
      "Yes. Any phone camera scans the QR code, and phones with NFC can open the same page with a tap. No app installation is needed.",
  },
  {
    question: "What does a finder see when they scan the tag?",
    answer:
      "Your child's photo, the contact you chose and anything else you decided to show. You can change the profile from your phone whenever you like.",
  },
  {
    question: "How many child safety tags do I need?",
    answer:
      "You can attach tags to the belongings your child carries regularly, such as a school bag, tiffin box or water bottle.",
  },
  {
    question: "Can a stranger see where we live?",
    answer:
      "Only if you add your address to the profile. You decide which information is visible to someone who scans the tag.",
  },
  {
    question: "What is a child ID QR tag?",
    answer:
      "A child ID QR tag opens a safety profile when scanned, helping someone who finds a lost child reach a parent or guardian.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "The reference product page mentions dispatch within 3 to 7 days. Delivery time can vary by destination.",
  },
  {
    question: "Are safety tags for kids only for school bags?",
    answer:
      "No. You can attach a tag to a school bag, lunch box, water bottle or sports kit. It can also be useful during family outings and trips.",
  },
  {
    question: "How is this different from an ordinary ID tag for kids?",
    answer:
      "An ordinary ID tag displays printed details. With a QR and NFC tag, the information sits behind a digital profile that you can update and control.",
  },
];

const relatedProducts = [
  {
    title: "QR Pet Safety Tag",
    subtitle: "A smart tag for your pet.",
    price: "₹899",
    image: images.related[0],
    link: "/products/pet-safety-tags",
  },
  {
    title: "Travel Safety Kit",
    subtitle: "Smart identification for travel.",
    price: "₹899",
    image: images.related[1],
    link: "/products/travel-safety-kit",
  },
  {
    title: "Vehicle Safety QR Sticker",
    subtitle: "A smarter way to connect.",
    price: "₹549",
    image: images.related[2],
    link: "/products/vehicle-safety-qr-sticker",
  },
];

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

function SectionHeading({ eyebrow, title, description, center = false }) {
  return (
    <div className={`vp-heading ${center ? "vp-heading--center" : ""}`}>
      <span className="vp-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function ProductDetails({ product }) {
  const [openIndex, setOpenIndex] = useState(0);

  const detailItems = [
    {
      title: "Description",
      content: (
        <>
          <p>
            A kids bag tag with QR code and NFC that clips onto a school bag,
            tiffin or water bottle. If your child gets lost, whoever finds them
            scans the tag with any phone camera, or taps it with an NFC phone,
            and sees your child's photo and the number you chose to share.
            No app, and no address on show unless you add it.
          </p>
          <ul>
            <li>Your child's photo, so a teacher or guard can confirm who they have found.</li>
            <li>You choose the contact a finder can call or WhatsApp.</li>
            <li>Change the profile any time: a new class teacher or a second guardian's number, same tag.</li>
            <li>Cat, panda and bunny designs with a clip hook, BPA-free and built for school-bag life.</li>
          </ul>
        </>
      ),
    },
    {
      title: "Specifications",
      content: (
        <div className="vp-details-specs">
          <p><strong>Format:</strong> BPA-free QR and NFC tag for bag, tiffin or bottle</p>
          <p><strong>Finder shows:</strong> Child photo, medical and allergy alerts</p>
          <p><strong>Reach you via:</strong> A contact you choose, by call or WhatsApp</p>
          <p><strong>Privacy:</strong> You control exactly what a finder sees</p>
          <p><strong>Profile updates:</strong> Edit guardians, allergies and notes anytime</p>
          <p><strong>Compatibility:</strong> Any phone camera, or a tap on NFC phones; no app required</p>
          <p><strong>Pricing:</strong> One-time purchase, no subscription</p>
        </div>
      ),
    },
    {
      title: "What's included",
      content: (
        <ul>
          <li>Child safety QR and NFC tag(s)</li>
          <li>QR code and NFC chip on every tag</li>
          <li>Clip hook to attach the tag</li>
          <li>One child safety profile you set up</li>
        </ul>
      ),
    },
    {
      title: "Compatibility",
      content: (
        <>
          <p>Whoever finds your child needs nothing installed.</p>
          <ul>
            <li>QR: opens with any phone camera, Android or iPhone.</li>
            <li>NFC: a tap works on phones with NFC switched on.</li>
            <li>No app: the profile opens in the phone's browser.</li>
          </ul>
        </>
      ),
    },
    {
      title: "Setup",
      content: (
        <ol>
          <li>Fill in your child's profile: photo, allergies, medical notes and the contact to reach.</li>
          <li>Clip the tags to the school bag, tiffin or water bottle.</li>
          <li>Scan one tag and tap another with your own phone to check the profile opens.</li>
        </ol>
      ),
    },
    {
      title: "Shipping, delivery & school orders",
      content: (
        <p>
          Prepaid orders are shipped across India. The reference product page
          mentions dispatch within 3 to 7 days. For a school, class or group
          order, contact Blinq to discuss requirements.
        </p>
      ),
    },
  ];

  return (
    <section className="vp-details vp-container child-details">
      <div className="vp-details-heading">
        <span className="vp-eyebrow">PRODUCT INFORMATION</span>
        <h2>Product details</h2>
        <p>Everything you need to know about your Child Safety QR Tag.</p>
      </div>

      <div className="vp-details-list">
        {detailItems.map((item, index) => {
          const isOpen = openIndex === index;

          return (
            <article
              className={`vp-details-item ${isOpen ? "is-open" : ""}`}
              key={item.title}
            >
              <button
                type="button"
                className="vp-details-trigger"
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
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

              <div className="vp-details-panel">
                <div className="vp-details-content">{item.content}</div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function StorySection() {
  return (
    <section className="vp-story vp-container child-story">
      <div className="vp-story-header">
        <div>
          <span className="vp-eyebrow">A REAL-LIFE MOMENT</span>
          <h2>Lost on the School Trip. Found in Minutes.</h2>
        </div>
        <p>
          A simple scan can help a teacher, guard or helpful adult reach the
          family when a child gets separated.
        </p>
      </div>

      <div className="vp-story-grid">
        {storyItems.map((item, index) => (
          <article className="vp-story-card" key={item.title}>
            <div className="vp-story-card-image">
              <img
                src={images.story[index]}
                alt={item.title}
                loading="lazy"
              />
              <span className="vp-story-card-number">
                0{index + 1}
              </span>
            </div>

            <div className="vp-story-card-content">
              <span className="vp-story-card-label">
                {item.title}
              </span>
              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="vp-story-note">
        <ShieldCheck size={17} />
        <p>
          Whoever finds your child scans or taps the bag tag, sees their photo
          and calls the number you chose. No app, and no address on show unless
          you add it.
        </p>
      </div>
    </section>
  );
}

function SetupSection() {
  return (
    <section className="vp-container child-setup">
      <SectionHeading
        eyebrow="GET STARTED"
        title="Set Up in Three Steps"
        description="The profile is ready before the tags arrive."
      />

      <div className="vp-setup-grid">
        {setupItems.map((item, index) => (
          <article className="vp-setup-card" key={item.title}>
            <div className="vp-setup-image">
              <img
                src={images.setup[index]}
                alt={item.title}
                loading="lazy"
              />
              <span>{index + 1}</span>
            </div>

            <div className="vp-setup-content">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section className="vp-features child-features">
      <div className="vp-container">
        <SectionHeading
          eyebrow="MADE FOR EVERYDAY SAFETY"
          title="Child Safety QR Tag Features"
          description="Children safety tags for school bags, tiffins and bottles that let a helpful adult reach you with one tap or scan."
          center
        />

        <div className="vp-feature-grid">
          {featureItems.map((item, index) => (
            <article className="vp-feature-card" key={item.title}>
              <div className="vp-feature-image">
                <img
                  src={images.features[index]}
                  alt={item.title}
                  loading="lazy"
                />
              </div>

              <div className="vp-feature-content">
                <span className="vp-feature-number">
                  0{index + 1}
                </span>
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

function EarlyTraction() {
  return (
    <section className="vp-traction child-traction">
      <div className="vp-traction__inner">
        <div className="vp-traction__heading">
          <span className="vp-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>

        <div className="vp-traction__stats">
          {[
            { number: "01", value: "1000+", label: "Identities created", note: "As of Nov 2026" },
            { number: "02", value: "750+", label: "Products shipped", note: "As of Nov 2026" },
            { number: "03", value: "7–10", label: "Days to deliver", note: "Order to doorstep" },
          ].map((item) => (
            <article className="vp-traction__item" key={item.number}>
              <span className="vp-traction__index">{item.number}</span>
              <div className="vp-traction__content">
                <strong>{item.value}</strong>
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

function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="vp-faq vp-container child-faq">
      <div className="vp-faq-intro">
        <span className="vp-eyebrow">NEED TO KNOW</span>
        <h2>Child Safety Tag FAQs</h2>
        <p>Quick answers to common questions about the QR and NFC tag.</p>
      </div>

      <div className="vp-faq-list">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;

          return (
            <article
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
            </article>
          );
        })}
      </div>
    </section>
  );
}

function RelatedProducts() {
  return (
    <section className="vp-related child-related">
      <div className="vp-container">
        <SectionHeading
          eyebrow="EXPLORE MORE"
          title="More Safety Tags"
          description="Discover more ways to keep the things that matter connected."
        />

        <div className="vp-related-grid">
          {relatedProducts.map((item) => (
            <article className="vp-related-card" key={item.title}>
              <Link to={item.link} className="child-related-image">
                <img src={item.image} alt={item.title} loading="lazy" />
              </Link>

              <div className="vp-related-content">
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                </div>
                <strong>{item.price}</strong>
                <Link to={item.link}>
                  Explore product <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function BottomCTA({ onBuy }) {
  return (
    <section className="vp-bottom-cta child-bottom-cta">
      <div className="vp-bottom-cta-inner">
        <div>
          <span className="vp-eyebrow">BLINQ / CHILD SAFETY</span>
          <h2>Tag the Bag Before the Next School Trip</h2>
          <p>
            Clip-on QR and NFC tags with your child's photo and the contact
            you choose, paid for once.
          </p>
          <div className="child-cta-points">
            <span>QR and NFC</span>
            <span>BPA-free</span>
            <span>One payment</span>
            <span>7-year validity</span>
          </div>
        </div>

        <div className="child-bottom-cta-actions">
          <button type="button" onClick={onBuy}>
            Get Child Safety Tags <ArrowRight size={15} />
          </button>
          <Link to="/products">Explore all products</Link>
        </div>
      </div>
    </section>
  );
}

export default function ChildSafetyTags({ product, onAddToCart, onBuyNow, purchaseError, startingPurchase }) {
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const gallery = [
    images.product,
    images.lifestyle,
    images.tags,
  ];

  const price = Number(product?.price || 599);
  const originalPrice = Number(product?.originalPrice || 849);
  const saving = Number(product?.saving || originalPrice - price);

  const handleBuy = () => {
    const selection = {
      quantity,
    };
    onBuyNow?.(selection);
  };

  const changeImage = (direction) => {
    setActiveImage((current) =>
      direction === "next"
        ? (current + 1) % gallery.length
        : (current - 1 + gallery.length) % gallery.length
    );
  };

  return (
    <main className="vp-page child-safety-page">
      {/* OVERVIEW */}
      <section className="vp-overview">
        <div className="pd-gallery">
          <div className="pd-gallery__main">
            <img
              src={gallery[activeImage]}
              alt="Child Safety QR and NFC Tag"
            />

            {saving > 0 && (
              <span className="pd-gallery__discount">
                SAVE {Math.round((saving / originalPrice) * 100)}%
              </span>
            )}

            <button
              type="button"
              className="vp-gallery-arrow vp-gallery-arrow--left"
              onClick={() => changeImage("prev")}
              aria-label="Previous image"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              className="vp-gallery-arrow vp-gallery-arrow--right"
              onClick={() => changeImage("next")}
              aria-label="Next image"
            >
              <ChevronRight size={18} />
            </button>

            <span className="pd-gallery__index">
              {String(activeImage + 1).padStart(2, "0")} / 03
            </span>
          </div>

          <div className="pd-gallery__thumbs">
            {gallery.map((image, index) => (
              <button
                type="button"
                key={image}
                className={activeImage === index ? "is-active" : ""}
                onClick={() => setActiveImage(index)}
                aria-label={`View product image ${index + 1}`}
              >
                <img src={image} alt="Blinq Child Safety QR tag" />
              </button>
            ))}
          </div>

          <div className="pd-gallery__caption">
            <span>BLINQ CHILD SAFETY COLLECTION</span>
          </div>
        </div>

        <div className="pd-buy">
          <span className="vp-eyebrow">BLINQ / SAFETY TAGS</span>
          <h1>{product?.name || "Child Safety QR Tags"}</h1>

          <p className="pd-short-description">
            A kids bag tag with QR code and NFC that clips onto a school bag,
            tiffin or water bottle. A finder can scan or tap the tag to see
            your child's photo and the contact you choose to share.
          </p>

          <div className="pd-price">
            <strong>{formatPrice(price)}</strong>
            <del>{formatPrice(originalPrice)}</del>
            <span>Save {formatPrice(saving)}</span>
          </div>

          {/* Single product option — no Pack 2 / Pack 3 selector */}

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
                  onClick={() => setQuantity((value) => value + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="pd-quantity__total">
              <span className="pd-field-label">Total</span>
              <strong>{formatPrice(price * quantity)}</strong>
            </div>
          </div>

          <div className="pd-stock">
            <span />
            Child Safety QR + NFC Tag
          </div>

          <div className="pd-actions">
            <button
              type="button"
              className="pd-button pd-button--dark"
              onClick={() => onAddToCart?.({ quantity })}
            >
              Add to Cart <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="pd-button pd-button--outline"
              onClick={handleBuy}
              disabled={startingPurchase}
            >
              {startingPurchase ? "Preparing…" : "Buy Now"}
            </button>
          </div>
          {purchaseError && <p className="pd-purchase-error" role="alert">{purchaseError}</p>}

          <div className="vp-benefits">
            <div><Truck size={16} /><span>Free shipping across India</span></div>
            <div><Nfc size={16} /><span>QR + NFC enabled</span></div>
            <div><Smartphone size={16} /><span>No app required</span></div>
            <div><ShieldCheck size={16} /><span>Privacy you control</span></div>
          </div>

          <p className="pd-secure-note">
            <ShieldCheck size={13} />
            One-time purchase · No subscription
          </p>
        </div>
      </section>

      {/* PRODUCT DESCRIPTION / SPECIFICATIONS */}
      <ProductDetails product={product} />

      {/* LOST ON THE SCHOOL TRIP */}
      <StorySection />

      {/* SETUP IN THREE STEPS */}
      <SetupSection />

      {/* SIX PRODUCT FEATURES */}
      <FeaturesSection />

      {/* EARLY TRACTION */}
      <EarlyTraction />

      {/* FAQ */}
      <FAQSection />

      {/* MORE SAFETY TAGS */}
      <RelatedProducts />

      {/* FINAL CTA */}
      <BottomCTA onBuy={handleBuy} />
    </main>
  );
}
