import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgePercent, Check, Copy, Pencil, Plus, Search, TicketPercent, Trash2, X } from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { confirmAction, notifyError, notifySuccess } from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import "./CouponsManagement.css";

const emptyForm = {
  code: "", description: "", discountType: "percentage", discountValue: "", maxDiscountAmount: "",
  applicability: "all_products", productIds: [], minimumOrderAmount: "0", startsAt: "", expiresAt: "",
  usageLimit: "0", perUserLimit: "0", isActive: true,
};
const asLocalDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};
const price = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function CouponsManagement() {
  const { session } = useAuth();
  const [coupons, setCoupons] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [couponResponse, productResponse] = await Promise.all([
        apiRequest("/admin/coupons", { token: session.accessToken }),
        apiRequest("/admin/products", { token: session.accessToken }),
      ]);
      setCoupons(couponResponse.data || []);
      setProducts((productResponse.data || []).filter((item) => item.productType));
    } catch (error) { notifyError(error.message || "Coupons could not be loaded."); }
    finally { setLoading(false); }
  }, [session.accessToken]);

  useEffect(() => { loadData(); }, [loadData]);

  const visibleCoupons = useMemo(() => coupons.filter((coupon) => `${coupon.code} ${coupon.description}`.toLowerCase().includes(query.trim().toLowerCase())), [coupons, query]);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  function openCreate() { setEditing(null); setForm(emptyForm); setFormOpen(true); }
  function openEdit(coupon) {
    setEditing(coupon);
    setFormOpen(true);
    setForm({
      code: coupon.code || "", description: coupon.description || "", discountType: coupon.discountType || "percentage",
      discountValue: String(coupon.discountValue ?? ""), maxDiscountAmount: String(coupon.maxDiscountAmount || ""),
      applicability: coupon.applicability || "all_products", productIds: (coupon.productIds || []).map((item) => String(item._id || item)),
      minimumOrderAmount: String(coupon.minimumOrderAmount || 0), startsAt: asLocalDateTime(coupon.startsAt),
      expiresAt: asLocalDateTime(coupon.expiresAt), usageLimit: String(coupon.usageLimit || 0),
      perUserLimit: String(coupon.perUserLimit || 0), isActive: coupon.isActive !== false,
    });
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
      const result = await apiRequest(editing ? `/admin/coupons/${editing._id}` : "/admin/coupons", {
        method: editing ? "PATCH" : "POST", token: session.accessToken, body: payload,
      });
      notifySuccess(result.message || (editing ? "Coupon updated." : "Coupon created."));
      setEditing(null);
      setFormOpen(false);
      await loadData();
    } catch (error) { notifyError(error.message || "Coupon could not be saved."); }
    finally { setSaving(false); }
  }

  async function deleteCoupon(coupon) {
    const accepted = await confirmAction({
      title: `Delete ${coupon.code}?`,
      message: "Coupons with paid orders will be deactivated so order history remains accurate.",
      confirmLabel: "Delete coupon", tone: "danger",
    });
    if (!accepted) return;
    try {
      const result = await apiRequest(`/admin/coupons/${coupon._id}`, { method: "DELETE", token: session.accessToken });
      notifySuccess(result.message || "Coupon deleted.");
      await loadData();
    } catch (error) { notifyError(error.message || "Coupon could not be deleted."); }
  }

  async function toggleStatus(coupon) {
    try {
      const result = await apiRequest(`/admin/coupons/${coupon._id}`, { method: "PATCH", token: session.accessToken, body: { ...coupon, productIds: (coupon.productIds || []).map((item) => String(item._id || item)), isActive: !coupon.isActive } });
      notifySuccess(result.message || "Coupon status updated.");
      await loadData();
    } catch (error) { notifyError(error.message || "Coupon status could not be changed."); }
  }

  async function copyCode(code) {
    try { await navigator.clipboard.writeText(code); notifySuccess(`${code} copied.`); }
    catch { notifyError("Could not copy coupon code."); }
  }

  return <section className="sa-coupons">
    <header className="sa-coupons__header">
      <div><p className="sa-coupons__eyebrow">SUPER ADMIN / STORE</p><h1>Coupons</h1><p>Create card-only discounts and choose which products they cover.</p></div>
      <button className="sa-coupons__primary" type="button" onClick={openCreate}><Plus size={16} /> Create coupon</button>
    </header>

    <div className="sa-coupons__metrics">
      <article><span><TicketPercent size={17} /></span><div><small>Coupons</small><strong>{coupons.length}</strong></div></article>
      <article><span><Check size={17} /></span><div><small>Active now</small><strong>{coupons.filter((item) => item.isActive).length}</strong></div></article>
      <article><span><BadgePercent size={17} /></span><div><small>Successful uses</small><strong>{coupons.reduce((sum, item) => sum + Number(item.usedCount || 0), 0)}</strong></div></article>
    </div>

    <div className="sa-coupons__toolbar"><div><h2>All coupons</h2><p>Only one-time card orders can use these codes.</p></div><label><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search codes" /></label></div>

    {loading ? <Loader variant="compact" label="Loading coupons" /> : visibleCoupons.length ? <div className="sa-coupons__table-wrap"><table className="sa-coupons__table"><thead><tr><th>Coupon</th><th>Discount</th><th>Applies to</th><th>Uses</th><th>Validity</th><th>Status</th><th aria-label="Actions" /></tr></thead><tbody>{visibleCoupons.map((coupon) => <tr key={coupon._id}>
      <td><div className="sa-coupons__code-row"><strong>{coupon.code}</strong><button type="button" aria-label={`Copy ${coupon.code}`} onClick={() => copyCode(coupon.code)}><Copy size={13} /></button></div><small>{coupon.description || "Card purchase coupon"}</small></td>
      <td><strong>{coupon.discountType === "percentage" ? `${coupon.discountValue}%` : price(coupon.discountValue)}</strong>{coupon.discountType === "percentage" && coupon.maxDiscountAmount > 0 && <small>Up to {price(coupon.maxDiscountAmount)}</small>}</td>
      <td><strong>{coupon.applicability === "all_products" ? "All card products" : `${coupon.productIds?.length || 0} selected cards`}</strong>{coupon.minimumOrderAmount > 0 && <small>Min. order {price(coupon.minimumOrderAmount)}</small>}</td>
      <td><strong>{coupon.usedCount || 0}{coupon.usageLimit > 0 ? ` / ${coupon.usageLimit}` : ""}</strong>{coupon.perUserLimit > 0 && <small>{coupon.perUserLimit} per customer</small>}</td>
      <td><strong>{coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : "No expiry"}</strong><small>{coupon.startsAt ? `Starts ${new Date(coupon.startsAt).toLocaleDateString()}` : "Available immediately"}</small></td>
      <td><button type="button" className={`sa-coupons__status ${coupon.isActive ? "is-active" : ""}`} onClick={() => toggleStatus(coupon)}>{coupon.isActive ? "Active" : "Paused"}</button></td>
      <td><div className="sa-coupons__actions"><button type="button" aria-label={`Edit ${coupon.code}`} onClick={() => openEdit(coupon)}><Pencil size={15} /></button><button type="button" aria-label={`Delete ${coupon.code}`} onClick={() => deleteCoupon(coupon)}><Trash2 size={15} /></button></div></td>
    </tr>)}</tbody></table></div> : <div className="sa-coupons__empty"><span><TicketPercent size={22} /></span><h3>{query ? "No coupons match that search" : "No coupons yet"}</h3><p>{query ? "Try a different code." : "Create your first coupon for a card purchase."}</p>{!query && <button type="button" onClick={openCreate}><Plus size={15} /> Create coupon</button>}</div>}

    <CouponFormModal
      open={formOpen}
      editing={editing}
      form={form}
      products={products}
      saving={saving}
      update={update}
      close={() => { setEditing(null); setForm(emptyForm); setFormOpen(false); }}
      submit={saveCoupon}
    />
  </section>;
}

