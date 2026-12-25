import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import { notifySuccess } from "../../common/notifications.js";

import goldConcreteImg from "../../assets/images/Gold Blinq Card on Concrete.png";
import cardCloseUpImg from "../../assets/images/Professional Blinq NFC Card Close-Up.png";
import reviewDeskImg from "../../assets/images/Blinq Scan to Review Desk Display.png";
import restaurantImg from "../../assets/images/Cozy Golden-Hour Restaurant Interior.png";
import collectionImg from "../../assets/images/Blinq NFC Product Collection Showcase.png";
import keychainImg from "../../assets/images/blinq_qr_keychain_logo_replaced.png";

import "./PreviewConcept.css";

const LINEUP = [
  {
    name: "Business Teams",
    tagline: "Company-wide branding, theme lock, and bulk CSV setup.",
    price: "From ₹99/mo",
    image: collectionImg,
    specs: ["Central theme lock", "Leaver auto-redirect", "Combined team analytics"],
    to: "/business-identity",
  },
  {
    name: "Professionals",
    tagline: "Clean, tailored cards for founders, lawyers, and advisors.",
    price: "From ₹99/mo",
    image: cardCloseUpImg,
    specs: ["14+ profession layouts", "One-tap contact save", "HTML email signatures"],
    to: "/professional-profile",
  },
  {
    name: "Creators",
    tagline: "Every link, collab enquiry, and template in one tap.",
    price: "From ₹99/mo",
    image: goldConcreteImg,
    specs: ["15+ dynamic templates", "Floating action dock", "UTM link analytics"],
    to: "/creator-identity",
  },
  {
    name: "Safety Tags",
    tagline: "Private QR tags for vehicles, pets, kids, and luggage.",
    price: "From ₹599",
    image: keychainImg,
    specs: ["Privacy-first contact", "Weather-resistant QR", "Instant scan alerts"],
    to: "/vehicle-profile",
  },
];

