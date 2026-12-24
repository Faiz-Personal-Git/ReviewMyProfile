import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Box,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  Package,
  Pencil,
  Percent,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  DataTable,
  FilterToolbar,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  formatINR,
} from "../../../components/dashboard-shell/index.js";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "completed",
  "cancelled",
];

const SHIPPING_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "failed",
  "returned",
  "cancelled",
];

const PAYMENT_STATUSES = [
  "paid",
  "pending",
  "failed",
  "partially_refunded",
  "refunded",
];

const VIEW_TABS = [
  { id: "fulfillment", label: "Fulfillment" },
  { id: "deliveries", label: "Deliveries" },
  { id: "returns", label: "Returns" },
  { id: "refunds", label: "Refunds" },
  { id: "cancellations", label: "Cancellations" },
];

const pretty = (v = "") =>
  String(v || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (v) =>
  v
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(v))
    : "—";

const resolveImg = (src) =>
  !src ? "" : src.startsWith("/src/") ? src : apiAssetUrl(src);

function paymentTone(status) {
  if (status === "paid") return "mint";
  if (status === "pending" || status === "partially_refunded") return "butter";
  if (status === "refunded") return "sky";
  if (status === "failed") return "peach";
  return "neutral";
}

function orderTone(status) {
  if (status === "completed") return "mint";
  if (status === "confirmed") return "sky";
  if (status === "processing" || status === "pending") return "butter";
  if (status === "cancelled") return "peach";
  return "neutral";
}

function getOrderShipmentStatus(order) {
  return order.shipment?.shipmentStatus || order.shippingStatus || "pending";
}

function getOrderItems(order) {
  if (order.lineItems?.length) {
    return order.lineItems.map((it, idx) => ({
      key: `${it.productId?._id || idx}-${idx}`,
      name: it.productId?.name || order.productId?.name || "Item",
      variant: it.variant || it.planId?.planName || "",
      quantity: Number(it.quantity || 1),
      unitPrice: Number(it.unitPrice || 0),
      totalPrice: Number(it.totalPrice ?? Number(it.unitPrice || 0) * Number(it.quantity || 1)),
      image: resolveImg(it.productId?.image),
    }));
  }
  return [
    {
      key: order._id || "main-item",
      name: order.productId?.name || order.packageId?.name || "Blinq Order",
      variant: order.planId?.planName || "",
      quantity: Number(order.quantity || 1),
      unitPrice: Number(order.unitPrice || order.totalAmount || 0),
      totalPrice: Number(order.unitPrice || order.totalAmount || 0) * Number(order.quantity || 1),
      image: resolveImg(order.productId?.image),
    },
  ];
}

function getProgressStep(order) {
  const os = order.orderStatus || "pending";
  const ss = getOrderShipmentStatus(order);
  if (os === "cancelled" || ss === "cancelled") return -1;
  if (ss === "delivered" || os === "completed") return 4;
  if (["shipped", "in_transit", "out_for_delivery"].includes(ss)) return 3;
  if (ss === "processing" || os === "processing") return 2;
  return 1;
}

const inputClass =
  "w-full rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 py-2 text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const selectFilterClass =
  "h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none transition focus:border-[#eab308]";

