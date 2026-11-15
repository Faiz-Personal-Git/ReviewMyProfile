import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import GoogleReviewPlanDetails from "./GoogleReviewPlanDetails.jsx";
import SocialMediaInsights from "./SocialMediaInsights.jsx";
import "./GoogleReviewDashboard.css";
import "./SocialMediaDashboard.css";

const designs = [
  { id: "classic", name: "Classic", color: "#f8faf8", accent: "#16834a" },
  { id: "review-gradient", name: "Social glow", color: "#f4f0ff", accent: "#7856c8" },
  { id: "midnight", name: "Midnight", color: "#17221d", accent: "#70cf9a" },
];
const platforms = ["Instagram", "TikTok", "YouTube", "Facebook", "LinkedIn", "X", "WhatsApp", "Website", "Other"];
const emptyShipping = { fullName: "", phone: "", alternatePhone: "", addressLine1: "", addressLine2: "", city: "", state: "", country: "India", postalCode: "" };
const shippingFields = [["Recipient name", "fullName"], ["Phone number", "phone"], ["Alternate phone", "alternatePhone"], ["Country", "country"], ["Address line 1", "addressLine1"], ["Address line 2", "addressLine2"], ["City", "city"], ["State", "state"], ["Postal code", "postalCode"]];

function TextField({ label, value, onChange, type = "text", required = false, placeholder = "", disabled = false }) {
  return <label className="gr-field"><span>{label}{required && <b> *</b>}</span><input type={type} value={value || ""} onChange={(event) => onChange(event.target.value)} required={required} placeholder={placeholder} disabled={disabled} /></label>;
}

