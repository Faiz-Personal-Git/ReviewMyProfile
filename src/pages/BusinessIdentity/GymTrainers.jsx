
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  X,
  Nfc,
  MessageCircle,
  Phone,
  Clock3,
  Languages,
  BarChart3,
  RefreshCw,
  UserRound,
  Dumbbell,
  MapPin,
  CalendarDays,
  ShieldCheck,
  CreditCard,
  Zap,
  Users,
  Globe
} from "lucide-react";

import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./GymTrainers.css";

const images = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785398697945-gym-profile-hero.webp",
  bag: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783073894294-gym-rat.webp",
  floor: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785399169231-gym-use1.webp",
  trainer: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785399295026-gym-use-case2.webp",
  referral: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785399600833-gym-buddies.webp",

  white: [
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583195618-product-image-white-acrelic-card-4-1-.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583206377-product-image-white-acrelic-card-1-1-.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583219495-product-image-white-acrelic-card-3-1-.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583230312-product-image-white-acrelic-card-6-1-.webp"
  ],

  black: [
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584340574-product-image-black-acrelic-card-4-1-.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584370969-product-image-black-acrelic-card-1.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584381359-product-image-black-acrelic-card-3-1-.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584390940-product-image-black-acrelic-card-5-1-.webp"
  ],

  metal: [
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582900828-product-image-gold-metal-card-2-2-.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582920877-product-image-silver-metal-card-4-1-.webp",
    "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582930295-product-images-6-4-.webp"
  ]
};

const features = [
  {
    icon: Nfc,
    title: "Tap or scan, any phone",
    text: "Your NFC card and printed QR work together. Newer phones tap, older phones scan, and your profile opens instantly."
  },
  {
    icon: MessageCircle,
    title: "Call and WhatsApp buttons",
    text: "Let prospective clients contact you directly to ask about sessions, confirm slots and reschedule appointments."
  },
  {
    icon: Dumbbell,
    title: "Training style and slots",
    text: "Show your specialities, session formats and available timings so clients know exactly what you offer."
  },
  {
    icon: Languages,
    title: "Multi-language support",
    text: "Present your profile in the language your clients are most comfortable with."
  },
  {
    icon: BarChart3,
    title: "Tap analytics",
    text: "See how often your card gets opened and understand which conversations are generating interest."
  },
  {
    icon: RefreshCw,
    title: "Editable anytime",
    text: "Change your gym, timings, contact information and training formats without printing a new card."
  }
];

const problems = [
  {
    before: "Enquiries reach you a day late",
    after: "Slots booked straight in chat",
    description: "Enquiries go to the front desk and reach you late.",
    solution: "Clients can contact you directly through WhatsApp.",
  },
  {
    before: "Forgotten in a bag by the weekend",
    after: "QR works mid-session",
    description: "A traditional card gets lost inside a gym bag.",
    solution: "Share your profile using a QR code on your phone.",
  },
  {
    before: "Enquiries that were never a fit",
    after: "Training style saved with you",
    description: "A paper card doesn't explain how you train.",
    solution: "Display your training style and specialities.",
  },
  {
    before: "Gym change means dead cards",
    after: "Your profile follows you anywhere",
    description: "Old cards may point clients to the wrong location.",
    solution: "Update your profile once and keep your existing connections.",
  }
];

const useCases = [
  {
    eyebrow: "ON THE FLOOR",
    title: "The member who asks mid-session",
    image: images.floor,
    description:
      "You are between sets with a client when someone asks whether you take personal training. One tap and your profile is on their phone.",
    points: [
      "Ten seconds, no session interrupted",
      "They enquire that evening, not never"
    ]
  },
  {
    eyebrow: "WHEN YOU MOVE",
    title: "Changing gyms without losing anyone",
    image: images.trainer,
    description:
      "Trainers move, and clients usually want to follow. Because they saved you and not the gym, one update tells everyone where you train now.",
    points: [
      "Your client list travels with you",
      "One update, no card reprinted"
    ]
  },
  {
    eyebrow: "CLIENT REFERRALS",
    title: "When a client brings a friend",
    image: images.referral,
    description:
      "Instead of reading out a number, your regular client can share your profile link with your approach and available slots already on it.",
    points: [
      "One link, forwarded in seconds",
      "Arrives explaining how you work"
    ]
  }
];

const cards = [
  {
    name: "White PVC NFC Business Card",
    type: "SIGNATURE",
    price: "₹899",
    original: "₹1,299",
    saving: "₹400",
    discount: "31%",
    images: images.white,
    slug: "white-pvc-nfc-business-card"
  },
  {
    name: "Black PVC NFC Digital Business Card",
    type: "BLACK EDITION",
    price: "₹999",
    original: "₹1,299",
    saving: "₹300",
    discount: "23%",
    images: images.black,
    slug: "black-pvc-nfc-business-card"
  },
  {
    name: "Metal NFC Business Card",
    type: "PREMIUM",
    price: "₹1,999",
    original: "₹2,499",
    saving: "₹500",
    discount: "20%",
    images: images.metal,
    slug: "metal-nfc-business-card"
  }
];

