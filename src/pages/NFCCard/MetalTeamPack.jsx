import { useState } from "react";

import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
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
  Wifi,
  UserRound,
  Users,
  Zap,
  QrCode,
  Globe,
  Mail,
  Leaf,
  BarChart3,
  RefreshCw,
  PackageCheck,
} from "lucide-react";

import "./MetalTeamPack.css";

const TEAM_PACK_IMAGES = {
  main: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795187562291-black-metal-product-imageartboard-550-2000.webp",
  tap: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794380988677-tap-to-share.webp",
  qr: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794376562689-qr-as-a-backup.png",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794376460705-your-brand-on-the-profile-too.png",
  exchange: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794391569997-save-contact-.webp",
  email: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794378519245-metal-nfc-card-features-image-4-1-.png",
  analytics: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794376534680-tap-count-included.png",
  editor: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794377061904-metal-nfc-card-features-image-1.png",
  eco: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794393979641-eco-1-.webp",
  materials: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794393986712-image-5-.png",
  team: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793103217763-profiletap-team-at-the-expo-booth.webp",
  meeting: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793102242763-networking-at-the-expo-booth.webp",
  contact: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793102953312-profiletap-contact-at-night.webp",
  workspace: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793103044040-modern-workspace-with-profiletap-card.webp",
};

const teamStorySteps = [
  {
    number: "01",
    title: "Trade fair, day one",
    description:
      "Five people from a packaging firm work one stand, each with a black metal card engraved with their own name.",
    image: TEAM_PACK_IMAGES.team,
  },
  {
    number: "02",
    title: "The right card",
    description:
      "A buyer spends twenty minutes with Sameer talking about bulk cartons, and leaves with Sameer's card instead of a stack of brochures.",
    image: TEAM_PACK_IMAGES.meeting,
  },
  {
    number: "03",
    title: "One tap",
    description:
      "Back at his hotel, the buyer taps the card on his phone. Sameer's profile opens, he saves the contact and fills in the enquiry form.",
    image: TEAM_PACK_IMAGES.contact,
  },
  {
    number: "04",
    title: "Straight to Sameer",
    description:
      "The enquiry lands with Sameer, not a shared inbox, and the quote goes out the next morning. His profile stats show which links the buyer opened.",
    image: TEAM_PACK_IMAGES.workspace,
  },
];

const howItWorksSteps = [
  {
    number: "01",
    title: "Order the Pack",
    description:
      "Pick the finish for the team and pay once for all five metal cards, with no subscription.",
    image: TEAM_PACK_IMAGES.main,
  },
  {
    number: "02",
    title: "Send the Five Names",
    description:
      "Share each person's name and designation with your logo. Every card is engraved for its owner and linked to that person's profile before it ships.",
    image: TEAM_PACK_IMAGES.team,
  },
  {
    number: "03",
    title: "Hand Them Out",
    description:
      "Each person taps or shows their QR at meetings and edits their own profile from their phone.",
    image: TEAM_PACK_IMAGES.tap,
  },
];

const nfcFeatures = [
  {
    number: "01",
    title: "Tap to Share",
    description:
      "A tap from an NFC phone opens your profile in a second, with your card still in their hand.",
    image: TEAM_PACK_IMAGES.tap,
    icon: Wifi,
  },
  {
    number: "02",
    title: "QR as a Backup",
    description:
      "The QR code on your card opens the same profile on phones without NFC.",
    image: TEAM_PACK_IMAGES.qr,
    icon: QrCode,
  },
  {
    number: "03",
    title: "Your Brand on the Profile Too",
    description:
      "Match the profile theme to the colours on your card and keep your brand consistent.",
    image: TEAM_PACK_IMAGES.profile,
    icon: UserRound,
  },
  {
    number: "04",
    title: "Save Contact and Exchange",
    description:
      "New contacts save you in one tap and can share their own details back.",
    image: TEAM_PACK_IMAGES.exchange,
    icon: RefreshCw,
  },
  {
    number: "05",
    title: "Email Signature Link",
    description:
      "Add your profile link to your email signature, so every email opens the same profile as your card.",
    image: TEAM_PACK_IMAGES.email,
    icon: Mail,
  },
  {
    number: "06",
    title: "Capture Leads, Track Taps",
    description:
      "An enquiry form turns a tap into a follow-up, and your account shows how many times your card has been tapped.",
    image: TEAM_PACK_IMAGES.analytics,
    icon: BarChart3,
  },
  {
    number: "07",
    title: "Update Anytime",
    description:
      "Your card stays the same while the profile behind it changes as often as you need.",
    image: TEAM_PACK_IMAGES.editor,
    icon: RefreshCw,
  },
  {
    number: "08",
    title: "High-Quality Material",
    description:
      "Choose durable PVC, metal or real wood card styles designed for everyday professional use.",
    image: TEAM_PACK_IMAGES.materials,
    icon: PackageCheck,
  },
];

