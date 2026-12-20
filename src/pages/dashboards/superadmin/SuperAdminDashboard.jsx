import { useCallback, useEffect, useMemo, useState } from "react";

import { Link, Navigate, useNavigate } from "react-router-dom";

import { QRCodeSVG } from "qrcode.react";

import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  MapPin,
  PackageCheck,
  RefreshCw,
  Search,
  Truck,
  QrCode,
  UserRound,
  ShoppingBag,
  Download,
  Copy,
  Link2,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  LockKeyhole,
  Package,
  Plus,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  Star,
  Activity,
  Building2,
  CircleDollarSign,
  Eye,
  MapPinned,
  TrendingUp,
  Users,
  CreditCard,
  Newspaper,
  Mail,
  Inbox,
  TicketPercent,
} from "lucide-react";

import {
  useNotificationMessage,
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";

import { apiAssetUrl, apiRequest } from "../../../api/client.js";

import MediaPicker from "../../../components/MediaPicker.jsx";

import Loader from "../../../components/common/Loader.jsx";
import PhoneNumberInput from "../../../components/common/PhoneNumberInput.jsx";

import { useAuth } from "../../../auth/AuthContext.jsx";
import BlogsManagement from "./BlogsManagement.jsx";
import NewsletterManagement from "./NewsletterManagement.jsx";
import ContactLeads from "./ContactLeads.jsx";
import CouponsManagement from "./CouponsManagement.jsx";

import "./SuperAdminDashboard.css";

const tabs = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "qr", label: "QR Generator", icon: QrCode },
  { id: "encryption", label: "Encrypt / Decrypt", icon: LockKeyhole },
  { id: "products", label: "Products", icon: Package },
  { id: "blogs", label: "Blogs", icon: Newspaper },
  { id: "newsletter", label: "Newsletter", icon: Mail },
  { id: "leads", label: "Leads", icon: Inbox },
  { id: "coupons", label: "Coupons", icon: TicketPercent },
];

export default function SuperAdminDashboard() {
  const { session } = useAuth();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (!session?.accessToken) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{ from: { pathname: "/dashboard/superadmin" } }}
      />
    );
  }

  if (session.user?.role !== "superadmin") {
    return <Navigate to="/error/403" replace state={{ from: "/dashboard/superadmin" }} />;
  }

  const activeItem = tabs.find((t) => t.id === activeTab);

  return (
    <main className="master-dashboard superadmin-dashboard">
      <div
        className={`superadmin-layout ${sidebarCollapsed ? "sidebar-collapsed" : ""
          }`}
      >
        {/* LEFT SIDEBAR */}
        <aside className="superadmin-sidebar">
          <div className="superadmin-sidebar__brand">
            <div className="superadmin-sidebar__brand-icon">
              <LayoutDashboard size={19} />
            </div>

            {!sidebarCollapsed && (
              <div className="superadmin-sidebar__brand-text">
                <strong>Blinq</strong>
                <span>Admin Console</span>
              </div>
            )}

            <button
              type="button"
              className="superadmin-sidebar__toggle"
              onClick={() =>
                setSidebarCollapsed((prev) => !prev)
              }
              title={
                sidebarCollapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
              aria-label={
                sidebarCollapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen size={18} />
              ) : (
                <PanelLeftClose size={18} />
              )}
            </button>
          </div>

          <p className="superadmin-sidebar__section-label">
            WORKSPACE
          </p>

          <nav
            className="superadmin-sidebar__nav"
            aria-label="Dashboard navigation"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  title={sidebarCollapsed ? tab.label : undefined}
                  onClick={() => setActiveTab(tab.id)}
                  className={`superadmin-sidebar__item ${activeTab === tab.id ? "is-active" : ""
                    }`}
                  aria-current={
                    activeTab === tab.id ? "page" : undefined
                  }
                >
                  <Icon size={18} />

                  {!sidebarCollapsed && (
                    <span className="superadmin-sidebar__item-label">
                      {tab.label}
                    </span>
                  )}

                  {activeTab === tab.id && <i />}
                </button>
              );
            })}
          </nav>

          <div className="superadmin-sidebar__bottom">
            <Link
              to="/"
              className="superadmin-sidebar__store-link"
              title={sidebarCollapsed ? "Back to store" : undefined}
            >
              <ArrowLeft size={16} />

              {!sidebarCollapsed && <span>Back to store</span>}
            </Link>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="superadmin-main">

          <div className="superadmin-main__content">
            {activeTab === "dashboard" && <AdminOverview token={session.accessToken} />}

            {activeTab === "profile" && <SuperAdminProfile />}

            {activeTab === "orders" && <OrdersDashboard />}

            {activeTab === "qr" && <QRGenerator />}

            {activeTab === "encryption" && <ContactDataTool />}

            {activeTab === "products" && <ProductsDashboard />}

            {activeTab === "blogs" && <BlogsManagement />}

            {activeTab === "newsletter" && <NewsletterManagement />}

            {activeTab === "leads" && <ContactLeads />}

            {activeTab === "coupons" && <CouponsManagement />}
          </div>
        </div>
      </div>
    </main>
  );
}

