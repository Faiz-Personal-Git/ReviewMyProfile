import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import { useCart } from "../../cart/useCart.js";
import "./CatalogProductActions.css";

export default function CatalogProductActions({ product }) {
  const { addItem } = useCart();
  const { session } = useAuth();
  const navigate = useNavigate();
  const [buying, setBuying] = useState(false);

  function addToCart() {
    addItem({
      slug: product.slug,
      id: product.id || product._id || product.slug,
      name: product.name,
      image: product.images?.[0] || product.image || "",
      price: product.price,
      variant: "",
      quantity: 1,
    });
    notifySuccess(`${product.name} added to your cart.`);
  }

  async function buyNow() {
    if (buying) return;
    setBuying(true);
    try {
      const created = await apiRequest("/catalog/purchase-intents", {
        method: "POST",
        body: {
          items: [{ productSlug: product.slug, variant: "", quantity: 1 }],
        },
      });
      const token = created.data.token;
      const purchaseQuery = `purchaseToken=${encodeURIComponent(token)}&autoCheckout=1`;
      if (session?.accessToken) {
        await apiRequest("/catalog/purchase-intents/claim", {
          method: "POST",
          token: session.accessToken,
          body: { token },
        });
        navigate(`/payment?${purchaseQuery}`);
      } else {
        navigate(`/signup?${purchaseQuery}`);
      }
    } catch (error) {
      notifyError(error.message || "Could not start checkout. Please try again.");
      setBuying(false);
    }
  }

  return (
    <div className="catalog-product-actions">
      <button type="button" className="catalog-product-actions__cart" onClick={addToCart}>
        Add to cart
      </button>
      <button type="button" className="catalog-product-actions__buy" onClick={buyNow} disabled={buying}>
        {buying ? "Opening…" : "Buy now"}
      </button>
    </div>
  );
}
