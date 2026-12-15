import { useNotificationMessage } from '../../common/notifications.js';
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import Loader from "../../components/common/Loader.jsx";
import PhoneNumberInput from "../../components/common/PhoneNumberInput.jsx";
import { useAuth } from "../../auth/AuthContext.jsx";
import "./MasterDashboard.css";

const productPaths = {
  "google-review-card": "/dashboard/google-review",
  "social-media-card": "/dashboard/social-media",
  "creator-profile": "/dashboard/creator",
  "professional-profile": "/dashboard/professional",
  "business-profile": "/dashboard/business",
};

function ProductIcon({ slug }) {
  const icon = slug === "social-media-card" ? "◎" : slug === "creator-profile" ? "✳" : slug === "professional-profile" ? "◉" : slug === "business-profile" ? "▰" : slug === "family-safety-tag" ? "♡" : slug === "pet-safety-tag" ? "🐾" : slug === "vehicle-safety-tag" ? "▰" : slug === "luggage-safety-tag" ? "▣" : "G";
  const tone = ["social-media-card", "creator-profile", "professional-profile", "business-profile"].includes(slug) ? "social" : slug.includes("safety-tag") ? "safety" : "google";
  return <span className={`master-product-icon master-product-icon--${tone}`} aria-hidden="true">{icon}</span>;
}

const emptyShipping = {
  fullName: "", phone: "", phoneCountryCode: "+91", email: "", alternatePhone: "", alternatePhoneCountryCode: "+91",
  addressLine1: "", addressLine2: "", city: "", state: "",
  postalCode: "", country: "India",
};