export default function PreviewConcept() {
  const [scrollY, setScrollY] = useState(0);
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY || 0);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const heroScale = 1 + Math.min(scrollY / 1600, 0.08);

  const handleSubmit = (e) => {
    e.preventDefault();
    notifySuccess("Thank you — we’ll get back to you shortly.");
    setForm({ name: "", phone: "", email: "", message: "" });
  };

  return (
    <main className="ap-root">
      <SEO
        title="Blinq — Smart NFC & Digital Identity"
        description="Apple-inspired minimalist flagship preview for Blinq."
        path="/preview-concept"
        robots="noindex, nofollow"
      />

      {/* 48px Apple-style frosted nav */}
      <nav className="ap-nav">
        <div className="ap-nav__inner">
          <Link to="/" className="ap-logo">
            blinq.
          </Link>
          <div className="ap-nav__links">
            <a href="#products">Products</a>
            <a href="#specs">Technology</a>
            <a href="#find">Find your Blinq</a>
            <a href="#contact">Support</a>
          </div>
          <Link to="/" className="ap-nav__exit">
            Exit preview
          </Link>
        </div>
      </nav>

      {/* 1. TRUE BLACK CENTERED HERO */}
      <section className="ap-hero">
        <p className="ap-hero__eyebrow">Blinq Metal</p>
        <h1 className="ap-hero__title">Identity. Evolved.</h1>
        <p className="ap-hero__sub">
          Milled metal NFC cards paired with a live profile that opens on any phone
          in 0.4 seconds. No app required.
        </p>
        <div className="ap-hero__actions">
          <a href="#products" className="ap-btn ap-btn--light">
            Learn more
          </a>
          <Link to="/products" className="ap-link ap-link--dark">
            Buy <ChevronRight size={15} />
          </Link>
        </div>

        <div className="ap-hero__img-wrap">
          <img
            src={goldConcreteImg}
            alt="Blinq Metal brushed gold NFC card"
            style={{ transform: `scale(${heroScale})` }}
          />
        </div>
      </section>

      {/* 2. SOFT FOG SECOND BANNER */}
      <section className="ap-banner-white">
        <h2>Google Review Standee.</h2>
        <p>Turn everyday walk-ins into effortless 5-star reviews.</p>
        <div style={{ display: "flex", justifyContent: "center", gap: 16, alignItems: "center" }}>
          <Link to="/products" className="ap-btn ap-btn--sm">
            Buy from ₹1,299
          </Link>
          <a href="#products" className="ap-link">
            See collection <ChevronRight size={15} />
          </a>
        </div>
      </section>

      {/* 3. PRODUCTS — CLEAN 2x2 APPLE SHOWCASE TILES */}
      <section id="products" className="ap-tiles-sec">
        <div className="ap-wrap">
          <h2 className="ap-sec-title">Explore the lineup.</h2>

          <div className="ap-tile-grid">
            <article className="ap-tile ap-tile--dark">
              <h3>Metal Card</h3>
              <p>Brushed steel weight. Engraved logo. Permanent backup QR.</p>
              <div className="ap-tile__actions">
                <Link to="/products" className="ap-link ap-link--dark">
                  Buy ₹1,899 <ChevronRight size={14} />
                </Link>
              </div>
              <img
                src={cardCloseUpImg}
                alt="Blinq Metal NFC Card"
                className="ap-tile__img"
                loading="lazy"
              />
            </article>

            <article className="ap-tile">
              <h3>Review Standee</h3>
              <p>Designed for cafés, salons, and modern reception desks.</p>
              <div className="ap-tile__actions">
                <Link to="/products" className="ap-link">
                  Buy ₹1,299 <ChevronRight size={14} />
                </Link>
              </div>
              <img
                src={reviewDeskImg}
                alt="Blinq Google Review Desk Standee"
                className="ap-tile__img"
                loading="lazy"
              />
            </article>

            <article className="ap-tile">
              <h3>Built for Spaces</h3>
              <p>Blends effortlessly onto counters and boutique tables.</p>
              <div className="ap-tile__actions">
                <Link to="/business-identity" className="ap-link">
                  For businesses <ChevronRight size={14} />
                </Link>
              </div>
              <img
                src={restaurantImg}
                alt="Modern café interior using Blinq"
                className="ap-tile__img"
                loading="lazy"
              />
            </article>

            <article className="ap-tile">
              <h3>Safety QR Tags</h3>
              <p>Privacy-first emergency tags for cars, pets, and luggage.</p>
              <div className="ap-tile__actions">
                <Link to="/vehicle-profile" className="ap-link">
                  Buy ₹599 <ChevronRight size={14} />
                </Link>
              </div>
              <img
                src={keychainImg}
                alt="Blinq Smart QR Safety Tag"
                className="ap-tile__img"
                loading="lazy"
              />
            </article>
          </div>
        </div>
      </section>

      {/* 4. TRUE BLACK SPECS */}
      <section id="specs" className="ap-specs-dark">
        <div className="ap-wrap">
          <h2>Built like hardware. Live like software.</h2>
          <p>
            Update your contact details, links, or design anytime from your dashboard.
            Every card already in the world updates instantaneously.
          </p>

          <div className="ap-specs-row">
            <div className="ap-spec-item">
              <strong>0.4s</strong>
              <span>Average NFC tap-to-open time on iOS &amp; Android</span>
            </div>
            <div className="ap-spec-item">
              <strong>316L</strong>
              <span>Surgical-grade brushed finish with laser QR backup</span>
            </div>
            <div className="ap-spec-item">
              <strong>∞</strong>
              <span>Unlimited edits, templates, and real-time analytics</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. "WHICH BLINQ IS RIGHT FOR YOU?" (Find Your Blinq) */}
      <section id="find" className="ap-lineup">
        <div className="ap-wrap">
          <h2 className="ap-sec-title" style={{ marginBottom: 12 }}>
            Which Blinq is right for you?
          </h2>
          <Link to="/products" className="ap-link">
            Compare all products <ChevronRight size={15} />
          </Link>

          <div className="ap-lineup-grid">
            {LINEUP.map((item) => (
              <article key={item.name} className="ap-model">
                <div className="ap-model__media">
                  <img src={item.image} alt={item.name} loading="lazy" />
                </div>
                <h3>{item.name}</h3>
                <p className="ap-model__tagline">{item.tagline}</p>
                <div className="ap-model__price">{item.price}</div>
                <Link to={item.to} className="ap-btn ap-btn--sm">
                  Learn more
                </Link>
                <div className="ap-model__meta">
                  {item.specs.map((spec) => (
                    <span key={spec}>{spec}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. MINIMAL CONTACT */}
      <section id="contact" className="ap-contact">
        <div className="ap-wrap">
          <div className="ap-contact__box">
            <h2>Need help choosing?</h2>
            <p>
              Tell us about your team or project. We’ll reply within two business hours.
            </p>

            <form className="ap-form" onSubmit={handleSubmit}>
              <input
                type="text"
                className="ap-input"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
              <input
                type="tel"
                className="ap-input"
                placeholder="Phone or WhatsApp"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
              <input
                type="email"
                className="ap-input ap-span-2"
                placeholder="Email address"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
              <textarea
                rows={4}
                className="ap-input ap-span-2"
                placeholder="Tell us what you’re looking for..."
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              />
              <div className="ap-span-2" style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>
                <button type="submit" className="ap-btn">
                  Send message
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <footer className="ap-footer">
        <div className="ap-footer__inner">
          <span>Blinq · Apple-inspired preview (/preview-concept)</span>
          <Link to="/" className="ap-link" style={{ fontSize: 12.5 }}>
            Back to live site <ChevronRight size={13} />
          </Link>
        </div>
      </footer>
    </main>
  );
}