const teamPackReviews = [
  {
    quote:
      "Ordered black for our five-person sales team. Each card opens the right person's profile, and clients still comment on the weight.",
    author: "Amit Kapoor",
    role: "Sales director, Mumbai",
  },
  {
    quote:
      "Getting all five names and designations right took a couple of rounds on our side. Once we sent them, the cards came engraved exactly as given.",
    author: "Ritika Malhotra",
    role: "Office manager, Gurugram",
  },
  {
    quote:
      "One of our engineers changed his number last month. He edited his profile and kept using the same card.",
    author: "Vinay Hegde",
    role: "Founder of an IT services firm, Bengaluru",
  },
  {
    quote:
      "Good cards, but you cannot mix colours in one pack and two of us wanted silver. We ended up adding single cards for them.",
    author: "Chirag Shah",
    role: "Partner at a CA firm, Ahmedabad",
  },
  {
    quote:
      "Enquiries from the expo went to whoever the client actually met. No more sorting through a shared inbox afterwards.",
    author: "Dhaval Patel",
    role: "Marketing head, packaging company, Vapi",
  },
  {
    quote:
      "One order and one payment for all five made life easier for accounts. Delivery took nine days because every card is engraved separately.",
    author: "Lakshmi Narayanan",
    role: "Operations lead, logistics company, Chennai",
  },
];

const teamPackFaqs = [
  {
    question: "What is in the NFC business card team pack?",
    answer:
      "Five metal NFC business cards in one colour, each engraved with one person's name and linked to that person's own ProfileTap profile. Every card includes seven years of Pro. The NFC business card team pack is paid for once, with no monthly fee for anyone on the team.",
  },
  {
    question: "Can each card show a different person?",
    answer:
      "Yes. Each card is engraved for one person and opens that person's profile. A card can't be moved to a different person's profile later, so send the final names before we engrave.",
  },
  {
    question: "Can I mix colours in one pack?",
    answer:
      "No. A pack comes in one colour. If your team wants two finishes, order the pack in one and add single metal cards in the other.",
  },
  {
    question: "What if my team is bigger than five?",
    answer:
      "Add single metal cards for the extra people, or share your headcount through bulk NFC cards and we will quote for the group.",
  },
  {
    question: "Is there one invoice for the whole pack?",
    answer:
      "Yes. The pack is one prepaid order with one GST invoice covering all five cards.",
  },
  {
    question: "Can a manager edit everyone's profile?",
    answer:
      "Yes. A team order includes Teams Lite, so one admin sees and edits every profile from a single dashboard, while each person can still update their own. For roles and theme lock, see Teams Pro.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "They usually ship within 3 to 7 days, because every card is engraved to order with its own name.",
  },
  {
    question: "Do the people we meet need an app?",
    answer:
      "No. An NFC phone opens the profile with a tap, and any other smartphone can scan the QR code on the card. Nothing gets installed.",
  },
];

const relatedTeamCards = [
  {
    title: "Metal NFC Business Card",
    subtitle: "Metal NFC Business Card – Black",
    price: 1899,
    originalPrice: 2599,
    image: TEAM_PACK_IMAGES.main,
    link: "/products",
  },
  {
    title: "Custom NFC Business Card",
    subtitle: "Custom NFC Business Card – White",
    price: 899,
    originalPrice: 1249,
    image: TEAM_PACK_IMAGES.materials,
    link: "/products",
  },
  {
    title: "ProfileTap NFC Business Card",
    subtitle: "ProfileTap NFC Business Card – White",
    price: 599,
    originalPrice: 849,
    image: TEAM_PACK_IMAGES.profile,
    link: "/products",
  },
];

