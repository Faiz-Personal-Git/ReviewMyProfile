
import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Check,
  ShieldCheck,
  Smartphone,
  Bell,
  Heart,
  MapPin,
  Phone,
  PawPrint,
  Plus,
  Minus,
} from "lucide-react";

import "./PetSafetyTags.css";

const IMG = {
  product:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793092083973-pet-tag-v2.webp",
  productAlt:
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793103656196-pet-tag-v2-2.webp",

  story: [
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793189906027-bruno-s-golden-morning-walk.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793189968591-twilight-walk-through-the-open-gate.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793266014441-bruno-s-neighborhood-tag-scan.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793267159006-heartwarming-evening-family-greeting.webp",
  ],

  process: [
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793273249395-choose-your-perfect-pet-tag-shape.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793273265359-pet-tag-engraving-workflow.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794301807774-qr-code-pet-tag-app-mockup.webp",
  ],

  features: [
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793269027460-smart-pet-tag-nfc-and-qr-guide.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793269176825-pet-privacy-settings-mockup.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793269354576-smart-pet-tag-notification-mockup.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793270705418-bruno-s-pet-profile-app-mockup.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793271189587-premium-brown-leather-dog-collar-set.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793271298755-engraved-bruno-dog-tag-advertisement.webp",
  ],
};

const storyItems = [
  {
    number: "01",
    title: "Every walk, every day",
    text: "Bruno wears his tag on every walk. His name and portrait are engraved into metal, ready to help if he ever wanders.",
  },
  {
    number: "02",
    title: "One open gate",
    text: "A delivery, a gate left ajar. A curious moment can turn into a frightening search in seconds.",
  },
  {
    number: "03",
    title: "One simple scan",
    text: "Someone nearby spots Bruno and scans the tag. His safety profile opens instantly, without installing an app.",
  },
  {
    number: "04",
    title: "Back home",
    text: "The finder contacts his family and shares their location. Bruno is safely back home before dinner.",
  },
];

const processItems = [
  {
    number: "01",
    title: "Choose a shape",
    text: "Pick a paw, round or dual-heart tag and select a colour where available.",
  },
  {
    number: "02",
    title: "Send your pet's photo",
    text: "Share your pet's name, clear photo and required details. The engraving design is confirmed before production.",
  },
  {
    number: "03",
    title: "Set up the profile",
    text: "Add contact numbers and vet information, test the tag and attach it to your pet's collar.",
  },
];

const featureItems = [
  {
    title: "Tap or scan. No app.",
    text: "A finder can scan the QR code or tap with an NFC-enabled phone to open the safety profile.",
  },
  {
    title: "You choose what they see",
    text: "Control which contact details and information are visible to someone who finds your pet.",
  },
  {
    title: "WhatsApp with location",
    text: "A finder can contact you and share their location to help you reach your pet.",
  },
  {
    title: "Vet & health details",
    text: "Keep vet information, medical notes and useful details accessible on your pet's profile.",
  },
  {
    title: "Ready for their collar",
    text: "The metal tag comes with a split ring to attach to your pet's existing collar.",
  },
  {
    title: "One-time purchase",
    text: "One payment covers the tag and profile validity. No recurring subscription.",
  },
];

const faqs = [
  {
    q: "Which pet tag shapes can I choose?",
    a: "Choose from the paw shape, dual-heart design or round tag. The round tag is available in silver, gold and rose gold.",
  },
  {
    q: "What is engraved on the pet tag?",
    a: "Your pet's name and a photo portrait or ear outline are engraved. The paw design can also include a date.",
  },
  {
    q: "What do I need to send for customization?",
    a: "Send your pet's name and a clear, front-facing photo. For the paw design, provide the date you want engraved.",
  },
  {
    q: "How does the NFC pet tag work?",
    a: "An NFC chip links to your pet's safety profile. A finder can tap an NFC-enabled phone against the tag or scan its QR code using the camera. No app is required.",
  },
  {
    q: "Does the NFC tag need charging?",
    a: "No. The tag has no battery. NFC is powered by the phone during the tap and the QR code works through a camera scan.",
  },
  {
    q: "Can I update pet details after engraving?",
    a: "Yes. The engraving is permanent, but your contact numbers, vet information and health notes are managed in the online profile and can be updated.",
  },
  {
    q: "Does it work for cats as well?",
    a: "Yes. The same safety profile can be used for cats and dogs. Attach it to a collar using the included split ring.",
  },
  {
    q: "How long is the profile valid?",
    a: "The product reference specifies 7-year validity, covered by a one-time payment.",
  },
  {
    q: "How long does delivery take?",
    a: "The tag is engraved to order. The reference page states delivery generally takes 3–7 days after design approval.",
  },
];

