import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Receipt,
  Repeat,
  ShieldAlert,
} from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../common/notifications.js";
import Loader from "../common/Loader.jsx";
import { PageHeader, SecondaryButton, StatusPill, SummaryStatCard } from "./DashboardControls.jsx";
import DataTable from "./DataTable.jsx";

function formatMoney(amount, currency = "INR") {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));
  } catch {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  }
}

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusTone(status) {
  const s = String(status || "").toLowerCase();
  if (["active", "paid", "captured", "authenticated", "completed"].includes(s)) return "mint";
  if (["pending", "created", "partially_refunded"].includes(s)) return "butter";
  if (["cancelled", "failed", "expired", "halted"].includes(s)) return "peach";
  if (["refunded"].includes(s)) return "sky";
  return "neutral";
}

function prettyStatus(status) {
  return String(status || "unknown")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Reusable Plan Details & Billing History panel shared across Blinq sub-dashboards.
 */
export default function PlanDetailsPanel({
  productSlug = "social-media-card",
  fallbackProductName = "Social Media Card",
}) {
  const { session } = useAuth();
  const token = session?.accessToken;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const result = await apiRequest(
          `/payments/products/${encodeURIComponent(productSlug)}/plan`,
          { token }
        );
        if (!cancelled) setData(result?.data || null);
      } catch (requestError) {
        if (!cancelled && !requestError.notificationShown) {
          notifyError(requestError.message || "Could not load plan history.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, productSlug]);

  const plan = data?.currentPlan;
  const productName = data?.productName || fallbackProductName;
  const subscription = data?.currentSubscription;
  const billingInterval = plan?.billingInterval === "yearly" ? "year" : "month";
  const canCancel =
    ["active", "authenticated"].includes(subscription?.status) &&
    !subscription?.cancelAtPeriodEnd;
  const renewalDate = formatDate(
    subscription?.currentPeriodEnd || subscription?.nextBillingDate
  );

  async function handleCancelSubscription() {
    const confirmed = await confirmAction({
      heading: "Cancel subscription",
      title: `Cancel your ${productName} renewal?`,
      message: `Renewal will turn off at the end of your current billing period. Your dashboard stays active until ${renewalDate}.`,
      confirmLabel: "Confirm cancellation",
      cancelLabel: "Keep subscription",
      tone: "danger",
    });
    if (!confirmed) return;

    setCancelLoading(true);
    try {
      const encodedSlug = encodeURIComponent(productSlug);
      await apiRequest(`/payments/razorpay/subscriptions/${encodedSlug}/cancel`, {
        method: "POST",
        token,
      });
      const result = await apiRequest(`/payments/products/${encodedSlug}/plan`, {
        token,
      });
      setData(result?.data || null);
      notifySuccess("Subscription cancellation scheduled.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(
          requestError.message ||
            "Could not cancel this subscription. Please try again."
        );
      }
    } finally {
      setCancelLoading(false);
    }
  }

  if (loading) {
    return (
      <section className="flex flex-col gap-5">
        <PageHeader
          breadcrumbs={["Workspace", "Plan details"]}
          title="Plan details"
        />
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading your plan details" />
        </div>
      </section>
    );
  }

  const subscriptionHistory = Array.isArray(data?.subscriptionHistory)
    ? data.subscriptionHistory
    : [];
  const paymentHistory = Array.isArray(data?.paymentHistory)
    ? data.paymentHistory
    : [];

  const subColumns = [
    {
      key: "planName",
      label: "Plan",
      widthClass: "flex-[1.5] min-w-[180px]",
      render: (row) => (
        <div className="leading-tight">
          <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">
            {row.planName || "—"}
          </strong>
          <span className="mt-0.5 block text-[11.5px] text-[#7a7364]">
            {formatMoney(row.amount)} / {row.interval || "month"}
          </span>
        </div>
      ),
    },
    {
      key: "orderNumber",
      label: "Order",
      widthClass: "w-[155px] shrink-0",
      render: (row) => (
        <span className="font-mono text-[12px] font-medium text-[#4f4b42]">
          {row.orderNumber || "—"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      widthClass: "w-[130px] shrink-0",
      render: (row) => (
        <StatusPill tone={statusTone(row.status)}>
          {prettyStatus(row.status)}
        </StatusPill>
      ),
    },
    {
      key: "startDate",
      label: "Started",
      widthClass: "w-[120px] shrink-0",
      render: (row) => (
        <span className="text-[12.5px] font-medium text-[#5e584d]">
          {formatDate(row.startDate || row.createdAt)}
        </span>
      ),
    },
    {
      key: "nextBillingDate",
      label: "Next billing",
      widthClass: "w-[125px] shrink-0",
      align: "right",
      render: (row) => (
        <span className="text-[12.5px] font-medium text-[#5e584d]">
          {["active", "authenticated"].includes(row.status)
            ? formatDate(row.nextBillingDate)
            : "—"}
        </span>
      ),
    },
  ];

  const payColumns = [
    {
      key: "paidAt",
      label: "Date",
      widthClass: "w-[125px] shrink-0",
      render: (row) => (
        <span className="text-[12.5px] font-medium text-[#5e584d]">
          {formatDate(row.paidAt || row.createdAt)}
        </span>
      ),
    },
    {
      key: "amount",
      label: "Payment",
      widthClass: "flex-[1.2] min-w-[140px]",
      render: (row) => (
        <div className="leading-tight">
          <strong className="block text-[13.5px] font-extrabold text-[#1e1d1a] tabular-nums">
            {formatMoney(row.amount, row.currency)}
          </strong>
          <span className="mt-0.5 block font-mono text-[11px] text-[#7a7364]">
            {row.orderNumber || "—"}
          </span>
        </div>
      ),
    },
    {
      key: "transactionId",
      label: "Transaction",
      widthClass: "flex-[1.4] min-w-[160px]",
      render: (row) => (
        <span className="block truncate font-mono text-[12px] text-[#4f4b42]">
          {row.transactionId || "Authorization"}
        </span>
      ),
    },
    {
      key: "method",
      label: "Method",
      widthClass: "w-[115px] shrink-0",
      render: (row) => (
        <span className="text-[12.5px] font-medium text-[#4f4b42]">
          {row.method || "Razorpay"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      widthClass: "w-[125px] shrink-0",
      align: "right",
      render: (row) => (
        <StatusPill tone={statusTone(row.status)}>
          {prettyStatus(row.status)}
        </StatusPill>
      ),
    },
  ];

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Plan details"]}
        title="Plan details"
        actions={
          <StatusPill tone={statusTone(subscription?.status || "active")}>
            {prettyStatus(subscription?.status || "active")}
          </StatusPill>
        }
      />

      {/* Top KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryStatCard
          icon={CreditCard}
          label="Current price"
          value={formatMoney(plan?.price)}
          meta={`Billed per ${billingInterval}`}
          tone="mint"
        />
        <SummaryStatCard
          icon={Repeat}
          label="Next renewal"
          value={renewalDate}
          meta={subscription?.cancelAtPeriodEnd ? "Cancellation scheduled" : "Auto-renewal"}
          tone="butter"
        />
        <SummaryStatCard
          icon={Receipt}
          label="Subscriptions"
          value={subscriptionHistory.length}
          meta="History records"
          tone="sky"
        />
        <SummaryStatCard
          icon={CheckCircle2}
          label="Payments"
          value={paymentHistory.length}
          meta="Recorded events"
          tone="emerald"
        />
      </div>

      {/* Current Plan Spotlight Card */}
      <article className="bq-bento flex flex-col gap-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[20px] font-extrabold text-[#92400e]">
              ₹
            </span>
            <div>
              <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
                CURRENT PLAN
              </span>
              <h2 className="mt-0.5 text-[20px] font-extrabold tracking-[-0.02em] text-[#1e1d1a]">
                {plan?.name || `${productName} Monthly`}
              </h2>
              <p className="text-[12.5px] text-[#6f6a5f]">
                Dashboard access and {productName} public profile
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <strong className="text-[28px] font-extrabold leading-none text-[#1e1d1a] tabular-nums">
              {formatMoney(plan?.price)}
            </strong>
            <span className="ml-1 text-[13px] font-medium text-[#7a7364]">
              / {billingInterval}
            </span>
          </div>
        </div>

        {Array.isArray(plan?.features) && plan.features.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {plan.features.map((feature, idx) => (
              <span
                key={`${feature}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf7f0] px-3 py-1.5 text-[12px] font-semibold text-[#047857]"
              >
                <CheckCircle2 size={13} />
                {feature}
              </span>
            ))}
          </div>
        )}

        {subscription?.cancelAtPeriodEnd ? (
          <div className="flex items-center gap-3 rounded-2xl border border-[#f2e2b6] bg-[#fef8e7] px-4 py-3 text-[13px] font-medium text-[#92400e]">
            <ShieldAlert size={18} className="shrink-0" />
            <span>
              <strong>Cancellation scheduled.</strong> Your access stays active until{" "}
              {renewalDate}. No further renewal will be charged.
            </span>
          </div>
        ) : (
          canCancel && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ece4d2] pt-4">
              <span className="max-w-[540px] text-[12.5px] text-[#6f6a5f]">
                Cancel renewal whenever you need. Your access stays active through
                the end of the current billing period.
              </span>
              <SecondaryButton
                onClick={handleCancelSubscription}
                disabled={cancelLoading}
                className="border-[#e8c4bd] bg-[#fdf6f5] text-[#a63d2d] hover:border-[#dca79d] hover:bg-[#faeae6]"
              >
                {cancelLoading ? (
                  <Loader variant="button" label="Scheduling…" />
                ) : (
                  "Cancel subscription"
                )}
              </SecondaryButton>
            </div>
          )
        )}
      </article>

      {/* Reusable DataTables for History */}
      <DataTable
        eyebrow="BILLING"
        title="Subscription history"
        columns={subColumns}
        rows={subscriptionHistory}
        getRowId={(r) => r.id || `${r.orderNumber}-${r.startDate}`}
        selectable={false}
        initialPageSize={5}
        itemLabel="records"
        emptyState={
          <p className="text-[13px] font-medium text-[#7e7769]">
            No subscription history found.
          </p>
        }
      />

      <DataTable
        eyebrow="PAYMENTS"
        title="Payment history"
        columns={payColumns}
        rows={paymentHistory}
        getRowId={(r) => r.id || `${r.transactionId}-${r.paidAt}`}
        selectable={false}
        initialPageSize={5}
        itemLabel="records"
        emptyState={
          <p className="text-[13px] font-medium text-[#7e7769]">
            No payments recorded yet.
          </p>
        }
      />
    </section>
  );
}