function AdminOverview({ token }) {
  const [dashboard, setDashboard] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [rangeDays, setRangeDays] = useState(14);
  const [hoveredView, setHoveredView] = useState(null);

  const loadDashboard = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await apiRequest(`/admin/dashboard?days=${rangeDays}`, { token });
      setDashboard(response.data);
      setHoveredView(null);
    } catch {
      // apiRequest reports failures through the shared notification system.
    } finally {
      setRefreshing(false);
    }
  }, [rangeDays, token]);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  if (!dashboard && refreshing) return <Loader variant="inline" label="Loading dashboard" />;
  if (!dashboard) return <section className="sa-overview-empty"><p>Dashboard data is unavailable.</p><button type="button" onClick={loadDashboard}>Try again</button></section>;

  const summary = dashboard.summary || {};
  const maxViews = Math.max(1, ...(dashboard.chart || []).map((item) => item.views || 0));
  const maxSales = Math.max(1, ...(dashboard.chart || []).map((item) => item.sales || 0));
  const maxProfileViews = Math.max(1, ...(dashboard.mostViewed || []).map((item) => item.views || 0));
  const maxCityViews = Math.max(1, ...(dashboard.activeCities || []).map((item) => item.views || 0));
  const formatDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "—";
  const formatTime = (value) => value ? new Date(value).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
  const viewCoordinates = (dashboard.chart || []).map((item, index, all) => ({
    ...item,
    x: all.length <= 1 ? 50 : (index / (all.length - 1)) * 560,
    y: 104 - ((item.views || 0) / maxViews) * 88,
  }));
  const viewPoints = viewCoordinates.map((item) => `${item.x},${item.y}`).join(" ");
  const hoveredViewIndex = hoveredView ? viewCoordinates.findIndex((item) => item.date === hoveredView.date) : -1;

  return (
    <section className="sa-overview">
      <header className="sa-overview__header">
        <div><span className="sa-overview__eyebrow">ADMIN OVERVIEW</span><h1>Dashboard</h1><p>Platform activity and performance · last {rangeDays} days</p></div>
        <button className="sa-overview__refresh" type="button" onClick={loadDashboard} disabled={refreshing}><RefreshCw size={15} className={refreshing ? "is-spinning" : ""} /> Refresh</button>
      </header>

      <div className="sa-overview__metrics">
        <MetricCard icon={Users} label="Total users" value={summary.users} tone="green" />
        <MetricCard icon={Building2} label="Business profiles" value={summary.businesses} tone="sage" />
        <MetricCard icon={CreditCard} label="Card buyers" value={summary.cardBuyers} detail={`${Number(summary.cardsSold || 0).toLocaleString()} cards sold`} tone="blue" />
        <MetricCard icon={RefreshCw} label="Active subscriptions" value={summary.activeSubscriptions} detail={`${Number(summary.subscriptions || 0).toLocaleString()} total`} tone="violet" />
        <MetricCard icon={ShoppingBag} label="Paid sales" value={summary.sales} tone="gold" />
        <MetricCard icon={CircleDollarSign} label="Collected revenue" value={`₹${Number(summary.revenue || 0).toLocaleString("en-IN")}`} tone="green" />
      </div>

      <div className="sa-overview__grid">
        <article className="sa-overview__panel sa-overview__panel--trend">
          <div className="sa-overview__panel-head"><div><h2>Paid sales</h2><p>Completed card and subscription purchases by day</p></div><span className="sa-overview__period"><Activity size={14} /> Last {rangeDays} days</span></div>
          <div className="sa-overview__chart-legend"><span><i className="is-sales" /> Paid orders</span><strong>{(dashboard.chart || []).reduce((sum, item) => sum + (item.sales || 0), 0)} orders</strong></div>
          <div className="sa-overview__chart">
            <div className="sa-overview__chart-ylabels"><span>{maxSales}</span><span>{Math.ceil(maxSales / 2)}</span><span>0</span></div>
            <div className="sa-overview__chart-bars" aria-label="Paid orders for each of the last 14 days">{(dashboard.chart || []).map((item) => <span key={item.date} title={`${formatDate(item.date)} · ${item.sales} paid orders · ₹${Number(item.revenue || 0).toLocaleString("en-IN")}`} style={{ height: item.sales ? `${Math.max(4, (item.sales / maxSales) * 100)}%` : "0%" }} />)}</div>
          </div>
          <div className="sa-overview__chart-labels">{(dashboard.chart || []).filter((_, index, all) => index === 0 || index === Math.floor((all.length - 1) / 2) || index === all.length - 1).map((item) => <span key={item.date}>{formatDate(item.date)}</span>)}</div>
          <div className="sa-overview__chart-footer"><span><CircleDollarSign size={14} /> ₹{Number((dashboard.chart || []).reduce((sum, item) => sum + (item.revenue || 0), 0)).toLocaleString("en-IN")} collected in this period</span></div>
        </article>

        <article className="sa-overview__panel sa-overview__panel--activity">
          <div className="sa-overview__panel-head"><div><h2>Recent activity</h2><p>Latest profile visits and actions</p></div><Activity size={18} /></div>
          <div className="sa-overview__activity-list">{dashboard.recentActivity?.length ? dashboard.recentActivity.map((item) => <div className="sa-overview__activity" key={item.id}><PersonAvatar name={item.name} image={item.image} className="sa-overview__activity-avatar" /><div><strong>{item.name}</strong><span>{item.label}{item.city && item.city !== "Unknown" ? ` · ${item.city}` : ""}</span></div><time>{formatTime(item.at)}</time></div>) : <EmptyNote>No activity has been recorded yet.</EmptyNote>}</div>
        </article>

        <article className="sa-overview__panel sa-overview__panel--signups">
          <div className="sa-overview__panel-head"><div><h2>Recent signups</h2><p>Newest accounts on Blinq</p></div><Users size={18} /></div>
          {dashboard.recentSignups?.length ? <div className="sa-overview__signup-list">{dashboard.recentSignups.map((user) => <div className="sa-overview__signup" key={user.id}><PersonAvatar name={user.name} image={user.image} className="sa-overview__avatar" /><div><strong>{user.name}</strong><span>{(user.accountType || "standard").replaceAll("_", " ")}</span></div><time>{formatDate(user.createdAt)}</time></div>)}</div> : <EmptyNote>No signups yet.</EmptyNote>}
        </article>

        <article className="sa-overview__panel sa-overview__panel--views">
          <div className="sa-overview__panel-head"><div><h2>Profile views</h2><p>Daily public profile visits · last {rangeDays} days</p></div><div className="sa-overview__view-tools"><div className="sa-overview__range" aria-label="Profile view chart range">{[7, 14, 30].map((days) => <button type="button" key={days} className={rangeDays === days ? "is-active" : ""} aria-pressed={rangeDays === days} onClick={() => setRangeDays(days)}>{days}D</button>)}</div><Eye size={18} /></div></div>
          <div className="sa-overview__chart sa-overview__chart--views"><div className="sa-overview__chart-ylabels"><span>{maxViews.toLocaleString()}</span><span>{Math.ceil(maxViews / 2).toLocaleString()}</span><span>0</span></div><svg viewBox="0 0 560 112" preserveAspectRatio="none" role="img" aria-label={`Profile views over the last ${rangeDays} days`}><path className="sa-overview__chart-fill" d={`M ${viewPoints} L 560,112 L 0,112 Z`} /><polyline points={viewPoints} />{viewCoordinates.map((item) => <circle key={item.date} cx={item.x} cy={item.y} r={hoveredView?.date === item.date ? 5 : 3} tabIndex={0} aria-label={`${formatDate(item.date)}: ${item.views} views`} onMouseEnter={() => setHoveredView(item)} onMouseLeave={() => setHoveredView(null)} onFocus={() => setHoveredView(item)} onBlur={() => setHoveredView(null)}><title>{`${formatDate(item.date)}: ${item.views} profile views`}</title></circle>)}</svg>{hoveredView && <div className="sa-overview__chart-tooltip" style={{ left: `${Math.min(91, Math.max(5, (hoveredViewIndex / Math.max(1, viewCoordinates.length - 1)) * 100))}%` }}><strong>{Number(hoveredView.views).toLocaleString()} views</strong><span>{formatDate(hoveredView.date)}</span></div>}</div>
          <div className="sa-overview__chart-labels">{(dashboard.chart || []).filter((_, index, all) => index === 0 || index === Math.floor((all.length - 1) / 2) || index === all.length - 1).map((item) => <span key={item.date}>{formatDate(item.date)}</span>)}</div>
          <div className="sa-overview__chart-footer"><span><Eye size={14} /> {(dashboard.chart || []).reduce((sum, item) => sum + (item.views || 0), 0).toLocaleString()} profile visits</span></div>
        </article>

        <article className="sa-overview__panel sa-overview__panel--rankings">
          <div className="sa-overview__panel-head"><div><h2>Most viewed profiles</h2><p>All time profile visits</p></div><Eye size={18} /></div>
          {dashboard.mostViewed?.length ? <div className="sa-overview__rank-list">{dashboard.mostViewed.map((item, index) => <div className="sa-overview__rank" key={item.slug}><div className="sa-overview__rank-label"><span><b>{String(index + 1).padStart(2, "0")}</b>{item.name}</span><strong>{Number(item.views).toLocaleString()}</strong></div><div className="sa-overview__bar"><i style={{ width: `${(item.views / maxProfileViews) * 100}%` }} /></div></div>)}</div> : <EmptyNote>No profile views have been recorded yet.</EmptyNote>}
        </article>

        <article className="sa-overview__panel sa-overview__panel--cities">
          <div className="sa-overview__panel-head"><div><h2>Most active cities</h2><p>Recent profile views by visitor city</p></div><MapPinned size={18} /></div>
          {dashboard.activeCities?.length ? <div className="sa-overview__city-chart">{dashboard.activeCities.map((item, index) => <div className="sa-overview__city-row" key={`${item._id || "city"}-${index}`}><div className="sa-overview__city-label"><span><MapPinned size={13} />{item._id || "Unreported location"}</span><strong>{Number(item.views).toLocaleString()} views</strong></div><div className="sa-overview__bar sa-overview__bar--city"><i style={{ width: `${(item.views / maxCityViews) * 100}%` }} /></div></div>)}</div> : <EmptyNote>City data appears when the deployment proxy provides visitor city details.</EmptyNote>}
        </article>
      </div>
    </section>
  );
}

