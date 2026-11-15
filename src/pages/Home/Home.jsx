import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import "./Home.css";

const categories = [
  { id: "google-review", name: "Google Review Cards", shortName: "Google Reviews", icon: "✦", tone: "green", status: "Available now", description: "Make it easy for customers to leave feedback and find your Google Review page." },
  { id: "business", name: "Business Cards", shortName: "Business", icon: "▣", tone: "blue", status: "Coming soon", description: "Share your business details, services, and contact links with one tap or scan." },
  { id: "personal", name: "Personal Cards", shortName: "Personal", icon: "◉", tone: "peach", status: "Coming soon", description: "Bring your profile, experience, and important links together in one place." },
  { id: "creator", name: "Creator Cards", shortName: "Creators", icon: "✳", tone: "violet", status: "Coming soon", description: "A profile for your content, channels, and audience, with creator insights." },
  { id: "social", name: "Social Media Cards", shortName: "Social Media", icon: "◎", tone: "pink", status: "Available now", description: "Put the social profiles you choose on one easy-to-share page." },
  { id: "safety", name: "Safety Tags", shortName: "Safety Tags", icon: "⌁", tone: "yellow", status: "Coming soon", description: "Purpose-built QR tags for vehicles, children, pets, and luggage." },
];

const reviewProducts = [
  { id: "review-card", name: "Google Review Card", subtitle: "A simple tap or scan to your review experience.", kind: "card", badge: "CUSTOMIZABLE" },
  { id: "review-stand", name: "Google Review Standee", subtitle: "A countertop stand for your shop, cafe, or clinic.", kind: "stand", badge: "FOR YOUR COUNTER" },
  { id: "review-set", name: "Review Card + Standee", subtitle: "A card and countertop stand for more ways to connect.", kind: "set", badge: "CARD + STANDEE" },
];

const safetyTypes = ["Vehicle", "Child & Family", "Pet", "Luggage"];

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="store-arrow">{diagonal ? "↗" : "→"}</span>;
}

function ProductArtwork({ kind }) {
  return (
    <div className={`product-art product-art--${kind}`} aria-hidden="true">
      <div className="product-art__halo" />
      {kind === "stand" || kind === "set" ? (
        <div className="review-stand">
          <div className="review-stand__face">
            <span className="review-stand__brand">R<span>.</span></span>
            <span className="review-stand__label">SCAN OR TAP</span>
            <div className="fake-qr"><i /><i /><i /><i /></div>
            <span className="review-stand__stars">★★★★★</span>
          </div>
          <div className="review-stand__base">TAP TO CONNECT</div>
        </div>
      ) : null}
      {kind === "card" || kind === "set" ? (
        <div className="review-card-mock">
          <div className="review-card-mock__top"><span className="review-card-mock__brand">R.</span><span className="nfc-mark">)))</span></div>
          <span className="review-card-mock__title">Your Google<br />Review page</span>
          <span className="review-card-mock__stars">★★★★★</span>
          <div className="fake-qr fake-qr--small"><i /><i /><i /><i /></div>
          <span className="review-card-mock__bottom">TAP OR SCAN</span>
        </div>
      ) : null}
      {kind === "card" && <span className="art-caption">A better way to collect feedback</span>}
    </div>
  );
}

function CategoryCard({ category, selected, onSelect }) {
  return (
    <button
      type="button"
      className={`category-card ${selected ? "category-card--selected" : ""}`}
      onClick={() => onSelect(category.id)}
      aria-pressed={selected}
    >
      <span className={`category-card__icon category-card__icon--${category.tone}`} aria-hidden="true">{category.icon}</span>
      <span className="category-card__content">
        <span className="category-card__name">{category.name}</span>
        <span className="category-card__description">{category.description}</span>
      </span>
      <span className={`category-card__status ${category.status === "Available now" ? "is-live" : ""}`}>{category.status}</span>
      <span className="category-card__arrow" aria-hidden="true">↗</span>
    </button>
  );
}

function ProductCard({ product }) {
  return (
    <article className="shop-product">
      <div className="shop-product__media">
        <span className="shop-product__badge">{product.badge}</span>
        <ProductArtwork kind={product.kind} />
      </div>
      <div className="shop-product__body">
        <div className="shop-product__eyebrow">GOOGLE REVIEW COLLECTION</div>
        <h3>{product.name}</h3>
        <p>{product.subtitle}</p>
        <div className="shop-product__bottom">
          <span className="shop-product__price">Pricing to be announced</span>
          <Link to="#contact" className="shop-product__link">Explore <Arrow /></Link>
        </div>
      </div>
    </article>
  );
}

