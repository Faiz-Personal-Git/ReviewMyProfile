
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  X,
  Nfc,
  MessageCircle,
  CalendarDays,
  Star,
  Globe,
  RefreshCw,
  ChartNoAxesCombined,
  MapPin,
  Users,
  Scissors,
  Clock3,
  Smartphone,
  Package,
  Truck,
  UserRound,
  ChevronDown,
  Sparkles,
  Phone,
  Menu,
  CreditCard,
  QrCode,
  ShieldCheck,
} from "lucide-react";

import "./SalonOwner.css";
import SEO from "../../components/common/SEO.jsx";

const A = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785322166137-salon-visiting-card.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  gold: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582900828-product-image-gold-metal-card-2-2-.webp",
  silver: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582920877-product-image-silver-metal-card-4-1-.webp",
  blackLifestyle: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582930295-product-images-6-4-.webp",
  why: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785323232503-why-salon-owners.webp",
  oldWay: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785587669129-old-way-salon.webp",
  newWay: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785587661195-new-way-salon.webp",
  oneProfile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785325444116-one-profile.webp",
  walkIn: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785326752588-walk-ins-first-visits.webp",
  bridal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785326767577-bridal-party-bookings.webp",
  reviews: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785327443722-reviews.webp",
  whiteCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp",
  whiteBack: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583195618-product-image-white-acrelic-card-4-1-.webp",
  whiteFeature: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583206377-product-image-white-acrelic-card-1-1-.webp",
  whiteLifestyle: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583230312-product-image-white-acrelic-card-6-1-.webp",
  blackCard: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",
};

const products = [
  {
    name: "White PVC NFC Business Card",
    price: "₹899",
    oldPrice: "₹1,299",
    saving: "Save ₹400",
    tag: "SIGNATURE",
    image: A.whiteCard,
    link: "/products/pvc-nfc-business-card?variant=white",
    color: "#F3F0E7",
  },
  {
    name: "Black PVC NFC Digital Business Card",
    price: "₹999",
    oldPrice: "₹1,299",
    saving: "Save ₹300",
    tag: "BLACK EDITION",
    image: A.blackCard,
    link: "/products/pvc-nfc-business-card?variant=black",
    color: "#242424",
  },
  {
    name: "Metal NFC Business Card",
    price: "₹1,999",
    oldPrice: "₹2,499",
    saving: "Save ₹500",
    tag: "PREMIUM",
    image: A.gold,
    link: "/products/metal-nfc-business-card",
    color: "#B99A52",
  },
];

const benefits = [
  {
    icon: Nfc,
    title: "NFC tap + QR share",
    description:
      "Newer phones tap, older phones scan. Your salon profile opens directly at the reception desk.",
  },
  {
    icon: Scissors,
    title: "Service menu & rate card",
    description:
      "Your full service list, prices, bridal packages and timings sit behind one tap.",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp appointment button",
    description:
      "Bridal trials, party bookings and home-service requests land on WhatsApp in one tap.",
  },
  {
    icon: Star,
    title: "Google review link on your card",
    description:
      "Send a happy client straight to your Google listing with one tap at billing.",
  },
  {
    icon: RefreshCw,
    title: "Always-current salon details",
    description:
      "New stylist, second branch, festive offer or revised rates — update once and every card reflects it.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Tap & click analytics",
    description:
      "See which enquiries opened your services after a visit and follow up before the appointment goes elsewhere.",
  },
];

const profileFeatures = [
  ["01", "Every Branch, One Link", "Main salon, spa room, bridal team and home-service area behind one branded profile."],
  ["02", "WhatsApp-First Bookings", "Clients and bridal enquiries message you in one tap to ask about slots, packages and rates."],
  ["03", "Update Rates Live", "Change a festive offer, a new package or timings once and every card reflects it instantly."],
  ["04", "See Who Comes Back", "Simple tap and view analytics show how many clients saved you and returned."],
  ["05", "Tap or Scan to Share", "Tap the card on a phone or let clients scan your reception QR — no app for anyone."],
  ["06", "Multi-Language", "Show your profile in the language your clients read, with multi-language support built in."],
];

