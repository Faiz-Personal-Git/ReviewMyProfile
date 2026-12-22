import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgePercent,
  CalendarClock,
  Check,
  Copy,
  Download,
  Layers,
  Pencil,
  PlayCircle,
  Plus,
  RefreshCw,
  Search,
  TicketPercent,
  Trash2,
  X,
} from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import {
  DataTable,
  FilterToolbar,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
  formatINR,
  useDashboardNav,
} from "../../../components/dashboard-shell/index.js";

const emptyForm = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  maxDiscountAmount: "",
  applicability: "all_products",
  productIds: [],
  minimumOrderAmount: "0",
  startsAt: "",
  expiresAt: "",
  usageLimit: "0",
  perUserLimit: "0",
  isActive: true,
};

const asLocalDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

function getCouponState(coupon, nowTs) {
  if (coupon.isActive === false) return "paused";
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < nowTs) {
    return "expired";
  }
  if (coupon.startsAt && new Date(coupon.startsAt).getTime() > nowTs) {
    return "scheduled";
  }
  return "active";
}

const STATE_META = {
  active: { label: "Active", tone: "mint" },
  scheduled: { label: "Scheduled", tone: "butter" },
  expired: { label: "Expired", tone: "peach" },
  paused: { label: "Paused", tone: "neutral" },
};

const inputClass =
  "w-full rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

const selectFilterClass =
  "h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none transition focus:border-[#eab308]";