const comparison = [
  ["One-tap NFC sharing", "yes", "no", "no"],
  ["Save to phone contacts", "yes", "no", "partial"],
  ["Training style & slots listed", "yes", "partial", "no"],
  ["One-tap Call & WhatsApp", "yes", "partial", "partial"],
  ["Stays yours if you change gyms", "yes", "yes", "yes"],
  ["Update without reprinting", "yes", "no", "yes"],
  ["Multi-language support", "yes", "no", "partial"],
  ["One-time price (no monthly fee)", "yes", "yes", "no"]
];

const faqs = [
  {
    q: "What is the best digital visiting card for gym trainers in India?",
    a: "A digital visiting card that puts you directly in your client's phone. An NFC + QR card opens your profile with training style, session formats, available slots and a WhatsApp button. Your profile remains editable whenever your gym or schedule changes."
  },
  {
    q: "Is this an NFC card for gym trainers that ships within India?",
    a: "Yes. The card contains an NFC chip and printed QR code. It can be used with compatible Android and iPhone devices, with a GST invoice and delivery across India."
  },
  {
    q: "Can I keep my clients if I move to another gym?",
    a: "Yes. Your digital profile belongs to you rather than your gym. Update your new location and existing clients can access the latest information through the same card."
  },
  {
    q: "Can I show client results and photos on my profile?",
    a: "You can add your own images and links, including training clips and client stories. Always obtain explicit permission before publishing client photographs and avoid making guaranteed fitness-result claims."
  },
  {
    q: "Can a member book a trial session from the card?",
    a: "You can display available slots, session information and a WhatsApp button. A member can contact you directly to discuss and confirm a trial session."
  },
  {
    q: "Will a card survive being kept in a gym bag?",
    a: "PVC is more suitable for everyday gym-bag use than paper. You can also share the same digital profile through a QR code displayed on your phone."
  },
  {
    q: "I run a small studio with two other trainers. Does that work?",
    a: "Yes. Each trainer can use an individual card linked to their own profile, or the studio can use a shared business profile."
  },
  {
    q: "Is it a one-time purchase, and do I get a GST invoice?",
    a: "The reference offer includes a one-time card purchase, 7 years of Pro and a GST invoice. Check the selected Blinq product and package for its current inclusions."
  },
  {
    q: "Do I get a gym visiting card design with it?",
    a: "Your card can be customised with your name, logo and branding. The final design can reflect your personal training style or gym identity."
  }
];

function Eyebrow({ children }) {
  return (
    <span className="gt-eyebrow">
      <i />
      {children}
    </span>
  );
}