const useCases = [
  {
    eyebrow: "WALK-INS & FIRST VISITS",
    title: "The first-time walk-in",
    image: A.walkIn,
    description:
      "Someone walks in asking what a cut and colour costs — hand them the card and your full rate card, stylist profiles and timings open before they leave the reception desk.",
    points: ["Rates seen before they decide", "Your salon saved correctly in one tap"],
  },
  {
    eyebrow: "BRIDAL & PARTY BOOKINGS",
    title: "The bridal enquiry",
    image: A.bridal,
    description:
      "A bride-to-be asks about a wedding package — one tap opens your bridal album, package rates and trial slots, and the conversation carries on over WhatsApp that evening.",
    points: ["Bridal album and packages in one link", "Enquiry continues on WhatsApp"],
  },
  {
    eyebrow: "REVIEWS AT BILLING",
    title: "The happy client at the counter",
    image: A.reviews,
    description:
      "A client loves the cut and is standing at billing — one tap takes them straight to your Google listing while the experience is still fresh.",
    points: ["Review asked at the right moment", "No chasing on WhatsApp later"],
  },
];

const comparisonRows = [
  ["One-tap NFC sharing", true, false, false],
  ["QR sharing", true, true, true],
  ["Service menu & rate card built in", true, false, false],
  ["Lead capture to WhatsApp", true, false, "partial"],
  ["Live analytics", true, false, "partial"],
  ["Update without reprinting", true, false, true],
  ["Multi-language support", true, false, "partial"],
  ["One-time price (no monthly)", true, true, false],
];

const faqs = [
  {
    q: "What is the best digital visiting card for a salon in India?",
    a: "The best digital visiting card for salon owners is an NFC + QR card that opens your service menu, rates, portfolio, Google review link and one-tap Call and WhatsApp, all editable without reprinting. ProfileTap includes this with a one-time card price and 7 years of Pro.",
  },
  {
    q: "How does a salon card help me get more Google reviews?",
    a: "Your profile can carry a direct link to your Google listing, so a happy client taps once at the billing counter and lands on the review page while the visit is fresh. The client still chooses whether to write a review.",
  },
  {
    q: "Do my clients need an app to open my profile?",
    a: "No app is needed on either side. A client taps the NFC card or scans the QR and your profile opens in their phone's browser — services, rates, Save Contact, Call and WhatsApp ready. It works on iPhones and Android phones alike.",
  },
  {
    q: "What happens when my rates, offers or timings change?",
    a: "Nothing to reprint. Update the rate card, a festive offer or your timings once in your dashboard, and every card you have handed out points to the new details straight away.",
  },
  {
    q: "Can each stylist in my salon have their own card?",
    a: "Yes. Each stylist can carry their own card and profile with their own portfolio and WhatsApp, while your salon keeps a main profile for the brand.",
  },
  {
    q: "Can clients book an appointment on WhatsApp from the card?",
    a: "Yes. Your profile carries a one-tap WhatsApp button, so a client reading your rate card can message you about a slot, a bridal trial or a home-service visit.",
  },
  {
    q: "Which card suits a salon — PVC or metal?",
    a: "A metal NFC card suits the owner who hands it to bridal clients, suppliers and partners. PVC cards work well as everyday cards for your reception desk and individual stylists.",
  },
  {
    q: "Is there a free plan before I buy a card?",
    a: "Yes. Start with a free profile — a live salon visiting card with QR and link sharing at no cost. The physical NFC card is an optional one-time purchase with a GST invoice, and it includes 7 years of the Pro plan.",
  },
  {
    q: "Can my salon profile be shown in Hindi or a regional language?",
    a: "Yes. ProfileTap profiles support multiple languages, so your services, rates and salon details read clearly in Hindi or the regional language your clients prefer.",
  },
  {
    q: "Do I get a beauty parlour visiting card design with it?",
    a: "Yes — it comes with the card. The design team sets up your beauty parlour visiting card design with your parlour name, logo and brand colours before printing. The free plan gives you the digital profile only, so the design service applies once you order a physical card.",
  },
];