const relatedProducts = [
  {
    title: "Vehicle Safety QR Sticker",
    price: "₹549",
    image:
      "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794914645802-black-metal-product-imageartboard-550.webp",
    href: "/products/vehicle-safety-qr-sticker",
  },
  {
    title: "Travel Safety Kit",
    price: "₹899",
    image:
      "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1784628678982-chatgpt_image_jul_21_2026_03_40_01_pm.webp",
    href: "/products/travel-safety-kit",
  },
  {
    title: "Child Safety QR Tags",
    price: "₹599",
    image:
      "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783498928604-kids-safety-qr-bag-tag.webp",
    href: "/products/child-safety-tags",
  },
];

const brandNames = [
  "Axis Bank",
  "ChessMates",
  "House of Pras",
  "Media Barn",
  "United Registrar of Systems",
  "Dream Design Infra",
  "Gee Carbons",
  "Learning Labs & Studio",
  "C99 Media",
];

export default function PetSafetyTags({ product, onBuy }) {
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [openFaq, setOpenFaq] = useState(0);

  const galleryImages = [IMG.product, IMG.productAlt];

  const price = product?.price ?? 899;
  const originalPrice = product?.originalPrice ?? 1249;
  const total = price * quantity;

  const handleBuy = () => {
    onBuy?.({
      variant: "paw shape",
      quantity,
    });
  };

  return (
    <main className="pet-page">
      {/* PRODUCT OVERVIEW */}
      <section className="pet-overview">
        <div className="pet-gallery">
          <div className="pet-gallery-main">
            <img
              src={galleryImages[activeImage]}
              alt="Custom engraved QR and NFC pet tag"
            />
            <span className="pet-gallery-count">
              0{activeImage + 1} / 0{galleryImages.length}
            </span>
          </div>

          <div className="pet-gallery-thumbs">
            {galleryImages.map((image, index) => (
              <button
                key={image}
                className={activeImage === index ? "active" : ""}
                onClick={() => setActiveImage(index)}
                aria-label={`View product image ${index + 1}`}
              >
                <img src={image} alt="Blinq Pet Safety QR collar tag" />
              </button>
            ))}
          </div>

          <div className="pet-gallery-caption">
            <span>PERSONALIZED PET ID</span>
            <span>METAL · NFC · QR</span>
          </div>
        </div>

        <div className="pet-buy">
          <span className="pet-eyebrow">BLINQ / PET SAFETY</span>

          <h1>{product?.name || "QR Pet Safety Tag"}</h1>

          <p className="pet-description">
            A personalized metal tag with your pet's name and photo.
            Tap or scan to open their safety profile and help them
            find their way home.
          </p>

          <div className="pet-price">
            <strong>₹{price.toLocaleString("en-IN")}</strong>
            <del>₹{originalPrice.toLocaleString("en-IN")}</del>
            <span>Save ₹{(originalPrice - price).toLocaleString("en-IN")}</span>
          </div>

          <div className="pet-custom-note">
            <PawPrint size={16} />
            <p>
              Custom engraving · Share your pet's name and photo after ordering
            </p>
          </div>

          <div className="pet-quantity-row">
            <div>
              <label>Quantity</label>
              <div className="pet-quantity">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="pet-total">
              <label>Total</label>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>
          </div>

          <div className="pet-stock">
            <span />
            Made to order · Personalized for your pet
          </div>

          <button className="pet-buy-button" onClick={handleBuy}>
            Add to Cart <ArrowRight size={15} />
          </button>

          <div className="pet-benefits">
            <div><Check size={14} /> One-time price</div>
            <div><Check size={14} /> NFC + QR</div>
            <div><Check size={14} /> Custom engraving</div>
            <div><Check size={14} /> No subscription</div>
            <div><Check size={14} /> 7-year validity</div>
            <div><Check size={14} /> Free shipping</div>
          </div>

          <div className="pet-shipping">
            <ShieldCheck size={15} />
            <span>Prepaid orders · Shipping across India</span>
          </div>
        </div>
      </section>

      {/* DESCRIPTION + SPECIFICATIONS */}
      <section className="pet-details pet-section-wrap">
        <div className="pet-section-intro">
          <span className="pet-eyebrow">MADE FOR THEIR SAFETY</span>
          <h2>A small tag.<br />A little more peace of mind.</h2>
          <p>
            Your pet's engraved tag connects to a profile you manage.
            If they wander, the person who finds them can quickly
            get the information needed to bring them home.
          </p>
        </div>

        <div className="pet-specs">
          <div className="pet-spec-row">
            <span>Description</span>
            <p>
              Custom engraved metal tag with your pet's name and
              photo portrait or ear outline. NFC tap and QR scan
              connect to an online safety profile.
            </p>
          </div>
          <div className="pet-spec-row">
            <span>Designs</span>
            <p>Paw, Round and Dual Heart</p>
          </div>
          <div className="pet-spec-row">
            <span>Colours</span>
            <p>Silver, Gold and Rose Gold (depending on design)</p>
          </div>
          <div className="pet-spec-row">
            <span>Material</span>
            <p>Metal</p>
          </div>
          <div className="pet-spec-row">
            <span>Engraving</span>
            <p>Pet name, photo portrait or ear outline; date on paw design</p>
          </div>
          <div className="pet-spec-row">
            <span>Technology</span>
            <p>NFC tap + QR camera scan, no app needed</p>
          </div>
          <div className="pet-spec-row">
            <span>Profile</span>
            <p>Pet photo, contacts, vet information and health notes</p>
          </div>
          <div className="pet-spec-row">
            <span>Scan alerts</span>
            <p>Scan notifications with location information</p>
          </div>
          <div className="pet-spec-row">
            <span>Validity</span>
            <p>7 years</p>
          </div>
          <div className="pet-spec-row">
            <span>In the box</span>
            <p>Engraved tag, split ring and digital safety profile</p>
          </div>
        </div>
      </section>

      {/* STORY SECTION */}
      <section className="pet-story pet-section-wrap">
        <div className="pet-story-heading">
          <div>
            <span className="pet-eyebrow">A STORY THAT COULD HAPPEN</span>
            <h2>Out the Gate.<br />Back by Dinner.</h2>
          </div>
          <p>
            One small moment can change a day. A tag makes it easier
            for someone to help when it matters.
          </p>
        </div>

        <div className="pet-story-grid">
          {storyItems.map((item, index) => (
            <article className="pet-story-card" key={item.number}>
              <div className="pet-story-image">
                <img src={IMG.story[index]} alt={item.title} loading="lazy" />
                <span>{item.number}</span>
              </div>
              <div className="pet-story-content">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="pet-story-bottom">
          <Heart size={17} />
          <p>
            No app for the finder. No complicated steps. Just your pet's
            profile and the contact information you chose to share.
          </p>
        </div>
      </section>

      {/* PROCESS */}
      <section className="pet-process pet-section-wrap">
        <div className="pet-process-heading">
          <span className="pet-eyebrow">CUSTOM MADE, YOUR WAY</span>
          <h2>Photo in.<br />Engraved tag out.</h2>
          <p>
            Each tag is made to order. From your pet's photo to
            the finished engraving, you get to approve the design.
          </p>
        </div>

        <div className="pet-process-grid">
          {processItems.map((item, index) => (
            <article className="pet-process-card" key={item.number}>
              <div className="pet-process-image">
                <img src={IMG.process[index]} alt={item.title} loading="lazy" />
                <span>{item.number}</span>
              </div>
              <div className="pet-process-text">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="pet-features pet-section-wrap">
        <div className="pet-features-heading">
          <span className="pet-eyebrow">THE DETAILS THAT MATTER</span>
          <h2>Custom Pet Tag Features</h2>
          <p>
            A personalized tag connected to a profile that can help
            people contact you and care for your pet.
          </p>
        </div>

        <div className="pet-features-grid">
          {featureItems.map((item, index) => (
            <article className="pet-feature-card" key={item.title}>
              <div className="pet-feature-image">
                <img src={IMG.features[index]} alt={item.title} loading="lazy" />
              </div>
              <div className="pet-feature-content">
                <span>0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* EARLY TRACTION */}
      <section className="pet-traction">
        <div className="pet-traction-inner">
          <div className="pet-traction-heading">
            <span className="pet-eyebrow">BLINQ IN MOTION</span>
            <h2>Early Traction</h2>
            <p>Growing with every connection.</p>
          </div>

          <div className="pet-traction-stats">
            <div className="pet-traction-stat">
              <span className="pet-traction-index">01</span>
              <div>
                <strong>1000+</strong>
                <h3>Identities created</h3>
                <p>As of Nov 2026</p>
              </div>
            </div>
            <div className="pet-traction-stat">
              <span className="pet-traction-index">02</span>
              <div>
                <strong>750+</strong>
                <h3>Products shipped</h3>
                <p>As of Nov 2026</p>
              </div>
            </div>
            <div className="pet-traction-stat">
              <span className="pet-traction-index">03</span>
              <div>
                <strong>7–10</strong>
                <h3>Days to delivery</h3>
                <p>Order to doorstep</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pet-faq pet-section-wrap">
        <div className="pet-faq-intro">
          <span className="pet-eyebrow">NEED TO KNOW</span>
          <h2>Pet Safety Tag FAQs</h2>
          <p>Everything you need to know before ordering.</p>
        </div>

        <div className="pet-faq-list">
          {faqs.map((faq, index) => (
            <article
              className={`pet-faq-item ${openFaq === index ? "open" : ""}`}
              key={faq.q}
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                aria-expanded={openFaq === index}
              >
                <span>{faq.q}</span>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </button>
              {openFaq === index && <p>{faq.a}</p>}
            </article>
          ))}
        </div>
      </section>

      {/* RELATED SAFETY TAGS */}
      <section className="pet-related pet-section-wrap">
        <div className="pet-related-heading">
          <span className="pet-eyebrow">EXPLORE MORE</span>
          <h2>More Safety Tags</h2>
        </div>

        <div className="pet-related-grid">
          {relatedProducts.map((item) => (
            <article className="pet-related-card" key={item.title}>
              <a href={item.href} className="pet-related-image">
                <img src={item.image} alt={item.title} loading="lazy" />
              </a>
              <div className="pet-related-content">
                <h3>{item.title}</h3>
                <span>{item.price}</span>
                <a href={item.href}>
                  Explore product <ArrowRight size={14} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="pet-final-cta">
        <div className="pet-final-cta-inner">
          <div>
            <span className="pet-eyebrow">A TAG THAT COULD BRING THEM HOME</span>
            <h2>Make every adventure<br />a little safer.</h2>
            <p>
              Personalize your pet's tag with their name and photo.
              One purchase, NFC + QR, and a safety profile built for
              the moments that matter.
            </p>
            <div className="pet-final-points">
              <span>Engraved to order</span>
              <span>NFC & QR</span>
              <span>7-year validity</span>
            </div>
          </div>

          <div className="pet-final-actions">
            <button onClick={handleBuy}>
              Order your pet's tag <ArrowRight size={15} />
            </button>
            <a href="#pet-faq">Questions? See FAQs</a>
          </div>
        </div>
      </section>
    </main>
  );
}
