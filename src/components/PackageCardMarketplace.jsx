import { useNotificationMessage } from '../common/notifications.js';
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../api/client.js";
import Loader from "./common/Loader.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import "./PackageCardMarketplace.css";

export default function PackageCardMarketplace({ productTypes = [], productSlugs = [], title = "Cards for this package" }) {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [purchasedCards, setPurchasedCards] = useState([]);
  const [activeTab, setActiveTab] = useState("available");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useNotificationMessage('error');
  const productTypeKey = productTypes.join("|");
  const productSlugKey = productSlugs.join("|");
  const matchesPackage = (product) => productSlugKey
    ? productSlugKey.split("|").includes(product.slug)
    : productTypeKey.split("|").includes(product.productType);

  useEffect(() => {
    let cancelled = false;
    if (!session?.accessToken) {
      setLoading(false);
      setPurchasedCards([]);
      return () => { cancelled = true; };
    }
    Promise.all([
      apiRequest("/catalog"),
      apiRequest("/users/card-orders", { token: session?.accessToken }),
    ]).then(([catalogResult, orderResult]) => {
      if (cancelled) return;
      setOffers((catalogResult.data || []).filter((product) => product.isActive && matchesPackage(product) && Number(product.price) > 0));
      setPurchasedCards((orderResult.data || []).filter((card) => productSlugKey
        ? productSlugKey.split("|").includes(card.productSlug)
        : productTypeKey.split("|").includes(card.productType)));
    }).catch((requestError) => { if (!cancelled) { setLoadFailed(true); setError(requestError.message || "Package card details are unavailable."); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [productTypeKey, productSlugKey, session?.accessToken]);


  async function buy(offer) {
    setWorking(offer.slug);
    setError("");
    try {
      const variant = offer.variants?.[0]?.value || offer.variants?.[0]?.name || "";
      const created = await apiRequest("/catalog/purchase-intents", { method: "POST", body: { items: [{ productSlug: offer.slug, variant, quantity: 1 }] } });
      const token = created.data.token;
      await apiRequest("/catalog/purchase-intents/claim", { method: "POST", token: session.accessToken, body: { token } });
      navigate(`/payment?purchaseToken=${encodeURIComponent(token)}`);
    } catch (requestError) {
      setError(requestError.message || "Could not start card checkout.");
    } finally {
      setWorking("");
    }
  }

  return <section className="package-card-marketplace" aria-label={title}>
    <div className="package-card-marketplace__heading"><div><p className="master-eyebrow">PACKAGE CARDS</p><h2>{title}</h2><p>Choose a card made for this package, or review cards already purchased.</p></div></div>
    <div className="package-card-marketplace__tabs" role="tablist" aria-label="Package card sections">
      <button type="button" role="tab" aria-selected={activeTab === "available"} onClick={() => setActiveTab("available")}>Available cards</button>
      <button type="button" role="tab" aria-selected={activeTab === "purchased"} onClick={() => setActiveTab("purchased")}>Purchased cards <span>{purchasedCards.length}</span></button>
    </div>
    {error && <p className="package-card-marketplace__error" role="alert">{error}</p>}
    {loading ? <Loader variant="compact" label="Loading package cards..." /> : activeTab === "available" ? (
      offers.length ? <div className="package-card-marketplace__grid">{offers.map((offer) => <article className="package-card-marketplace__item" key={offer.slug}>
        {offer.image ? <img src={apiAssetUrl(offer.image)} alt={offer.name || "Blinq package"} loading="lazy" /> : <span aria-hidden="true">▰</span>}
        <div><b>{offer.name}</b><small>{offer.cardQuantity > 1 ? `${offer.cardQuantity} cards · ` : ""}₹{Number(offer.price).toLocaleString("en-IN")}</small></div>
        <button type="button" onClick={() => buy(offer)} disabled={Boolean(working)}>{working === offer.slug ? "Preparing…" : "Buy card"}</button>
      </article>)}</div> : !loadFailed ? <p className="package-card-marketplace__empty">No physical cards are currently available for this package.</p> : null
    ) : purchasedCards.length ? <div className="package-card-marketplace__grid">{purchasedCards.map((card) => <article className="package-card-marketplace__item" key={card.id}>
      {card.image ? <img src={apiAssetUrl(card.image)} alt={card.name || "Blinq card"} loading="lazy" /> : <span aria-hidden="true">▰</span>}
      <div><b>{card.name}</b><small>{card.variant ? `${card.variant} · ` : ""}Qty {card.quantity} · {card.orderNumber}</small></div>
      <span className="package-card-marketplace__paid">Purchased</span>
    </article>)}</div> : <p className="package-card-marketplace__empty">No purchased cards for this package yet.</p>}
  </section>;
}
