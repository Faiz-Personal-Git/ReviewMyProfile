import { useNotificationMessage } from '../../common/notifications.js';
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import { useAuth } from "../../auth/AuthContext.jsx";
import { useCart } from "../../cart/useCart.js";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import "./PaymentPage.css";

const CHECKOUT_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = CHECKOUT_SCRIPT;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error("Could not load Razorpay Checkout. Check your connection and try again."));
    document.body.appendChild(script);
  });
}

export default function PaymentPage() {
  const { session } = useAuth();
  const { clearCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const isReactivation = new URLSearchParams(location.search).get("mode") === "renew";
  const purchaseToken = new URLSearchParams(location.search).get("purchaseToken") || "";
  const autoCheckout = new URLSearchParams(location.search).get("autoCheckout") === "1";
  const isCartCheckout = new URLSearchParams(location.search).get("source") === "cart";
  const productSlug = new URLSearchParams(location.search).get("product") || (isReactivation ? "google-review-card" : "");
  const selectedPlanId = new URLSearchParams(location.search).get("plan") || "";
  const beneficiaryUserId = new URLSearchParams(location.search).get("beneficiaryUserId") || "";
  const [plan, setPlan] = useState(null);
  const [product, setProduct] = useState(null);
  const [offers, setOffers] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [couponEligible, setCouponEligible] = useState(false);
  const [couponEditable, setCouponEditable] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [subtotal, setSubtotal] = useState(0);
  const [couponBusy, setCouponBusy] = useState(false);
  const [error, setError] = useNotificationMessage('error');
  const [notice, setNotice] = useNotificationMessage('success');
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const autoCheckoutStarted = useRef(false);
  const hasLineItems = cartItems.length > 0;
  const checkoutSubtotal = subtotal || (hasLineItems ? cartItems.reduce((sum, item) => sum + Number(item.product?.price || item.plan?.setupPrice || 0) * Number(item.quantity || 1), 0) : Number(plan?.setupPrice || 0));
  const checkoutTotal = Math.max(0, checkoutSubtotal - Number(appliedCoupon?.discountAmount || 0));

  useEffect(() => {
    if (!session?.accessToken) {
      navigate(purchaseToken ? `/signup?purchaseToken=${encodeURIComponent(purchaseToken)}${isCartCheckout ? "&source=cart" : ""}${autoCheckout ? "&autoCheckout=1" : ""}` : "/signin", { replace: true, state: { from: { pathname: `${location.pathname}${location.search}` } } });
      return;
    }
    let cancelled = false;
    const catalogRequest = purchaseToken
      ? apiRequest(`/catalog/purchase-intents/${encodeURIComponent(purchaseToken)}`, { token: session.accessToken })
      : apiRequest("/catalog");
    catalogRequest
      .then((result) => {
        if (purchaseToken) {
          if (result?.data?.status === "completed") {
            if (isCartCheckout) clearCart();
            navigate("/dashboard", { replace: true });
            return;
          }
          if (!result?.data?.product) throw new Error("This purchase session is incomplete or expired.");
          const checkoutPlan = result.data.plan || { planName: result.data.product.name, billingType: "one_time", setupPrice: result.data.product.price, features: result.data.product.features || [] };
          if (!cancelled) {
            setProduct(result.data.product);
            setPlan(checkoutPlan);
            setCartItems((result.data.items || []).map((item) => ({ ...item, product: item.product || result.data.product, plan: item.plan || { planName: item.product?.name || result.data.product.name, billingType: "one_time", setupPrice: item.product?.price || result.data.product.price } })));
            setCouponEligible(Boolean(result.data.couponEligible));
            setCouponEditable(result.data.status === "pending");
            setSubtotal(Number(result.data.subtotal || result.data.totalAmount || 0));
            if (result.data.coupon) {
              setAppliedCoupon(result.data.coupon);
              setCouponCode(result.data.coupon.code || "");
            }
          }
          return;
        }
        if (!productSlug) {
          const available = (result?.data || []).flatMap((item) => (item.plans || [])
            .filter((itemPlan) => itemPlan.isActive && itemPlan.billingType === "recurring" && itemPlan.recurringPrice > 0)
            .map((itemPlan) => ({ ...item, selectedPlan: itemPlan })));
          if (!cancelled) setOffers(available);
          return;
        }
        const selectedProduct = result?.data?.find((item) => item.slug === productSlug);
        const selectedPlan = selectedProduct?.plans?.find((item) => item._id === selectedPlanId) || selectedProduct?.plans?.find((item) => item.isActive && item.billingType === "recurring" && item.recurringPrice > 0);
        if (!selectedProduct || !selectedPlan || selectedPlan.billingType !== "recurring") throw new Error(`${selectedProduct?.name || "This product"} subscription offer is not set up yet. Please try again later.`);
        if (!cancelled) { setProduct(selectedProduct); setPlan(selectedPlan); }
      })
      .catch((requestError) => { if (!cancelled) setError(requestError.message); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [session, navigate, productSlug, selectedPlanId, purchaseToken, isCartCheckout, clearCart, location.pathname, location.search]);

  async function applyCoupon() {
    const code = couponCode.trim();
    if (!code || !purchaseToken || !couponEligible) return;
    setCouponBusy(true);
    try {
      const result = await apiRequest(`/coupons/purchase-intents/${encodeURIComponent(purchaseToken)}/apply`, {
        method: "POST", token: session.accessToken, body: { code },
      });
      setSubtotal(Number(result.data.subtotal || 0));
      setAppliedCoupon({ code: result.data.code, discountAmount: Number(result.data.discountAmount || 0) });
      setCouponCode(result.data.code || code.toUpperCase());
      notifySuccess(`Coupon applied. You save ₹${Number(result.data.discountAmount || 0).toLocaleString("en-IN")}.`);
    } catch (couponError) { notifyError(couponError.message || "This coupon could not be applied."); }
    finally { setCouponBusy(false); }
  }

  async function removeAppliedCoupon() {
    if (!purchaseToken || !couponEligible) return;
    setCouponBusy(true);
    try {
      await apiRequest(`/coupons/purchase-intents/${encodeURIComponent(purchaseToken)}/apply`, { method: "DELETE", token: session.accessToken });
      setAppliedCoupon(null);
      setCouponCode("");
      notifySuccess("Coupon removed.");
    } catch (couponError) { notifyError(couponError.message || "Coupon could not be removed."); }
    finally { setCouponBusy(false); }
  }

  async function startCheckout() {
    setError("");
    setNotice("");
    setIsSubmitting(true);
    try {
      await loadRazorpay();
      const recurring = plan.billingType === "recurring";
      const result = await apiRequest(recurring ? "/payments/razorpay/subscription" : "/payments/razorpay/purchase-intent", {
        method: "POST",
        token: session.accessToken,
        body: purchaseToken ? { purchaseToken } : { planId: plan._id, ...(beneficiaryUserId ? { beneficiaryUserId } : {}) },
      });
      const checkout = new window.Razorpay({
        key: result.data.keyId,
        ...(recurring ? { subscription_id: result.data.subscriptionId } : { order_id: result.data.orderId, amount: result.data.amount, currency: result.data.currency }),
        name: "Blinq",
        description: `${cartItems.length ? `${cartItems.length} cart items` : result.data.productName} · ₹${recurring ? result.data.amount : Number(result.data.amount) / 100}${recurring ? `/${plan.billingInterval === "yearly" ? "year" : "month"}` : ""}`,
        image: "/favicon.ico",
        prefill: { name: result.data.customer.name, email: result.data.customer.email },
        theme: { color: "#202B27" },
        modal: { ondismiss: () => setIsSubmitting(false) },
        handler: async (response) => {
          try {
            const verified = await apiRequest(recurring ? "/payments/razorpay/verify-subscription" : "/payments/razorpay/verify-purchase-intent", {
              method: "POST",
              token: session.accessToken,
              body: purchaseToken ? { ...response, purchaseToken } : response,
            });
            if (verified?.data?.dashboardAccess || !recurring) { if (isCartCheckout && !recurring) clearCart(); navigate("/dashboard", { replace: true }); }
            else { setNotice(verified.message); setPaymentConfirmed(true); }
          } catch (verificationError) {
            setError(verificationError.message || "Payment was received, but subscription confirmation failed. Contact support with your payment ID.");
          } finally {
            setIsSubmitting(false);
          }
        },
      });
      checkout.on("payment.failed", (response) => {
        setError(response.error?.description || "Payment could not be completed. Please try again.");
        setIsSubmitting(false);
      });
      checkout.open();
    } catch (requestError) {
      setError(requestError.message || "Could not start checkout. Please try again.");
      setIsSubmitting(false);
    }
  }

  useEffect(() => {
    if (!autoCheckout || isLoading || !plan || !session?.accessToken || (couponEligible && plan.billingType !== "recurring") || autoCheckoutStarted.current) return;
    autoCheckoutStarted.current = true;
    startCheckout();
  }, [autoCheckout, isLoading, plan, session?.accessToken]);

  return (
    <main className="payment-page">
      <SEO
        title="Checkout & Payment"
        description="Complete your Blinq smart NFC card or digital profile plan order securely."
        path="/payment"
        robots="noindex, nofollow"
      />
      <section className="payment-card" aria-labelledby="payment-title">
        <p className="payment-eyebrow">Secure Blinq checkout</p>
        <h1 id="payment-title">{isCartCheckout ? "Review your cart" : purchaseToken ? product?.name || "Your Blinq purchase" : !productSlug ? "Choose your card plan" : isReactivation ? `Reactivate your ${product?.name || "card"}` : `Your ${product?.name || "card"}`}</h1>
        <p className="payment-intro">{isCartCheckout ? "Confirm the physical cards in your order before secure payment." : purchaseToken ? "Review your selected Blinq package and complete secure payment." : !productSlug ? "Choose the card type and subscription that fits you. You can purchase more than one card type on this account." : isReactivation ? "Start a new monthly subscription to restore your dashboard and card profile." : "Set up your subscription to unlock your dashboard, profile editing, and insights."}</p>
        {beneficiaryUserId && <p className="payment-message">This subscription will be assigned to your business team member.</p>}

        {error && <p className="payment-message payment-message--error" role="alert">{error}</p>}
        {notice && <p className="payment-message payment-message--success" role="status">{notice}</p>}

        {isLoading ? <Loader variant="compact" label="Loading your offers..." /> : !productSlug && !purchaseToken ? (
          <div className="payment-offers">{offers.length ? offers.map((offer) => <article className="payment-plan payment-plan--choice" key={offer.slug}><div><h2>{offer.selectedPlan.planName}</h2><p>{offer.description}</p><ul className="payment-features">{(offer.selectedPlan.features || []).slice(0, 4).map((feature) => <li key={feature}>{feature}</li>)}</ul></div><div className="payment-choice-action"><p className="payment-price">₹{offer.selectedPlan.recurringPrice}<span> / {offer.selectedPlan.billingInterval === "yearly" ? "year" : "month"}</span></p><button className="payment-submit" type="button" onClick={() => navigate(`/payment?product=${encodeURIComponent(offer.slug)}`)}>Choose plan →</button></div></article>) : <p className="payment-message payment-message--error">No subscription plans are available right now.</p>}</div>
        ) : plan ? (
          <>
            <div className="payment-plan">
              <div>
                <h2>{hasLineItems ? (isCartCheckout ? "Physical card order" : "Your card order") : plan.planName}</h2>
                <p>{hasLineItems ? `${cartItems.length} item${cartItems.length === 1 ? "" : "s"} · shipping details can be saved in your Master Dashboard.` : product?.description}</p>
              </div>
              <p className="payment-price">{appliedCoupon && <del>₹{checkoutSubtotal.toLocaleString("en-IN")}</del>} ₹{couponEligible ? checkoutTotal.toLocaleString("en-IN") : hasLineItems ? checkoutTotal.toLocaleString("en-IN") : plan.billingType === "recurring" ? plan.recurringPrice : plan.setupPrice}<span>{hasLineItems || couponEligible ? " · one time" : plan.billingType === "recurring" ? ` / ${plan.billingInterval === "yearly" ? "year" : "month"}` : " · one time"}</span></p>
            </div>
            {hasLineItems && <ul className="payment-features payment-cart-lines">{cartItems.map((item, index) => <li key={`${item.product?.slug || index}-${item.variant || ""}`}>{item.product?.name || "Blinq card"}{item.variant ? ` · ${item.variant}` : ""} × {item.quantity} <b>₹{(Number(item.product?.price || item.plan?.setupPrice || 0) * Number(item.quantity || 1)).toLocaleString("en-IN")}</b></li>)}</ul>}
            {couponEligible && couponEditable && <section className="payment-coupon" aria-label="Apply a coupon">
              <label htmlFor="checkout-coupon-code">Coupon code</label>
              <div className="payment-coupon__control"><input id="checkout-coupon-code" value={couponCode} onChange={(event) => setCouponCode(event.target.value.toUpperCase())} placeholder="Enter coupon code" maxLength={32} disabled={couponBusy || Boolean(appliedCoupon)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); appliedCoupon ? removeAppliedCoupon() : applyCoupon(); } }} />
                {appliedCoupon ? <button type="button" onClick={removeAppliedCoupon} disabled={couponBusy}>Remove</button> : <button type="button" onClick={applyCoupon} disabled={couponBusy || !couponCode.trim()}>{couponBusy ? "Checking…" : "Apply"}</button>}
              </div>
              {appliedCoupon && <p><strong>{appliedCoupon.code}</strong> applied · You save ₹{Number(appliedCoupon.discountAmount || 0).toLocaleString("en-IN")}</p>}
            </section>}
            {couponEligible && !couponEditable && appliedCoupon && <p className="payment-coupon__locked"><strong>{appliedCoupon.code}</strong> is applied to this checkout · You save ₹{Number(appliedCoupon.discountAmount || 0).toLocaleString("en-IN")}</p>}
            {couponEligible && <div className="payment-total-breakdown"><div><span>Subtotal</span><b>₹{checkoutSubtotal.toLocaleString("en-IN")}</b></div>{Number(appliedCoupon?.discountAmount || 0) > 0 && <div className="payment-total-breakdown__discount"><span>Coupon · {appliedCoupon.code}</span><b>− ₹{Number(appliedCoupon.discountAmount).toLocaleString("en-IN")}</b></div>}<div className="payment-total-breakdown__total"><span>Total</span><b>₹{checkoutTotal.toLocaleString("en-IN")}</b></div></div>}
            <ul className="payment-features">
              {(plan.features || []).map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
            <button className="payment-submit" type="button" onClick={startCheckout} disabled={isSubmitting || paymentConfirmed}>
              {isSubmitting ? "Opening secure checkout…" : paymentConfirmed ? "Payment confirmed" : plan.billingType === "recurring" ? `${isReactivation ? "Reactivate" : "Subscribe"} for ₹${plan.recurringPrice}/${plan.billingInterval === "yearly" ? "year" : "month"}` : `Pay ₹${(couponEligible || hasLineItems ? checkoutTotal : Number(plan.setupPrice)).toLocaleString("en-IN")} securely`}
            </button>
            <p className="payment-footnote">{plan.billingType === "recurring" ? `Recurring ${plan.billingInterval || "monthly"} billing. You can review the subscription terms in Razorpay Checkout before authorizing payment.` : "One time card payment. Your order is confirmed only after Blinq verifies the captured payment with Razorpay."}</p>
          </>
        ) : null}
        <p className="payment-back">Need to use a different account? <Link to="/signin">Sign in</Link></p>
      </section>
    </main>
  );
}
