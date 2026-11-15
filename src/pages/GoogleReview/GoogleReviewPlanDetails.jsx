import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";

function formatMoney(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount || 0);
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

function StatusPill({ status }) {
  const label = status?.replaceAll("_", " ") || "unknown";
  return <span className={`gr-history-status gr-history-status--${label.replaceAll(" ", "-")}`}>{label}</span>;
}

export default function GoogleReviewPlanDetails({ productSlug = "google-review-card", fallbackProductName = "Google Review Card" }) {
  const { session } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiRequest(`/payments/products/${encodeURIComponent(productSlug)}/plan`, { token: session?.accessToken })
      .then((result) => { if (!cancelled) setData(result.data); })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || "Could not load plan history."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [session?.accessToken, productSlug]);

  async function confirmCancellation() {
    setCancelLoading(true);
    setCancelError("");
    try {
      const cancelPath = `/payments/razorpay/subscriptions/${encodeURIComponent(productSlug)}/cancel`;
      const planPath = `/payments/products/${encodeURIComponent(productSlug)}/plan`;
      await apiRequest(cancelPath, { method: "POST", token: session?.accessToken });
      const result = await apiRequest(planPath, { token: session?.accessToken });
      setData(result.data);
      setShowCancelDialog(false);
    } catch (requestError) {
      setCancelError(requestError.message || "Could not cancel this subscription. Please try again.");
    } finally {
      setCancelLoading(false);
    }
  }

  if (loading) return <div className="gr-plan-loading">Loading plan details…</div>;
  if (error) return <p className="gr-alert gr-alert--error">{error}</p>;
  const plan = data?.currentPlan;
  const productName = data?.productName || fallbackProductName;
  const subscription = data?.currentSubscription;
  const billingInterval = plan?.billingInterval === "yearly" ? "year" : "month";
  const canCancel = ["active", "authenticated"].includes(subscription?.status) && !subscription?.cancelAtPeriodEnd;

  return <div className="gr-plan-page">
    <div className="gr-panel-heading gr-analytics-heading"><div><p className="gr-eyebrow">BILLING</p><h2>Plan details</h2><p>Review your {productName} plan and billing history.</p></div></div>
    <section className="gr-panel gr-current-plan">
      <div className="gr-current-plan__main"><span className="gr-plan-icon">₹</span><div><p className="gr-eyebrow">CURRENT PLAN</p><h3>{plan?.name || `${productName} Monthly`}</h3><p>Dashboard access and {productName} profile</p></div></div>
      <div className="gr-current-plan__price"><b>{formatMoney(plan?.price)}</b><span>/ {billingInterval}</span></div>
      <div className="gr-plan-features">{(plan?.features || []).map((feature) => <span key={feature}>✓ {feature}</span>)}</div>
      {subscription?.cancelAtPeriodEnd ? <div className="gr-cancel-notice" role="status"><b>Cancellation scheduled</b><span>Your access remains active until {formatDate(subscription.currentPeriodEnd || subscription.nextBillingDate)}. No further renewal will be charged.</span></div> : canCancel ? <div className="gr-cancel-action"><span>Cancel renewal whenever you need. Your access stays active through the current billing period.</span><button type="button" onClick={() => { setCancelError(""); setShowCancelDialog(true); }}>Cancel subscription</button></div> : null}
    </section>

    <section className="gr-panel gr-history-panel"><div className="gr-panel-heading"><div><h3>Subscription history</h3><p>Status and dates for your subscriptions</p></div><span className="gr-history-count">{data?.subscriptionHistory?.length || 0} records</span></div>
      {data?.subscriptionHistory?.length ? <div className="gr-table-scroll"><table className="gr-history-table"><thead><tr><th>Plan</th><th>Order</th><th>Status</th><th>Started</th><th>Next billing</th></tr></thead><tbody>{data.subscriptionHistory.map((item) => <tr key={item.id}><td><b>{item.planName}</b><small>{formatMoney(item.amount)} / {item.interval}</small></td><td>{item.orderNumber}</td><td><StatusPill status={item.status} /></td><td>{formatDate(item.startDate || item.createdAt)}</td><td>{item.status === "active" || item.status === "authenticated" ? formatDate(item.nextBillingDate) : "—"}</td></tr>)}</tbody></table></div> : <p className="gr-history-empty">No subscription history found.</p>}
    </section>

    <section className="gr-panel gr-history-panel"><div className="gr-panel-heading"><div><h3>Payment history</h3><p>Payments and billing events recorded for this product</p></div><span className="gr-history-count">{data?.paymentHistory?.length || 0} records</span></div>
      {data?.paymentHistory?.length ? <div className="gr-table-scroll"><table className="gr-history-table"><thead><tr><th>Date</th><th>Payment</th><th>Transaction</th><th>Method</th><th>Status</th></tr></thead><tbody>{data.paymentHistory.map((item) => <tr key={item.id}><td>{formatDate(item.paidAt || item.createdAt)}</td><td><b>{formatMoney(item.amount, item.currency)}</b><small>{item.orderNumber}</small></td><td>{item.transactionId || "Authorization"}</td><td>{item.method || "Razorpay"}</td><td><StatusPill status={item.status} /></td></tr>)}</tbody></table></div> : <p className="gr-history-empty">No payments recorded yet.</p>}
    </section>
    {showCancelDialog && <div className="gr-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !cancelLoading) setShowCancelDialog(false); }}>
      <section className="gr-cancel-dialog" role="dialog" aria-modal="true" aria-labelledby="gr-cancel-title">
        <span className="gr-cancel-dialog__icon" aria-hidden="true">↻</span>
        <h3 id="gr-cancel-title">Cancel your subscription?</h3>
        <p>We’ll turn off renewal at the end of your current billing period. You can keep using your {productName} dashboard until {formatDate(subscription?.currentPeriodEnd || subscription?.nextBillingDate)}.</p>
        {cancelError && <p className="gr-alert gr-alert--error" role="alert">{cancelError}</p>}
        <div className="gr-cancel-dialog__actions"><button type="button" className="gr-cancel-dialog__keep" disabled={cancelLoading} onClick={() => setShowCancelDialog(false)}>Keep subscription</button><button type="button" className="gr-cancel-dialog__confirm" disabled={cancelLoading} onClick={confirmCancellation}>{cancelLoading ? "Scheduling…" : "Confirm cancellation"}</button></div>
      </section>
    </div>}
  </div>;
}
