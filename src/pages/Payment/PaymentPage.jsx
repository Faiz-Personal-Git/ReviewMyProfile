import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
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
  const navigate = useNavigate();
  const location = useLocation();
  const isReactivation = new URLSearchParams(location.search).get("mode") === "renew";
  const productSlug = new URLSearchParams(location.search).get("product") || (isReactivation ? "google-review-card" : "");
  const beneficiaryUserId = new URLSearchParams(location.search).get("beneficiaryUserId") || "";
  const [plan, setPlan] = useState(null);
  const [product, setProduct] = useState(null);
  const [offers, setOffers] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!session?.accessToken) {
      navigate("/signin", { replace: true, state: { from: { pathname: `${location.pathname}${location.search}` } } });
      return;
    }
    let cancelled = false;
    apiRequest("/catalog")
      .then((result) => {
        if (!productSlug) {
          const available = (result?.data || []).flatMap((item) => (item.plans || [])
            .filter((itemPlan) => itemPlan.isActive && itemPlan.billingType === "recurring" && itemPlan.recurringPrice > 0)
            .map((itemPlan) => ({ ...item, selectedPlan: itemPlan })));
          if (!cancelled) setOffers(available);
          return;
        }
        const selectedProduct = result?.data?.find((item) => item.slug === productSlug);
        const monthlyPlan = selectedProduct?.plans?.find((item) => item.billingType === "recurring" && item.recurringPrice > 0);
        if (!selectedProduct || !monthlyPlan) throw new Error(`${productSlug === "social-media-card" ? "Social Media Card" : "Google Review Card"} subscription offer is not set up yet. Please try again later.`);
        if (!cancelled) { setProduct(selectedProduct); setPlan(monthlyPlan); }
      })
      .catch((requestError) => { if (!cancelled) setError(requestError.message); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [session, navigate, productSlug]);

  async function startCheckout() {
    setError("");
    setNotice("");
    setIsSubmitting(true);
    try {
      await loadRazorpay();
      const result = await apiRequest("/payments/razorpay/subscription", {
        method: "POST",
        token: session.accessToken,
        body: { planId: plan._id, ...(beneficiaryUserId ? { beneficiaryUserId } : {}) },
      });
      const checkout = new window.Razorpay({
        key: result.data.keyId,
        subscription_id: result.data.subscriptionId,
        name: "ReviewMyProfile",
        description: `${result.data.productName} · ₹${result.data.amount}/${plan.billingInterval === "yearly" ? "year" : "month"}`,
        image: "/favicon.ico",
        prefill: { name: result.data.customer.name, email: result.data.customer.email },
        theme: { color: "#16834a" },
        modal: { ondismiss: () => setIsSubmitting(false) },
        handler: async (response) => {
          try {
            const verified = await apiRequest("/payments/razorpay/verify-subscription", {
              method: "POST",
              token: session.accessToken,
              body: response,
            });
            if (verified?.data?.dashboardAccess) navigate("/dashboard", { replace: true });
            else setNotice(verified.message);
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

  return (
    <main className="payment-page">
      <section className="payment-card" aria-labelledby="payment-title">
        <p className="payment-eyebrow">Secure subscription checkout</p>
        <h1 id="payment-title">{!productSlug ? "Choose your card plan" : isReactivation ? `Reactivate your ${product?.name || "card"}` : `Your ${product?.name || "card"}`}</h1>
        <p className="payment-intro">{!productSlug ? "Choose the card type and subscription that fits you. You can purchase more than one card type on this account." : isReactivation ? "Start a new monthly subscription to restore your dashboard and card profile." : "Set up your subscription to unlock your dashboard, profile editing, and insights."}</p>
        {beneficiaryUserId && <p className="payment-message">This subscription will be assigned to your business team member.</p>}

        {error && <p className="payment-message payment-message--error" role="alert">{error}</p>}
        {notice && <p className="payment-message payment-message--success" role="status">{notice}</p>}

        {isLoading ? <p className="payment-loading">Loading your offers…</p> : !productSlug ? (
          <div className="payment-offers">{offers.length ? offers.map((offer) => <article className="payment-plan payment-plan--choice" key={offer.slug}><div><h2>{offer.selectedPlan.planName}</h2><p>{offer.description}</p><ul className="payment-features">{(offer.selectedPlan.features || []).slice(0, 4).map((feature) => <li key={feature}>{feature}</li>)}</ul></div><div className="payment-choice-action"><p className="payment-price">₹{offer.selectedPlan.recurringPrice}<span> / {offer.selectedPlan.billingInterval === "yearly" ? "year" : "month"}</span></p><button className="payment-submit" type="button" onClick={() => navigate(`/payment?product=${encodeURIComponent(offer.slug)}`)}>Choose plan →</button></div></article>) : <p className="payment-message payment-message--error">No subscription plans are available right now.</p>}</div>
        ) : plan ? (
          <>
            <div className="payment-plan">
              <div>
                <h2>{plan.planName}</h2>
                <p>{product?.description}</p>
              </div>
              <p className="payment-price">₹{plan.recurringPrice}<span> / {plan.billingInterval === "yearly" ? "year" : "month"}</span></p>
            </div>
            <ul className="payment-features">
              {(plan.features || []).map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
            <button className="payment-submit" type="button" onClick={startCheckout} disabled={isSubmitting || Boolean(notice)}>
              {isSubmitting ? "Opening secure checkout…" : notice ? "Subscription confirmed" : `${isReactivation ? "Reactivate" : "Subscribe"} for ₹${plan.recurringPrice}/${plan.billingInterval === "yearly" ? "year" : "month"}`}
            </button>
            <p className="payment-footnote">Recurring {plan.billingInterval || "monthly"} billing. You can review the subscription terms in Razorpay Checkout before authorizing payment.</p>
          </>
        ) : null}
        <p className="payment-back">Need to use a different account? <Link to="/signin">Sign in</Link></p>
      </section>
    </main>
  );
}