function CouponFormModal({ open, editing, form, products, saving, update, close, submit }) {
  if (!open) return null;
  return <div className="sa-coupon-modal" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section className="sa-coupon-modal__card" role="dialog" aria-modal="true" aria-labelledby="coupon-modal-title">
      <header><div><p className="sa-coupons__eyebrow">CARD PURCHASE DISCOUNT</p><h2 id="coupon-modal-title">{editing ? "Edit coupon" : "Create coupon"}</h2><p>Coupons never apply to subscriptions.</p></div><button type="button" aria-label="Close" onClick={close}><X size={18} /></button></header>
      <form onSubmit={submit}>
        <div className="sa-coupon-form__grid">
          <label>Coupon code<input required maxLength={32} value={form.code} onChange={(event) => update("code", event.target.value.toUpperCase())} placeholder="e.g. BLINQ20" /></label>
          <label>Description <span>Optional</span><input maxLength={240} value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="Summer card offer" /></label>
          <label>Discount type<select value={form.discountType} onChange={(event) => update("discountType", event.target.value)}><option value="percentage">Percentage</option><option value="fixed">Fixed amount</option></select></label>
          <label>Discount value<div className="sa-coupon-form__input-suffix"><input required type="number" min="0.01" step="0.01" max={form.discountType === "percentage" ? "100" : undefined} value={form.discountValue} onChange={(event) => update("discountValue", event.target.value)} placeholder="20" /><b>{form.discountType === "percentage" ? "%" : "₹"}</b></div></label>
          {form.discountType === "percentage" && <label>Maximum discount <span>Optional</span><input type="number" min="0" step="1" value={form.maxDiscountAmount} onChange={(event) => update("maxDiscountAmount", event.target.value)} placeholder="No cap" /> </label>}
          <label>Minimum order value <span>Optional</span><input type="number" min="0" step="1" value={form.minimumOrderAmount} onChange={(event) => update("minimumOrderAmount", event.target.value)} /></label>
          <label>Starts at <span>Optional</span><input type="datetime-local" value={form.startsAt} onChange={(event) => update("startsAt", event.target.value)} /></label>
          <label>Expires at <span>Optional</span><input type="datetime-local" value={form.expiresAt} onChange={(event) => update("expiresAt", event.target.value)} /></label>
          <label>Total uses <span>0 means unlimited</span><input type="number" min="0" step="1" value={form.usageLimit} onChange={(event) => update("usageLimit", event.target.value)} /></label>
          <label>Uses per customer <span>0 means unlimited</span><input type="number" min="0" step="1" value={form.perUserLimit} onChange={(event) => update("perUserLimit", event.target.value)} /></label>
        </div>

        <fieldset className="sa-coupon-form__scope"><legend>Eligible cards</legend><div className="sa-coupon-form__radio-grid">
          <label className={form.applicability === "all_products" ? "is-selected" : ""}><input type="radio" name="coupon-scope" checked={form.applicability === "all_products"} onChange={() => update("applicability", "all_products")} /><span><strong>All card products</strong><small>Apply to every active physical card.</small></span><Check size={16} /></label>
          <label className={form.applicability === "selected_products" ? "is-selected" : ""}><input type="radio" name="coupon-scope" checked={form.applicability === "selected_products"} onChange={() => update("applicability", "selected_products")} /><span><strong>Selected cards</strong><small>Choose exactly which products qualify.</small></span><Check size={16} /></label>
        </div>
        {form.applicability === "selected_products" && <div className="sa-coupon-form__products">{products.map((product) => <label key={product._id}><input type="checkbox" checked={form.productIds.includes(String(product._id))} onChange={(event) => update("productIds", event.target.checked ? [...form.productIds, String(product._id)] : form.productIds.filter((id) => id !== String(product._id)))} /><span>{product.name}</span>{product.isActive === false && <small>Inactive</small>}</label>)}{!products.length && <p>No card products found. Add a product first.</p>}</div>}
        </fieldset>

        <label className="sa-coupon-form__active"><input type="checkbox" checked={form.isActive} onChange={(event) => update("isActive", event.target.checked)} /> Coupon is active</label>
        <footer><button type="button" className="sa-coupon-modal__cancel" onClick={close}>Cancel</button><button type="submit" className="sa-coupons__primary" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Create coupon"}<ArrowRight size={15} /></button></footer>
      </form>
    </section>
  </div>;
}