export default function CouponsManagement() {
  const { session } = useAuth();
  const { navigateTab } = useDashboardNav();

  const [coupons, setCoupons] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [nowTs, setNowTs] = useState(() => Date.now());

  // Filters
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showArchived, setShowArchived] = useState(true);

  // Modal state
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const fetchAll = useCallback(async () => {
    const [couponResponse, productResponse] = await Promise.all([
      apiRequest("/admin/coupons", { token: session.accessToken }),
      apiRequest("/admin/products", { token: session.accessToken }),
    ]);
    return {
      coupons: couponResponse.data || [],
      products: (productResponse.data || []).filter((item) => item.productType),
    };
  }, [session.accessToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchAll();
        if (!cancelled) {
          setCoupons(data.coupons);
          setProducts(data.products);
          setNowTs(Date.now());
        }
      } catch (error) {
        if (!cancelled && !error.notificationShown) {
          notifyError(error.message || "Coupons could not be loaded.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchAll]);

  useEffect(() => {
    if (!formOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setEditing(null);
        setForm(emptyForm);
        setFormOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [formOpen]);

  const reloadData = useCallback(async () => {
    const data = await fetchAll();
    setCoupons(data.coupons);
    setProducts(data.products);
    setNowTs(Date.now());
  }, [fetchAll]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await reloadData();
      notifySuccess("Coupons refreshed.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Coupons could not be refreshed.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const stats = useMemo(() => {
    const total = coupons.length;
    let active = 0;
    let scheduled = 0;
    let redemptions = 0;
    let capacity = 0;
    let hasUnlimited = false;
    let cappedUsed = 0;

    coupons.forEach((c) => {
      const state = getCouponState(c, nowTs);
      if (state === "active") active += 1;
      if (state === "scheduled") scheduled += 1;
      const used = Number(c.usedCount || 0);
      redemptions += used;
      const limit = Number(c.usageLimit || 0);
      if (limit > 0) {
        capacity += limit;
        cappedUsed += used;
      } else {
        hasUnlimited = true;
      }
    });

    const consumedPct =
      capacity > 0 ? Math.min(100, Math.round((cappedUsed / capacity) * 100)) : 0;

    return {
      total,
      active,
      scheduled,
      redemptions,
      capacity,
      hasUnlimited,
      consumedPct,
    };
  }, [coupons, nowTs]);

  const visibleCoupons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coupons.filter((coupon) => {
      const state = getCouponState(coupon, nowTs);
      if (!showArchived && state === "paused") return false;
      if (statusFilter !== "all" && state !== statusFilter) return false;
      if (!q) return true;
      return `${coupon.code || ""} ${coupon.description || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [coupons, query, statusFilter, showArchived, nowTs]);

  const update = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  }

  function openEdit(coupon) {
    setEditing(coupon);
    setForm({
      code: coupon.code || "",
      description: coupon.description || "",
      discountType: coupon.discountType || "percentage",
      discountValue: String(coupon.discountValue ?? ""),
      maxDiscountAmount: String(coupon.maxDiscountAmount || ""),
      applicability: coupon.applicability || "all_products",
      productIds: (coupon.productIds || []).map((item) =>
        String(item._id || item)
      ),
      minimumOrderAmount: String(coupon.minimumOrderAmount || 0),
      startsAt: asLocalDateTime(coupon.startsAt),
      expiresAt: asLocalDateTime(coupon.expiresAt),
      usageLimit: String(coupon.usageLimit || 0),
      perUserLimit: String(coupon.perUserLimit || 0),
      isActive: coupon.isActive !== false,
    });
    setFormOpen(true);
  }

  function closeModal() {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(false);
  }

  async function saveCoupon(event) {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      discountValue: Number(form.discountValue),
      maxDiscountAmount: Number(form.maxDiscountAmount || 0),
      minimumOrderAmount: Number(form.minimumOrderAmount || 0),
      usageLimit: Number(form.usageLimit || 0),
      perUserLimit: Number(form.perUserLimit || 0),
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
      expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
    };
    try {
      const result = await apiRequest(
        editing ? `/admin/coupons/${editing._id}` : "/admin/coupons",
        {
          method: editing ? "PATCH" : "POST",
          token: session.accessToken,
          body: payload,
        }
      );
      notifySuccess(
        result.message || (editing ? "Coupon updated." : "Coupon created.")
      );
      closeModal();
      await reloadData();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Coupon could not be saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteCoupon(coupon) {
    const accepted = await confirmAction({
      heading: "Delete coupon",
      title: `Delete ${coupon.code}?`,
      message:
        "Coupons with paid orders will be deactivated so order history remains accurate. Unused coupons are removed permanently.",
      confirmLabel: "Delete coupon",
      tone: "danger",
    });
    if (!accepted) return;
    try {
      const result = await apiRequest(`/admin/coupons/${coupon._id}`, {
        method: "DELETE",
        token: session.accessToken,
      });
      notifySuccess(result.message || "Coupon deleted.");
      await reloadData();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Coupon could not be deleted.");
      }
    }
  }

  async function toggleStatus(coupon) {
    try {
      const result = await apiRequest(`/admin/coupons/${coupon._id}`, {
        method: "PATCH",
        token: session.accessToken,
        body: {
          ...coupon,
          productIds: (coupon.productIds || []).map((item) =>
            String(item._id || item)
          ),
          isActive: !coupon.isActive,
        },
      });
      notifySuccess(result.message || "Coupon status updated.");
      await reloadData();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Coupon status could not be changed.");
      }
    }
  }

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code);
      notifySuccess(`${code} copied.`);
    } catch {
      notifyError("Could not copy coupon code.");
    }
  }

  const exportCsv = () => {
    if (!visibleCoupons.length) {
      notifyError("No coupons available to export.");
      return;
    }
    const header = [
      "Code",
      "Description",
      "Discount Type",
      "Value",
      "Max Discount",
      "Min Spend",
      "Applies To",
      "Used",
      "Usage Limit",
      "Status",
    ];
    const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const rows = visibleCoupons.map((c) => [
      esc(c.code),
      esc(c.description || ""),
      esc(c.discountType === "percentage" ? "Percentage" : "Fixed amount"),
      c.discountValue ?? 0,
      c.maxDiscountAmount || 0,
      c.minimumOrderAmount || 0,
      esc(
        c.applicability === "all_products"
          ? "All card products"
          : `${c.productIds?.length || 0} selected cards`
      ),
      c.usedCount || 0,
      c.usageLimit || "Unlimited",
      esc(STATE_META[getCouponState(c, nowTs)]?.label || "Active"),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blinq-coupons.csv";
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess(`Exported ${visibleCoupons.length} coupons.`);
  };

  const quickLinks = [
    { label: "Products", tabId: "products" },
    { label: "Orders", tabId: "orders" },
    { label: "Leads", tabId: "leads" },
    { label: "Newsletter", tabId: "newsletter" },
  ];

  const columns = [
    {
      key: "code",
      label: "Coupon code",
      widthClass: "flex-[1.35] min-w-[165px]",
      render: (row) => (
        <div className="min-w-0 leading-tight">
          <div className="inline-flex items-center gap-1.5">
            <strong className="text-[13.5px] font-extrabold tracking-[0.02em] text-[#1e1d1a]">
              {row.code}
            </strong>
            <button
              type="button"
              aria-label={`Copy ${row.code}`}
              onClick={() => copyCode(row.code)}
              className="flex h-6 w-6 items-center justify-center rounded-md border-0 bg-transparent text-[#857d6e] transition hover:bg-white/80 hover:text-[#1e1d1a]"
            >
              <Copy size={12.5} />
            </button>
          </div>
          <span className="mt-0.5 block truncate text-[11.5px] text-[#7a7364]">
            {row.description || "Card purchase discount"}
          </span>
        </div>
      ),
    },
    {
      key: "discountType",
      label: "Discount type",
      widthClass: "w-[130px] shrink-0",
      render: (row) => (
        <span className="text-[13px] font-medium text-[#4f4b42]">
          {row.discountType === "percentage" ? "Percentage" : "Fixed amount"}
        </span>
      ),
    },
    {
      key: "discountValue",
      label: "Value",
      widthClass: "w-[115px] shrink-0",
      sortValue: (row) => Number(row.discountValue || 0),
      render: (row) => (
        <div className="leading-tight">
          <strong className="text-[13.5px] font-bold text-[#1e1d1a] tabular-nums">
            {row.discountType === "percentage"
              ? `${row.discountValue}%`
              : formatINR(row.discountValue)}
          </strong>
          {row.discountType === "percentage" &&
            Number(row.maxDiscountAmount || 0) > 0 && (
              <span className="mt-0.5 block text-[11px] text-[#7a7364]">
                Up to {formatINR(row.maxDiscountAmount)}
              </span>
            )}
        </div>
      ),
    },
    {
      key: "minimumOrderAmount",
      label: "Minimum spend",
      widthClass: "w-[130px] shrink-0",
      sortValue: (row) => Number(row.minimumOrderAmount || 0),
      render: (row) => (
        <span className="text-[13px] font-medium text-[#3c382f] tabular-nums">
          {Number(row.minimumOrderAmount || 0) > 0
            ? formatINR(row.minimumOrderAmount)
            : "₹0.00"}
        </span>
      ),
    },
    {
      key: "applicability",
      label: "Applies to",
      widthClass: "flex-[1.15] min-w-[145px]",
      render: (row) => (
        <div className="leading-tight">
          <span className="block text-[13px] font-medium text-[#3c382f]">
            {row.applicability === "all_products"
              ? "All card products"
              : `${row.productIds?.length || 0} selected cards`}
          </span>
          <span className="mt-0.5 block text-[11px] text-[#7a7364] tabular-nums">
            {row.usedCount || 0}
            {Number(row.usageLimit || 0) > 0 ? ` / ${row.usageLimit}` : ""} used
          </span>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      widthClass: "w-[118px] shrink-0",
      sortValue: (row) => getCouponState(row, nowTs),
      render: (row) => {
        const meta = STATE_META[getCouponState(row, nowTs)] || STATE_META.active;
        return (
          <button
            type="button"
            title="Click to toggle Active / Paused"
            onClick={() => toggleStatus(row)}
            className="border-0 bg-transparent p-0"
          >
            <StatusPill tone={meta.tone} dot={false}>
              {meta.label}
            </StatusPill>
          </button>
        );
      },
    },
    {
      key: "edit",
      label: "Actions",
      sortable: false,
      widthClass: "w-[74px] shrink-0",
      render: (row) => (
        <button
          type="button"
          onClick={() => openEdit(row)}
          className="inline-flex h-8 items-center justify-center rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3 text-[12.5px] font-semibold text-[#1e1d1a] shadow-xs transition hover:border-[#d2c5a8] hover:bg-white"
        >
          Edit
        </button>
      ),
    },
  ];

  const rowActions = [
    { label: "Edit coupon", icon: Pencil, onClick: openEdit },
    {
      label: "Copy code",
      icon: Copy,
      onClick: (row) => copyCode(row.code),
    },
    {
      label: "Toggle Active / Paused",
      icon: PlayCircle,
      onClick: toggleStatus,
    },
    {
      label: "Delete coupon",
      icon: Trash2,
      tone: "danger",
      dividerBefore: true,
      onClick: deleteCoupon,
    },
  ];

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Coupons"]}
        title="Coupons"
        actions={
          <>
            <SecondaryButton onClick={refresh} disabled={refreshing}>
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Refreshing" : "Refresh"}
            </SecondaryButton>
            <SecondaryButton onClick={exportCsv}>
              <Download size={15} /> Export
            </SecondaryButton>
            <PrimaryButton onClick={openCreate}>
              <Plus size={16} /> Add coupon
            </PrimaryButton>
          </>
        }
      />

      {/* Quick Cross-Navigation Pills (Screenshot 1) */}
      <div className="flex flex-wrap items-center gap-2">
        {quickLinks.map((item) => (
          <button
            key={item.tabId}
            type="button"
            onClick={() => navigateTab(item.tabId)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e8e0cf] bg-[#fffdf8]/85 px-3.5 py-2 text-[13px] font-semibold text-[#2c2a24] shadow-[0_4px_12px_-8px_rgba(90,72,36,0.22)] transition hover:border-[#d8ccb0] hover:bg-white"
          >
            <span>{item.label}</span>
            <ArrowRight size={13.5} className="text-[#6f6a5f]" />
          </button>
        ))}
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryStatCard
          icon={TicketPercent}
          label={`${stats.active} active`}
          value={stats.total}
          meta="Coupons"
          tone="mint"
        />
        <SummaryStatCard
          icon={BadgePercent}
          label="Recorded uses"
          value={stats.redemptions.toLocaleString("en-IN")}
          meta="Redemptions"
          tone="sky"
        />
        <SummaryStatCard
          icon={Layers}
          label={
            stats.capacity > 0
              ? `${stats.consumedPct}% consumed`
              : "No hard cap set"
          }
          value={
            stats.capacity > 0
              ? stats.capacity.toLocaleString("en-IN")
              : stats.hasUnlimited
                ? "Unlimited"
                : "0"
          }
          meta="Usage capacity"
          tone="butter"
        />
        <SummaryStatCard
          icon={CalendarClock}
          label="Ready for a future window"
          value={stats.scheduled}
          meta="Scheduled"
          tone="peach"
        />
      </div>

      {/* Filter Toolbar */}
      <FilterToolbar
        right={
          <label className="inline-flex cursor-pointer select-none items-center gap-2 px-1 text-[13px] font-medium text-[#4f4b42]">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="h-4 w-4 rounded border-[#cfc6b2] accent-[#1e1d1a]"
            />
            <span>Show paused</span>
          </label>
        }
      >
        <div className="flex h-10 w-full min-w-[220px] items-center gap-2 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308] sm:w-[290px]">
          <Search size={15} className="shrink-0 text-[#7d7668]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search coupons…"
            className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by coupon status"
          className={selectFilterClass}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="scheduled">Scheduled</option>
          <option value="paused">Paused</option>
          <option value="expired">Expired</option>
        </select>
      </FilterToolbar>

      {/* Reusable DataTable */}
      {loading ? (
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading coupons" />
        </div>
      ) : (
        <DataTable
          eyebrow="DISCOUNTS"
          title="Coupons"
          columns={columns}
          rows={visibleCoupons}
          rowActions={rowActions}
          initialPageSize={8}
          itemLabel="coupons"
          emptyState={
            <div className="flex flex-col items-center gap-2">
              <TicketPercent size={26} className="text-[#9a9282]" />
              <p className="text-[13.5px] font-medium text-[#6f6a5f]">
                {coupons.length
                  ? "No coupons match the selected filters."
                  : "No coupons yet. Create your first card purchase discount."}
              </p>
              {!coupons.length && (
                <PrimaryButton className="mt-2" onClick={openCreate}>
                  <Plus size={15} /> Add coupon
                </PrimaryButton>
              )}
            </div>
          }
        />
      )}

      {/* Add / Edit Coupon Modal (Screenshots 2 & 3) */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/30 p-3 backdrop-blur-[6px] sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="bq-coupon-modal-title"
            className="flex max-h-[90vh] w-full max-w-[740px] flex-col overflow-hidden rounded-[26px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
          >
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#ede5d4] px-6 py-4">
              <h2
                id="bq-coupon-modal-title"
                className="text-[19px] font-extrabold tracking-[-0.02em] text-[#1e1d1a]"
              >
                {editing ? "Edit coupon" : "Add coupon"}
              </h2>
              <button
                type="button"
                aria-label="Close coupon modal"
                onClick={closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] transition hover:bg-[#f1eadb] hover:text-[#1e1d1a]"
              >
                <X size={18} />
              </button>
            </header>

            <form
              id="bq-coupon-form"
              onSubmit={saveCoupon}
              className="flex-1 overflow-y-auto px-6 py-5"
            >
              <h3 className="mb-4 text-[15px] font-bold text-[#1e1d1a]">
                Details
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  <span>
                    Coupon code <span className="text-[#b45309]">*</span>
                  </span>
                  <input
                    required
                    maxLength={32}
                    value={form.code}
                    onChange={(event) =>
                      update("code", event.target.value.toUpperCase())
                    }
                    placeholder="e.g. BLINQ20"
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  Discount type
                  <select
                    value={form.discountType}
                    onChange={(event) =>
                      update("discountType", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed amount</option>
                  </select>
                </label>

                <label className={labelClass}>
                  <span>
                    Value ({form.discountType === "percentage" ? "%" : "₹"})
                  </span>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    max={form.discountType === "percentage" ? "100" : undefined}
                    value={form.discountValue}
                    onChange={(event) =>
                      update("discountValue", event.target.value)
                    }
                    placeholder="0"
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  Minimum spend (₹)
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.minimumOrderAmount}
                    onChange={(event) =>
                      update("minimumOrderAmount", event.target.value)
                    }
                    placeholder="0"
                    className={inputClass}
                  />
                </label>

                {form.discountType === "percentage" && (
                  <label className={labelClass}>
                    Maximum discount (₹)
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.maxDiscountAmount}
                      onChange={(event) =>
                        update("maxDiscountAmount", event.target.value)
                      }
                      placeholder="No cap"
                      className={inputClass}
                    />
                  </label>
                )}

                <label className={labelClass}>
                  Applies to
                  <select
                    value={form.applicability}
                    onChange={(event) =>
                      update("applicability", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="all_products">All card products</option>
                    <option value="selected_products">Selected cards</option>
                  </select>
                </label>

                <label className={labelClass}>
                  Total usage limit (0 = unlimited)
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.usageLimit}
                    onChange={(event) =>
                      update("usageLimit", event.target.value)
                    }
                    placeholder="0"
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  Times used
                  <input
                    type="number"
                    readOnly
                    value={editing?.usedCount || 0}
                    className={`${inputClass} bg-[#f3ede0]/70 text-[#6f6a5f]`}
                  />
                </label>

                <label className={labelClass}>
                  Per-customer limit (0 = unlimited)
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.perUserLimit}
                    onChange={(event) =>
                      update("perUserLimit", event.target.value)
                    }
                    placeholder="0"
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  Starts
                  <input
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={(event) => update("startsAt", event.target.value)}
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  Expires
                  <input
                    type="datetime-local"
                    value={form.expiresAt}
                    onChange={(event) =>
                      update("expiresAt", event.target.value)
                    }
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  <span>
                    Status <span className="text-[#b45309]">*</span>
                  </span>
                  <select
                    value={form.isActive ? "active" : "paused"}
                    onChange={(event) =>
                      update("isActive", event.target.value === "active")
                    }
                    className={inputClass}
                  >
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                  </select>
                </label>

                <label className={`${labelClass} sm:col-span-2`}>
                  Description (optional)
                  <input
                    maxLength={240}
                    value={form.description}
                    onChange={(event) =>
                      update("description", event.target.value)
                    }
                    placeholder="Summer card offer — never applies to subscriptions"
                    className={inputClass}
                  />
                </label>
              </div>

              {form.applicability === "selected_products" && (
                <div className="mt-5 rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-4">
                  <strong className="mb-2.5 block text-[13px] font-bold text-[#1e1d1a]">
                    Eligible cards
                  </strong>
                  {products.length ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {products.map((product) => {
                        const pid = String(product._id);
                        const checked = form.productIds.includes(pid);
                        return (
                          <label
                            key={pid}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-[13px] font-medium transition ${
                              checked
                                ? "border-[#eab308] bg-[#fef7dd] text-[#1e1d1a]"
                                : "border-[#ece4d3] bg-[#fbf8f1]/70 text-[#4f4b42] hover:bg-white"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(event) =>
                                update(
                                  "productIds",
                                  event.target.checked
                                    ? [...form.productIds, pid]
                                    : form.productIds.filter((id) => id !== pid)
                                )
                              }
                              className="h-4 w-4 accent-[#1e1d1a]"
                            />
                            <span className="flex-1 truncate">
                              {product.name}
                            </span>
                            {product.isActive === false && (
                              <span className="text-[11px] font-semibold text-[#9a9282]">
                                Inactive
                              </span>
                            )}
                            {checked && (
                              <Check size={14} className="text-[#b45309]" />
                            )}
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[12.5px] text-[#7a7364]">
                      No card products found. Add a product first.
                    </p>
                  )}
                </div>
              )}
            </form>

            <footer className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#ede5d4] bg-[#fbf8f1] px-6 py-4">
              <SecondaryButton onClick={closeModal}>Cancel</SecondaryButton>
              <PrimaryButton
                type="submit"
                form="bq-coupon-form"
                disabled={saving}
              >
                {saving ? (
                  <Loader variant="button" label="Saving…" />
                ) : editing ? (
                  "Save changes"
                ) : (
                  "Create coupon"
                )}
              </PrimaryButton>
            </footer>
          </section>
        </div>
      )}
    </section>
  );
}
