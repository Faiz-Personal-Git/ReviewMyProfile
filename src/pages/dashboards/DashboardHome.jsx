import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { useCatalogProducts } from "../../common/useCatalogProducts.js";
import { notifyError } from "../../common/notifications.js";
import Loader from "../../components/common/Loader.jsx";
import "./DashboardHome.css";

const groups = [
  { key: "cards", title: "NFC business cards", eyebrow: "TAP TO CONNECT", description: "A simple tap opens your profile on any phone. Choose a finish that fits your brand.", match: /nfc|business card/i, cta: "Shop cards", tone: "green" },
  { key: "safety", title: "Safety tags", eyebrow: "READY WHEN IT MATTERS", description: "Practical QR tags for family, pets, bags, and vehicles.", match: /safety|tag|sticker/i, tone: "plum" },
  { key: "business", title: "For your business", eyebrow: "ONE PLACE FOR CUSTOMERS", description: "Bring your business profile and Google reviews together with helpful cards and stands.", match: /review|business profile|standee/i, tone: "gold" },
  { key: "teams", title: "For teams and agencies", eyebrow: "BUILT TOGETHER", description: "Equip your team or client accounts with cards from the Blinq catalog.", match: /team|pack|business card/i, tone: "blue" },
];

export default function DashboardHome({ dashboardName = "your workspace" }) {
  const { products, loading, failed } = useCatalogProducts();
  const { session } = useAuth();
  const navigate = useNavigate();
  const [buying, setBuying] = useState("");

  async function buyNow(product) {
    setBuying(product.slug);
    try {
      const variant = product.variants?.[0]?.value || product.variants?.[0]?.name || "";
      const result = await apiRequest("/catalog/purchase-intents", { method: "POST", body: { items: [{ productSlug: product.slug, variant, quantity: 1 }] } });
      const token = result.data.token;
      if (session?.accessToken) {
        await apiRequest("/catalog/purchase-intents/claim", { method: "POST", token: session.accessToken, body: { token } });
        navigate(`/payment?purchaseToken=${encodeURIComponent(token)}`);
      } else navigate(`/signup?purchaseToken=${encodeURIComponent(token)}`);
    } catch (error) {
      notifyError(error.message || "Could not start checkout. Please try again.");
    } finally { setBuying(""); }
  }

  const activeProducts = products.filter((product) => product.isActive !== false && Number(product.price) > 0);
  if (loading) return <div className="dashboard-home"><Loader label="Loading products..." /></div>;

  return <main className="dashboard-home">
    <header className="dashboard-home__intro"><div><span>BLINQ · HOME</span><h1>Welcome to {dashboardName}</h1><p>Explore tools and products selected to help you grow.</p></div><Link to="/products" className="dashboard-home__all">Explore all products <b>↗</b></Link></header>
    {failed && <div className="dashboard-home__empty">Products could not be loaded right now. Please refresh to try again.</div>}
    {!failed && groups.map((group) => {
      const items = activeProducts.filter((product) => group.match.test(`${product.name} ${product.slug} ${product.productType || ""}`)).slice(0, group.key === "safety" ? 4 : 3);
      return <section key={group.key} className={`dashboard-home__section dashboard-home__section--${group.tone}`}>
        <div className="dashboard-home__copy"><span>{group.eyebrow}</span><h2>{group.title}</h2><p>{group.description}</p><Link to={items[0] ? `/products/${items[0].slug}` : "/products"}>{group.cta || "Explore products"} <b>↗</b></Link></div>
        <div className="dashboard-home__products">
          {items.length ? items.map((product) => <article className="dashboard-home__product" key={product.slug}>
            <Link className="dashboard-home__image" to={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
              {product.image ? <img src={product.image} alt="" loading="lazy" /> : <span aria-hidden="true">B</span>}
            </Link>
            <div className="dashboard-home__product-info"><Link to={`/products/${product.slug}`}><h3>{product.name}</h3></Link><p>₹{Number(product.price).toLocaleString("en-IN")}{product.compareAtPrice ? <del> ₹{Number(product.compareAtPrice).toLocaleString("en-IN")}</del> : null}</p><div><Link to={`/products/${product.slug}`}>Details</Link><button type="button" onClick={() => buyNow(product)} disabled={Boolean(buying)}>{buying === product.slug ? "Opening…" : "Buy now ↗"}</button></div></div>
          </article>) : <div className="dashboard-home__no-products">No matching products are listed yet. <Link to="/products">Browse the catalog →</Link></div>}
        </div>
      </section>;
    })}
    {!failed && !activeProducts.length && <div className="dashboard-home__empty">There are no active products in the catalog yet.</div>}
  </main>;
}
