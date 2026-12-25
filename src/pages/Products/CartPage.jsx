import { confirmAction, useNotificationMessage } from '../../common/notifications.js';
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { notifySuccess } from "../../common/notifications.js";
import { useCatalogProducts } from "../../common/useCatalogProducts.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import { useCart } from "../../cart/useCart.js";
import "./CartPage.css";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function CartPage() {
  const { items, count, addItem, updateQuantity, removeItem } = useCart();
  const { products: catalogProducts, loading: productsLoading, failed: productsFailed } = useCatalogProducts();
  const { session } = useAuth();
  const navigate = useNavigate();
  const [working, setWorking] = useState(false);
  const [error, setError] = useNotificationMessage('error');
  const estimate = items.reduce((total, item) => total + Number(item.price || 0) * item.quantity, 0);

  async function checkout() {
    setWorking(true); setError("");
    try {
      const result = await apiRequest("/catalog/purchase-intents", { method: "POST", body: { items: items.map(({ slug, variant, quantity }) => ({ productSlug: slug, variant, quantity })) } });
      const token = result.data.token;
      if (session?.accessToken) {
        await apiRequest("/catalog/purchase-intents/claim", { method: "POST", token: session.accessToken, body: { token } });
        navigate(`/payment?purchaseToken=${encodeURIComponent(token)}&source=cart`);
      } else navigate(`/signup?purchaseToken=${encodeURIComponent(token)}&source=cart`);
    } catch (requestError) { setError(requestError.message || "Could not start checkout. Please try again."); }
    finally { setWorking(false); }
  }

  async function confirmRemove(item) {
    const accepted = await confirmAction({
      title: "Remove this card from your cart?",
      message: `${item.name} will be removed from this order.`,
      confirmLabel: "Remove item",
      tone: "danger"
    });
    if (accepted) removeItem(item.key);
  }

  function addRecommendedProduct(product) {
    addItem({
      slug: product.slug,
      id: product.id || product.slug,
      name: product.name,
      image: product.images?.[0] || product.image || "",
      price: product.price,
      variant: "",
      quantity: 1,
    });
    notifySuccess(`${product.name} added to your cart.`);
  }

  return <main className="blinq-cart">
    <SEO
      title="Your Cart"
      description="Review your selected Blinq smart NFC cards, review standees, and safety tags before checkout."
      path="/cart"
      robots="noindex, nofollow"
    />
    <div className="blinq-cart__wrap">
    <Link to="/products" className="blinq-cart__back"><ArrowLeft size={15} /> Continue shopping</Link>
    <header><p className="blinq-cart__eyebrow">BLINQ SHOP</p><h1>Your cart</h1><p>{count} {count === 1 ? "item" : "items"} ready for checkout.</p></header>
    {error && <p className="blinq-cart__error" role="alert">{error}</p>}
    {!items.length ? <section className="blinq-cart__empty"><span>▰</span><h2>Your cart is empty</h2><p>Explore Blinq cards and safety tags to get started.</p></section> : <div className="blinq-cart__layout">
      <section className="blinq-cart__items" aria-label="Cart items">{items.map((item) => <article className="blinq-cart__item" key={item.key}>
        <img src={item.image} alt={item.name || "Cart product"} />
        <div className="blinq-cart__item-info"><h2>{item.name}</h2>{item.variant && <p>Option: {item.variant}</p>}<b>{money(item.price)}</b></div>
        <div className="blinq-cart__item-actions"><div className="blinq-cart__quantity"><button type="button" aria-label={`Decrease quantity of ${item.name}`} disabled={item.quantity <= 1} onClick={() => updateQuantity(item.key, item.quantity - 1)}><Minus size={13} /></button><span>{item.quantity}</span><button type="button" aria-label={`Increase quantity of ${item.name}`} disabled={item.quantity >= 99} onClick={() => updateQuantity(item.key, item.quantity + 1)}><Plus size={13} /></button></div><b>{money(item.price * item.quantity)}</b><button type="button" className="blinq-cart__remove" onClick={() => confirmRemove(item)}><Trash2 size={14} /> Remove</button></div>
      </article>)}</section>
      <aside className="blinq-cart__summary"><h2>Order summary</h2><div><span>Subtotal · {count} items</span><b>{money(estimate)}</b></div><p>Final prices are confirmed securely at checkout.</p><button type="button" onClick={checkout} disabled={working}>{working ? "Preparing checkout…" : "Continue to checkout"}<span>→</span></button><small>Secure payment · Shipping details collected after signup</small></aside>
    </div>}
    <section className="blinq-cart__catalogue" aria-labelledby="cart-catalogue-title">
      <div className="blinq-cart__catalogue-header"><div><p className="blinq-cart__eyebrow">THE BLINQ STORE</p><h2 id="cart-catalogue-title">Pick Your NFC &amp; QR Products</h2><p>Business cards, review cards and smart safety tags.</p></div><span>{catalogProducts.length} PRODUCTS</span></div>
      {productsLoading ? <Loader variant="compact" label="Loading products" /> : productsFailed ? <p className="blinq-cart__catalogue-empty">Products could not be loaded. Please refresh the page to try again.</p> : catalogProducts.length ? <div className="blinq-cart__product-grid">{catalogProducts.map((product) => {
        const originalPrice = Number(product.originalPrice || 0);
        const discount = originalPrice > Number(product.price) ? Math.round(((originalPrice - Number(product.price)) / originalPrice) * 100) : 0;
        return <article className="blinq-cart__product" key={product._id || product.slug}>
          <Link className="blinq-cart__product-image" to={`/products/${encodeURIComponent(product.slug)}`} aria-label={`View ${product.name}`}><img src={product.images?.[0] || product.image} alt={`${product.name} by Blinq`} loading="lazy" decoding="async" />{discount > 0 && <span className="blinq-cart__discount">SAVE {discount}%</span>}</Link>
          <div className="blinq-cart__product-info"><h3><Link to={`/products/${encodeURIComponent(product.slug)}`}>{product.name}</Link></h3><div className="blinq-cart__product-price"><strong>{money(product.price)}</strong>{originalPrice > Number(product.price) && <del>{money(originalPrice)}</del>}</div>{Number(product.saving) > 0 && <p className="blinq-cart__saving">Save {money(product.saving)}</p>}<button type="button" onClick={() => addRecommendedProduct(product)}><ShoppingBag size={14} /> Add to cart</button></div>
        </article>;
      })}</div> : <p className="blinq-cart__catalogue-empty">No products are available right now.</p>}
    </section>
  </div></main>;
}