function MetricCard({ icon: Icon, label, value, detail, tone }) {
  return <article className={`sa-overview__metric sa-overview__metric--${tone}`}><span className="sa-overview__metric-icon"><Icon size={18} /></span><div><span>{label}</span><strong>{value ?? 0}</strong>{detail && <small>{detail}</small>}</div><TrendingUp className="sa-overview__metric-trend" size={15} /></article>;
}

function EmptyNote({ children }) { return <p className="sa-overview__empty-note">{children}</p>; }

function PersonAvatar({ name, image, className = "" }) {
  return <span className={className}><span className="sa-overview__avatar-initial" aria-hidden="true">{(name || "U").trim().slice(0, 1).toUpperCase()}</span>{image && <img src={apiAssetUrl(image)} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} />}</span>;
}

const emptyProduct = {
  name: "", slug: "", category: "", productType: "business_card", badge: "",
  description: "", price: "", originalPrice: "", saving: "", cardQuantity: "1",
  images: [], image: "", features: [""], isActive: true,
};

const productTypeOptions = [
  ["business_card", "Business card"], ["personal_card", "Personal card"],
  ["google_review_card", "Google review"], ["vehicle_safety_tag", "Vehicle safety"],
  ["pet_safety_tag", "Pet safety"], ["family_safety_tag", "Family safety"],
  ["luggage_safety_tag", "Travel / luggage safety"],
];