export default function MasterDashboard() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const purchaseMoreRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [cardOrders, setCardOrders] = useState([]);
  const [shipping, setShipping] = useState(emptyShipping);
  const [shippingOpen, setShippingOpen] = useState(false);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingSaving, setShippingSaving] = useState(false);
  const [shippingError, setShippingError] = useNotificationMessage('error');
  const [shippingNotice, setShippingNotice] = useNotificationMessage('success');
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useNotificationMessage('error');
  const [catalogError, setCatalogError] = useNotificationMessage('error');

  useEffect(() => {
    if (!session?.accessToken) {
      navigate("/signin", { replace: true, state: { from: { pathname: "/dashboard" } } });
      return;
    }
    if (session.user?.role === "superadmin") {
      navigate("/dashboard/superadmin", { replace: true });
      return;
    }
    let cancelled = false;
    Promise.allSettled([
      apiRequest("/users/dashboards", { token: session.accessToken }),
      apiRequest("/catalog"),
      apiRequest("/users/card-orders", { token: session.accessToken }),
    ]).then(([dashboardResult, catalogResult, cardOrderResult]) => {
      if (cancelled) return;
      if (dashboardResult.status === "fulfilled") setProducts(dashboardResult.value.data || []);
      else setError(dashboardResult.reason?.message || "Could not load your products.");
      if (catalogResult.status === "fulfilled") setCatalog(catalogResult.value.data || []);
      else setCatalogError(catalogResult.reason?.message || "Could not load products available to purchase.");
      if (cardOrderResult.status === "fulfilled") setCardOrders(cardOrderResult.value.data || []);
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [session?.accessToken, session?.user?.role, navigate]);

  useEffect(() => {
    if (!shippingOpen || !session?.accessToken) return undefined;
    let cancelled = false;
    setShippingLoading(true);
    setShippingError("");
    apiRequest("/users/shipping-address", { token: session.accessToken })
      .then((result) => {
        if (!cancelled) setShipping({ ...emptyShipping, ...(result.data || {}) });
      })
      .catch((requestError) => {
        if (!cancelled) setShippingError(requestError.message || "Could not load shipping details.");
      })
      .finally(() => { if (!cancelled) setShippingLoading(false); });
    return () => { cancelled = true; };
  }, [shippingOpen, session?.accessToken]);

  async function saveShipping(event) {
    event.preventDefault();
    setShippingError("");
    setShippingNotice("");
    setShippingSaving(true);
    try {
      const result = await apiRequest("/users/shipping-address", {
        method: "PUT", token: session.accessToken, body: shipping,
      });
      setShipping({ ...emptyShipping, ...result.data });
      setShippingNotice(result.message || "Shipping details saved.");
    } catch (requestError) {
      setShippingError(requestError.message || "Could not save shipping details.");
    } finally {
      setShippingSaving(false);
    }
  }

  const ownedSlugs = useMemo(() => new Set(products.map((product) => product.slug)), [products]);
  const purchasableOffers = useMemo(() => catalog.flatMap((product) => (product.plans || [])
    .filter((plan) => product.isActive && plan.isActive && plan.billingType === "recurring" && plan.billingInterval === "monthly" && plan.recurringPrice === 99 && !ownedSlugs.has(product.slug))
    .map((plan) => ({ ...product, selectedPlan: plan }))), [catalog, ownedSlugs]);

  function startPurchase(offer) {
    const plan = offer.selectedPlan;
    navigate(`/payment?product=${encodeURIComponent(offer.slug)}&plan=${encodeURIComponent(plan._id)}`);
  }

  return <main className="master-dashboard">
    <div className="master-dashboard__wrap">
      <header className="master-welcome">
        <div><p className="master-eyebrow">YOUR ACCOUNT</p><h1>Welcome{session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : " back"}</h1><p>Manage your Blinq packages and purchased cards here.</p></div>
        <div className="master-welcome-actions"><Link to="/dashboard/profile" className="master-secondary-button">My Profile</Link><button type="button" className="master-secondary-button" aria-expanded={shippingOpen} onClick={() => { setShippingNotice(""); setShippingOpen((open) => !open); }}>Shipping Details</button><button type="button" className="master-primary-button" onClick={() => purchaseMoreRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>＋ Purchase More</button></div>
      </header>

      {shippingOpen && <section className="master-shipping-panel" aria-labelledby="master-shipping-title">
        <div className="master-shipping-panel__heading"><div><p className="master-eyebrow">DELIVERY ADDRESS</p><h2 id="master-shipping-title">Shipping Details</h2><p>Save the recipient and address used for your Blinq card orders.</p></div><button type="button" className="master-shipping-panel__close" onClick={() => setShippingOpen(false)} aria-label="Close shipping details">×</button></div>
        {shippingError && <p className="master-message master-message--error" role="alert">{shippingError}</p>}
        {shippingNotice && <p className="master-shipping-panel__notice" role="status">{shippingNotice}</p>}
        {shippingLoading ? <Loader variant="compact" label="Loading saved details..." /> : <form className="master-shipping-form" onSubmit={saveShipping}>
          <label><span>Recipient name *</span><input autoComplete="shipping name" required maxLength={100} value={shipping.fullName} onChange={(event) => setShipping({ ...shipping, fullName: event.target.value })} /></label>
          <label><span>Mobile number *</span><PhoneNumberInput value={shipping.phone} countryCode={shipping.phoneCountryCode} onValueChange={(phone) => setShipping((current) => ({ ...current, phone }))} onCountryCodeChange={(phoneCountryCode) => setShipping((current) => ({ ...current, phoneCountryCode }))} autoComplete="shipping tel-national" required /></label>
          <label><span>Email address <small>(optional)</small></span><input type="email" autoComplete="shipping email" maxLength={254} value={shipping.email} onChange={(event) => setShipping({ ...shipping, email: event.target.value })} /></label>
          <label className="master-shipping-form__wide"><span>Address line 1 *</span><input autoComplete="shipping address-line1" required maxLength={200} value={shipping.addressLine1} onChange={(event) => setShipping({ ...shipping, addressLine1: event.target.value })} /></label>
          <label className="master-shipping-form__wide"><span>Address line 2</span><input autoComplete="shipping address-line2" maxLength={200} value={shipping.addressLine2} onChange={(event) => setShipping({ ...shipping, addressLine2: event.target.value })} /></label>
          <label><span>City *</span><input autoComplete="shipping address-level2" required maxLength={100} value={shipping.city} onChange={(event) => setShipping({ ...shipping, city: event.target.value })} /></label>
          <label><span>State *</span><input autoComplete="shipping address-level1" required maxLength={100} value={shipping.state} onChange={(event) => setShipping({ ...shipping, state: event.target.value })} /></label>
          <label><span>Postal code *</span><input autoComplete="shipping postal-code" required maxLength={20} value={shipping.postalCode} onChange={(event) => setShipping({ ...shipping, postalCode: event.target.value })} /></label>
          <label><span>Country *</span><input autoComplete="shipping country-name" required maxLength={100} value={shipping.country} onChange={(event) => setShipping({ ...shipping, country: event.target.value })} /></label>
          <div className="master-shipping-form__actions"><button type="submit" className="master-primary-button" disabled={shippingSaving}>{shippingSaving ? "Saving…" : "Save shipping details"}</button></div>
        </form>}
      </section>}

      {error && <p className="master-message master-message--error" role="alert">{error}</p>}
      {(loading || products.length > 0) && <section className="master-section" aria-labelledby="master-products-title">
        <div className="master-section-heading"><div><p className="master-eyebrow">YOUR WORKSPACES</p><h2 id="master-products-title">My packages</h2><p>Open a purchased package to manage its profile, settings and insights.</p></div><span className="master-count">{products.length} {products.length === 1 ? "package" : "packages"}</span></div>
        {loading ? <Loader variant="compact" label="Loading your packages..." /> : products.length ? <div className="master-product-grid">{products.map((product) => <article className="master-product-card" key={product.slug}>
          <div className="master-product-card__top"><ProductIcon slug={product.slug} /><span className="master-status"><i /> Active</span></div>
          <p className="master-product-card__type">PACKAGE WORKSPACE</p><h3>{product.name}</h3>
          <p className="master-product-card__description">Manage your {product.name.toLowerCase()} package profile, settings and insights.</p>
          <Link className="master-open-button" to={product.path || productPaths[product.slug] || `/dashboard/${product.slug}`}>Open dashboard <span aria-hidden="true">→</span></Link>
        </article>)}</div> : null}
      </section>}

      {cardOrders.length > 0 && <section className="master-section" aria-labelledby="master-card-orders-title">
        <div className="master-section-heading"><div><p className="master-eyebrow">YOUR PHYSICAL CARDS</p><h2 id="master-card-orders-title">Purchased cards</h2><p>Cards purchased with this account, ready for their product profile setup.</p></div><span className="master-count">{cardOrders.length} {cardOrders.length === 1 ? "order" : "orders"}</span></div>
        <div className="master-product-grid">{cardOrders.map((card) => <article className="master-product-card" key={card.id}>
          <div className="master-product-card__top">{card.image ? <img className="master-card-order__image" src={apiAssetUrl(card.image)} alt="" /> : <ProductIcon slug={card.productType || "card"} />}<span className="master-status"><i /> Paid</span></div>
          <p className="master-product-card__type">CARD ORDER · {card.orderNumber}</p><h3>{card.name}</h3>
          <p className="master-product-card__description">{card.variant ? `${card.variant} · ` : ""}Quantity: {card.quantity} · ₹{Number(card.amount || 0).toLocaleString("en-IN")} · {new Date(card.purchasedAt).toLocaleDateString("en-IN")}</p>
          <span className="master-open-button" aria-label="Card order confirmed">Order confirmed <span aria-hidden="true">✓</span></span>
        </article>)}</div>
      </section>}

      <section className="master-section master-purchase-section" ref={purchaseMoreRef} aria-labelledby="master-purchase-title">
        <div className="master-section-heading"><div><p className="master-eyebrow">BLINQ PLANS</p><h2 id="master-purchase-title">Explore packages</h2><p>Choose a package to add its dedicated workspace to your account.</p></div></div>
        {catalogError && <p className="master-message master-message--error" role="alert">{catalogError}</p>}
        {loading ? <Loader variant="compact" label="Loading available packages..." /> : purchasableOffers.length ? <div className="master-product-grid">{purchasableOffers.map((offer) => {
          const plan = offer.selectedPlan;
          return <article className="master-product-card master-product-card--purchase" key={`${offer.slug}-${plan._id}`}>
            <div className="master-product-card__top"><ProductIcon slug={offer.slug} /><span className="master-price">₹{plan.recurringPrice}<small> / {plan.billingInterval === "yearly" ? "year" : "month"}</small></span></div>
            <p className="master-product-card__type">PACKAGE</p><h3>{plan.planName || offer.name}</h3><p className="master-product-card__description">{offer.description || plan.features?.slice(0, 2).join(" · ") || `Explore ${offer.name.toLowerCase()}.`}</p>
            <button type="button" className="master-open-button" onClick={() => startPurchase(offer)}>Choose package <span aria-hidden="true">→</span></button>
          </article>;
        })}</div> : !catalogError ? <div className="master-empty master-empty--compact">{products.length ? "You already have all available packages." : "No ₹99 monthly packages are available right now."}</div> : null}
      </section>
    </div>
  </main>;
}