function SectionHeading({ eyebrow, title, text, center = false }) {
  return (
    <div className={`gt-heading ${center ? "gt-heading--center" : ""}`}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function ProductCard({ card }) {
  return (
    <article className="gt-product-card">
      <Link
        to={`/products/${card.slug}`}
        className="gt-product-card__image"
      >
        <img
          src={card.images[0]}
          alt={card.name}
          loading="lazy"
        />
        <span className="gt-product-card__discount">
          SAVE {card.discount}
        </span>
      </Link>

      <div className="gt-product-card__content">
        <span className="gt-product-card__type">{card.type}</span>
        <h3>{card.name}</h3>

        <div className="gt-product-card__price">
          <strong>{card.price}</strong>
          <del>{card.original}</del>
        </div>

        <p>You save {card.saving}</p>

        <Link
          to={`/products/${card.slug}`}
          className="gt-product-card__link"
        >
          Explore card <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}

function FeatureCard({ feature }) {
  const Icon = feature.icon;

  return (
    <article className="gt-feature-card">
      <div className="gt-feature-card__icon">
        <Icon size={20} strokeWidth={1.7} />
      </div>
      <h3>{feature.title}</h3>
      <p>{feature.text}</p>
    </article>
  );
}

function UseCaseCard({ item, index }) {
  return (
    <article className="gt-use-card">
      <div className="gt-use-card__image">
        <img src={item.image} alt={item.title} loading="lazy" />
        <span>0{index + 1}</span>
      </div>

      <div className="gt-use-card__content">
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

function ComparisonValue({ value }) {
  if (value === "yes") {
    return (
      <span className="gt-comparison-check">
        <Check size={14} />
      </span>
    );
  }

  if (value === "partial") {
    return <span className="gt-comparison-partial">Partial</span>;
  }

  return (
    <span className="gt-comparison-cross">
      <X size={14} />
    </span>
  );
}

function FAQSection() {
  return (
    <section className="gt-faq" id="gym-trainer-faqs">
      <div className="gt-container gt-faq__layout">
        <div className="gt-faq__heading">
          <Eyebrow>NEED TO KNOW MORE?</Eyebrow>
          <h2>Questions trainers ask before getting started.</h2>
          <p>
            Everything you need to know about digital visiting cards
            for personal trainers and fitness professionals.
          </p>
        </div>

        <div className="gt-faq__list">
          {faqs.map((faq, index) => (
            <details
              className="gt-faq__item"
              key={faq.q}
              open={index === 0}
            >
              <summary>
                {faq.q}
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

export default function GymTrainers() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Digital Visiting Card for Gym Trainers",
    description:
      "Digital NFC visiting cards and QR profiles for gym trainers and personal fitness coaches.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/digital-visiting-card-for-gym-trainers`
  };

  return (
    <>
      <SEO
        title="Digital Visiting Card for Gym Trainers | Blinq"
        description="A smarter digital visiting card for gym trainers. Share your training profile, available slots and WhatsApp contact using NFC and QR."
        path="/digital-visiting-card-for-gym-trainers"
        image={images.hero}
        structuredData={schema}
      />

      <main className="gt-page">

        {/* HERO */}
        <section className="gt-hero">
          <div className="gt-hero__copy">
            <Eyebrow>DIGITAL IDENTITY FOR FITNESS PROFESSIONALS</Eyebrow>

            <h1>
              The gym trainer visiting card
              <br />
              <em>that clients keep.</em>
            </h1>

            <p>
              Clients follow the trainer, not the floor. Give them a
              direct way to reach you, discover how you train and
              book their next session — wherever you work.
            </p>

            <div className="gt-hero__actions">
              <Link to="/products" className="gt-button gt-button--dark">
                Explore NFC cards <ArrowRight size={16} />
              </Link>

              <a href="#gt-features" className="gt-button gt-button--outline">
                Explore features
              </a>
            </div>

            <div className="gt-hero__benefits">
              <span><Nfc size={15} /> NFC Tap + QR</span>
              <span><MessageCircle size={15} /> Direct WhatsApp</span>
              <span><RefreshCw size={15} /> Editable anytime</span>
            </div>
          </div>

          <div className="gt-hero__visual">
            <img src={images.hero} alt="Gym trainer sharing a digital profile with a member" />
            <div className="gt-hero__caption">
              <span>YOUR TRAINING. YOUR CONNECTION.</span>
              <strong>Stay connected beyond the gym.</strong>
            </div>
          </div>
        </section>

        {/* INTRO STRIP */}
        <section className="gt-intro">
          <div>
            <Eyebrow>BUILT FOR PERSONAL TRAINING</Eyebrow>
            <p>
              Your clients.
              <br />
              <em>Your identity. Anywhere.</em>
            </p>
          </div>

          <div className="gt-intro__steps">
            <span>01</span><i />
            <span>02</span><i />
            <span>03</span>
            <small>TAP · OPEN · CONNECT</small>
          </div>
        </section>

        {/* WHY GYM TRAINERS */}
        <section className="gt-why">
          <div className="gt-container gt-why__layout">
            <div className="gt-why__visual">
              <img src={images.bag} alt="Gym trainer carrying his gym bag" loading="lazy" />
              <span>MADE FOR YOUR EVERYDAY ROUTINE</span>
            </div>

            <div className="gt-why__content">
              <Eyebrow>THE BLINQ DIFFERENCE</Eyebrow>

              <h2>
                Your clients are tied to the gym,
                <em> not to you.</em>
              </h2>

              <p>
                If a member only has the gym's number, changing floors
                means starting over. A digital profile puts you in
                their contacts from the first conversation — yours to
                keep, wherever you train next.
              </p>

              <div className="gt-why__points">
                <div>
                  <UserRound />
                  <span>
                    <strong>Direct connections</strong>
                    <small>Clients reach you without the front desk.</small>
                  </span>
                </div>

                <div>
                  <Dumbbell />
                  <span>
                    <strong>Your training identity</strong>
                    <small>Show your approach and specialities.</small>
                  </span>
                </div>

                <div>
                  <RefreshCw />
                  <span>
                    <strong>One profile, anywhere</strong>
                    <small>Change gyms without changing your card.</small>
                  </span>
                </div>
              </div>

              <Link to="/products" className="gt-text-link">
                Find your card <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </section>

        {/* PROBLEM / SOLUTION */}
        <section className="gt-problems">
          <div className="gt-container">
            <SectionHeading
              eyebrow="A BETTER WAY TO CONNECT"
              title="From missed connections to lasting clients."
              text="A traditional visiting card creates limitations. A digital trainer profile keeps the connection moving."
            />

            <div className="gt-problems__grid">
              {problems.map((item, index) => (
                <article className="gt-problem-card" key={item.before}>
                  <span className="gt-problem-card__number">
                    0{index + 1}
                  </span>

                  <div className="gt-problem-card__before">
                    <X size={15} />
                    <span>{item.before}</span>
                  </div>

                  <div className="gt-problem-card__description">
                    {item.description}
                  </div>

                  <div className="gt-problem-card__arrow">
                    <ArrowRight size={17} />
                  </div>

                  <div className="gt-problem-card__after">
                    <Check size={16} />
                    <span>{item.after}</span>
                  </div>

                  <p>{item.solution}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PROFILE FEATURES */}
        <section className="gt-features" id="gt-features">
          <div className="gt-container">
            <SectionHeading
              eyebrow="BUILT FOR PERSONAL TRAINING"
              title="What your gym trainer profile includes."
              text="Everything a prospective client needs to reach you — and everything you need to keep it current as your schedule changes."
            />

            <div className="gt-features__grid">
              {features.map((feature) => (
                <FeatureCard key={feature.title} feature={feature} />
              ))}
            </div>

            <div className="gt-features__note">
              <span><Zap size={17} /></span>
              <p>
                One card. One profile. A direct connection to your
                professional identity.
              </p>
            </div>
          </div>
        </section>

        {/* USE CASES */}
        <section className="gt-use-cases">
          <div className="gt-container">
            <SectionHeading
              eyebrow="WHERE IT WORKS"
              title="Where gym trainers share their card."
              text="Mid-session on the floor, when you move gyms, and when a client brings a friend."
            />

            <div className="gt-use-cases__grid">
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

        {/* CARD OPTIONS */}
        <section className="gt-cards">
          <div className="gt-container">
            <div className="gt-cards__heading">
              <div>
                <Eyebrow>CHOOSE YOUR NFC CARD</Eyebrow>
                <h2>Choose the card that travels with you.</h2>
                <p>
                  Every card connects to your digital profile.
                  Choose a finish that matches your style.
                </p>
              </div>

              <Link to="/products" className="gt-text-link">
                View all products <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="gt-cards__grid">
              {cards.map((card) => (
                <ProductCard key={card.name} card={card} />
              ))}
            </div>

            <div className="gt-cards__note">
              <ShieldCheck size={17} />
              <span>
                PVC takes gym-bag life well. Metal offers a premium
                finish for your everyday wallet.
              </span>
            </div>
          </div>
        </section>

        {/* COMPARISON */}
        <section className="gt-comparison">
          <div className="gt-container">
            <SectionHeading
              eyebrow="THE SMARTER WAY TO NETWORK"
              title="Why trainers outgrow paper cards."
              text="Compare the everyday capabilities of a digital NFC profile with traditional cards and link-in-bio tools."
            />

            <div className="gt-comparison__wrap">
              <table className="gt-comparison__table">
                <thead>
                  <tr>
                    <th>CAPABILITY</th>
                    <th className="is-blinq">BLINQ <small>ALL-IN-ONE</small></th>
                    <th>PAPER CARD <small>PRINTED</small></th>
                    <th>LINK-IN-BIO <small>LINKTREE ETC.</small></th>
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

        {/* CTA */}
        <section className="gt-cta">
          <div className="gt-cta__inner">
            <div className="gt-cta__content">
              <Eyebrow>YOUR PROFESSIONAL IDENTITY</Eyebrow>

              <h2>
                Build a client list
                <em> that follows you.</em>
              </h2>

              <p>
                Get a smart visiting card that helps clients stay
                connected with you. When you move floors next year,
                your profile moves with you.
              </p>

              <div className="gt-cta__actions">
                <Link to="/products" className="gt-button gt-button--light">
                  Explore Blinq cards <ArrowRight size={16} />
                </Link>

                <Link to="/signup" className="gt-button gt-button--cta-outline">
                  Start free
                </Link>
              </div>

              <div className="gt-cta__note">
                NFC + QR <i /> Editable profile <i /> Direct contact
              </div>
            </div>

            <div className="gt-cta__visual">
              <img
                src={images.hero}
                alt="Gym trainer showing a digital visiting card"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <FAQSection />

        {/* FINAL CONTACT */}
        <section className="gt-contact">
          <div className="gt-container gt-contact__inner">
            <div>
              <Eyebrow>READY TO GET CONNECTED?</Eyebrow>
              <h2>
                Your next client
                <br />
                <em>is one tap away.</em>
              </h2>
            </div>

            <div className="gt-contact__action">
              <p>
                Give every new introduction a way to find you,
                contact you and remember your training.
              </p>

              <Link to="/products" className="gt-button gt-button--light">
                Find your Blinq card <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