const teamPackGallery = [
  TEAM_PACK_IMAGES.main,
  TEAM_PACK_IMAGES.tap,
  TEAM_PACK_IMAGES.qr,
  TEAM_PACK_IMAGES.profile,
  TEAM_PACK_IMAGES.exchange,
];

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

function TeamPackHeading({ eyebrow, title, description, align = "left" }) {
  return (
    <div className={`mtp-heading mtp-heading--${align}`}>
      {eyebrow && <span className="mtp-eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function TeamPackDetails() {
  const [openItems, setOpenItems] = useState([0]);

  const details = [
    {
      title: "Description",
      content: (
        <>
          <p>
            Five metal NFC business cards on one order, one for each person on
            the team, and each opens its own live profile.
          </p>
          <ul>
            <li>NFC tap plus a printed QR on every card</li>
            <li>Edit any profile anytime, with nothing to reprint</li>
            <li>
              Seven years of ProfileTap Pro per card, with lead capture and
              multi-language profiles
            </li>
            <li>A single payment for all five, with no subscription</li>
          </ul>
        </>
      ),
    },
    {
      title: "Specifications",
      content: (
        <div className="mtp-specs">
          <p><strong>Cards:</strong> 5 metal NFC business cards, one per person</p>
          <p><strong>Profiles:</strong> 1 editable profile per card</p>
          <p><strong>Sharing:</strong> NFC tap + printed QR code</p>
          <p><strong>Pro plan:</strong> 7 years of ProfileTap Pro on every card</p>
          <p><strong>App required:</strong> None for the person tapping</p>
          <p><strong>Battery:</strong> None, nothing to charge</p>
          <p><strong>Pricing:</strong> One payment for all five cards, no subscription</p>
        </div>
      ),
    },
    {
      title: "What's included",
      content: (
        <ul>
          <li>5 metal NFC business cards, each with a printed QR code</li>
          <li>A separate ProfileTap profile behind every card</li>
          <li>Seven years of ProfileTap Pro on each card</li>
        </ul>
      ),
    },
    {
      title: "Compatibility",
      content: (
        <p>
          Android handsets with NFC enabled, and iPhones from the XS model onwards,
          open the profile with one tap. The person tapping installs nothing and
          needs no account. For phones without NFC, a camera scan of the printed QR
          brings up the same profile.
        </p>
      ),
    },
    {
      title: "Setup",
      content: (
        <ol>
          <li>
            Each person creates a free ProfileTap profile and fills in the details
            they want to share.
          </li>
          <li>
            Each card belongs to one of those profiles. After linking, tap each
            card yourself to check that the right person's profile opens.
          </li>
          <li>From then on, all edits happen on the profile itself.</li>
        </ol>
      ),
    },
    {
      title: "Shipping, delivery & bulk orders",
      content: (
        <p>
          Prepaid orders, delivered across India in 3 to 7 days once the design is
          approved. More than five people: cover extra people with single metal
          cards. For a larger group, share your headcount and we will quote for it.
        </p>
      ),
    },
  ];

  const toggleItem = (index) => {
    setOpenItems((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index]
    );
  };

  return (
    <section className="mtp-details mtp-container">
      <div className="mtp-details-heading">
        <span className="mtp-eyebrow">PRODUCT INFORMATION</span>
        <h2>Everything about your team pack.</h2>
        <p>Details, specifications and everything included with your order.</p>
      </div>

      <div className="mtp-details-list">
        {details.map((item, index) => {
          const isOpen = openItems.includes(index);

          return (
            <article
              className={`mtp-details-item ${isOpen ? "is-open" : ""}`}
              key={item.title}
            >
              <button
                type="button"
                className="mtp-details-trigger"
                onClick={() => toggleItem(index)}
                aria-expanded={isOpen}
              >
                <span className="mtp-details-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mtp-details-title">{item.title}</span>
                <span className="mtp-details-icon">
                  <ChevronDown size={17} />
                </span>
              </button>

              <div
                className="mtp-details-panel"
                aria-hidden={!isOpen}
              >
                <div className="mtp-details-content">{item.content}</div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function TeamPackStory() {
  return (
    <section className="mtp-story mtp-container">
      <div className="mtp-story-header">
        <div>
          <span className="mtp-eyebrow">FIVE PEOPLE. FIVE CONNECTIONS.</span>
          <h2>Every lead lands with the person they met.</h2>
        </div>
        <p>
          Five engraved metal cards on one order, each opening its owner's own
          profile. Clients save the right person, and enquiries reach that person
          directly.
        </p>
      </div>

      <div className="mtp-story-grid">
        {teamStorySteps.map((step) => (
          <article className="mtp-story-card" key={step.number}>
            <div className="mtp-story-image">
              <img src={step.image} alt={step.title} loading="lazy" />
              <span className="mtp-story-number">{step.number}</span>
            </div>

            <div className="mtp-story-content">
              <span className="mtp-story-label">STEP {step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="mtp-story-note">
        <LockKeyhole size={17} />
        <p>
          Five engraved metal cards. Five individual profiles. Each contact and
          enquiry goes to the person your client actually met.
        </p>
      </div>
    </section>
  );
}

function TeamPackReviews() {
  return (
    <section className="mtp-reviews mtp-container">
      <div className="mtp-reviews-header">
        <TeamPackHeading
          eyebrow="REVIEWS"
          title="What teams say."
          description="Sales teams, firms and founders across India on kitting out their people with metal cards."
        />
        <div className="mtp-review-rating">
          <strong>4.3</strong>
          <div>
            <div className="mtp-stars">★★★★★</div>
            <span>Based on 6 reviews</span>
          </div>
        </div>
      </div>

      <div className="mtp-review-grid">
        {teamPackReviews.map((review, index) => (
          <article className="mtp-review-card" key={review.author}>
            <div className="mtp-review-stars">★★★★★</div>
            <p className="mtp-review-quote">“{review.quote}”</p>
            <div className="mtp-review-author">
              <span className="mtp-review-avatar">
                {review.author.charAt(0)}
              </span>
              <div>
                <strong>{review.author}</strong>
                <span>{review.role}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function TeamPackHowItWorks() {
  return (
    <section className="mtp-how">
      <div className="mtp-container">
        <div className="mtp-how-header">
          <TeamPackHeading
            eyebrow="MADE FOR TEAMS"
            title="How the Team Pack works."
            description="One order covers five people. Each card belongs to one person and opens that person's own profile."
          />
        </div>

        <div className="mtp-how-grid">
          {howItWorksSteps.map((step) => (
            <article className="mtp-how-card" key={step.number}>
              <div className="mtp-how-image">
                <img src={step.image} alt={step.title} loading="lazy" />
                <span>{step.number}</span>
              </div>
              <div className="mtp-how-content">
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

function TeamPackFeatures() {
  return (
    <section className="mtp-features">
      <div className="mtp-container">
        <TeamPackHeading
          eyebrow="THE NFC BUSINESS CARD"
          title="What your NFC business card does."
          description="One tap or scan opens your live profile, with seven years of Pro included."
          align="center"
        />

        <div className="mtp-feature-grid">
          {nfcFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <article className="mtp-feature-card" key={feature.number}>
                <div className="mtp-feature-image">
                  <img src={feature.image} alt={feature.title} loading="lazy" />
                </div>

                <div className="mtp-feature-content">
                  <div className="mtp-feature-meta">
                    <span className="mtp-feature-icon">
                      <Icon size={17} />
                    </span>
                    <span className="mtp-feature-number">{feature.number}</span>
                  </div>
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

function TeamPackTraction() {
  const stats = [
    {
      number: "1000+",
      label: "Identities created",
      note: "As of Nov 2026",
      numberId: "01",
    },
    {
      number: "750+",
      label: "Products shipped",
      note: "As of Nov 2026",
      numberId: "02",
    },
    {
      number: "7–10",
      label: "Days to deliver",
      note: "Order to doorstep",
      numberId: "03",
    },
  ];

  return (
    <section className="mtp-traction">
      <div className="mtp-traction-inner">
        <div className="mtp-traction-heading">
          <span className="mtp-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>

        <div className="mtp-traction-grid">
          {stats.map((stat) => (
            <article className="mtp-traction-item" key={stat.label}>
              <span className="mtp-traction-index">{stat.numberId}</span>
              <div className="mtp-traction-content">
                <strong>{stat.number}</strong>
                <h3>{stat.label}</h3>
                <p>{stat.note}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamPackFAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="mtp-faq mtp-container">
      <div className="mtp-faq-intro">
        <span className="mtp-eyebrow">GOOD TO KNOW</span>
        <h2>Team Pack FAQs</h2>
        <p>
          Answers to the most common questions about ordering, personalizing and
          using your five metal NFC cards.
        </p>
      </div>

      <div className="mtp-faq-list">
        {teamPackFaqs.map((faq, index) => {
          const isOpen = openIndex === index;

          return (
            <article
              className={`mtp-faq-item ${isOpen ? "is-open" : ""}`}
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

function TeamPackRelated() {
  return (
    <section className="mtp-related">
      <div className="mtp-container">
        <div className="mtp-related-heading">
          <TeamPackHeading
            eyebrow="MORE FOR YOUR TEAM"
            title="Other cards for your team."
            description="Explore individual cards and other options for your business."
          />
          <Link to="/products" className="mtp-text-link">
            Explore all products <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="mtp-related-grid">
          {relatedTeamCards.map((card, index) => (
            <article className="mtp-related-card" key={card.title}>
              <Link to={card.link} className="mtp-related-image">
                <img src={card.image} alt={card.title} loading="lazy" />
                <span>0{index + 1}</span>
              </Link>

              <div className="mtp-related-content">
                <h3>{card.title}</h3>
                <p>{card.subtitle}</p>
                <div className="mtp-related-price">
                  <strong>{formatPrice(card.price)}</strong>
                  <del>{formatPrice(card.originalPrice)}</del>
                  <span>
                    Save {formatPrice(card.originalPrice - card.price)}
                  </span>
                </div>
                <Link to={card.link}>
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

function TeamPackCTA() {
  return (
    <section className="mtp-bottom-cta">
      <div className="mtp-bottom-cta-inner">
        <div className="mtp-bottom-cta-image">
          <img src={TEAM_PACK_IMAGES.team} alt="Team with metal NFC cards" />
        </div>
        <div className="mtp-bottom-cta-content">
          <span className="mtp-eyebrow">ONE ORDER. FIVE PEOPLE.</span>
          <h2>Kit out five people in one order.</h2>
          <p>
            Five engraved metal cards and five live profiles, paid for once.
          </p>
          <Link to="/products" className="mtp-bottom-cta-button">
            See Team Plans <ArrowRight size={16} />
          </Link>
          <div className="mtp-bottom-cta-note">
            One colour per pack · Engraved with each name · 7 years of Pro on
            every card
          </div>
        </div>
      </div>
    </section>
  );
}

export default function MetalTeamPack({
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
    variants[0]?.name || "Black"
  );

  const variant =
    variants.find((item) => item.name === selectedVariant) || variants[0];

  const gallery = teamPackGallery.length
    ? teamPackGallery
    : variant?.images?.length
      ? variant.images
      : variant?.image
        ? [variant.image]
        : [];

  const currentImage = gallery[activeImage] || product?.image || TEAM_PACK_IMAGES.main;

  const price = Number(product?.price || 7999);
  const originalPrice = Number(product?.originalPrice || 9495);
  const saving = Number(product?.saving || Math.max(0, originalPrice - price));
  const total = price * quantity;
  const discount =
    originalPrice > 0 && saving > 0
      ? Math.round((saving / originalPrice) * 100)
      : 0;

  const changeImage = (direction) => {
    if (!gallery.length) return;

    setActiveImage((current) =>
      direction === "next"
        ? (current + 1) % gallery.length
        : (current - 1 + gallery.length) % gallery.length
    );
  };

  const handleVariantChange = (name) => {
    setSelectedVariant(name);
    setActiveImage(0);
  };

  return (
    <div className="mtp-page">
      {/* PRODUCT OVERVIEW */}
      <section className="mtp-overview">
        <div className="mtp-gallery">
          <div className="mtp-gallery-main">
            {currentImage ? (
              <img src={currentImage} alt={product?.name || "Metal NFC Team Pack"} />
            ) : (
              <div className="mtp-gallery-placeholder">
                {product?.name || "Metal NFC Business Card Team Pack"}
              </div>
            )}

            {discount > 0 && (
              <span className="mtp-gallery-discount">SAVE {discount}%</span>
            )}

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  className="mtp-gallery-arrow mtp-gallery-arrow--left"
                  onClick={() => changeImage("prev")}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="mtp-gallery-arrow mtp-gallery-arrow--right"
                  onClick={() => changeImage("next")}
                  aria-label="Next image"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}

            <span className="mtp-gallery-index">
              {String(activeImage + 1).padStart(2, "0")} /{" "}
              {String(gallery.length).padStart(2, "0")}
            </span>
          </div>

          {gallery.length > 1 && (
            <div className="mtp-gallery-thumbs">
              {gallery.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  className={activeImage === index ? "is-active" : ""}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img src={image} alt="Blinq Metal NFC Team Pack card" />
                </button>
              ))}
            </div>
          )}

          <div className="mtp-gallery-caption">
            FIVE CARDS · ONE FINISH · INDIVIDUAL PROFILES
          </div>
        </div>

        {/* PURCHASE PANEL */}
        <div className="mtp-buy">
          <span className="mtp-eyebrow">BUILT FOR YOUR TEAM</span>

          <h1>{product?.name || "Metal NFC Business Card Team Pack (5 Cards)"}</h1>

          <div className="mtp-rating">
            <span>★★★★★</span>
            <small>4.3 · 6 Reviews</small>
          </div>

          <p className="mtp-short-description">
            Five premium metal NFC business cards, engraved with individual names.
            Each card opens its owner's own live profile—designed for teams that
            want to make every introduction count.
          </p>

          <div className="mtp-price">
            <strong>{formatPrice(price)}</strong>
            {originalPrice > price && <del>{formatPrice(originalPrice)}</del>}
            {saving > 0 && <span>Save {formatPrice(saving)}</span>}
          </div>

          <div className="mtp-variant">
            <div className="mtp-variant-label">
              Colour <span>— {selectedVariant || "Black"}</span>
            </div>
            <div className="mtp-variant-options">
              <button
                type="button"
                className="mtp-variant-swatch is-active"
                onClick={() => handleVariantChange("Black")}
                aria-label="Black"
                title="Black"
              >
                <span className="mtp-swatch-black" />
              </button>
              {variants
                .filter((item) => item.name !== "Black")
                .map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    className={`mtp-variant-swatch ${
                      selectedVariant === item.name ? "is-active" : ""
                    }`}
                    onClick={() => handleVariantChange(item.name)}
                    title={item.name}
                    aria-label={item.name}
                  >
                    {item.image && <img src={item.image} alt={item.name || "NFC team card"} />}
                    {!item.image && <span>{item.name}</span>}
                  </button>
                ))}
            </div>
          </div>

          <div className="mtp-quantity">
            <span className="mtp-field-label">Quantity</span>
            <div className="mtp-quantity-control">
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((current) => current + 1)}
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>

          <div className="mtp-quantity-total">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <div className="mtp-stock">
            <span />
            In stock, ready to ship
          </div>

          <div className="mtp-actions">
            <button
              type="button"
              className="mtp-button mtp-button--dark"
              onClick={() => onAddToCart?.(product, quantity, variant)}
              disabled={startingPurchase}
            >
              {startingPurchase ? "Adding..." : "Add to Cart"}
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="mtp-button mtp-button--outline"
              onClick={() => onBuyNow?.(product, quantity, variant)}
              disabled={startingPurchase}
            >
              Buy Now
            </button>
          </div>

          {purchaseError && (
            <p className="mtp-purchase-error">{purchaseError}</p>
          )}

          <div className="mtp-benefits">
            <div><Check size={15} /> One-time price</div>
            <div><Wifi size={15} /> NFC + QR</div>
            <div><Zap size={15} /> 2-min setup</div>
            <div><Check size={15} /> No subscription</div>
            <div><ShieldCheck size={15} /> Secure & trusted</div>
            <div><RefreshCw size={15} /> Unlimited usage</div>
          </div>

          <p className="mtp-secure-note">
            <Truck size={15} /> Free shipping across India
          </p>
        </div>
      </section>

      {/* DETAILS ACCORDION */}
      <TeamPackDetails />

      {/* TEAM STORY */}
      <TeamPackStory />

      {/* REVIEWS */}
      <TeamPackReviews />

      {/* HOW IT WORKS */}
      <TeamPackHowItWorks />

      {/* PRODUCT FEATURES */}
      <TeamPackFeatures />

      {/* TRACTION */}
      <TeamPackTraction />

      {/* FAQ */}
      <TeamPackFAQ />

      {/* RELATED PRODUCTS */}
      <TeamPackRelated />

      {/* FINAL CTA */}
      <TeamPackCTA />
    </div>
  );
}