function ProductsDashboard() {
  const { session } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(emptyProduct);
  const [galleryPreview, setGalleryPreview] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiRequest("/admin/products", { token: session.accessToken });
      setProducts(response.data || []);
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Products could not be loaded.");
    } finally { setLoading(false); }
  }, [session.accessToken]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  useEffect(() => {
    if (!galleryPreview) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setGalleryPreview(null);
      if (event.key === "ArrowLeft") setGalleryPreview((current) => ({ ...current, index: (current.index - 1 + current.product.images.length) % current.product.images.length }));
      if (event.key === "ArrowRight") setGalleryPreview((current) => ({ ...current, index: (current.index + 1) % current.product.images.length }));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [galleryPreview]);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const resetForm = () => { setForm(emptyProduct); setEditingId(""); };

  const editProduct = (product) => {
    setEditingId(product._id);
    setForm({
      ...emptyProduct, ...product,
      category: product.category || "", badge: product.badge || "", productType: product.productType || "business_card",
      isActive: product.isActive !== false,
      price: String(product.price ?? ""), originalPrice: String(product.originalPrice ?? ""),
      saving: String(product.saving ?? ""), cardQuantity: String(product.cardQuantity || 1),
      images: product.images || [], image: product.image || product.images?.[0] || "",
      features: product.features?.length ? product.features : [""],
    });
    document.getElementById("superadmin-product-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const uploadProductImages = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    if (form.images.length + files.length > 30) {
      notifyError("A product can have up to 30 images.");
      return;
    }
    const body = new FormData();
    files.forEach((file) => body.append("images", file));
    setUploadingImages(true);
    try {
      const response = await apiRequest("/admin/products/images", {
        method: "POST", token: session.accessToken, body,
      });
      const uploadedImages = response.data.images || [];
      setForm((current) => ({
        ...current,
        images: [...current.images, ...uploadedImages],
        image: current.image || uploadedImages[0] || "",
      }));
      notifySuccess(`${uploadedImages.length} product image${uploadedImages.length === 1 ? "" : "s"} uploaded.`);
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Product images could not be uploaded.");
    } finally { setUploadingImages(false); }
  };

  const updateFeature = (index, value) => setForm((current) => ({
    ...current,
    features: current.features.map((feature, featureIndex) => featureIndex === index ? value : feature),
  }));

  const removeProductImage = (image) => setForm((current) => {
    const images = current.images.filter((item) => item !== image);
    return { ...current, images, image: current.image === image ? (images[0] || "") : current.image };
  });

  const submitProduct = async (event) => {
    event.preventDefault();
    setSaving(true);
    const body = {
      name: form.name, slug: form.slug, category: form.category, productType: form.productType,
      badge: form.badge, description: form.description, price: form.price,
      originalPrice: form.originalPrice || form.price, saving: form.saving || 0,
      cardQuantity: form.cardQuantity || 1,
      images: form.images,
      image: form.image,
      features: form.features.map((value) => value.trim()).filter(Boolean),
      isActive: form.isActive,
    };
    try {
      await apiRequest(editingId ? `/admin/products/${editingId}` : "/admin/products", {
        method: editingId ? "PATCH" : "POST", token: session.accessToken, body,
      });
      notifySuccess(editingId ? "Product updated." : "Product created.");
      resetForm();
      await loadProducts();
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Product could not be saved.");
    } finally { setSaving(false); }
  };

  const removeProduct = async (product) => {
    const confirmed = await confirmAction({
      title: "Delete this product?",
      message: `“${product.name}” will be permanently deleted, even if it has purchase history. Historical orders may no longer show this product’s details.`,
      confirmLabel: "Delete product",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      const response = await apiRequest(`/admin/products/${product._id}`, { method: "DELETE", token: session.accessToken });
      notifySuccess(response.message || "Product permanently deleted.");
      await loadProducts();
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Product could not be deleted.");
    }
  };

  return (
    <section className="sa-products-page">
      <header className="sa-products-heading">
        <div><p className="blinq-qr-eyebrow">SUPER ADMIN / CATALOG</p><h1>Products</h1><p>Manage the products shown across the Blinq store.</p></div>
        <span>{products.length} products</span>
      </header>

      <form id="superadmin-product-form" className="sa-products-form" onSubmit={submitProduct}>
        <div className="sa-products-form__title"><div><span>{editingId ? "EDIT PRODUCT" : "NEW PRODUCT"}</span><h2>{editingId ? "Update product" : "Add a product"}</h2></div>{editingId && <button type="button" className="sa-products-quiet" onClick={resetForm}><X size={16}/> Cancel edit</button>}</div>
        <div className="sa-products-fields">
          <label>Product name<input name="name" value={form.name} onChange={updateField} required maxLength={160}/></label>
          <label>Product URL slug<input name="slug" value={form.slug} onChange={updateField} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={160} placeholder="custom-nfc-card"/></label>
          <label>Category<input name="category" value={form.category} onChange={updateField} required maxLength={80} placeholder="Business Cards"/></label>
          <label>Product type<select name="productType" value={form.productType} onChange={updateField}>{productTypeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label>Price (₹)<input type="number" name="price" value={form.price} onChange={updateField} min="0" step="1" required/></label>
          <label>Original price (₹)<input type="number" name="originalPrice" value={form.originalPrice} onChange={updateField} min="0" step="1"/></label>
          <label>Saving (₹)<input type="number" name="saving" value={form.saving} onChange={updateField} min="0" step="1"/></label>
          <label>Cards per order<input type="number" name="cardQuantity" value={form.cardQuantity} onChange={updateField} min="1" step="1" required/></label>
          <label>Badge<input name="badge" value={form.badge} onChange={updateField} maxLength={60} placeholder="Bestseller"/></label>
          <label className="sa-products-fields__wide">Description<textarea name="description" value={form.description} onChange={updateField} rows="3" maxLength={2000}/></label>
          <div className="sa-products-fields__wide sa-product-media">
            <div className="sa-product-media__heading"><div><strong>Product images</strong><small>Upload several JPG, PNG, or WebP images (up to 5 MB each).</small></div><label className="sa-product-upload"><ImagePlus size={16}/>{uploadingImages ? "Uploading…" : "Upload images"}<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploadingImages || form.images.length >= 30} onChange={uploadProductImages}/></label></div>
            {form.images.length > 0 ? <div className="sa-product-image-grid">{form.images.map((image, index) => <article className={`sa-product-image-card ${form.image === image ? "is-primary" : ""}`} key={`${image}-${index}`}>
              <button type="button" className="sa-product-image-card__preview" onClick={() => setGalleryPreview({ product: { name: form.name || "Product images", images: form.images }, index })} aria-label={`Preview product image ${index + 1}`}><img src={image.startsWith("/src/") ? image : apiAssetUrl(image)} alt={`Product image ${index + 1}`}/></button>
              <div className="sa-product-image-card__footer"><label><input type="radio" name="primaryProductImage" checked={form.image === image} onChange={() => setForm((current) => ({ ...current, image }))}/><Star size={14} fill={form.image === image ? "currentColor" : "none"}/>{form.image === image ? "Primary" : "Set primary"}</label><button type="button" onClick={() => removeProductImage(image)} aria-label={`Remove image ${index + 1}`}><X size={15}/></button></div>
            </article>)}</div> : <div className="sa-product-media__empty">Uploaded product images will appear here.</div>}
          </div>
          <div className="sa-products-fields__wide sa-product-features"><div className="sa-product-media__heading"><div><strong>Product features</strong><small>Add each feature as its own item.</small></div></div>
            <div className="sa-product-feature-list">{form.features.map((feature, index) => <div className="sa-product-feature-row" key={`feature-${index}`}><span>{String(index + 1).padStart(2, "0")}</span><input value={feature} onChange={(event) => updateFeature(index, event.target.value)} maxLength={300} aria-label={`Product feature ${index + 1}`} placeholder={`Feature ${index + 1}`}/><button type="button" onClick={() => setForm((current) => ({ ...current, features: current.features.filter((_, featureIndex) => featureIndex !== index) }))} aria-label={`Remove feature ${index + 1}`}><X size={15}/></button></div>)}</div>
            <button type="button" className="sa-products-add-feature" onClick={() => setForm((current) => ({ ...current, features: [...current.features, ""] }))}><Plus size={15}/> Add feature</button>
          </div>
          <label className="sa-products-active"><input type="checkbox" name="isActive" checked={form.isActive} onChange={updateField}/> Visible in store</label>
        </div>
        <div className="sa-products-form__actions"><button type="submit" disabled={saving || uploadingImages}>{saving ? <Loader variant="button" label="Saving…" /> : editingId ? <Pencil size={16}/> : <Plus size={16}/>} {!saving && (editingId ? "Save changes" : "Create product")}</button></div>
      </form>

      <div className="sa-products-list-head"><div><span>CATALOG</span><h2>All products</h2></div><button type="button" onClick={loadProducts}><RefreshCw size={15}/> Refresh</button></div>
      {loading ? <Loader variant="compact" label="Loading products" /> : products.length ? <div className="sa-products-list">{products.map((product) => <article className={`sa-products-row ${product.isActive ? "" : "is-inactive"}`} key={product._id}>
        {product.images?.length ? <button type="button" className="sa-products-row__image" onClick={() => setGalleryPreview({ product, index: 0 })} aria-label={`View images for ${product.name}`}><img src={product.image?.startsWith("/src/") ? product.image : apiAssetUrl(product.image)} alt={product.name} loading="lazy"/><span>{product.images.length > 1 ? `${product.images.length} images` : "View image"}</span></button> : <div className="sa-products-row__no-image"><ImagePlus size={20}/></div>}
        <div className="sa-products-row__main"><strong>{product.name}</strong><small>/{product.slug} · {product.category || "Other"}</small><span>{product.description}</span></div>
        <div className="sa-products-row__price"><strong>₹{Number(product.price || 0).toLocaleString("en-IN")}</strong><small>{product.isActive ? "Visible" : "Archived"}</small></div>
        <div className="sa-products-row__actions"><button type="button" onClick={() => editProduct(product)} aria-label={`Edit ${product.name}`}><Pencil size={16}/></button><button type="button" onClick={() => removeProduct(product)} aria-label={`Delete ${product.name}`}><Trash2 size={16}/></button></div>
      </article>)}</div> : <div className="sa-products-empty"><Package size={24}/><p>No products yet. Add the first product above.</p></div>}
      {galleryPreview && <div className="sa-product-gallery-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setGalleryPreview(null); }}><section className="sa-product-gallery" role="dialog" aria-modal="true" aria-label={`${galleryPreview.product.name} images`}><header><div><span>PRODUCT IMAGES</span><strong>{galleryPreview.product.name}</strong></div><button type="button" onClick={() => setGalleryPreview(null)} aria-label="Close image gallery"><X size={19}/></button></header><div className="sa-product-gallery__stage"><button type="button" aria-label="Previous image" disabled={galleryPreview.product.images.length < 2} onClick={() => setGalleryPreview((current) => ({ ...current, index: (current.index - 1 + current.product.images.length) % current.product.images.length }))}><ChevronLeft size={23}/></button><img src={galleryPreview.product.images[galleryPreview.index]?.startsWith("/src/") ? galleryPreview.product.images[galleryPreview.index] : apiAssetUrl(galleryPreview.product.images[galleryPreview.index])} alt={`${galleryPreview.product.name} image ${galleryPreview.index + 1}`}/><button type="button" aria-label="Next image" disabled={galleryPreview.product.images.length < 2} onClick={() => setGalleryPreview((current) => ({ ...current, index: (current.index + 1) % current.product.images.length }))}><ChevronRight size={23}/></button></div><footer><span>Use ← → keys to browse</span><strong>{galleryPreview.index + 1} / {galleryPreview.product.images.length}</strong></footer></section></div>}
    </section>
  );
}

function ContactDataTool() {
  const { session } = useAuth();
  const [plainValue, setPlainValue] = useState("");
  const [encryptedValue, setEncryptedValue] = useState("");
  const [decryptedInput, setDecryptedInput] = useState("");
  const [decryptedValue, setDecryptedValue] = useState("");
  const [working, setWorking] = useState("");

  const runAction = async (action, value) => {
    setWorking(action);
    try {
      const response = await apiRequest(`/admin/contact-data/${action}`, {
        method: "POST",
        token: session.accessToken,
        body: { value },
      });
      if (action === "encrypt") setEncryptedValue(response.data.value);
      else setDecryptedValue(response.data.value);
      notifySuccess(action === "encrypt" ? "Value encrypted successfully." : "Value decrypted successfully.");
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || `Could not ${action} this value.`);
    } finally {
      setWorking("");
    }
  };

  const copyValue = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      notifySuccess("Copied to clipboard.");
    } catch {
      notifyError("Could not copy this value. Select and copy it manually.");
    }
  };

  return (
    <div className="blinq-crypto-page">
      <header className="blinq-qr-heading">
        <div>
          <p className="blinq-qr-eyebrow">SUPER ADMIN / SECURITY</p>
          <h2>Encrypt or decrypt a value</h2>
          <p>Use Blinq’s server-side contact data encryption format.</p>
        </div>
        <span className="blinq-qr-heading-icon"><LockKeyhole size={23} /></span>
      </header>

      <div className="blinq-crypto-grid">
        <section className="blinq-qr-form-card">
          <div className="blinq-qr-card-heading"><span className="blinq-qr-step">01</span><div><h3>Encrypt a value</h3><p>Enter plain text to create an encrypted value.</p></div></div>
          <label className="blinq-crypto-field"><span>Plain text</span><textarea rows={4} maxLength={10000} value={plainValue} onChange={(event) => { setPlainValue(event.target.value); setEncryptedValue(""); }} placeholder="Email, phone, or other text" /></label>
          <button className="blinq-crypto-action" type="button" disabled={!plainValue.trim() || Boolean(working)} onClick={() => runAction("encrypt", plainValue)}>{working === "encrypt" ? "Encrypting…" : "Encrypt"}</button>
          {encryptedValue && <div className="blinq-crypto-result"><label className="blinq-crypto-field"><span>Encrypted value</span><textarea rows={4} readOnly value={encryptedValue} /></label><button className="blinq-crypto-copy" type="button" onClick={() => copyValue(encryptedValue)}><Copy size={15} /> Copy</button></div>}
        </section>

        <section className="blinq-qr-preview-card blinq-crypto-card">
          <div className="blinq-qr-card-heading"><span className="blinq-qr-step">02</span><div><h3>Decrypt a value</h3><p>Paste a Blinq encrypted value to reveal its text.</p></div></div>
          <label className="blinq-crypto-field"><span>Encrypted text</span><textarea rows={4} maxLength={10000} value={decryptedInput} onChange={(event) => { setDecryptedInput(event.target.value); setDecryptedValue(""); }} placeholder="enc:v1:…" /></label>
          <button className="blinq-crypto-action" type="button" disabled={!decryptedInput.trim() || Boolean(working)} onClick={() => runAction("decrypt", decryptedInput)}>{working === "decrypt" ? "Decrypting…" : "Decrypt"}</button>
          {decryptedValue && <div className="blinq-crypto-result"><label className="blinq-crypto-field"><span>Decrypted value</span><textarea rows={4} readOnly value={decryptedValue} /></label><button className="blinq-crypto-copy" type="button" onClick={() => copyValue(decryptedValue)}><Copy size={15} /> Copy</button></div>}
        </section>
      </div>
    </div>
  );
}