function Eyebrow({ children, light = false }) {
  return (
    <span className={`so-eyebrow ${light ? "so-eyebrow--light" : ""}`}>
      <i />
      {children}
    </span>
  );
}

function SectionHeading({ eyebrow, title, description, light = false }) {
  return (
    <div className={`so-heading ${light ? "so-heading--light" : ""}`}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) setStarted(true);
      },
      { threshold: 0.35 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [started]);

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
        Math.round(7 * eased),
      ]);

      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  const milestones = [
    {
      icon: UserRound,
      value: `${counts[0].toLocaleString("en-IN")}+`,
      label: "Identities created",
      note: "As of Nov 2026",
    },
    {
      icon: Package,
      value: `${counts[1].toLocaleString("en-IN")}+`,
      label: "Products shipped",
      note: "As of Nov 2026",
    },
    {
      icon: Truck,
      value: `${counts[2]}–10`,
      label: "Days to deliver",
      note: "Order to doorstep",
    },
  ];

  return (
    <section
      className={`so-traction ${started ? "is-active" : ""}`}
      ref={sectionRef}
    >
      <div className="so-traction__container">
        <div className="so-traction__heading">
          <Eyebrow light>OUR JOURNEY SO FAR</Eyebrow>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>

        <div className="so-traction__timeline">
          {milestones.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className="so-traction__item" key={item.label}>
                <span className="so-traction__icon">
                  <Icon size={18} strokeWidth={1.6} />
                </span>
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

function ProductCard({ product, index }) {
  return (
    <article className="so-product">
      <a href={product.link} className="so-product__image">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="so-product__tag">{product.tag}</span>
        <span className="so-product__number">0{index + 1}</span>
      </a>

      <div className="so-product__content">
        <h3>{product.name}</h3>
        <div className="so-product__price">
          <strong>{product.price}</strong>
          <del>{product.oldPrice}</del>
        </div>
        <p>{product.saving}</p>
        <a href={product.link} className="so-product__link">
          Explore card <ArrowUpRight size={15} />
        </a>
      </div>
    </article>
  );
}

function SalonOwner() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main className="so-page">
      <SEO
        title="NFC Digital Business Card for Salon Owners & Studios"
        description="Get more salon bookings, referrals, and Google reviews with one tap. Share services, price list, WhatsApp booking, and location with Blinq."
        path="/business-identity/salon-owners"
      />
      {/* HERO */}
      <section className="so-hero">
        <div className="so-hero__copy">
          <Eyebrow>BUILT FOR SALON OWNERS</Eyebrow>

          <h1>
            Your salon.
            <br />
            Your style.
            <br />
            <em>One smart card.</em>
          </h1>

          <p>
            A ProfileTap digital visiting card for salon owners is an NFC + QR
            card. Share your service menu, rate card, portfolio, Google review
            link, directions and one-tap Call and WhatsApp — so the next
            appointment is booked with you.
          </p>

          <div className="so-hero__actions">
            <a href="#so-products" className="so-button so-button--dark">
              Choose your card <ArrowRight size={16} />
            </a>
            <a href="#so-features" className="so-button so-button--outline">
              Explore features
            </a>
          </div>

          <div className="so-hero__footnote">
            <Nfc size={16} />
            NFC TAP + QR · NO APP REQUIRED
          </div>

          <div className="so-hero__pills">
            <span><Check size={13} /> One-tap WhatsApp booking</span>
            <span><Check size={13} /> Service menu & rate card</span>
            <span><Check size={13} /> Multi-language profile</span>
          </div>
        </div>

        <div className="so-hero__visual">
          <img src={A.hero} alt="Salon owner sharing a digital visiting card with a client" />
          <div className="so-hero__visual-note">
            <span>THE NEW SALON EXPERIENCE</span>
            <strong>Every connection counts.</strong>
          </div>
          <span className="so-hero__nfc">NFC + QR</span>
        </div>
      </section>

      {/* DARK INTRO */}
      <section className="so-intro">
        <div>
          <Eyebrow light>FOR THE MODERN BEAUTY BUSINESS</Eyebrow>
          <p>
            A beauty parlour visiting card
            <br />
            <em>your clients actually keep.</em>
          </p>
        </div>
        <div className="so-intro__right">
          <span>01</span><i /><span>02</span><i /><span>03</span>
          <small>TAP · OPEN · BOOK</small>
        </div>
      </section>

      {/* FEATURED PRODUCT */}
      <section className="so-featured">
        <div className="so-featured__image">
          <img src={A.metal} alt="Metal NFC business cards" />
          <span>PREMIUM COLLECTION</span>
        </div>
        <div className="so-featured__copy">
          <Eyebrow>THE OWNER'S CARD</Eyebrow>
          <h2>
            Luxury in your pocket.
            <br />
            <em>Connections at your fingertips.</em>
          </h2>
          <p>
            A premium metal NFC business card designed for salon owners who
            want every introduction to feel memorable.
          </p>

          <div className="so-specs">
            <div><span>Material</span><strong>0.8mm stainless steel</strong></div>
            <div><span>Size</span><strong>3.5 × 2 inch</strong></div>
            <div><span>Technology</span><strong>NFC chip + printed QR</strong></div>
            <div><span>Customisation</span><strong>Laser-engraved name & logo</strong></div>
            <div><span>Profile updates</span><strong>Unlimited, real-time edits</strong></div>
            <div><span>Analytics</span><strong>Real-time tap & view tracking</strong></div>
          </div>

          <div className="so-featured__price">
            <strong>₹1,999</strong>
            <del>₹2,499</del>
            <span>You save ₹500</span>
          </div>

          <a href="/products/metal-nfc-business-card" className="so-button so-button--dark">
            Explore metal card <ArrowRight size={16} />
          </a>
          <small className="so-featured__fine">1 metal NFC card + linked ProfileTap profile</small>
        </div>
      </section>

      {/* WHY IT WORKS */}
      <section className="so-why">
        <div className="so-why__copy">
          <Eyebrow>MORE THAN A VISITING CARD</Eyebrow>
          <h2>
            Why a beauty parlour visiting card
            <em> works harder than a printed one.</em>
          </h2>
          <p>
            A salon runs on rebookings, referrals and reviews. A digital
            business card for salon owners turns one tap or scan into your
            service menu, rate card, portfolio, Google review link and
            WhatsApp — no app to install, nothing to reprint when prices or
            stylists change.
          </p>

          <div className="so-why__points">
            <article>
              <span>01</span>
              <div><h3>Lead with your service menu</h3><p>Point your card at today's services and rates, not just a phone number.</p></div>
            </article>
            <article>
              <span>02</span>
              <div><h3>Show the work, not just the number</h3><p>Your portfolio, bridal album and before-after work sit behind the same tap.</p></div>
            </article>
            <article>
              <span>03</span>
              <div><h3>Tap or scan, any phone</h3><p>Tap on newer phones or scan the QR on any device — works on iPhone and Android.</p></div>
            </article>
            <article>
              <span>04</span>
              <div><h3>Change prices, not the cards</h3><p>Update an offer or revised rates once and every card stays current.</p></div>
            </article>
          </div>
        </div>
        <div className="so-why__image">
          <img src={A.why} alt="Salon profile with services and WhatsApp booking on a phone" loading="lazy" />
          <span>YOUR SALON, ONE TAP AWAY</span>
        </div>
      </section>

      {/* OLD VS NEW */}
      <section className="so-old-new">
        <SectionHeading
          eyebrow="A BETTER WAY TO CONNECT"
          title={<>A paper card can't<br /><em>show your rate card.</em></>}
          description="Your services, your prices and your stylists change through the year. A name and a number on card stock can't."
        />

        <div className="so-old-new__grid">
          <article className="so-compare-card so-compare-card--old">
            <div className="so-compare-card__image">
              <img src={A.oldWay} alt="Traditional salon visiting cards and handwritten rate list" loading="lazy" />
              <span>THE OLD WAY</span>
            </div>
            <div className="so-compare-card__body">
              <h3>Just a name and a number.</h3>
              <ul>
                <li>No service list, no rates, nothing to see.</li>
                <li>Cards lost at the bottom of a handbag.</li>
                <li>A reprint every time rates or offers change.</li>
                <li>You never know which client came from a card.</li>
              </ul>
              <strong>FLAT. STATIC. FORGETTABLE.</strong>
            </div>
          </article>

          <article className="so-compare-card so-compare-card--new">
            <div className="so-compare-card__image">
              <img src={A.newWay} alt="Salon owner sharing a live digital profile with a customer" loading="lazy" />
              <span>THE BLINQ WAY</span>
            </div>
            <div className="so-compare-card__body">
              <h3>Your salon, one tap away.</h3>
              <ul>
                <li>Services, rates and directions in one tap.</li>
                <li>Review requests reach your Google listing.</li>
                <li>Bridal and party enquiries land on WhatsApp.</li>
                <li>Change rates anytime — no reprint.</li>
              </ul>
              <strong>LIVE. CURRENT. ALWAYS OPEN.</strong>
            </div>
          </article>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="so-benefits" id="so-features">
        <div className="so-benefits__header">
          <div>
            <Eyebrow>BUILT FOR SALONS, SPAS AND STUDIOS</Eyebrow>
            <h2>What your digital business card <em>includes.</em></h2>
          </div>
          <p>Everything a salon needs to turn one visit into a standing appointment.</p>
        </div>

        <div className="so-benefits__grid">
          {benefits.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className="so-benefit" key={item.title}>
                <div className="so-benefit__top">
                  <span>0{index + 1}</span>
                  <Icon size={23} strokeWidth={1.5} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* ONE PROFILE */}
      <section className="so-profile">
        <div className="so-profile__image">
          <img src={A.oneProfile} alt="Salon team and digital salon profile on smartphone" loading="lazy" />
          <span>ONE PROFILE. EVERY LOCATION.</span>
        </div>
        <div className="so-profile__copy">
          <Eyebrow>BUILT FOR GROWING SALONS</Eyebrow>
          <h2>One profile for every chair, stylist and <em>branch.</em></h2>
          <p>
            Most salons are more than one thing — the main floor, a spa room,
            a bridal team that travels, maybe a second branch. ProfileTap holds
            them all in one salon profile: a single link for your services,
            your WhatsApp and your locations.
          </p>

          <div className="so-profile__list">
            {profileFeatures.map(([number, title, description]) => (
              <article key={number}>
                <span>{number}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section className="so-usecases">
        <SectionHeading
          eyebrow="WHERE YOU'LL USE IT"
          title={<>Where salon owners use<br /><em>ProfileTap every week.</em></>}
          description="From the first walk-in to the review request at the billing counter."
        />

        <div className="so-usecases__grid">
          {useCases.map((item, index) => (
            <article className="so-usecase" key={item.title}>
              <div className="so-usecase__image">
                <img src={item.image} alt={item.title} loading="lazy" />
                <span>0{index + 1}</span>
              </div>
              <div className="so-usecase__body">
                <Eyebrow>{item.eyebrow}</Eyebrow>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <ul>{item.points.map((point) => <li key={point}><Check size={14} />{point}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* PRODUCT COLLECTION */}
      <section className="so-products" id="so-products">
        <div className="so-products__heading">
          <div>
            <Eyebrow>PICK YOUR SALON CARD</Eyebrow>
            <h2>Choose a finish that <em>matches your salon.</em></h2>
            <p>Every card comes with your full digital profile, 7 years of Pro and a GST invoice.</p>
          </div>
          <a href="/products" className="so-view-all">View all cards <ArrowUpRight size={15} /></a>
        </div>

        <div className="so-products__grid">
          {products.map((product, index) => (
            <ProductCard product={product} index={index} key={product.name} />
          ))}
        </div>
      </section>

      {/* EARLY TRACTION */}
      <EarlyTraction />

      {/* COMPARISON */}
      <section className="so-comparison">
        <div className="so-comparison__heading">
          <Eyebrow light>THE HONEST BREAKDOWN</Eyebrow>
          <h2>Parlour card vs paper vs <em>link-in-bio.</em></h2>
          <p>
            A link-in-bio suits a social bio, but it is not built to tap into
            a client's phone at the reception desk, and many charge every month.
          </p>
        </div>

        <div className="so-table-wrap">
          <table className="so-table">
            <thead>
              <tr>
                <th>CAPABILITY</th>
                <th className="is-featured">BLINQ</th>
                <th>PAPER CARD</th>
                <th>LINK-IN-BIO</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map(([label, blinq, paper, linkBio]) => (
                <tr key={label}>
                  <td>{label}</td>
                  {[blinq, paper, linkBio].map((value, index) => (
                    <td className={index === 0 ? "is-featured" : ""} key={index}>
                      {value === true ? <span className="so-check"><Check size={14} /></span> :
                        value === false ? <span className="so-cross"><X size={14} /></span> :
                          <span className="so-partial">Limited</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="so-faq">
        <div className="so-faq__container">
          <div className="so-faq__heading">
            <Eyebrow>NEED TO KNOW</Eyebrow>
            <h2>Questions before you <em>go digital?</em></h2>
            <p>What salon and spa owners ask before choosing a digital visiting card.</p>
          </div>

          <div className="so-faq__list">
            {faqs.map((faq, index) => (
              <article className={`so-faq__item ${openFaq === index ? "is-open" : ""}`} key={faq.q}>
                <button
                  type="button"
                  aria-expanded={openFaq === index}
                  onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                >
                  <span>{faq.q}</span>
                  <span className="faq-toggle-icon" aria-hidden="true" />
                </button>
                {openFaq === index && <div className="so-faq__answer">{faq.a}</div>}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLORE MORE */}
      <section className="so-explore">
        <div>
          <Eyebrow>EXPLORE MORE</Eyebrow>
          <h2>More for salons <em>& business.</em></h2>
        </div>
        <div className="so-explore__links">
          <a href="/products/custom-google-review-card">Google Review Card for Salons <ArrowUpRight size={15} /></a>
          <a href="/products/metal-nfc-business-card">NFC Business Card India <ArrowUpRight size={15} /></a>
          <a href="/business-identity">Business Identity Card <ArrowUpRight size={15} /></a>
          <a href="/digital-visiting-card-for-makeup-artists">Digital Visiting Card for Makeup Artists <ArrowUpRight size={15} /></a>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="so-cta">
        <div className="so-cta__content">
          <Eyebrow light>YOUR NEXT CLIENT IS ONE TAP AWAY</Eyebrow>
          <h2>Be the salon clients <em>book again.</em></h2>
          <p>
            Get the salon visiting card built for owners whose chairs fill
            on rebookings, referrals and reviews — one tap today, their
            regular salon tomorrow.
          </p>
          <div className="so-cta__actions">
            <a href="/signup" className="so-button so-button--light">
              Start free <ArrowRight size={16} />
            </a>
            <a href="#so-products" className="so-button so-button--cta-outline">
              Choose your card
            </a>
          </div>
          <div className="so-cta__note">
            One-time card price <i /> 7 years of Pro included <i /> GST invoice
          </div>
        </div>
        <div className="so-cta__visual">
          <img src={A.whiteLifestyle} alt="White NFC business card" loading="lazy" />
        </div>
      </section>
    </main>
  );
}

export default SalonOwner;
