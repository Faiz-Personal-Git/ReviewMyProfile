import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import MediaPicker from "../../components/MediaPicker.jsx";
import GoogleReviewInsights from "./GoogleReviewInsights.jsx";
import GoogleReviewPlanDetails from "./GoogleReviewPlanDetails.jsx";
import "./GoogleReviewDashboard.css";

const emptyBusiness = {
  businessName: "", businessCategory: "", businessEmail: "", businessPhone: "", website: "",
  googleReviewUrl: "", googlePlaceId: "", address: { addressLine1: "", addressLine2: "", city: "", state: "", country: "India", postalCode: "" },
};
const emptyShipping = { fullName: "", phone: "", alternatePhone: "", addressLine1: "", addressLine2: "", city: "", state: "", country: "India", postalCode: "" };
const designs = [
  { id: "classic", name: "Classic", description: "Clean white with green details", color: "#f8faf8", accent: "#16834a" },
  { id: "review-gradient", name: "Review glow", description: "Bright Google inspired accents", color: "#fff8e9", accent: "#e6a817" },
  { id: "midnight", name: "Midnight", description: "Minimal dark finish", color: "#17221d", accent: "#70cf9a" },
];

function TextField({ label, value, onChange, required = false, type = "text", placeholder = "", disabled = false }) {
  return <label className="gr-field"><span>{label}{required && <b> *</b>}</span><input type={type} value={value || ""} onChange={(event) => onChange(event.target.value)} required={required} placeholder={placeholder} disabled={disabled} /></label>;
}

function StepIcon({ number, current, done }) {
  return <span className={`gr-step__number ${current ? "is-current" : ""} ${done ? "is-done" : ""}`}>{done ? "✓" : number}</span>;
}