function ComingSoon({ category, hasSession }) {
  const isSocialMedia = category.id === "social";
  const paymentPath = "/payment?product=social-media-card";
  return (
    <div className="collection-preview">
      <div className={`collection-preview__icon category-card__icon--${category.tone}`} aria-hidden="true">{category.icon}</div>
      <div>
        <span className="eyebrow">A NEW WAY TO CONNECT</span>
        <h3>{isSocialMedia ? "Your social profile, one tap away." : `${category.name} are on the way.`}</h3>
        <p>{category.description}{isSocialMedia ? " Add your links, choose a card design, and share one profile page." : " We are shaping this collection around the details and tools that matter for this card type."}</p>
        {category.id === "safety" && (
          <div className="safety-chips">{safetyTypes.map((type) => <span key={type}>{type}</span>)}</div>
        )}
        {isSocialMedia ? <Link className="text-link" to={hasSession ? paymentPath : "/signup"} state={hasSession ? undefined : { from: { pathname: paymentPath } }}>Choose Social Media Card · ₹149/month <Arrow diagonal /></Link> : <Link className="text-link" to="#contact">Ask us about this collection <Arrow diagonal /></Link>}
      </div>
      <div className="collection-preview__note"><span>{isSocialMedia ? "₹149 / MONTH" : "COMING SOON"}</span><small>{isSocialMedia ? "Subscription includes your digital profile, dashboard, insights, QR, and NFC." : "Product options and pricing will be announced as this collection is prepared."}</small></div>
    </div>
  );
}

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState("google-review");
  const { session } = useAuth();
  const activeCategory = categories.find((category) => category.id === selectedCategory) ?? categories[0];

  return (
    <main className="storefront">
      <section className="store-hero">
        <div className="store-hero__grain" aria-hidden="true" />
        <div className="store-hero__inner">
          <div className="store-hero__copy">
            <div className="store-eyebrow"><span /> QR + NFC PRODUCTS FOR EVERYDAY CONNECTION</div>
            <h1>One tap can make<br /><em>more possible.</em></h1>
            <p>Explore thoughtfully designed cards and tags that help people discover your business, profile, or the right way to reach you.</p>
            <div className="store-hero__actions">
              <Link className="button button--dark" to="#categories">Shop all cards <Arrow /></Link>
              <Link className="button button--quiet" to="#how-it-works">How it works <Arrow diagonal /></Link>
            </div>
            <div className="store-hero__proof"><span>01</span> Tap or scan <i /> <span>02</span> Open a useful profile <i /> <span>03</span> Connect</div>
          </div>
          <div className="store-hero__visual" aria-label="Illustration of a digital review card and profile">
            <div className="hero-orbit hero-orbit--one" /><div className="hero-orbit hero-orbit--two" />
            <div className="hero-note hero-note--top">PHYSICAL CARD <b>+</b> DIGITAL PROFILE</div>
            <div className="hero-review-card">
              <div className="hero-review-card__top"><span>R.</span><span className="nfc-mark">)))</span></div>
              <div className="hero-review-card__title">Make every<br />review count.</div>
              <div className="hero-review-card__stars">★★★★★</div>
              <div className="fake-qr"><i /><i /><i /><i /></div>
              <div className="hero-review-card__foot">TAP OR SCAN</div>
            </div>
            <div className="hero-profile">
              <div className="hero-profile__top"><span className="hero-profile__avatar">R</span><span className="hero-profile__dot" /></div>
              <b>Your profile</b><small>All the right details<br />in one place.</small>
              <div className="hero-profile__line" /><div className="hero-profile__line" /><div className="hero-profile__button">Connect</div>
            </div>
            <div className="hero-note hero-note--bottom"><span className="hero-note__spark">✳</span><div><b>Ready when you are.</b><small>No app needed to scan.</small></div></div>
          </div>
        </div>
      </section>

      <div className="store-benefits" aria-label="Store benefits">
        <div><span>01</span><p>Easy to use<br /><small>Tap or scan with a phone</small></p></div>
        <div><span>02</span><p>Made for your needs<br /><small>Different cards, different uses</small></p></div>
        <div><span>03</span><p>One account<br /><small>Keep your purchases together</small></p></div>
      </div>

      <section className="store-section category-section" id="categories">
        <div className="section-topline"><span className="eyebrow">FIND YOUR CARD</span><span className="section-count">01 / 06 COLLECTIONS</span></div>
        <div className="section-heading-row"><div><h2>Shop by category</h2><p>Start with what you want to share. More collections are on the way.</p></div><Link className="text-link" to="#shop">Browse available products <Arrow /></Link></div>
        <div className="category-grid">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} selected={selectedCategory === category.id} onSelect={setSelectedCategory} />
          ))}
        </div>
      </section>

      <section className="shop-section" id="shop">
        <div className="store-section shop-section__inner">
          <div className="section-topline"><span className="eyebrow">THE FIRST COLLECTION</span><span className="section-count">COLLECTION 01</span></div>
          <div className="section-heading-row shop-heading-row"><div><h2>{activeCategory.name}</h2><p>{activeCategory.id === "google-review" ? "A simple way to invite feedback and help customers reach your Google Review page." : activeCategory.description}</p></div><span className={`availability-pill ${activeCategory.id === "google-review" ? "availability-pill--live" : ""}`}>{activeCategory.status}</span></div>
          {activeCategory.id === "google-review" ? (
            <div className="product-grid">{reviewProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          ) : <ComingSoon category={activeCategory} hasSession={Boolean(session)} />}
          <div className="purchase-note"><span className="purchase-note__icon">i</span><p>Purchase options will be one-time or subscription based, depending on the product. Final product options, plans, and pricing are still being prepared.</p></div>
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="store-section">
          <div className="how-section__intro"><span className="eyebrow">SIMPLE FROM THE START</span><h2>From your order<br />to a real connection.</h2><p>Choose a card, tell us what it should share, and get it ready for the moments that matter.</p></div>
          <div className="how-steps">
            <article><span>01</span><h3>Choose your card</h3><p>Find a product for your business, profile, reviews, or safety needs.</p></article>
            <article><span>02</span><h3>Set it up your way</h3><p>Use a guided setup to add your details, card information, and shipping address.</p></article>
            <article><span>03</span><h3>Tap, scan, connect</h3><p>Your card opens a useful digital experience in a phone browser. No visitor app required.</p></article>
          </div>
        </div>
      </section>

      <section className="store-cta" id="contact">
        <div className="store-cta__inner"><div><span className="eyebrow">WE'RE BUILDING SOMETHING USEFUL</span><h2>Have a card in mind?</h2><p>Tell us what you need and we will help you find the right direction.</p></div><a className="button button--dark" href="mailto:hello@reviewmyprofile.com">Talk to our team <Arrow diagonal /></a></div>
      </section>
    </main>
  );
}