const initialProfile = {
  name: "",
  email: "",
  phone: "",
  phoneCountryCode: "+91",
  profilePhoto: "",
};

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="gr-profile-field">
      <span>{label}</span>

      <div className="gr-profile-password">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required
          minLength={label === "New password" ? 8 : undefined}
        />

        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </label>
  );
}

function SuperAdminProfile() {
  const { session, setSession } = useAuth();

  const [profile, setProfile] = useState(initialProfile);

  const [loading, setLoading] = useState(true);

  const [savingProfile, setSavingProfile] = useState(false);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMessage, setProfileMessage] =
    useNotificationMessage("success");

  const [profileError, setProfileError] =
    useNotificationMessage("error");

  const [photoMessage, setPhotoMessage] =
    useNotificationMessage("success");

  const [photoError, setPhotoError] =
    useNotificationMessage("error");

  const [passwordMessage, setPasswordMessage] =
    useNotificationMessage("success");

  const [passwordError, setPasswordError] =
    useNotificationMessage("error");

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const previewUrl = apiAssetUrl(profile.profilePhoto);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await apiRequest("/users/profile", {
          token: session?.accessToken,
        });

        if (!cancelled) {
          setProfile({
            ...initialProfile,
            ...res.data,
          });
        }
      } catch (e) {
        if (!cancelled) {
          setProfileError(e.message || "Could not load profile.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session?.accessToken]);

  function syncSession(next) {
    setProfile({
      ...initialProfile,
      ...next,
    });

    setSession({
      ...session,
      user: {
        ...session?.user,
        ...next,
      },
    });
  }

  async function saveProfile(e) {
    e.preventDefault();

    setSavingProfile(true);
    setProfileError("");
    setProfileMessage("");

    try {
      const res = await apiRequest("/users/profile", {
        method: "PATCH",
        token: session?.accessToken,
        body: {
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          phoneCountryCode: profile.phoneCountryCode,
        },
      });

      syncSession(res.data);
      setProfileMessage("Profile details saved.");
    } catch (e) {
      setProfileError(e.message || "Could not save profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function applyPhoto(selection) {
    setUploadingPhoto(true);
    setPhotoError("");
    setPhotoMessage("");

    try {
      if (selection.file) {
        const fd = new FormData();

        fd.append("photo", selection.file);

        const res = await apiRequest("/users/profile/photo", {
          method: "POST",
          token: session?.accessToken,
          body: fd,
        });

        syncSession(res.data);
      } else {
        const res = await apiRequest("/users/profile", {
          method: "PATCH",
          token: session?.accessToken,
          body: {
            profilePhoto: selection.url,
          },
        });

        syncSession(res.data);
      }

      setPhotoMessage("Profile photo updated.");
    } catch (e) {
      setPhotoError(e.message || "Could not update photo.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (passwords.newPassword !== passwords.confirmPassword) {
      return setPasswordError("New passwords do not match.");
    }

    if (passwords.newPassword.length < 8) {
      return setPasswordError(
        "Password must be at least 8 characters."
      );
    }

    setChangingPassword(true);

    try {
      const res = await apiRequest("/users/profile/password", {
        method: "PATCH",
        token: session?.accessToken,
        body: {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordMessage(
        res.message || "Password changed successfully."
      );
    } catch (e) {
      setPasswordError(e.message || "Could not change password.");
    } finally {
      setChangingPassword(false);
    }
  }

  if (loading) {
    return (
      <Loader
        variant="inline"
        label="Loading your profile..."
      />
    );
  }

  return (
    <div className="gr-profile-page">
      {/* PROFILE PHOTO */}
      <section className="gr-panel gr-profile-panel">
        <div className="gr-profile-section-heading">
          <div>
            <h3>Profile photo</h3>
            <p>Your account profile image.</p>
          </div>
        </div>

        <div className="gr-profile-photo-form">
          <div className="gr-profile-photo-preview">
            {previewUrl ? (
              <img src={previewUrl} alt="Profile preview" />
            ) : (
              <span>
                {profile.name?.slice(0, 1)?.toUpperCase() || "U"}
              </span>
            )}
          </div>

          <div className="gr-profile-photo-controls">
            <MediaPicker
              value={profile.profilePhoto}
              category="profile"
              label={uploadingPhoto ? "Saving photo…" : "Choose photo"}
              disabled={uploadingPhoto}
              onApply={applyPhoto}
              supportingText="Upload a photo, paste a link, or choose an avatar."
            />

            <small>JPG, PNG or WebP. Max 5 MB.</small>
          </div>
        </div>

        {photoMessage && (
          <p className="gr-profile-message">{photoMessage}</p>
        )}

        {photoError && (
          <p className="gr-profile-error">{photoError}</p>
        )}
      </section>

      {/* PERSONAL DETAILS */}
      <section className="gr-panel gr-profile-panel">
        <div className="gr-profile-section-heading">
          <div>
            <h3>Personal details</h3>
            <p>Update your account contact information.</p>
          </div>
        </div>

        <form className="gr-profile-form" onSubmit={saveProfile}>
          <label className="gr-profile-field">
            <span>Full name</span>

            <input
              value={profile.name || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  name: e.target.value,
                })
              }
              autoComplete="name"
              required
            />
          </label>

          <label className="gr-profile-field">
            <span>Email address</span>

            <input
              type="email"
              value={profile.email || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  email: e.target.value,
                })
              }
              autoComplete="email"
              required
            />
          </label>

          <label className="gr-profile-field">
            <span>Phone number</span>

            <PhoneNumberInput value={profile.phone} countryCode={profile.phoneCountryCode} onValueChange={(phone) => setProfile((current) => ({ ...current, phone }))} onCountryCodeChange={(phoneCountryCode) => setProfile((current) => ({ ...current, phoneCountryCode }))} autoComplete="tel-national" placeholder="Add a phone number" />
          </label>

          <div className="gr-profile-form-actions">
            {profileMessage && (
              <p className="gr-profile-message">
                {profileMessage}
              </p>
            )}

            {profileError && (
              <p className="gr-profile-error">
                {profileError}
              </p>
            )}

            <button
              type="submit"
              className="gr-profile-primary"
              disabled={savingProfile}
            >
              {savingProfile ? "Saving…" : "Save profile"}
            </button>
          </div>
        </form>
      </section>

      {/* CHANGE PASSWORD */}
      <section className="gr-panel gr-profile-panel">
        <div className="gr-profile-section-heading">
          <div>
            <h3>Change password</h3>
            <p>Use a password of at least 8 characters.</p>
          </div>
        </div>

        <form className="gr-profile-form" onSubmit={changePassword}>
          <PasswordField
            label="Current password"
            value={passwords.currentPassword}
            onChange={(v) =>
              setPasswords({
                ...passwords,
                currentPassword: v,
              })
            }
            autoComplete="current-password"
          />

          <PasswordField
            label="New password"
            value={passwords.newPassword}
            onChange={(v) =>
              setPasswords({
                ...passwords,
                newPassword: v,
              })
            }
            autoComplete="new-password"
          />

          <PasswordField
            label="Confirm new password"
            value={passwords.confirmPassword}
            onChange={(v) =>
              setPasswords({
                ...passwords,
                confirmPassword: v,
              })
            }
            autoComplete="new-password"
          />

          <div className="gr-profile-form-actions">
            {passwordMessage && (
              <p className="gr-profile-message">
                {passwordMessage}
              </p>
            )}

            {passwordError && (
              <p className="gr-profile-error">
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              className="gr-profile-primary"
              disabled={changingPassword}
            >
              {changingPassword
                ? "Changing…"
                : "Change password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

const shippingStatuses = [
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

const orderStatuses = [
  "pending",
  "confirmed",
  "processing",
  "completed",
  "cancelled",
];

const pretty = (v = "") =>
  v.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (v) =>
  v
    ? new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(v))
    : "—";

const formatAmount = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN")}`;

function OrdersDashboard() {
  const { session } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadOrders = useCallback(async () => {
    const res = await apiRequest("/admin/orders", {
      token: session?.accessToken,
    });

    const data = res.data || [];

    setOrders(data);

    setDrafts(
      Object.fromEntries(
        data.map((o) => [
          o._id,
          {
            orderStatus: o.orderStatus || "pending",
            shipmentStatus:
              o.shipment?.shipmentStatus ||
              o.shippingStatus ||
              "pending",
            courierName: o.shipment?.courierName || "",
            trackingNumber: o.shipment?.trackingNumber || "",
            trackingUrl: o.shipment?.trackingUrl || "",
          },
        ])
      )
    );
  }, [session?.accessToken]);

  useEffect(() => {
    if (!session?.accessToken) {
      navigate("/signin", {
        replace: true,
        state: {
          from: {
            pathname: "/dashboard/superadmin",
          },
        },
      });

      return;
    }

    let cancelled = false;

    loadOrders()
      .catch((e) => {
        if (!cancelled) {
          notifyError(e.message || "Could not load orders.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loadOrders, navigate, session?.accessToken]);

  const stats = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter(
        (o) => o.orderStatus === "pending"
      ).length,
      processing: orders.filter(
        (o) => o.orderStatus === "processing"
      ).length,
      completed: orders.filter(
        (o) => o.orderStatus === "completed"
      ).length,
    }),
    [orders]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return orders.filter((o) => {
      const found =
        !q ||
        [
          o.orderNumber,
          o.productId?.name,
          o.packageId?.name,
          o.userId?.name,
          o.userId?.email,
          o.userId?.phone,
          o.shippingSnapshot?.fullName,
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));

      return (
        found &&
        (statusFilter === "all" ||
          o.orderStatus === statusFilter)
      );
    });
  }, [orders, search, statusFilter]);

  function edit(id, key, value) {
    setDrafts((p) => ({
      ...p,
      [id]: {
        ...p[id],
        [key]: value,
      },
    }));
  }

  async function refresh() {
    setRefreshing(true);

    try {
      await loadOrders();
    } catch (e) {
      notifyError(e.message || "Could not refresh.");
    } finally {
      setRefreshing(false);
    }
  }

  async function saveOrder(id) {
    setSavingId(id);

    try {
      await apiRequest(`/admin/orders/${id}`, {
        method: "PATCH",
        token: session.accessToken,
        body: drafts[id],
      });

      await loadOrders();

      notifySuccess("Order and shipping details saved.");
    } catch (e) {
      notifyError(e.message || "Could not save order.");
    } finally {
      setSavingId("");
    }
  }

  if (loading) {
    return (
      <main className="admin-orders">
        <Loader label="Loading orders..." />
      </main>
    );
  }

  return (
    <main className="admin-orders">
      <div className="admin-orders__wrap">
        <header className="admin-orders__header">
          <div className="admin-orders__header-top">
            <Link to="/" className="admin-orders__back">
              <ArrowLeft size={15} />
              Back to store
            </Link>

            <button
              className="admin-orders__refresh"
              onClick={refresh}
              disabled={refreshing}
            >
              <RefreshCw
                size={14}
                className={refreshing ? "is-spinning" : ""}
              />

              {refreshing ? "Refreshing" : "Refresh"}
            </button>
          </div>

          <div className="admin-orders__heading">
            <div>
              <p className="admin-orders__eyebrow">
                BLINQ / ADMINISTRATION
              </p>

              <h1>
                Orders <span>&</span> shipping
              </h1>

              <p className="admin-orders__description">
                Manage customer orders, fulfillment and delivery details.
              </p>
            </div>

            <div className="admin-orders__header-mark">
              <PackageCheck size={25} />
            </div>
          </div>
        </header>

        {/* ORDER STATS */}
        <section className="admin-orders__stats">
          <article className="admin-orders__stat admin-orders__stat--total">
            <div className="admin-orders__stat-icon">
              <Box size={18} />
            </div>

            <div>
              <span>Total orders</span>
              <strong>{stats.total}</strong>
              <small>All orders</small>
            </div>
          </article>

          <article className="admin-orders__stat">
            <div className="admin-orders__stat-icon">
              <Clock3 size={18} />
            </div>

            <div>
              <span>Pending</span>
              <strong>{stats.pending}</strong>
              <small>Awaiting action</small>
            </div>
          </article>

          <article className="admin-orders__stat">
            <div className="admin-orders__stat-icon">
              <Truck size={18} />
            </div>

            <div>
              <span>Processing</span>
              <strong>{stats.processing}</strong>
              <small>Being fulfilled</small>
            </div>
          </article>

          <article className="admin-orders__stat">
            <div className="admin-orders__stat-icon">
              <PackageCheck size={18} />
            </div>

            <div>
              <span>Completed</span>
              <strong>{stats.completed}</strong>
              <small>Completed orders</small>
            </div>
          </article>
        </section>

        {/* ORDER MANAGEMENT */}
        <section className="admin-orders__workspace">
          <div className="admin-orders__toolbar">
            <div>
              <p className="admin-orders__eyebrow">
                ORDER MANAGEMENT
              </p>

              <h2>
                All orders <span>({filtered.length})</span>
              </h2>
            </div>

            <div className="admin-orders__filters">
              <label className="admin-orders__search">
                <Search size={16} />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search orders..."
                />
              </label>

              <label className="admin-orders__status-filter">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All statuses</option>

                  {orderStatuses.map((s) => (
                    <option key={s} value={s}>
                      {pretty(s)}
                    </option>
                  ))}
                </select>

                <ChevronDown size={14} />
              </label>
            </div>
          </div>

          {filtered.length ? (
            <div className="admin-orders__list">
              {filtered.map((order) => {
                const d = drafts[order._id] || {};
                const a = order.shippingSnapshot || {};
                const busy = savingId === order._id;

                return (
                  <article
                    className="admin-order"
                    key={order._id}
                  >
                    <div className="admin-order__top">
                      <div className="admin-order__identity">
                        <div className="admin-order__number">
                          <span>ORDER</span>
                          <strong>
                            {order.orderNumber || "—"}
                          </strong>
                        </div>

                        <span className="admin-order__date">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>

                      <div className="admin-order__amount">
                        <span>Order total</span>
                        <strong>
                          {formatAmount(order.totalAmount)}
                        </strong>
                      </div>
                    </div>

                    <div className="admin-order__product">
                      <div className="admin-order__product-icon">
                        <PackageCheck size={19} />
                      </div>

                      <div className="admin-order__product-info">
                        <h3>
                          {order.productId?.name ||
                            order.packageId?.name ||
                            "Product"}
                        </h3>

                        {order.planId?.planName && (
                          <span>{order.planId.planName}</span>
                        )}

                        {order.lineItems?.length > 1 && (
                          <ul className="admin-order__line-items">
                            {order.lineItems.map((it, i) => (
                              <li
                                key={`${it.productId?._id || i}-${i}`}
                              >
                                {it.productId?.name || "Item"} ×{" "}
                                {it.quantity}
                                {it.variant
                                  ? ` · ${it.variant}`
                                  : ""}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="admin-order__customer">
                        <span>Customer</span>

                        <strong>
                          {order.userId?.name || "Customer"}
                        </strong>

                        <small>
                          {order.userId?.email || "—"}
                        </small>

                        {order.userId?.phone && (
                          <small>{order.userId.phone}</small>
                        )}
                      </div>
                    </div>

                    <div className="admin-order__content">
                      {/* DELIVERY ADDRESS */}
                      <section className="admin-order__address">
                        <div className="admin-order__section-heading">
                          <MapPin size={15} />
                          <h4>Delivery address</h4>
                        </div>

                        <strong>{a.fullName || "—"}</strong>

                        {a.phone && <span>{a.phone}</span>}

                        <p>
                          {[
                            a.addressLine1,
                            a.addressLine2,
                            a.city,
                            a.state,
                            a.postalCode,
                            a.country,
                          ]
                            .filter(Boolean)
                            .join(", ") ||
                            "Shipping address not recorded"}
                        </p>
                      </section>

                      {/* FULFILLMENT & TRACKING */}
                      <section className="admin-order__editor">
                        <div className="admin-order__section-heading">
                          <Truck size={15} />
                          <h4>Fulfilment & tracking</h4>
                        </div>

                        <div className="admin-order__fields">
                          <label>
                            <span>Order status</span>

                            <select
                              value={d.orderStatus || "pending"}
                              onChange={(e) =>
                                edit(
                                  order._id,
                                  "orderStatus",
                                  e.target.value
                                )
                              }
                            >
                              {orderStatuses.map((s) => (
                                <option key={s} value={s}>
                                  {pretty(s)}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label>
                            <span>Shipping status</span>

                            <select
                              value={d.shipmentStatus || "pending"}
                              onChange={(e) =>
                                edit(
                                  order._id,
                                  "shipmentStatus",
                                  e.target.value
                                )
                              }
                            >
                              {shippingStatuses.map((s) => (
                                <option key={s} value={s}>
                                  {pretty(s)}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label>
                            <span>Courier partner</span>

                            <input
                              value={d.courierName || ""}
                              onChange={(e) =>
                                edit(
                                  order._id,
                                  "courierName",
                                  e.target.value
                                )
                              }
                              placeholder="e.g. Delhivery"
                            />
                          </label>

                          <label>
                            <span>Tracking number</span>

                            <input
                              value={d.trackingNumber || ""}
                              onChange={(e) =>
                                edit(
                                  order._id,
                                  "trackingNumber",
                                  e.target.value
                                )
                              }
                              placeholder="Enter tracking number"
                            />
                          </label>

                          <label className="admin-order__tracking">
                            <span>Tracking URL</span>

                            <input
                              type="url"
                              value={d.trackingUrl || ""}
                              onChange={(e) =>
                                edit(
                                  order._id,
                                  "trackingUrl",
                                  e.target.value
                                )
                              }
                              placeholder="https://courier.example/track/..."
                            />
                          </label>
                        </div>

                        <div className="admin-order__actions">
                          {d.trackingUrl && (
                            <a
                              href={d.trackingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="admin-order__preview-link"
                            >
                              Preview tracking link
                              <ExternalLink size={13} />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => saveOrder(order._id)}
                            disabled={busy}
                          >
                            {busy ? (
                              <Loader
                                variant="button"
                                label="Saving"
                              />
                            ) : (
                              <>
                                <Check size={15} />
                                Save changes
                              </>
                            )}
                          </button>
                        </div>
                      </section>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="admin-orders__empty">
              <div className="admin-orders__empty-icon">
                <Search size={22} />
              </div>

              <h3>
                {orders.length
                  ? "No matching orders"
                  : "No orders yet"}
              </h3>

              <p>
                {orders.length
                  ? "Try changing your search or status filter."
                  : "New customer orders will appear here."}
              </p>

              {(search || statusFilter !== "all") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                  }}
                >
                  Clear filters
                  <ArrowUpRight size={14} />
                </button>
              )}
            </div>
          )}
        </section>

        <footer className="admin-orders__footer">
          <span>BLINQ ADMIN</span>
          <span>Order management</span>
        </footer>
      </div>
    </main>
  );
}

function QRGenerator() {
  const [url, setUrl] = useState("");
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [size, setSize] = useState(280);

  function generate(e) {
    e.preventDefault();

    let value = url.trim();

    if (!value) {
      notifyError("Enter a URL to generate QR.");
      return;
    }

    if (!/^https?:\/\//i.test(value)) {
      value = `https://${value}`;
    }

    try {
      const u = new URL(value);

      if (!["http:", "https:"].includes(u.protocol)) {
        throw new Error();
      }

      setGeneratedUrl(u.href);
      setCopied(false);
    } catch {
      notifyError("Please enter a valid website URL.");
    }
  }

  function download() {
    const svg = document.querySelector("#blinq-qr-svg");

    if (!svg) return;

    const xml = new XMLSerializer().serializeToString(svg);

    const blob = new Blob([xml], {
      type: "image/svg+xml;charset=utf-8",
    });

    const objectUrl = URL.createObjectURL(blob);
    const qrImage = new Image();

    qrImage.onload = () => {
      const canvas = document.createElement("canvas");

      canvas.width = 1200;
      canvas.height = 1200;

      const ctx = canvas.getContext("2d");

      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, 1200, 1200);

      ctx.drawImage(qrImage, 40, 40, 1120, 1120);

      const logo = new Image();

      logo.onload = () => {
        const logoSize = 220;
        const x = (canvas.width - logoSize) / 2;
        const y = (canvas.height - logoSize) / 2;

        const pad = 24;
        const radius = 28;

        ctx.fillStyle = "#ffffff";

        ctx.beginPath();

        ctx.roundRect(
          x - pad,
          y - pad,
          logoSize + pad * 2,
          logoSize + pad * 2,
          radius
        );

        ctx.fill();

        ctx.drawImage(logo, x, y, logoSize, logoSize);

        const a = document.createElement("a");

        a.href = canvas.toDataURL("image/png");
        a.download = "blinq-qr-code.png";
        a.click();

        URL.revokeObjectURL(objectUrl);
      };

      logo.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        notifyError("Could not load Blinq logo for export.");
      };

      logo.src =
        "/src/assets/Blinq_Logo_Pack/02_Symbol_Only/Transparent/blinq-symbol-512px.png";
    };

    qrImage.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      notifyError("Could not export QR image.");
    };

    qrImage.src = objectUrl;
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(generatedUrl);

      setCopied(true);

      setTimeout(() => setCopied(false), 1800);
    } catch {
      notifyError("Unable to copy URL.");
    }
  }

  return (
    <div className="blinq-qr-page">
      <div className="blinq-qr-heading">
        <div>
          <span className="blinq-qr-eyebrow">
            QUICK TOOL / QR
          </span>

          <h2>Create a QR code</h2>

          <p>
            Turn any website link into a clean, downloadable QR code.
          </p>
        </div>

        <div className="blinq-qr-heading-icon">
          <QrCode size={23} />
        </div>
      </div>

      <div className="blinq-qr-grid">
        {/* QR DETAILS */}
        <section className="blinq-qr-form-card">
          <div className="blinq-qr-card-heading">
            <span className="blinq-qr-step">01</span>

            <div>
              <h3>QR details</h3>
              <p>Enter the destination link below.</p>
            </div>
          </div>

          <form onSubmit={generate} className="blinq-qr-form">
            <label htmlFor="blinq-qr-url">Website URL</label>

            <div className="blinq-qr-input-wrap">
              <Link2 size={17} />

              <input
                id="blinq-qr-url"
                type="text"
                inputMode="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://yourwebsite.com"
              />
            </div>

            <div className="blinq-qr-hint">
              You can enter a URL with or without https://
            </div>

            <button className="blinq-qr-generate" type="submit">
              <QrCode size={17} />
              Generate QR code
            </button>
          </form>

          {/* PREVIEW SIZE */}
          <div className="blinq-qr-size">
            <label htmlFor="blinq-qr-size">Preview size</label>

            <select
              id="blinq-qr-size"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            >
              <option value={220}>Small</option>
              <option value={280}>Medium</option>
              <option value={340}>Large</option>
            </select>
          </div>

          {/* DESTINATION */}
          {generatedUrl && (
            <div className="blinq-qr-destination">
              <span>DESTINATION</span>

              <a
                href={generatedUrl}
                target="_blank"
                rel="noreferrer"
              >
                {generatedUrl}
                <ExternalLink size={13} />
              </a>
            </div>
          )}
        </section>

        {/* QR PREVIEW */}
        <section className="blinq-qr-preview-card">
          <div className="blinq-qr-preview-top">
            <div>
              <span className="blinq-qr-step">02</span>

              <div>
                <h3>QR preview</h3>
                <p>Your generated code appears here.</p>
              </div>
            </div>

            <span className="blinq-qr-live">
              {generatedUrl ? "Generated" : "Preview"}
            </span>
          </div>

          <div className="blinq-qr-preview-stage">
            {generatedUrl ? (
              <div className="blinq-qr-code-box">
                <div className="blinq-qr-mark-wrap">
                  <QRCodeSVG
                    id="blinq-qr-svg"
                    value={generatedUrl}
                    size={size}
                    level="H"
                    includeMargin
                    fgColor="#173d31"
                    bgColor="#ffffff"
                  />

                  <span
                    className="blinq-qr-logo-badge"
                    style={{
                      width: size * 0.23,
                      height: size * 0.23,
                    }}
                  >
                    <img
                      src="/src/assets/Blinq_Logo_Pack/02_Symbol_Only/Transparent/blinq-symbol-512px.png"
                      alt="Blinq logo"
                    />
                  </span>
                </div>

                <small>Scan to open link</small>
              </div>
            ) : (
              <div className="blinq-qr-placeholder">
                <QrCode size={48} strokeWidth={1.1} />

                <strong>Your QR code will appear here</strong>

                <span>Enter a URL and generate your code</span>
              </div>
            )}
          </div>

          {/* ACTIONS */}
          {generatedUrl && (
            <div className="blinq-qr-preview-actions">
              <button
                type="button"
                className="blinq-qr-download"
                onClick={download}
              >
                <Download size={17} />
                Download PNG
              </button>

              <button
                type="button"
                className="blinq-qr-copy"
                onClick={copy}
              >
                <Copy size={16} />
                {copied ? "Copied!" : "Copy link"}
              </button>

              <button
                type="button"
                className="blinq-qr-reset"
                onClick={() => {
                  setUrl("");
                  setGeneratedUrl("");
                  setCopied(false);
                }}
              >
                Clear
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