export default function SocialMediaDashboard() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState({ contactEmail: "", bio: "", links: [] });
  const [shipping, setShipping] = useState(emptyShipping);
  const [cardDesign, setCardDesign] = useState("classic");
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [nfcCopied, setNfcCopied] = useState(false);
  const token = session?.accessToken;

  const refreshDashboard = useCallback(async () => {
    const result = await apiRequest("/social-media/dashboard", { token });
    const data = result.data;
    setDashboard(data);
    setProfile({ contactEmail: data.profile?.contactEmail || "", bio: data.profile?.bio || "", links: data.profile?.links || [] });
    setShipping({ ...emptyShipping, ...(data.shippingAddress || {}) });
    setCardDesign(data.card?.cardDesign || "classic");
    return data;
  }, [token]);

  useEffect(() => {
    if (!token) { navigate("/signin", { replace: true, state: { from: { pathname: "/dashboard/social-media" } } }); return; }
    let cancelled = false;
    apiRequest("/users/dashboards", { token })
      .then(({ data: dashboards }) => {
        if (cancelled) return null;
        if (!dashboards?.some((item) => item.slug === "social-media-card")) {
          navigate(dashboards?.length ? "/dashboard" : "/payment", { replace: true });
          return null;
        }
        return apiRequest("/social-media/dashboard", { token });
      })
      .then((result) => {
        if (cancelled || !result) return;
        const data = result.data;
        setDashboard(data);
        setProfile({ contactEmail: data.profile?.contactEmail || "", bio: data.profile?.bio || "", links: data.profile?.links || [] });
        setShipping({ ...emptyShipping, ...(data.shippingAddress || {}) });
        setCardDesign(data.card?.cardDesign || "classic");
      })
      .catch((requestError) => {
        if (cancelled) return;
        setError(requestError.message || "Could not load your Social Media Card dashboard.");
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [token, navigate]);

  const isOrderPlaced = Boolean(dashboard && (dashboard.order.shippingStatus !== "pending" || ["processing", "completed"].includes(dashboard.order.orderStatus)));
  const design = designs.find((item) => item.id === cardDesign) || designs[0];
  const displayName = session?.user?.name || dashboard?.user?.name || "Your name";
  const displayEmail = session?.user?.email || dashboard?.user?.email || "";
  const photo = apiAssetUrl(session?.user?.profilePhoto || dashboard?.user?.profilePhoto);
  const setLink = (index, key, value) => setProfile((current) => ({ ...current, links: current.links.map((link, i) => i === index ? { ...link, [key]: value } : link) }));

  async function saveSetup() {
    setError(""); setNotice(""); setSaving(true);
    try {
      const result = await apiRequest("/social-media/setup", { method: "PUT", token, body: { ...profile, shipping, cardDesign, section: "all" } });
      await refreshDashboard(); setNotice(result.message || "Your social profile has been saved.");
    } catch (requestError) { setError(requestError.message || "Could not save your profile."); }
    finally { setSaving(false); }
  }

  async function placeOrder() {
    setError(""); setNotice(""); setOrdering(true);
    try {
      await apiRequest("/social-media/setup", { method: "PUT", token, body: { ...profile, shipping, cardDesign, section: "all" } });
      const result = await apiRequest("/social-media/order", { method: "POST", token, body: {} });
      await refreshDashboard(); setNotice(`${result.message} Order ${result.data.orderNumber}.`);
    } catch (requestError) { setError(requestError.message || "Could not place your card order."); }
    finally { setOrdering(false); }
  }

  async function copyNfcLink() {
    const url = dashboard?.card?.qrCodeUrl?.replace(/([?&])source=qr/, "$1source=nfc");
    if (!url) return;
    try { await navigator.clipboard.writeText(url); setNfcCopied(true); setNotice("NFC profile link copied."); }
    catch { setError("Could not copy the NFC profile link."); }
  }

  if (loading) return <main className="gr-dashboard"><div className="gr-loading">Loading your Social Media Card dashboard…</div></main>;
  const tabs = [["overview", "▦", "Overview"], ["insights", "▤", "Insights"], ["plan", "₹", "Plan details"]];
  return <main className="gr-dashboard gr-social-dashboard"><div className="gr-dashboard__wrap">
    <aside className="gr-sidebar"><Link className="gr-brand" to="/">Review<span>MyProfile</span></Link><p className="gr-sidebar__label">YOUR WORKSPACE</p>
      <nav className="gr-side-nav" aria-label="Dashboard sections">{tabs.map(([id, icon, label]) => <button type="button" key={id} onClick={() => setActiveTab(id)} className={`gr-sidebar__item ${activeTab === id ? "gr-sidebar__item--active" : ""}`}><span>{icon}</span>{label}</button>)}</nav>
      <div className="gr-sidebar__bottom"><span className="gr-avatar">{photo ? <img src={photo} alt="" /> : displayName.slice(0, 1)?.toUpperCase() || "U"}</span><div><b>{displayName}</b><small>{displayEmail}</small></div></div>
    </aside>
    <section className="gr-main"><header className="gr-topbar"><nav className="gr-breadcrumb" aria-label="Breadcrumb"><Link to="/dashboard" className="gr-back-link">Master Dashboard</Link><span aria-hidden="true">/</span><span aria-current="page">Social Media Card</span></nav><span>Product workspace</span></header>
      <div className="gr-content"><div className="gr-title-row"><div><p className="gr-eyebrow">CARD DASHBOARD</p><h1>Good to see you, {displayName.split(" ")[0] || "there"}.</h1><p>Keep your social links and public profile up to date.</p></div><span className="gr-subscription-pill"><i /> Subscription {dashboard?.subscription?.status || "active"}</span></div>
        <nav className="gr-mobile-tabs" aria-label="Dashboard sections">{tabs.map(([id, , label]) => <button type="button" key={id} onClick={() => setActiveTab(id)} className={activeTab === id ? "is-active" : ""}>{label}</button>)}</nav>
        {error && <p className="gr-alert gr-alert--error" role="alert">{error}</p>}{notice && <p className="gr-alert gr-alert--success" role="status">{notice}</p>}
        {activeTab === "overview" && <>
          <div className="gr-stats"><article className="gr-stat"><span className="gr-stat__icon">◎</span><small>PRODUCT</small><b>Social Media Card</b></article><article className="gr-stat"><span className="gr-stat__icon">₹</span><small>PLAN</small><b>₹149 <em>/ month</em></b></article><article className="gr-stat"><span className="gr-stat__icon">↗</span><small>PHYSICAL CARD</small><b>{isOrderPlaced ? "Order placed" : "Not placed yet"}</b></article></div>
          <div className="gr-social-grid"><section className="gr-panel gr-social-form">
            <div className="gr-panel-heading"><div><p className="gr-eyebrow">YOUR DIGITAL PROFILE</p><h2>Social profile details</h2><p>Add and update the links you want visitors to find.</p></div></div>
            <div className="gr-social-contact"><div className="gr-social-self"><span className="gr-social-avatar">{photo ? <img src={photo} alt="" /> : displayName.slice(0, 1)?.toUpperCase() || "U"}</span><div><b>{displayName}</b><small>Your account name and photo appear on this card</small></div></div>
              <TextField label="Public contact email" value={profile.contactEmail} onChange={(contactEmail) => setProfile({ ...profile, contactEmail })} type="email" placeholder="you@example.com" />
              <label className="gr-social-bio"><span>Short bio</span><textarea value={profile.bio} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} maxLength={500} rows={3} placeholder="Tell people a little about yourself" /></label>
            </div>
            <div className="gr-social-links-heading"><div><h3>Your social links</h3><p>Paste a full public URL for each profile.</p></div><button type="button" className="gr-secondary-button" onClick={() => setProfile((current) => ({ ...current, links: [...current.links, { platform: "Instagram", label: "", url: "" }] }))} disabled={profile.links.length >= 20}>＋ Add link</button></div>
            <div className="gr-social-link-list">{profile.links.map((link, index) => <div className="gr-social-link-row" key={link._id || index}><label><span>Platform</span><select value={link.platform} onChange={(event) => setLink(index, "platform", event.target.value)}>{platforms.map((platform) => <option key={platform}>{platform}</option>)}</select></label><TextField label="Link label (optional)" value={link.label} onChange={(value) => setLink(index, "label", value)} placeholder="My portfolio" /><TextField label="Profile URL" value={link.url} onChange={(value) => setLink(index, "url", value)} type="url" placeholder="https://..." /><button type="button" className="gr-social-remove" aria-label={`Remove ${link.platform} link`} onClick={() => setProfile((current) => ({ ...current, links: current.links.filter((_, i) => i !== index) }))}>×</button></div>)}</div>
            {!profile.links.length && <p className="gr-social-empty-links">Add your first social profile to get started.</p>}
          </section>

          <section className="gr-panel gr-social-form"><div className="gr-panel-heading"><div><p className="gr-eyebrow">CARD & DELIVERY</p><h2>Card design and shipping</h2><p>Choose the physical card finish and where it should be delivered.</p></div></div>
            <div className="gr-social-designs">{designs.map((item) => <button type="button" key={item.id} onClick={() => setCardDesign(item.id)} className={cardDesign === item.id ? "is-selected" : ""} style={{ "--social-design": item.color, "--social-accent": item.accent }}><span>◎</span><b>{item.name}</b><small>{item.id === "classic" ? "Clean profile card" : item.id === "midnight" ? "Dark modern finish" : "Colorful social style"}</small></button>)}</div>
            {isOrderPlaced && <p className="gr-lock-note">Shipping details are locked after the card order is placed.</p>}
            <div className="gr-form-grid">{shippingFields.map(([label, key]) => <div key={key} className={key.startsWith("addressLine") ? "gr-form-grid__full" : ""}><TextField label={label} value={shipping[key]} onChange={(value) => setShipping({ ...shipping, [key]: value })} type={key.toLowerCase().includes("phone") ? "tel" : "text"} required={key === "fullName" || key === "phone" || key === "addressLine1" || ["city", "state", "postalCode"].includes(key)} disabled={isOrderPlaced} /></div>)}</div>
            <div className="gr-actions"><button type="button" className="gr-primary-button" onClick={saveSetup} disabled={saving}>{saving ? "Saving…" : "Save profile and card setup"}</button></div>
          </section>

          <aside className="gr-side-column"><section className="gr-panel gr-preview-panel"><div className="gr-panel-heading"><div><p className="gr-eyebrow">LIVE PREVIEW</p><h2>Your profile card</h2></div><span className="gr-preview-dot">●</span></div>
            <div className={`gr-card-preview gr-card-preview--${design.id} gr-social-preview`} style={{ "--card-bg": design.color, "--card-accent": design.accent }}><span className="gr-card-preview__brand">ReviewMyProfile</span><div className="gr-card-preview__logo">{photo ? <img src={photo} alt="Profile" /> : displayName.slice(0, 1)?.toUpperCase() || "U"}</div><div className="gr-card-preview__business">{displayName}</div><div className="gr-social-preview__links">{profile.links.slice(0, 4).map((link, index) => <span key={link._id || index}>{link.platform}</span>)}</div>{dashboard?.card?.qrCodeImage ? <img className="gr-card-preview__qr" src={dashboard.card.qrCodeImage} alt="QR code for your social profile" /> : <div className="gr-card-preview__qr gr-card-preview__qr--empty">QR</div>}<small>TAP OR SCAN TO CONNECT</small></div>
            {dashboard?.card?.qrCodeImage && <a className="gr-download-qr" href={dashboard.card.qrCodeImage} download={`${dashboard.user?.name || "social-profile"}-qr.png`}>Download QR code ↓</a>}
            {dashboard?.card?.qrCodeUrl && <div className="gr-nfc-link"><div><small>NFC PROFILE DESTINATION</small><span>{dashboard.card.qrCodeUrl.replace(/([?&])source=qr/, "$1source=nfc")}</span></div><button type="button" onClick={copyNfcLink}>{nfcCopied ? "Copied" : "Copy link"}</button></div>}
          </section>
          <section className="gr-panel gr-order-panel"><p className="gr-eyebrow">PHYSICAL CARD</p><h2>{isOrderPlaced ? "Your card is in the works" : "Ready when you are"}</h2>{isOrderPlaced ? <><p>Your physical card order has been placed.</p><div className="gr-order-status"><span className="gr-status-check">✓</span><div><b>Order {dashboard?.order.orderNumber}</b><small>Status: {dashboard?.order.shipment?.shipmentStatus?.replaceAll("_", " ") || dashboard?.order.shippingStatus?.replaceAll("_", " ")}</small>{dashboard?.order.shipment?.courierName && <small>Courier: {dashboard.order.shipment.courierName}</small>}{dashboard?.order.shipment?.trackingNumber && <small>Tracking: {dashboard.order.shipment.trackingNumber}</small>}{dashboard?.order.shipment?.trackingUrl && <a className="gr-tracking-link" href={dashboard.order.shipment.trackingUrl} target="_blank" rel="noreferrer">Track shipment ↗</a>}</div></div></> : <><p>Save at least one profile link and complete your shipping details before ordering.</p><button type="button" className="gr-order-button" onClick={placeOrder} disabled={ordering || saving || !profile.links.some((link) => link.url.trim()) || !shipping.fullName || !shipping.phone || !shipping.addressLine1 || !shipping.city || !shipping.state || !shipping.postalCode}>{ordering ? "Placing order…" : "Order now"}<span>→</span></button></>}</section></aside></div>
        </>}
        {activeTab === "insights" && <SocialMediaInsights />}
        {activeTab === "plan" && <GoogleReviewPlanDetails productSlug="social-media-card" fallbackProductName="Social Media Card" />}
      </div>
    </section>
  </div></main>;
}