export default function OrdersPanel() {
  const { session } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingId, setSavingId] = useState("");

  // Filters & view tab
  const [viewTab, setViewTab] = useState("fulfillment");
  const [fulfillmentFilter, setFulfillmentFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [shippingFilter, setShippingFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Detail modal state
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [showEditorInModal, setShowEditorInModal] = useState(false);
  const [draft, setDraft] = useState({
    orderStatus: "pending",
    shipmentStatus: "pending",
    courierName: "",
    trackingNumber: "",
    trackingUrl: "",
  });
  const editorRef = useRef(null);

  const fetchOrders = useCallback(async () => {
    const res = await apiRequest("/admin/orders", {
      token: session?.accessToken,
    });
    return res.data || [];
  }, [session?.accessToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchOrders();
        if (!cancelled) setOrders(data);
      } catch (error) {
        if (!cancelled && !error.notificationShown) {
          notifyError(error.message || "Could not load orders.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchOrders]);

  useEffect(() => {
    if (!selectedOrderId) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedOrderId("");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedOrderId]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o._id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const openOrderModal = useCallback((order, focusEditor = false) => {
    setSelectedOrderId(order._id);
    setShowEditorInModal(focusEditor);
    setDraft({
      orderStatus: order.orderStatus || "pending",
      shipmentStatus: getOrderShipmentStatus(order),
      courierName: order.shipment?.courierName || "",
      trackingNumber: order.shipment?.trackingNumber || "",
      trackingUrl: order.shipment?.trackingUrl || "",
    });
    if (focusEditor) {
      window.setTimeout(() => {
        editorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 80);
    }
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    try {
      const data = await fetchOrders();
      setOrders(data);
      notifySuccess("Orders refreshed.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not refresh orders.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const patchOrder = async (orderId, payload, successMessage) => {
    setSavingId(orderId);
    try {
      await apiRequest(`/admin/orders/${orderId}`, {
        method: "PATCH",
        token: session.accessToken,
        body: payload,
      });
      const data = await fetchOrders();
      setOrders(data);
      notifySuccess(successMessage || "Order and shipping details saved.");
      return true;
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not update order.");
      }
      return false;
    } finally {
      setSavingId("");
    }
  };

  const handleMarkDelivered = async (order) => {
    await patchOrder(
      order._id,
      { orderStatus: "completed", shipmentStatus: "delivered" },
      `Order ${order.orderNumber || ""} marked delivered.`
    );
  };

  const handleCancelOrder = async (order) => {
    const confirmed = await confirmAction({
      heading: "Cancel order",
      title: `Cancel ${order.orderNumber || "this order"}?`,
      message:
        "This order and its shipment status will be marked as cancelled. You can still review its details or update fulfillment later.",
      confirmLabel: "Cancel order",
      cancelLabel: "Keep order",
      tone: "danger",
    });
    if (!confirmed) return;
    await patchOrder(
      order._id,
      { orderStatus: "cancelled", shipmentStatus: "cancelled" },
      `Order ${order.orderNumber || ""} cancelled.`
    );
  };

  const handleCopyOrderNumber = async (order) => {
    const text = order.orderNumber || order._id;
    try {
      await navigator.clipboard.writeText(text);
      notifySuccess(`Copied ${text}`);
    } catch {
      notifyError("Could not copy order number.");
    }
  };

  // Chart hover state & table scroll ref (popups/modals remain untouched)
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);
  const tableSectionRef = useRef(null);

  const scrollToOrdersTable = () => {
    tableSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.orderStatus !== "cancelled");
    const orderValue = activeOrders.reduce(
      (sum, o) => sum + Number(o.totalAmount || 0),
      0
    );
    const paidOrders = activeOrders.filter((o) => o.paymentStatus === "paid");
    const paidRevenue = paidOrders.reduce(
      (sum, o) => sum + Number(o.totalAmount || 0),
      0
    );
    const pendingOrders = orders.filter((o) =>
      ["pending", "confirmed", "processing"].includes(o.orderStatus)
    );
    const pendingValue = pendingOrders.reduce(
      (sum, o) => sum + Number(o.totalAmount || 0),
      0
    );
    const fulfilledOrders = orders.filter(
      (o) =>
        o.orderStatus === "completed" ||
        getOrderShipmentStatus(o) === "delivered"
    ).length;
    const toFulfill = pendingOrders.length;
    const paymentReview = orders.filter((o) =>
      ["failed", "refunded", "partially_refunded"].includes(o.paymentStatus)
    ).length;
    const returnedOrFailed = orders.filter((o) =>
      ["failed", "returned"].includes(getOrderShipmentStatus(o))
    ).length;
    const cancelledCount = orders.filter(
      (o) =>
        o.orderStatus === "cancelled" ||
        getOrderShipmentStatus(o) === "cancelled"
    ).length;
    const avgOrderValue = activeOrders.length
      ? orderValue / activeOrders.length
      : 0;
    const fulfillmentRate = activeOrders.length
      ? Math.round((fulfilledOrders / activeOrders.length) * 100)
      : 0;
    const pendingOnly = orders.filter((o) => o.orderStatus === "pending").length;
    const processingOnly = orders.filter((o) =>
      ["confirmed", "processing"].includes(o.orderStatus)
    ).length;

    return {
      total: orders.length,
      active: activeOrders.length,
      orderValue,
      paidCount: paidOrders.length,
      paidRevenue,
      pendingValue,
      fulfilledOrders,
      fulfillmentRate,
      avgOrderValue,
      toFulfill,
      pendingOnly,
      processingOnly,
      needsAttention: paymentReview + returnedOrFailed,
      paymentReview,
      returnedOrFailed,
      cancelledCount,
    };
  }, [orders]);

  // 10-bucket bar chart series from real order dates
  const chartBuckets = useMemo(() => {
    const active = orders.filter((o) => o.orderStatus !== "cancelled");
    const byDay = new Map();
    active.forEach((o) => {
      const d = o.createdAt ? new Date(o.createdAt) : new Date();
      const key = d.toISOString().slice(0, 10);
      const curr = byDay.get(key) || {
        key,
        label: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(d),
        revenue: 0,
        count: 0,
      };
      curr.revenue += Number(o.totalAmount || 0);
      curr.count += 1;
      byDay.set(key, curr);
    });
    const sorted = Array.from(byDay.values()).sort((a, b) => a.key.localeCompare(b.key));
    const sliced = sorted.slice(-10);
    if (!sliced.length) {
      return Array.from({ length: 10 }, (_, idx) => ({
        key: `empty-${idx}`,
        label: `Day ${idx + 1}`,
        revenue: 0,
        count: 0,
      }));
    }
    while (sliced.length < 10) {
      sliced.unshift({
        key: `pad-${sliced.length}`,
        label: "—",
        revenue: 0,
        count: 0,
      });
    }
    return sliced;
  }, [orders]);

  const maxBucketRevenue = useMemo(
    () => Math.max(1, ...chartBuckets.map((b) => b.revenue)),
    [chartBuckets]
  );

  // Top 3 customers ranked by real active order spend
  const topCustomers = useMemo(() => {
    const map = new Map();
    orders
      .filter((o) => o.orderStatus !== "cancelled")
      .forEach((o) => {
        const name = o.userId?.name || o.shippingSnapshot?.fullName || "Customer";
        const email = o.userId?.email || o.shippingSnapshot?.email || "";
        const key = (email || name).toLowerCase();
        const curr = map.get(key) || {
          key,
          name,
          email,
          ordersCount: 0,
          paidCount: 0,
          spend: 0,
        };
        curr.ordersCount += 1;
        if (o.paymentStatus === "paid") curr.paidCount += 1;
        curr.spend += Number(o.totalAmount || 0);
        map.set(key, curr);
      });
    return Array.from(map.values())
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 3);
  }, [orders]);

  const topSpendMax = Math.max(1, topCustomers[0]?.spend || 1);

  const tabCounts = useMemo(() => {
    return {
      fulfillment: orders.length,
      deliveries: orders.filter((o) =>
        ["shipped", "in_transit", "out_for_delivery", "delivered"].includes(
          getOrderShipmentStatus(o)
        )
      ).length,
      returns: orders.filter((o) =>
        ["returned", "failed"].includes(getOrderShipmentStatus(o))
      ).length,
      refunds: orders.filter((o) =>
        ["refunded", "partially_refunded"].includes(o.paymentStatus)
      ).length,
      cancellations: orders.filter(
        (o) =>
          o.orderStatus === "cancelled" ||
          getOrderShipmentStatus(o) === "cancelled"
      ).length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    return orders.filter((o) => {
      const ss = getOrderShipmentStatus(o);

      // View pill filter
      if (viewTab === "deliveries") {
        if (!["shipped", "in_transit", "out_for_delivery", "delivered"].includes(ss)) {
          return false;
        }
      } else if (viewTab === "returns") {
        if (!["returned", "failed"].includes(ss)) return false;
      } else if (viewTab === "refunds") {
        if (!["refunded", "partially_refunded"].includes(o.paymentStatus)) {
          return false;
        }
      } else if (viewTab === "cancellations") {
        if (o.orderStatus !== "cancelled" && ss !== "cancelled") return false;
      }

      if (fulfillmentFilter !== "all" && o.orderStatus !== fulfillmentFilter) {
        return false;
      }
      if (paymentFilter !== "all" && o.paymentStatus !== paymentFilter) {
        return false;
      }
      if (shippingFilter !== "all" && ss !== shippingFilter) {
        return false;
      }
      if (dateFilter !== "all" && o.createdAt) {
        const ageDays = (now - new Date(o.createdAt).getTime()) / dayMs;
        if (ageDays > Number(dateFilter)) return false;
      }

      if (!q) return true;
      return [
        o.orderNumber,
        o.productId?.name,
        o.packageId?.name,
        o.userId?.name,
        o.userId?.email,
        o.userId?.phone,
        o.shippingSnapshot?.fullName,
        o.shipment?.trackingNumber,
        ...(o.lineItems || []).map((it) => it.productId?.name),
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [
    orders,
    viewTab,
    fulfillmentFilter,
    paymentFilter,
    shippingFilter,
    dateFilter,
    search,
  ]);

  const exportCsv = () => {
    if (!filteredOrders.length) {
      notifyError("No orders available to export.");
      return;
    }
    const header = [
      "Order Number",
      "Date",
      "Customer",
      "Email",
      "Items",
      "Total (INR)",
      "Payment Status",
      "Order Status",
      "Shipment Status",
      "Courier",
      "Tracking Number",
    ];
    const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const rows = filteredOrders.map((o) => {
      const items = getOrderItems(o);
      const itemSummary = items.map((it) => `${it.name} x${it.quantity}`).join("; ");
      return [
        esc(o.orderNumber || ""),
        esc(formatDate(o.createdAt)),
        esc(o.userId?.name || o.shippingSnapshot?.fullName || ""),
        esc(o.userId?.email || o.shippingSnapshot?.email || ""),
        esc(itemSummary),
        Number(o.totalAmount || 0),
        esc(pretty(o.paymentStatus || "pending")),
        esc(pretty(o.orderStatus || "pending")),
        esc(pretty(getOrderShipmentStatus(o))),
        esc(o.shipment?.courierName || ""),
        esc(o.shipment?.trackingNumber || ""),
      ];
    });
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blinq-orders.csv";
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess(`Exported ${filteredOrders.length} orders.`);
  };

  const columns = [
    {
      key: "orderNumber",
      label: "Order",
      widthClass: "w-[140px] shrink-0",
      render: (row) => (
        <div className="leading-tight">
          <button
            type="button"
            onClick={() => openOrderModal(row, false)}
            className="border-0 bg-transparent p-0 text-left text-[13.5px] font-bold text-[#1e1d1a] transition hover:text-[#b45309]"
          >
            {row.orderNumber ? `#${row.orderNumber}` : "—"}
          </button>
          <span className="mt-0.5 block text-[11.5px] text-[#7a7364]">
            {row.billingType === "recurring" ? "Recurring plan" : "Online store"}
          </span>
        </div>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      widthClass: "w-[106px] shrink-0",
      sortValue: (row) => new Date(row.createdAt || 0).getTime(),
      render: (row) => (
        <span className="text-[12.5px] font-medium text-[#5e584d]">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      widthClass: "flex-[1.35] min-w-[175px]",
      sortValue: (row) => row.userId?.name || row.shippingSnapshot?.fullName || "",
      render: (row) => (
        <div className="min-w-0 leading-tight">
          <strong className="block truncate text-[13.5px] font-bold text-[#1e1d1a]">
            {row.userId?.name || row.shippingSnapshot?.fullName || "Customer"}
          </strong>
          <span className="mt-0.5 block truncate text-[12px] text-[#7a7364]">
            {row.userId?.email || row.shippingSnapshot?.email || "—"}
          </span>
        </div>
      ),
    },
    {
      key: "items",
      label: "Items",
      widthClass: "flex-[1.6] min-w-[205px]",
      sortValue: (row) =>
        getOrderItems(row).reduce((sum, it) => sum + it.quantity, 0),
      render: (row) => {
        const items = getOrderItems(row);
        const totalUnits = items.reduce((sum, it) => sum + it.quantity, 0);
        const shownThumbs = items.slice(0, 2);
        const primary = items[0];
        return (
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex shrink-0 items-center">
              {shownThumbs.map((it, idx) => (
                <span
                  key={it.key}
                  className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/95 bg-white shadow-xs ${
                    idx > 0 ? "-ml-2.5" : ""
                  }`}
                >
                  {it.image ? (
                    <img
                      src={it.image}
                      alt={it.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package size={15} className="text-[#8d8576]" />
                  )}
                </span>
              ))}
            </div>
            <div className="min-w-0 leading-tight">
              <strong className="block text-[13px] font-bold text-[#1e1d1a]">
                {totalUnits} {totalUnits === 1 ? "item" : "items"}
              </strong>
              <span className="mt-0.5 block truncate text-[12px] text-[#7a7364]">
                {primary.name}
                {items.length > 1 ? ` +${items.length - 1} more` : ""}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "totalAmount",
      label: "Total",
      widthClass: "w-[100px] shrink-0",
      align: "right",
      sortValue: (row) => Number(row.totalAmount || 0),
      render: (row) => (
        <strong className="text-[13.5px] font-extrabold text-[#1e1d1a] tabular-nums">
          {formatINR(row.totalAmount || 0)}
        </strong>
      ),
    },
    {
      key: "paymentStatus",
      label: "Payment",
      widthClass: "w-[126px] shrink-0",
      render: (row) => (
        <StatusPill tone={paymentTone(row.paymentStatus)}>
          {pretty(row.paymentStatus || "pending")}
        </StatusPill>
      ),
    },
    {
      key: "orderStatus",
      label: "Fulfillment",
      widthClass: "w-[128px] shrink-0",
      render: (row) => (
        <StatusPill tone={orderTone(row.orderStatus)}>
          {pretty(row.orderStatus || "pending")}
        </StatusPill>
      ),
    },
    {
      key: "delivery",
      label: "Delivery",
      sortable: false,
      widthClass: "w-[155px] shrink-0",
      render: (row) => {
        const ss = getOrderShipmentStatus(row);
        const tracking = row.shipment?.trackingNumber;
        return (
          <div className="min-w-0 leading-tight">
            <strong className="block truncate text-[12.5px] font-bold text-[#1e1d1a]">
              {pretty(ss)}
            </strong>
            <span className="mt-0.5 block truncate text-[11.5px] text-[#7a7364]">
              {tracking || "Tracking not assigned"}
            </span>
          </div>
        );
      },
    },
  ];

  const rowActions = [
    {
      label: "View order",
      icon: Eye,
      onClick: (row) => openOrderModal(row, false),
    },
    {
      label: "Edit order",
      icon: Pencil,
      onClick: (row) => openOrderModal(row, true),
    },
    {
      label: "Copy order number",
      icon: Copy,
      onClick: handleCopyOrderNumber,
    },
    {
      label: "Mark delivered",
      icon: CheckCircle2,
      dividerBefore: true,
      onClick: handleMarkDelivered,
    },
    {
      label: "Fulfillment & tracking",
      icon: Truck,
      onClick: (row) => openOrderModal(row, true),
    },
    {
      label: "Cancel order",
      icon: XCircle,
      tone: "danger",
      dividerBefore: true,
      onClick: handleCancelOrder,
    },
  ];

  const clearFilters = () => {
    setViewTab("fulfillment");
    setFulfillmentFilter("all");
    setPaymentFilter("all");
    setShippingFilter("all");
    setDateFilter("all");
    setSearch("");
  };

  const hasActiveFilters =
    viewTab !== "fulfillment" ||
    fulfillmentFilter !== "all" ||
    paymentFilter !== "all" ||
    shippingFilter !== "all" ||
    dateFilter !== "all" ||
    Boolean(search.trim());

  // Detail modal rendered when an order is selected
  const orderModal = selectedOrder && (() => {
    const items = getOrderItems(selectedOrder);
    const totalUnits = items.reduce((sum, it) => sum + it.quantity, 0);
    const itemsSubtotal = items.reduce((sum, it) => sum + it.totalPrice, 0);
    const address = selectedOrder.shippingSnapshot || {};
    const formattedAddress = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.postalCode,
      address.country,
    ]
      .filter(Boolean)
      .join(", ");
    const ss = getOrderShipmentStatus(selectedOrder);
    const step = getProgressStep(selectedOrder);
    const isCancelled = step === -1;
    const isBusy = savingId === selectedOrder._id;

    const progressSteps = [
      { num: 1, label: "Confirmed" },
      { num: 2, label: "Processing" },
      { num: 3, label: "Shipped" },
      { num: 4, label: "Delivered" },
    ];

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/45 p-3 sm:p-5"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedOrderId("");
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="bq-order-modal-title"
          className="flex max-h-[90vh] w-full max-w-[820px] flex-col overflow-hidden rounded-[26px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
        >
          {/* Modal Header */}
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#ede5d4] px-6 py-4">
            <h2
              id="bq-order-modal-title"
              className="text-[19px] font-extrabold tracking-[-0.02em] text-[#1e1d1a]"
            >
              Order {selectedOrder.orderNumber ? `#${selectedOrder.orderNumber}` : ""}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedOrderId("")}
              aria-label="Close order details"
              className="flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] transition hover:bg-[#f1eadb] hover:text-[#1e1d1a]"
            >
              <X size={18} />
            </button>
          </header>

          {/* Scrollable Body */}
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
            {/* Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill tone={orderTone(selectedOrder.orderStatus)}>
                  {pretty(selectedOrder.orderStatus || "pending")}
                </StatusPill>
                <StatusPill tone={paymentTone(selectedOrder.paymentStatus)}>
                  {pretty(selectedOrder.paymentStatus || "pending")}
                </StatusPill>
              </div>
              <span className="text-[12.5px] font-medium text-[#7a7364]">
                Placed {formatDate(selectedOrder.createdAt)} ·{" "}
                {selectedOrder.billingType === "recurring"
                  ? "Recurring plan"
                  : "Online store"}
              </span>
            </div>

            {/* 4-Step Progress Bar */}
            <div className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8]/85 px-4 py-3.5">
              {isCancelled ? (
                <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#b91c1c]">
                  <XCircle size={17} />
                  <span>This order has been cancelled.</span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap">
                  {progressSteps.map((s, idx) => {
                    const active = step >= s.num;
                    return (
                      <div
                        key={s.num}
                        className={`flex items-center gap-2 ${
                          idx < progressSteps.length - 1 ? "sm:flex-1" : ""
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[12px] font-bold ${
                            active
                              ? "border-[#a7f3d0] bg-[#dff5e8] text-[#047857]"
                              : "border-[#dfd7c5] bg-[#f7f2e6] text-[#8a8272]"
                          }`}
                        >
                          {s.num}
                        </span>
                        <span
                          className={`whitespace-nowrap text-[12.5px] font-semibold ${
                            active ? "text-[#047857]" : "text-[#8a8272]"
                          }`}
                        >
                          {s.label}
                        </span>
                        {idx < progressSteps.length - 1 && (
                          <span
                            className={`hidden h-px flex-1 sm:block ${
                              step > s.num ? "bg-[#6ee7b7]" : "bg-[#e5dcc8]"
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Two-Column Details */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              {/* Left: Order Items */}
              <article className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-4 md:col-span-7">
                <div className="mb-3.5 flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1ebdc] text-[#7a6b48]">
                    <Box size={16} />
                  </span>
                  <div className="leading-tight">
                    <strong className="block text-[14px] font-bold text-[#1e1d1a]">
                      Order items
                    </strong>
                    <span className="text-[12px] text-[#7a7364]">
                      {totalUnits} total {totalUnits === 1 ? "unit" : "units"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  {items.map((it) => (
                    <div
                      key={it.key}
                      className="flex items-center gap-3 rounded-xl border border-[#f0e8d6] bg-[#f9f4e8]/75 p-2.5"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white bg-white shadow-xs">
                        {it.image ? (
                          <img
                            src={it.image}
                            alt={it.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package size={17} className="text-[#8d8576]" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1 leading-tight">
                        <strong className="block truncate text-[13px] font-bold text-[#1e1d1a]">
                          {it.name}
                        </strong>
                        <span className="mt-0.5 block text-[11.5px] text-[#7a7364]">
                          {it.variant ? `${it.variant} · ` : ""}Qty {it.quantity}
                        </span>
                      </div>
                      <strong className="shrink-0 text-[13px] font-bold text-[#1e1d1a] tabular-nums">
                        {formatINR(it.totalPrice)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-col gap-1.5 border-t border-[#ece4d3] pt-3 text-[12.5px]">
                  <div className="flex justify-between text-[#6f6a5f]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#1e1d1a] tabular-nums">
                      {formatINR(itemsSubtotal)}
                    </span>
                  </div>
                  {Number(selectedOrder.setupPrice || 0) > 0 && (
                    <div className="flex justify-between text-[#6f6a5f]">
                      <span>Setup fee</span>
                      <span className="font-semibold text-[#1e1d1a] tabular-nums">
                        {formatINR(selectedOrder.setupPrice)}
                      </span>
                    </div>
                  )}
                  {Number(selectedOrder.taxAmount || 0) > 0 && (
                    <div className="flex justify-between text-[#6f6a5f]">
                      <span>Tax</span>
                      <span className="font-semibold text-[#1e1d1a] tabular-nums">
                        {formatINR(selectedOrder.taxAmount)}
                      </span>
                    </div>
                  )}
                  {Number(selectedOrder.discountAmount || 0) > 0 && (
                    <div className="flex justify-between text-[#6f6a5f]">
                      <span>
                        Discount
                        {selectedOrder.couponCode ? ` (${selectedOrder.couponCode})` : ""}
                      </span>
                      <span className="font-semibold text-[#047857] tabular-nums">
                        -{formatINR(selectedOrder.discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="mt-1.5 flex justify-between border-t border-[#ece4d3] pt-2.5 text-[14px]">
                    <span className="font-semibold text-[#4f4b42]">Total</span>
                    <strong className="font-extrabold text-[#1e1d1a] tabular-nums">
                      {formatINR(selectedOrder.totalAmount || 0)}
                    </strong>
                  </div>
                </div>
              </article>

              {/* Right: Customer & Delivery */}
              <div className="flex flex-col gap-4 md:col-span-5">
                <article className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-4">
                  <div className="mb-3 flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1ebdc] text-[#7a6b48]">
                      <Users size={16} />
                    </span>
                    <div className="leading-tight">
                      <strong className="block text-[14px] font-bold text-[#1e1d1a]">
                        Customer
                      </strong>
                      <span className="text-[12px] text-[#7a7364]">
                        {selectedOrder.userId ? "Registered account" : "Guest"}
                      </span>
                    </div>
                  </div>
                  <dl className="grid grid-cols-[68px_1fr] gap-y-2 text-[12.5px]">
                    <dt className="text-[#7a7364]">Name</dt>
                    <dd className="min-w-0 font-semibold text-[#1e1d1a]">
                      {selectedOrder.userId?.name || address.fullName || "—"}
                    </dd>
                    <dt className="text-[#7a7364]">Email</dt>
                    <dd className="min-w-0 break-all font-medium text-[#3c382f]">
                      {selectedOrder.userId?.email || address.email || "—"}
                    </dd>
                    <dt className="text-[#7a7364]">Phone</dt>
                    <dd className="min-w-0 font-medium text-[#3c382f]">
                      {selectedOrder.userId?.phone || address.phone || "—"}
                    </dd>
                    <dt className="text-[#7a7364]">Ship to</dt>
                    <dd className="min-w-0 font-medium leading-snug text-[#3c382f]">
                      {formattedAddress || "Shipping address not recorded"}
                    </dd>
                  </dl>
                </article>

                <article className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-4">
                  <div className="mb-3 flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1ebdc] text-[#7a6b48]">
                      <Truck size={16} />
                    </span>
                    <div className="leading-tight">
                      <strong className="block text-[14px] font-bold text-[#1e1d1a]">
                        Delivery
                      </strong>
                      <span className="text-[12px] text-[#7a7364]">
                        Shipment & tracking
                      </span>
                    </div>
                  </div>
                  <dl className="grid grid-cols-[68px_1fr] gap-y-2 text-[12.5px]">
                    <dt className="text-[#7a7364]">Status</dt>
                    <dd className="font-semibold text-[#1e1d1a]">{pretty(ss)}</dd>
                    <dt className="text-[#7a7364]">Courier</dt>
                    <dd className="font-medium text-[#3c382f]">
                      {selectedOrder.shipment?.courierName || "Not assigned"}
                    </dd>
                    <dt className="text-[#7a7364]">Tracking</dt>
                    <dd className="min-w-0 break-all font-medium text-[#3c382f]">
                      {selectedOrder.shipment?.trackingNumber || "—"}
                    </dd>
                    {selectedOrder.shipment?.trackingUrl && (
                      <>
                        <dt className="text-[#7a7364]">Link</dt>
                        <dd>
                          <a
                            href={selectedOrder.shipment.trackingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#b45309] hover:underline"
                          >
                            Track package <ExternalLink size={12} />
                          </a>
                        </dd>
                      </>
                    )}
                  </dl>
                </article>
              </div>
            </div>

            {/* Expandable Fulfillment & Tracking Editor */}
            {showEditorInModal && (
              <section
                ref={editorRef}
                className="rounded-2xl border border-[#f2d896] bg-[#fef7df]/75 p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[10px] font-bold tracking-[0.14em] text-[#a16207]">
                      UPDATE ORDER
                    </span>
                    <h3 className="text-[15px] font-bold text-[#1e1d1a]">
                      Fulfillment & tracking details
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#4f4b42]">
                    Order status
                    <select
                      value={draft.orderStatus}
                      onChange={(e) =>
                        setDraft((curr) => ({ ...curr, orderStatus: e.target.value }))
                      }
                      className={inputClass}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {pretty(s)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#4f4b42]">
                    Shipping status
                    <select
                      value={draft.shipmentStatus}
                      onChange={(e) =>
                        setDraft((curr) => ({
                          ...curr,
                          shipmentStatus: e.target.value,
                        }))
                      }
                      className={inputClass}
                    >
                      {SHIPPING_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {pretty(s)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#4f4b42]">
                    Courier partner
                    <input
                      value={draft.courierName}
                      onChange={(e) =>
                        setDraft((curr) => ({ ...curr, courierName: e.target.value }))
                      }
                      placeholder="e.g. Delhivery, Blue Dart"
                      className={inputClass}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#4f4b42]">
                    Tracking number
                    <input
                      value={draft.trackingNumber}
                      onChange={(e) =>
                        setDraft((curr) => ({
                          ...curr,
                          trackingNumber: e.target.value,
                        }))
                      }
                      placeholder="Enter tracking number"
                      className={inputClass}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#4f4b42] sm:col-span-2">
                    Tracking URL
                    <input
                      type="url"
                      value={draft.trackingUrl}
                      onChange={(e) =>
                        setDraft((curr) => ({ ...curr, trackingUrl: e.target.value }))
                      }
                      placeholder="https://courier.example/track/..."
                      className={inputClass}
                    />
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
                  {draft.trackingUrl && (
                    <a
                      href={draft.trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#a16207] hover:underline"
                    >
                      Preview tracking link <ExternalLink size={13} />
                    </a>
                  )}
                  <PrimaryButton
                    disabled={isBusy}
                    onClick={() => patchOrder(selectedOrder._id, draft)}
                  >
                    {isBusy ? (
                      <Loader variant="button" label="Saving…" />
                    ) : (
                      <>
                        <Check size={15} /> Save changes
                      </>
                    )}
                  </PrimaryButton>
                </div>
              </section>
            )}
          </div>

          {/* Modal Footer */}
          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-[#ede5d4] bg-[#fbf8f1] px-6 py-3.5">
            <SecondaryButton
              className="py-2 text-[13px]"
              onClick={() => {
                setShowEditorInModal((prev) => !prev);
                window.setTimeout(() => {
                  editorRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest",
                  });
                }, 60);
              }}
            >
              <Pencil size={14} />
              {showEditorInModal ? "Hide editor" : "Edit order"}
            </SecondaryButton>

            <SecondaryButton
              className="py-2 text-[13px]"
              onClick={() => {
                setShowEditorInModal(true);
                window.setTimeout(() => {
                  editorRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest",
                  });
                }, 60);
              }}
            >
              <Truck size={14} /> Fulfillment
            </SecondaryButton>

            {!isCancelled && selectedOrder.orderStatus !== "completed" && (
              <PrimaryButton
                className="py-2 text-[13px]"
                disabled={isBusy}
                onClick={() => handleMarkDelivered(selectedOrder)}
              >
                <CheckCircle2 size={15} /> Mark delivered
              </PrimaryButton>
            )}
          </footer>
        </section>
      </div>
    );
  })();

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Orders"]}
        title="Orders."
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
            <SecondaryButton onClick={scrollToOrdersTable}>
              Order book <ArrowRight size={15} />
            </SecondaryButton>
          </>
        }
      />

      {/* Command Center Hero Card (Matches Screenshot 1) */}
      <section className="bq-bento relative overflow-hidden bg-gradient-to-br from-[#fffdf7] via-[#fbf6e9] to-[#f8ecc8]/75 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-[640px]">
            <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
              ORDERS COMMAND CENTER
            </span>
            <h2 className="mt-1.5 text-[24px] font-extrabold tracking-[-0.025em] text-[#1e1d1a]">
              Orders, fulfillment and revenue.
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#6f6a5f]">
              Track order health, payment status, fulfillment progress and customer value without leaving the commerce workspace.
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-[#e6decb] bg-[#fffdf8]/90 px-4 py-2.5 shadow-xs">
            <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#5e584d]">
              <span className="h-2 w-2 rounded-full bg-[#10b981]" />
              Orders live
            </span>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <strong className="text-[19px] font-extrabold text-[#1e1d1a] tabular-nums">
                {stats.fulfilledOrders}/{stats.total}
              </strong>
              <span className="text-[12px] font-medium text-[#7a7364]">
                fulfilled orders
              </span>
            </div>
          </div>
        </div>

        {/* 6 Mini Metric Tiles */}
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {[
            {
              label: "Gross revenue",
              value: formatINR(stats.orderValue),
              meta: "Excludes cancellations",
              icon: TrendingUp,
              iconClass: "bg-[#dff5e8] text-[#059669]",
            },
            {
              label: "Paid revenue",
              value: formatINR(stats.paidRevenue),
              meta: `${stats.paidCount} paid orders`,
              icon: CreditCard,
              iconClass: "bg-[#fef0b8] text-[#92400e]",
            },
            {
              label: "Avg order value",
              value: formatINR(stats.avgOrderValue),
              meta: `${stats.active} active orders`,
              icon: Percent,
              iconClass: "bg-[#dbeafe] text-[#1d4ed8]",
            },
            {
              label: "Pending value",
              value: formatINR(stats.pendingValue),
              meta: `${stats.toFulfill} awaiting step`,
              icon: Clock,
              iconClass: "bg-[#fce7e4] text-[#b91c1c]",
            },
            {
              label: "Fulfilled orders",
              value: String(stats.fulfilledOrders),
              meta: `${stats.fulfillmentRate}% completion`,
              icon: CheckCircle2,
              iconClass: "bg-[#dff5e8] text-[#047857]",
            },
            {
              label: "Review queue",
              value: String(stats.needsAttention),
              meta: `${stats.paymentReview} pay · ${stats.returnedOrFailed} ship`,
              icon: AlertCircle,
              iconClass: "bg-[#fef3c7] text-[#a16207]",
            },
          ].map((tile) => {
            const TileIcon = tile.icon;
            return (
              <div
                key={tile.label}
                className="flex min-w-0 items-start gap-2.5 rounded-2xl border border-[#ece4d2] bg-[#fffdf8]/88 p-3.5 shadow-[0_6px_18px_-14px_rgba(60,48,24,0.3)]"
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${tile.iconClass}`}
                >
                  <TileIcon size={15} />
                </span>
                <div className="min-w-0 leading-tight">
                  <span className="block truncate text-[11px] font-medium text-[#7a7364]">
                    {tile.label}
                  </span>
                  <strong className="mt-1 block truncate text-[16px] font-extrabold text-[#1e1d1a] tabular-nums">
                    {tile.value}
                  </strong>
                  <span className="mt-0.5 block truncate text-[10.5px] text-[#8d8576]">
                    {tile.meta}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2-Column Analytics Row: Revenue Momentum + Top Customers */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Order Performance Bar Chart */}
        <article className="bq-bento flex flex-col justify-between p-6 xl:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
                REVENUE MOMENTUM
              </span>
              <h3 className="mt-1 text-[18px] font-bold text-[#1e1d1a]">
                Order performance
              </h3>
              <p className="mt-0.5 text-[12.5px] text-[#6f6a5f]">
                Live order revenue trend across your recent store periods.
              </p>
            </div>
            <button
              type="button"
              onClick={scrollToOrdersTable}
              className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[12.5px] font-bold text-[#3c382f] transition hover:text-[#a16207]"
            >
              Order book <ArrowRight size={14} />
            </button>
          </div>

          <div className="mt-5 flex flex-col items-stretch gap-5 rounded-2xl border border-[#ece4d2] bg-[#faf6eb]/85 p-5 sm:flex-row sm:items-end">
            <div className="shrink-0 sm:w-[165px]">
              <strong className="block text-[26px] font-extrabold leading-none tracking-tight text-[#1e1d1a] tabular-nums">
                {formatINR(stats.orderValue)}
              </strong>
              <span className="mt-1.5 block text-[12px] font-medium text-[#7a7364]">
                Booked order value
              </span>
              <span className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#059669]">
                {stats.active} active · {stats.paidCount} paid
              </span>
            </div>

            <div className="relative flex h-[112px] flex-1 items-end gap-2">
              {chartBuckets.map((bucket, idx) => {
                const heightPct = bucket.revenue
                  ? Math.max(16, Math.round((bucket.revenue / maxBucketRevenue) * 100))
                  : 12;
                const isSage = idx % 3 === 0;
                const isHovered = hoveredBarIdx === idx;
                return (
                  <div
                    key={bucket.key}
                    className="relative flex h-full flex-1 flex-col items-center justify-end"
                    onMouseEnter={() => setHoveredBarIdx(idx)}
                    onMouseLeave={() => setHoveredBarIdx(null)}
                  >
                    {isHovered && bucket.label !== "—" && (
                      <div className="pointer-events-none absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#e6decb] bg-[#1e1d1a] px-2.5 py-1 text-[10.5px] font-semibold text-[#fffdf8] shadow-md">
                        {bucket.label}: {formatINR(bucket.revenue)} ({bucket.count})
                      </div>
                    )}
                    <div
                      className="w-full rounded-t-[7px] transition-all duration-300"
                      style={{
                        height: `${heightPct}%`,
                        background: bucket.revenue
                          ? isSage
                            ? "linear-gradient(180deg, #5d9b7e 0%, #7fb29a 100%)"
                            : "linear-gradient(180deg, #c9a13c 0%, #e5c66c 100%)"
                          : "#ebe4d2",
                        opacity: hoveredBarIdx !== null && !isHovered ? 0.6 : 1,
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#ece4d2] bg-[#faf6eb]/65 px-4 py-3">
              <span className="block text-[11px] font-medium text-[#7a7364]">
                Paid revenue
              </span>
              <strong className="mt-0.5 block text-[15px] font-extrabold text-[#1e1d1a] tabular-nums">
                {formatINR(stats.paidRevenue)}
              </strong>
            </div>
            <div className="rounded-xl border border-[#ece4d2] bg-[#faf6eb]/65 px-4 py-3">
              <span className="block text-[11px] font-medium text-[#7a7364]">
                Pending value
              </span>
              <strong className="mt-0.5 block text-[15px] font-extrabold text-[#1e1d1a] tabular-nums">
                {formatINR(stats.pendingValue)}
              </strong>
            </div>
            <div className="rounded-xl border border-[#ece4d2] bg-[#faf6eb]/65 px-4 py-3">
              <span className="block text-[11px] font-medium text-[#7a7364]">
                Fulfillment rate
              </span>
              <strong className="mt-0.5 block text-[15px] font-extrabold text-[#1e1d1a] tabular-nums">
                {stats.fulfillmentRate}%
              </strong>
            </div>
          </div>
        </article>

        {/* Right: Top Customers */}
        <article className="bq-bento flex flex-col p-6 xl:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
                CUSTOMER HEALTH
              </span>
              <h3 className="mt-1 text-[18px] font-bold text-[#1e1d1a]">
                Top customers
              </h3>
              <p className="mt-0.5 text-[12.5px] text-[#6f6a5f]">
                Order volume, spend contribution and payment readiness.
              </p>
            </div>
            <span className="text-[12px] font-semibold text-[#7a7364]">
              Click to filter
            </span>
          </div>

          <div className="mt-5 flex flex-1 flex-col gap-3">
            {topCustomers.length ? (
              topCustomers.map((buyer, idx) => {
                const initials = buyer.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0] || "")
                  .join("")
                  .toUpperCase();
                const barPct = Math.max(8, Math.round((buyer.spend / topSpendMax) * 100));
                return (
                  <button
                    key={buyer.key}
                    type="button"
                    onClick={() => {
                      setSearch(buyer.email || buyer.name);
                      scrollToOrdersTable();
                    }}
                    className="flex flex-col gap-2.5 rounded-2xl border border-[#ece4d2] bg-[#faf6eb]/70 px-4 py-3 text-left transition hover:border-[#dfc98e] hover:bg-[#fffdf8]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#ece4d2] text-[11px] font-bold text-[#5e584d]">
                          {idx + 1}
                        </span>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f5e7b5] text-[12px] font-extrabold text-[#7a5b0c]">
                          {initials || "C"}
                        </span>
                        <div className="min-w-0 leading-tight">
                          <strong className="block truncate text-[13.5px] font-bold text-[#1e1d1a]">
                            {buyer.name}
                          </strong>
                          <span className="mt-0.5 block truncate text-[11.5px] text-[#7a7364]">
                            {buyer.ordersCount} {buyer.ordersCount === 1 ? "order" : "orders"} ·{" "}
                            {buyer.paidCount} paid
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right leading-tight">
                        <strong className="block text-[13.5px] font-extrabold text-[#1e1d1a] tabular-nums">
                          {formatINR(buyer.spend)}
                        </strong>
                        <span className="mt-0.5 block text-[10.5px] font-medium text-[#7a7364]">
                          Total spend
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e9e1ce]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#b88f1d] to-[#eab308]"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfd6c1] bg-[#faf6eb]/50 py-10 text-center text-[13px] font-medium text-[#7a7364]">
                <Users size={22} className="mb-2 text-[#9a9282]" />
                Customer rankings will appear once orders arrive.
              </div>
            )}
          </div>
        </article>
      </div>

      {/* Operations Queue: What needs attention (Matches Screenshot 2) */}
      <section className="bq-bento p-6">
        <div className="mb-4">
          <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
            OPERATIONS QUEUE
          </span>
          <h3 className="mt-1 text-[18px] font-bold text-[#1e1d1a]">
            What needs attention
          </h3>
          <p className="mt-0.5 text-[12.5px] text-[#6f6a5f]">
            Keep pending orders, fulfillment, payments and returns moving smoothly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Pending orders",
              value: stats.pendingOnly,
              desc: "New orders awaiting confirmation",
              icon: ClipboardList,
              iconClass: "bg-[#fef0b8] text-[#92400e]",
              onClick: () => {
                setViewTab("fulfillment");
                setFulfillmentFilter("pending");
                scrollToOrdersTable();
              },
            },
            {
              title: "Ready to ship",
              value: stats.processingOnly,
              desc: "Confirmed & processing fulfillment",
              icon: Box,
              iconClass: "bg-[#dff5e8] text-[#059669]",
              onClick: () => {
                setViewTab("fulfillment");
                setFulfillmentFilter("processing");
                scrollToOrdersTable();
              },
            },
            {
              title: "Payment review",
              value: stats.paymentReview,
              desc: "Failed or refunded transactions",
              icon: CreditCard,
              iconClass: "bg-[#dbeafe] text-[#1d4ed8]",
              onClick: () => {
                setViewTab("refunds");
                scrollToOrdersTable();
              },
            },
            {
              title: "Returns & issues",
              value: stats.returnedOrFailed,
              desc: "Failed deliveries or returns",
              icon: RotateCcw,
              iconClass: "bg-[#fce7e4] text-[#b91c1c]",
              onClick: () => {
                setViewTab("returns");
                scrollToOrdersTable();
              },
            },
          ].map((card) => {
            const CardIcon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#ece4d2] bg-[#faf6eb]/70 px-4 py-4 text-left transition hover:border-[#dfc98e] hover:bg-[#fffdf8]"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.iconClass}`}
                  >
                    <CardIcon size={16} />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <span className="block text-[11.5px] font-medium text-[#6f6a5f]">
                      {card.title}
                    </span>
                    <strong className="mt-1 block text-[20px] font-extrabold text-[#1e1d1a] tabular-nums">
                      {card.value}
                    </strong>
                    <span className="mt-0.5 block truncate text-[11px] text-[#7a7364]">
                      {card.desc}
                    </span>
                  </div>
                </div>
                <ArrowRight size={15} className="shrink-0 text-[#7a7364]" />
              </button>
            );
          })}
        </div>
      </section>

      {/* View Filter Pills */}
      <div ref={tableSectionRef} className="flex scroll-mt-[96px] flex-wrap items-center gap-2">
        {VIEW_TABS.map((tab) => {
          const active = viewTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[13px] font-semibold transition ${
                active
                  ? "border-[#e6d5a4] bg-[#fffdf8] text-[#1e1d1a] shadow-[0_6px_16px_-8px_rgba(90,72,36,0.25)]"
                  : "border-[#e8e0cf] bg-[#fffdf8]/60 text-[#5e584d] hover:bg-[#fffdf8] hover:text-[#1e1d1a]"
              }`}
            >
              <span>{tab.label}</span>
              {tabCounts[tab.id] > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums ${
                    active
                      ? "bg-[#fef0b8] text-[#92400e]"
                      : "bg-[#ede5d4] text-[#6f6a5f]"
                  }`}
                >
                  {tabCounts[tab.id]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar */}
      <FilterToolbar
        right={
          <div className="flex h-10 w-full min-w-[220px] items-center gap-2 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308] md:w-[270px]">
            <Search size={15} className="shrink-0 text-[#7d7668]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders, customers…"
              className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
            />
          </div>
        }
      >
        <select
          value={fulfillmentFilter}
          onChange={(e) => setFulfillmentFilter(e.target.value)}
          aria-label="Filter by fulfillment status"
          className={selectFilterClass}
        >
          <option value="all">All fulfillment</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {pretty(s)}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          aria-label="Filter by payment status"
          className={selectFilterClass}
        >
          <option value="all">All payments</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {pretty(s)}
            </option>
          ))}
        </select>

        <select
          value={shippingFilter}
          onChange={(e) => setShippingFilter(e.target.value)}
          aria-label="Filter by delivery status"
          className={selectFilterClass}
        >
          <option value="all">All deliveries</option>
          {SHIPPING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {pretty(s)}
            </option>
          ))}
        </select>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by date range"
          className={selectFilterClass}
        >
          <option value="all">All dates</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="border-0 bg-transparent px-2 text-[12.5px] font-semibold text-[#a16207] hover:underline"
          >
            Clear
          </button>
        )}
      </FilterToolbar>

      {/* Reusable DataTable */}
      {loading ? (
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading orders" />
        </div>
      ) : (
        <DataTable
          eyebrow="ORDER BOOK"
          title="Orders"
          columns={columns}
          rows={filteredOrders}
          rowActions={rowActions}
          initialPageSize={8}
          itemLabel="orders"
          emptyState={
            <div className="flex flex-col items-center gap-2">
              <ShoppingBag size={26} className="text-[#9a9282]" />
              <p className="text-[13.5px] font-medium text-[#6f6a5f]">
                {orders.length
                  ? "No matching orders for the selected filters."
                  : "New customer orders will appear here."}
              </p>
              {hasActiveFilters && (
                <SecondaryButton className="mt-2 py-2 text-[13px]" onClick={clearFilters}>
                  Clear filters
                </SecondaryButton>
              )}
            </div>
          }
        />
      )}

      {orderModal}
    </section>
  );
}
