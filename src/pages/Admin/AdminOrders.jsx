import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import "./AdminOrders.css";

const shippingStatuses = ["pending", "processing", "shipped", "in_transit", "out_for_delivery", "delivered", "failed", "returned", "cancelled"];
const orderStatuses = ["pending", "confirmed", "processing", "completed", "cancelled"];
const pretty = (value = "") => value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const date = (value) => value ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value)) : "—";

export default function AdminOrders() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = useCallback(async () => {
    const result = await apiRequest("/admin/orders", { token: session?.accessToken });
    setOrders(result.data);
    setDrafts(Object.fromEntries(result.data.map((order) => [order._id, {
      orderStatus: order.orderStatus,
      shipmentStatus: order.shipment?.shipmentStatus || order.shippingStatus || "pending",
      courierName: order.shipment?.courierName || "",
      trackingNumber: order.shipment?.trackingNumber || "",
      trackingUrl: order.shipment?.trackingUrl || "",
    }])));
  }, [session?.accessToken]);

  useEffect(() => {
    if (!session?.accessToken) { navigate("/signin", { replace: true, state: { from: { pathname: "/admin/orders" } } }); return; }
    if (session.user?.role !== "admin") { setLoading(false); return; }
    let cancelled = false;
    loadOrders().catch((requestError) => { if (!cancelled) setError(requestError.message || "Could not load orders."); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [loadOrders, navigate, session]);

  function edit(orderId, key, value) { setDrafts((previous) => ({ ...previous, [orderId]: { ...previous[orderId], [key]: value } })); }

  async function saveOrder(orderId) {
    setSavingId(orderId); setError(""); setNotice("");
    try {
      await apiRequest(`/admin/orders/${orderId}`, { method: "PATCH", token: session.accessToken, body: drafts[orderId] });
      await loadOrders(); setNotice("Order and shipping details saved.");
    } catch (requestError) { setError(requestError.message || "Could not save this order."); }
    finally { setSavingId(""); }
  }

  if (!session?.accessToken || loading) return <main className="admin-orders"><div className="admin-orders__loading">Loading orders…</div></main>;
  if (session.user?.role !== "admin") return <main className="admin-orders"><section className="admin-orders__denied"><h1>Admin access required</h1><p>Your account does not have permission to manage orders.</p><Link to="/">Return to store</Link></section></main>;

  return <main className="admin-orders"><div className="admin-orders__wrap">
    <header className="admin-orders__header"><div><p>REVIEWMYPROFILE · ADMIN</p><h1>Orders & shipping</h1><span>Manage customer orders, fulfillment status, and tracking information.</span></div><Link to="/">Back to store</Link></header>
    {error && <p className="admin-orders__alert admin-orders__alert--error" role="alert">{error}</p>}{notice && <p className="admin-orders__alert" role="status">{notice}</p>}
    <div className="admin-orders__summary"><b>{orders.length}</b><span>recent orders <small>(latest 250)</small></span></div>
    {orders.length ? <div className="admin-orders__list">{orders.map((order) => {
      const draft = drafts[order._id] || {};
      const address = order.shippingSnapshot || {};
      return <article className="admin-order" key={order._id}>
        <div className="admin-order__top"><div><p>{order.orderNumber} <span>· {date(order.createdAt)}</span></p><h2>{order.productId?.name || "Product"} {order.planId?.planName ? <small>· {order.planId.planName}</small> : null}</h2><span className="admin-order__customer">{order.userId?.name || "Customer"} · {order.userId?.email || ""}{order.userId?.phone ? ` · ${order.userId.phone}` : ""}</span></div><b>₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}</b></div>
        <div className="admin-order__body"><div className="admin-order__address"><b>Ship to</b><span>{address.fullName || "—"}</span><span>{address.phone || ""}</span><span>{[address.addressLine1, address.addressLine2, address.city, address.state, address.postalCode, address.country].filter(Boolean).join(", ") || "Shipping address not recorded"}</span></div>
          <div className="admin-order__fields"><label>Order status<select value={draft.orderStatus || "pending"} onChange={(event) => edit(order._id, "orderStatus", event.target.value)}>{orderStatuses.map((status) => <option key={status} value={status}>{pretty(status)}</option>)}</select></label>
            <label>Shipping status<select value={draft.shipmentStatus || "pending"} onChange={(event) => edit(order._id, "shipmentStatus", event.target.value)}>{shippingStatuses.map((status) => <option key={status} value={status}>{pretty(status)}</option>)}</select></label>
            <label>Courier<input value={draft.courierName || ""} onChange={(event) => edit(order._id, "courierName", event.target.value)} placeholder="Courier company" /></label>
            <label>Tracking number<input value={draft.trackingNumber || ""} onChange={(event) => edit(order._id, "trackingNumber", event.target.value)} placeholder="Tracking number" /></label>
            <label className="admin-order__tracking">Tracking URL<input type="url" value={draft.trackingUrl || ""} onChange={(event) => edit(order._id, "trackingUrl", event.target.value)} placeholder="https://courier.example/track/..." /></label>
            <button type="button" onClick={() => saveOrder(order._id)} disabled={savingId === order._id}>{savingId === order._id ? "Saving…" : "Save order update"}</button>
          </div>
        </div>
      </article>;
    })}</div> : <section className="admin-orders__empty">No orders yet. New customer orders will appear here.</section>}
  </div></main>;
}