export default function GoogleReviewDashboard() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [business, setBusiness] = useState(emptyBusiness);
  const [shipping, setShipping] = useState(emptyShipping);
  const [cardDesign, setCardDesign] = useState("classic");
  const [logoFile, setLogoFile] = useState(null);
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [nfcCopied, setNfcCopied] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const token = session?.accessToken;

  const refreshDashboard = useCallback(async () => {
    const result = await apiRequest("/google-review/dashboard", { token });
    const data = result.data;
    setDashboard(data);
    setBusiness({ ...emptyBusiness, ...(data.business || {}), address: { ...emptyBusiness.address, ...(data.business?.address || {}) } });
    setShipping({ ...emptyShipping, ...(data.shippingAddress || {}) });
    setCardDesign(data.card?.cardDesign || "classic");
    const businessReady = Boolean(data.business?.businessName && data.business?.googleReviewUrl);
    const shippingReady = Boolean(data.shippingAddress?.fullName && data.shippingAddress?.phone && data.shippingAddress?.addressLine1 && data.shippingAddress?.city && data.shippingAddress?.state && data.shippingAddress?.postalCode);
    setStep(!businessReady ? 1 : !data.card?.cardDesign ? 2 : !shippingReady ? 3 : 3);
    return data;
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate("/signin", { replace: true, state: { from: { pathname: "/dashboard/google-review" } } });
      return;
    }
    let cancelled = false;
    apiRequest("/users/dashboards", { token })
      .then(({ data: dashboards }) => {
        if (cancelled) return null;
        if (!dashboards?.some((item) => item.slug === "google-review-card")) {
          navigate(dashboards?.length ? "/dashboard" : "/payment", { replace: true });
          return null;
        }
        return apiRequest("/google-review/dashboard", { token });
      })
      .then((result) => {
        if (cancelled || !result) return;
        const data = result.data;
        setDashboard(data);
        setBusiness({ ...emptyBusiness, ...(data.business || {}), address: { ...emptyBusiness.address, ...(data.business?.address || {}) } });
        setShipping({ ...emptyShipping, ...(data.shippingAddress || {}) });
        setCardDesign(data.card?.cardDesign || "classic");
        const businessReady = Boolean(data.business?.businessName && data.business?.googleReviewUrl);
        const shippingReady = Boolean(data.shippingAddress?.fullName && data.shippingAddress?.phone && data.shippingAddress?.addressLine1 && data.shippingAddress?.city && data.shippingAddress?.state && data.shippingAddress?.postalCode);
        setStep(!businessReady ? 1 : !data.card?.cardDesign ? 2 : !shippingReady ? 3 : 3);
      })
      .catch((requestError) => {
        if (cancelled) return;
        setError(requestError.message);
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [token, navigate]);

  const isOrderPlaced = useMemo(() => Boolean(dashboard && (dashboard.order.shippingStatus !== "pending" || ["processing", "completed"].includes(dashboard.order.orderStatus))), [dashboard]);
  const selectedDesign = designs.find((item) => item.id === cardDesign) || designs[0];
  const logoPreviewUrl = useMemo(() => logoFile ? URL.createObjectURL(logoFile) : apiAssetUrl(business.logo), [logoFile, business.logo]);
  const updateBusiness = (key, value) => setBusiness((current) => ({ ...current, [key]: value }));
  const updateBusinessAddress = (key, value) => setBusiness((current) => ({ ...current, address: { ...current.address, [key]: value } }));
  const updateShipping = (key, value) => setShipping((current) => ({ ...current, [key]: value }));
  function applyLogo(selection) { if (selection.file) setLogoFile(selection.file); else { setLogoFile(null); updateBusiness("logo", selection.url); } setNotice(""); setError(""); }

  useEffect(() => () => {
    if (logoFile && logoPreviewUrl.startsWith("blob:")) URL.revokeObjectURL(logoPreviewUrl);
  }, [logoFile, logoPreviewUrl]);

  async function uploadLogo() {
    if (!logoFile) return true;
    if (!logoFile.type.startsWith("image/")) {
      setError("Choose a JPG, PNG, or WebP image.");
      return false;
    }
    if (logoFile.size > 5 * 1024 * 1024) {
      setError("Logo image must be 5 MB or smaller.");
      return false;
    }
    const formData = new FormData();
    formData.append("logo", logoFile);
    setIsUploadingLogo(true);
    try {
      const result = await apiRequest("/google-review/logo", { method: "POST", token, body: formData });
      setBusiness((current) => ({ ...current, logo: result.data.logo }));
      setLogoFile(null);
      setNotice(`${result.message} Saved as optimized WebP.`);
      return true;
    } catch (requestError) {
      setError(requestError.message || "Logo upload failed. Please try again.");
      return false;
    } finally {
      setIsUploadingLogo(false);
    }
  }

  async function saveSetup(nextStep) {
    setError("");
    setNotice("");
    setIsSaving(true);
    try {
      const result = await apiRequest("/google-review/setup", {
        method: "PUT", token,
        body: { business, shipping, cardDesign, section: step === 3 ? "shipping" : step === 2 ? "card" : "business" },
      });
      if (logoFile && !(await uploadLogo())) return;
      await refreshDashboard();
      setStep(nextStep);
      setNotice(result.message);
    } catch (requestError) {
      setError(requestError.message || "We couldn’t save your details. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function placeOrder() {
    setError("");
    setNotice("");
    setIsOrdering(true);
    try {
      const result = await apiRequest("/google-review/order", { method: "POST", token, body: {} });
      await refreshDashboard();
      setNotice(`${result.message} Order ${result.data.orderNumber}.`);
    } catch (requestError) {
      setError(requestError.message || "We couldn’t place your order. Please try again.");
    } finally {
      setIsOrdering(false);
    }
  }

  async function copyNfcLink() {
    const nfcUrl = dashboard?.card?.qrCodeUrl?.replace(/([?&])source=qr/, "$1source=nfc");
    if (!nfcUrl) return;
    try {
      await navigator.clipboard.writeText(nfcUrl);
      setNfcCopied(true);
      setNotice("NFC feedback link copied. This URL can be programmed onto the NFC tag.");
    } catch {
      setError("Could not copy the NFC link. Copy it from the address below.");
    }
  }

  if (isLoading) return <main className="gr-dashboard"><div className="gr-loading">Loading your Google Review dashboard…</div></main>;

  return (
    <main className="gr-dashboard">
      <div className="gr-dashboard__wrap">
        <aside className="gr-sidebar">
          <Link className="gr-brand" to="/">Review<span>MyProfile</span></Link>
          <p className="gr-sidebar__label">YOUR WORKSPACE</p>
          <nav className="gr-side-nav" aria-label="Dashboard sections">
            {[["overview", "▦", "Overview"], ["insights", "▤", "Insights"], ["plan", "₹", "Plan details"]].map(([id, icon, label]) => <button type="button" key={id} onClick={() => setActiveTab(id)} className={`gr-sidebar__item ${activeTab === id ? "gr-sidebar__item--active" : ""}`}><span>{icon}</span>{label}</button>)}
          </nav>
          <div className="gr-sidebar__bottom"><span className="gr-avatar">{session?.user?.profilePhoto ? <img src={apiAssetUrl(session.user.profilePhoto)} alt="" /> : session?.user?.name?.slice(0, 1)?.toUpperCase() || "U"}</span><div><b>{session?.user?.name || "Your account"}</b><small>{session?.user?.email}</small></div></div>
        </aside>

        <section className="gr-main">
          <header className="gr-topbar"><nav className="gr-breadcrumb" aria-label="Breadcrumb"><Link to="/dashboard" className="gr-back-link">Master Dashboard</Link><span aria-hidden="true">/</span><span aria-current="page">Google Review Card</span></nav><span>Product workspace</span></header>
          <div className="gr-content">
            <div className="gr-title-row"><div><p className="gr-eyebrow">CARD DASHBOARD</p><h1>Good to see you, {session?.user?.name?.split(" ")[0] || "there"}.</h1><p>Set up your business profile and prepare your Google Review Card order.</p></div><span className="gr-subscription-pill"><i /> Subscription {dashboard?.subscription?.status || "active"}</span></div>

            <nav className="gr-mobile-tabs" aria-label="Dashboard sections">{[["overview", "Overview"], ["insights", "Insights"], ["plan", "Plan details"]].map(([id, label]) => <button type="button" key={id} onClick={() => setActiveTab(id)} className={activeTab === id ? "is-active" : ""}>{label}</button>)}</nav>

            {activeTab === "overview" && <>
            <div className="gr-stats">
              <article className="gr-stat"><span className="gr-stat__icon">▣</span><small>PRODUCT</small><b>Google Review Card</b></article>
              <article className="gr-stat"><span className="gr-stat__icon">₹</span><small>PLAN</small><b>₹99 <em>/ month</em></b></article>
              <article className="gr-stat"><span className="gr-stat__icon">↗</span><small>CARD ORDER</small><b>{isOrderPlaced ? "Order placed" : "Not placed yet"}</b></article>
            </div>
            </>}

            {error && <p className="gr-alert gr-alert--error" role="alert">{error}</p>}
            {notice && <p className="gr-alert gr-alert--success" role="status">{notice}</p>}

            {activeTab === "overview" && <div className="gr-workspace-grid">
              <section className="gr-panel gr-setup-panel">
                <div className="gr-panel-heading"><div><p className="gr-eyebrow">SETUP WIZARD</p><h2>Let’s get your card ready</h2></div><span className="gr-step-count">Step {step} of 3</span></div>
                <div className="gr-stepper">
                  {[
                    [1, "Business"], [2, "Card design"], [3, "Shipping"],
                  ].map(([number, label]) => <button type="button" key={number} onClick={() => setStep(Number(number))} className="gr-step" aria-current={step === number ? "step" : undefined}>
                    <StepIcon number={number} current={step === number} done={step > number} /><span>{label}</span>
                  </button>)}
                </div>

                {step === 1 && <div className="gr-step-content">
                  <h3>Business profile</h3><p className="gr-help">These details appear on your digital profile and help customers identify your business.</p>
                  <div className="gr-form-grid">
                    <TextField label="Business name" value={business.businessName} onChange={(value) => updateBusiness("businessName", value)} required placeholder="e.g. The Green Table" />
                    <TextField label="Business category" value={business.businessCategory} onChange={(value) => updateBusiness("businessCategory", value)} placeholder="Restaurant, salon, studio…" />
                    <TextField label="Business email" type="email" value={business.businessEmail} onChange={(value) => updateBusiness("businessEmail", value)} />
                    <TextField label="Business phone" type="tel" value={business.businessPhone} onChange={(value) => updateBusiness("businessPhone", value)} />
                    <TextField label="Website" type="url" value={business.website} onChange={(value) => updateBusiness("website", value)} placeholder="https://yourwebsite.com" />
                    <TextField label="Google Place ID (optional)" value={business.googlePlaceId} onChange={(value) => updateBusiness("googlePlaceId", value)} />
                    <div className="gr-form-grid__full"><TextField label="Google review link" type="url" value={business.googleReviewUrl} onChange={(value) => updateBusiness("googleReviewUrl", value)} required placeholder="https://g.page/r/…/review" /></div>
                    <div className="gr-form-grid__full">
                      <div className="gr-field"><span>Business logo <small>(optional)</small></span><MediaPicker value={logoPreviewUrl} category="business" label={isUploadingLogo ? "Uploading…" : "Choose logo"} onApply={applyLogo} disabled={isSaving || isUploadingLogo} supportingText="Upload, paste an image URL, or choose a suggested logo." /></div>
                      {logoPreviewUrl && <div className="gr-logo-manage"><img src={logoPreviewUrl} alt="Business logo preview" /><span>{logoFile ? logoFile.name : "Saved compressed logo"}</span>{dashboard?.business && logoFile && <button type="button" className="gr-secondary-button" onClick={uploadLogo} disabled={isUploadingLogo}>{isUploadingLogo ? "Uploading…" : "Upload logo"}</button>}</div>}
                    </div>
                  </div>
                  <h4 className="gr-subheading">Business address <span>Optional</span></h4>
                  <div className="gr-form-grid">
                    <TextField label="Address line 1" value={business.address.addressLine1} onChange={(value) => updateBusinessAddress("addressLine1", value)} />
                    <TextField label="Address line 2" value={business.address.addressLine2} onChange={(value) => updateBusinessAddress("addressLine2", value)} />
                    <TextField label="City" value={business.address.city} onChange={(value) => updateBusinessAddress("city", value)} />
                    <TextField label="State" value={business.address.state} onChange={(value) => updateBusinessAddress("state", value)} />
                    <TextField label="Postal code" value={business.address.postalCode} onChange={(value) => updateBusinessAddress("postalCode", value)} />
                    <TextField label="Country" value={business.address.country} onChange={(value) => updateBusinessAddress("country", value)} />
                  </div>
                  <div className="gr-actions"><button type="button" className="gr-primary-button" disabled={isSaving} onClick={() => saveSetup(2)}>{isSaving ? "Saving…" : "Save business & continue →"}</button></div>
                </div>}

                {step === 2 && <div className="gr-step-content">
                  <h3>Choose your card design</h3><p className="gr-help">Choose a starting look. You can refine the visual design later.</p>
                  <div className="gr-design-options">{designs.map((design) => <button type="button" key={design.id} onClick={() => setCardDesign(design.id)} className={`gr-design-option ${cardDesign === design.id ? "is-selected" : ""}`}>
                    <span className="gr-design-swatch" style={{ background: design.color, color: design.accent }}><b>{business.businessName?.slice(0, 1) || "G"}</b><i>★★★★★</i><small>SCAN OR TAP</small></span>
                    <span className="gr-design-copy"><b>{design.name}</b><small>{design.description}</small></span><span className="gr-radio" />
                  </button>)}</div>
                  <div className="gr-actions gr-actions--split"><button type="button" className="gr-secondary-button" onClick={() => setStep(1)}>← Business</button><button type="button" className="gr-primary-button" disabled={isSaving} onClick={() => saveSetup(3)}>{isSaving ? "Saving…" : "Save design & continue →"}</button></div>
                </div>}

                {step === 3 && <div className="gr-step-content">
                  <h3>Where should we ship your card?</h3><p className="gr-help">Add a delivery address. You can save your setup now and place the order when you’re ready.</p>
                  {isOrderPlaced && <p className="gr-lock-note">Shipping address is locked because this order has been placed. Contact support if it needs to change.</p>}
                  <div className="gr-form-grid">
                    <TextField label="Recipient name" value={shipping.fullName} onChange={(value) => updateShipping("fullName", value)} required disabled={isOrderPlaced} />
                    <TextField label="Phone number" type="tel" value={shipping.phone} onChange={(value) => updateShipping("phone", value)} required disabled={isOrderPlaced} />
                    <TextField label="Alternate phone" type="tel" value={shipping.alternatePhone} onChange={(value) => updateShipping("alternatePhone", value)} disabled={isOrderPlaced} />
                    <TextField label="Country" value={shipping.country} onChange={(value) => updateShipping("country", value)} required disabled={isOrderPlaced} />
                    <div className="gr-form-grid__full"><TextField label="Address line 1" value={shipping.addressLine1} onChange={(value) => updateShipping("addressLine1", value)} required disabled={isOrderPlaced} /></div>
                    <div className="gr-form-grid__full"><TextField label="Address line 2" value={shipping.addressLine2} onChange={(value) => updateShipping("addressLine2", value)} disabled={isOrderPlaced} /></div>
                    <TextField label="City" value={shipping.city} onChange={(value) => updateShipping("city", value)} required disabled={isOrderPlaced} />
                    <TextField label="State" value={shipping.state} onChange={(value) => updateShipping("state", value)} required disabled={isOrderPlaced} />
                    <TextField label="Postal code" value={shipping.postalCode} onChange={(value) => updateShipping("postalCode", value)} required disabled={isOrderPlaced} />
                  </div>
                  <div className="gr-actions gr-actions--split"><button type="button" className="gr-secondary-button" onClick={() => setStep(2)}>← Card design</button>{!isOrderPlaced && <button type="button" className="gr-primary-button" disabled={isSaving} onClick={() => saveSetup(3)}>{isSaving ? "Saving…" : "Save shipping details"}</button>}</div>
                </div>}
              </section>

              <aside className="gr-side-column">
                <section className="gr-panel gr-preview-panel"><div className="gr-panel-heading"><div><p className="gr-eyebrow">LIVE PREVIEW</p><h2>Your card</h2></div><span className="gr-preview-dot">●</span></div>
                  <div className={`gr-card-preview gr-card-preview--${selectedDesign.id}`} style={{ "--card-bg": selectedDesign.color, "--card-accent": selectedDesign.accent }}>
                    <span className="gr-card-preview__brand">ReviewMyProfile</span><div className="gr-card-preview__logo">{logoPreviewUrl ? <img src={logoPreviewUrl} alt="Business logo" /> : business.businessName?.slice(0, 1)?.toUpperCase() || "G"}</div>
                    <div className="gr-card-preview__business">{business.businessName || "Your business name"}</div><div className="gr-card-preview__review">Google Reviews <b>★★★★★</b></div>{dashboard?.card?.qrCodeImage ? <img className="gr-card-preview__qr" src={dashboard.card.qrCodeImage} alt="Scannable QR code for the feedback form" /> : <div className="gr-card-preview__qr gr-card-preview__qr--empty">QR</div>}<small>SCAN OR TAP TO REVIEW</small>
                  </div>
                  <p className="gr-preview-caption">A preview of the information and design selected for your card.</p>
                  {dashboard?.card?.qrCodeImage && <a className="gr-download-qr" href={dashboard.card.qrCodeImage} download={`${business.businessName || "google-review"}-qr.png`}>Download QR code ↓</a>}
                  {dashboard?.card?.qrCodeUrl && <div className="gr-nfc-link"><div><small>NFC TAP DESTINATION</small><span>{dashboard.card.qrCodeUrl.replace(/([?&])source=qr/, "$1source=nfc")}</span></div><button type="button" onClick={copyNfcLink}>{nfcCopied ? "Copied" : "Copy link"}</button></div>}
                  <div className="gr-link-preview"><span className="gr-link-preview__icon">↗</span><div><small>GOOGLE REVIEW LINK</small><span>{business.googleReviewUrl || "Add your review link to preview it here"}</span></div></div>
                </section>

                <section className="gr-panel gr-order-panel"><p className="gr-eyebrow">PHYSICAL CARD</p><h2>{isOrderPlaced ? "Your card is in the works" : "Ready when you are"}</h2>
                  {isOrderPlaced ? <><p>Your order has been placed. You only need to place it once.</p><div className="gr-order-status"><span className="gr-status-check">✓</span><div><b>Order {dashboard?.order.orderNumber}</b><small>Current status: {dashboard?.order.shipment?.shipmentStatus?.replaceAll("_", " ") || dashboard?.order.shippingStatus?.replaceAll("_", " ")}</small>{dashboard?.order.shipment?.courierName && <small>Courier: {dashboard.order.shipment.courierName}</small>}{dashboard?.order.shipment?.trackingNumber && <small>Tracking: {dashboard.order.shipment.trackingNumber}</small>}{dashboard?.order.shipment?.trackingUrl && <a className="gr-tracking-link" href={dashboard.order.shipment.trackingUrl} target="_blank" rel="noreferrer">Track shipment ↗</a>}</div></div></> : <><p>Review your business profile and shipping details, then place your card order. The button will disappear once the order is submitted.</p><button type="button" className="gr-order-button" onClick={placeOrder} disabled={isOrdering || isSaving || !dashboard?.business || !dashboard?.shippingAddress}>{isOrdering ? "Placing order…" : "Order now"}<span>→</span></button>{(!dashboard?.business || !dashboard?.shippingAddress) && <small className="gr-order-hint">Save your business and shipping details first.</small>}</>}
                </section>
              </aside>
            </div>}
            {activeTab === "insights" && <GoogleReviewInsights />}
            {activeTab === "plan" && <GoogleReviewPlanDetails />}
          </div>
        </section>
      </div>
    </main>
  );
}
