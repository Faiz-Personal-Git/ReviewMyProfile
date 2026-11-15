import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import "./MasterDashboard.css";

const productPaths = {
  "google-review-card": "/dashboard/google-review",
  "social-media-card": "/dashboard/social-media",
  "creator-profile": "/dashboard/creator",
  "professional-profile": "/dashboard/professional",
  "business-profile": "/dashboard/business",
};

function getProductPlan(product) {
  return (product.plans || []).find((plan) => plan.isActive && plan.billingType === "recurring" && plan.recurringPrice > 0);
}

function ProductIcon({ slug }) {
  const icon = slug === "social-media-card" ? "◎" : slug === "creator-profile" ? "✳" : slug === "professional-profile" ? "◉" : slug === "business-profile" ? "▰" : slug === "family-safety-tag" ? "♡" : slug === "pet-safety-tag" ? "🐾" : slug === "vehicle-safety-tag" ? "▰" : slug === "luggage-safety-tag" ? "▣" : "G";
  const tone = ["social-media-card", "creator-profile", "professional-profile", "business-profile"].includes(slug) ? "social" : slug.includes("safety-tag") ? "safety" : "google";
  return <span className={`master-product-icon master-product-icon--${tone}`} aria-hidden="true">{icon}</span>;
}

export default function DashboardEntry() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const purchaseMoreRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [catalogError, setCatalogError] = useState("");

  useEffect(() => {
    if (!session?.accessToken) {
      navigate("/signin", { replace: true, state: { from: { pathname: "/dashboard" } } });
      return;
    }
    let cancelled = false;
    Promise.allSettled([
      apiRequest("/users/dashboards", { token: session.accessToken }),
      apiRequest("/catalog"),
    ]).then(([dashboardResult, catalogResult]) => {
      if (cancelled) return;
      if (dashboardResult.status === "fulfilled") setProducts(dashboardResult.value.data || []);
      else setError(dashboardResult.reason?.message || "Could not load your products.");
      if (catalogResult.status === "fulfilled") setCatalog(catalogResult.value.data || []);
      else setCatalogError(catalogResult.reason?.message || "Could not load products available to purchase.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [session?.accessToken, navigate]);

  const ownedSlugs = useMemo(() => new Set(products.map((product) => product.slug)), [products]);
  const purchasableProducts = useMemo(() => catalog.filter((product) => getProductPlan(product) && !ownedSlugs.has(product.slug)), [catalog, ownedSlugs]);

  return <main className="master-dashboard">
    <div className="master-dashboard__wrap">
      <header className="master-welcome">
        <div><p className="master-eyebrow">YOUR ACCOUNT</p><h1>Welcome{session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : " back"}</h1><p>Manage your ReviewMyProfile products and card workspaces here.</p></div>
        <div className="master-welcome-actions"><Link to="/dashboard/profile" className="master-secondary-button">My profile</Link><button type="button" className="master-primary-button" onClick={() => purchaseMoreRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>＋ Purchase More</button></div>
      </header>

      {error && <p className="master-message master-message--error" role="alert">{error}</p>}
      <section className="master-section" aria-labelledby="master-products-title">
        <div className="master-section-heading"><div><p className="master-eyebrow">YOUR WORKSPACES</p><h2 id="master-products-title">My products</h2><p>Open a product dashboard to manage its profile, settings and insights.</p></div><span className="master-count">{products.length} {products.length === 1 ? "product" : "products"}</span></div>
        {loading ? <div className="master-empty">Loading your products…</div> : products.length ? <div className="master-product-grid">{products.map((product) => <article className="master-product-card" key={product.slug}>
          <div className="master-product-card__top"><ProductIcon slug={product.slug} /><span className="master-status"><i /> Active</span></div>
          <p className="master-product-card__type">PRODUCT WORKSPACE</p><h3>{product.name}</h3>
          <p className="master-product-card__description">Manage your {product.name.toLowerCase()} profile, physical card setup and product insights.</p>
          <Link className="master-open-button" to={product.path || productPaths[product.slug] || `/dashboard/${product.slug}`}>Open dashboard <span aria-hidden="true">→</span></Link>
        </article>)}</div> : !error ? <div className="master-empty"><span className="master-empty__icon">▣</span><h3>Your product workspaces will appear here</h3><p>Choose a card below to get started. After purchase, it will be added to this dashboard.</p><button type="button" className="master-secondary-button" onClick={() => purchaseMoreRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>Explore cards ↓</button></div> : null}
      </section>

      <section className="master-section master-purchase-section" ref={purchaseMoreRef} aria-labelledby="master-purchase-title">
        <div className="master-section-heading"><div><p className="master-eyebrow">GROW YOUR TOOLKIT</p><h2 id="master-purchase-title">Purchase More</h2><p>Add another card product to your account. Each product has its own dedicated dashboard.</p></div></div>
        {catalogError && <p className="master-message master-message--error" role="alert">{catalogError}</p>}
        {loading ? <div className="master-empty">Loading available products…</div> : purchasableProducts.length ? <div className="master-product-grid">{purchasableProducts.map((product) => {
          const plan = getProductPlan(product);
          return <article className="master-product-card master-product-card--purchase" key={product.slug}>
            <div className="master-product-card__top"><ProductIcon slug={product.slug} /><span className="master-price">₹{plan.recurringPrice}<small> / {plan.billingInterval === "yearly" ? "year" : "month"}</small></span></div>
            <p className="master-product-card__type">AVAILABLE PRODUCT</p><h3>{product.name}</h3><p className="master-product-card__description">{product.description || `Set up and manage your ${product.name.toLowerCase()} from a dedicated workspace.`}</p>
            <button type="button" className="master-open-button" onClick={() => navigate(`/payment?product=${encodeURIComponent(product.slug)}`)}>View plan <span aria-hidden="true">→</span></button>
          </article>;
        })}</div> : !catalogError ? <div className="master-empty master-empty--compact">{products.length ? "You have all currently available card products." : "No card plans are available right now."}</div> : null}
      </section>
    </div>
  </main>;
}
