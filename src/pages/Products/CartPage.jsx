import { confirmAction, useNotificationMessage } from '../../common/notifications.js';
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { useCart } from "../../cart/useCart.js";
import "./CartPage.css";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function CartPage() {
  const { items, count, updateQuantity, removeItem } = useCart();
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

  return <main className="blinq-cart"><div className="blinq-cart__wrap">
    <Link to="/products" className="blinq-cart__back"><ArrowLeft size={15} /> Continue shopping</Link>
    <header><p className="blinq-cart__eyebrow">BLINQ SHOP</p><h1>Your cart</h1><p>{count} {count === 1 ? "item" : "items"} ready for checkout.</p></header>
    {error && <p className="blinq-cart__error" role="alert">{error}</p>}
    {!items.length ? <section className="blinq-cart__empty"><span>▰</span><h2>Your cart is empty</h2><p>Explore Blinq cards and safety tags to get started.</p><Link to="/products">Shop cards</Link></section> : <div className="blinq-cart__layout">
      <section className="blinq-cart__items" aria-label="Cart items">{items.map((item) => <article className="blinq-cart__item" key={item.key}>
        <img src={item.image} alt="" />
        <div className="blinq-cart__item-info"><h2>{item.name}</h2>{item.variant && <p>Option: {item.variant}</p>}<b>{money(item.price)}</b></div>
        <div className="blinq-cart__item-actions"><div className="blinq-cart__quantity"><button type="button" aria-label={`Decrease quantity of ${item.name}`} disabled={item.quantity <= 1} onClick={() => updateQuantity(item.key, item.quantity - 1)}><Minus size={13} /></button><span>{item.quantity}</span><button type="button" aria-label={`Increase quantity of ${item.name}`} disabled={item.quantity >= 99} onClick={() => updateQuantity(item.key, item.quantity + 1)}><Plus size={13} /></button></div><b>{money(item.price * item.quantity)}</b><button type="button" className="blinq-cart__remove" onClick={() => confirmRemove(item)}><Trash2 size={14} /> Remove</button></div>
      </article>)}</section>
      <aside className="blinq-cart__summary"><h2>Order summary</h2><div><span>Subtotal · {count} items</span><b>{money(estimate)}</b></div><p>Final prices are confirmed securely at checkout.</p><button type="button" onClick={checkout} disabled={working}>{working ? "Preparing checkout…" : "Continue to checkout"}<span>→</span></button><small>Secure payment · Shipping details collected after signup</small></aside>
    </div>}
  </div></main>;
}
