import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import MediaPicker from "../../components/MediaPicker.jsx";
import GoogleReviewPlanDetails from "./GoogleReviewPlanDetails.jsx";
import SafetyTagInsights from "./SafetyTagInsights.jsx";
import "./GoogleReviewDashboard.css";
import "./SafetyTagDashboard.css";

const productConfig = {
  family: {
    title: "Family Safety Tag", icon: "♡", description: "Emergency and medical information for family safety.", photoLabel: "Profile photo", nameField: "fullName",
    groups: [
      { title: "Person details", fields: [["Full name", "fullName", "text", true], ["Blood group", "bloodGroup", "select", false, ["Unknown", "A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"]]] },
      { title: "Emergency contacts", fields: [["Emergency contact name", "emergencyContactName"], ["Emergency contact number", "emergencyContactNumber", "tel", true], ["Secondary emergency contact name", "secondaryEmergencyContactName"], ["Secondary emergency contact number", "secondaryEmergencyContactNumber", "tel"]] },
      { title: "Medical information", fields: [["Medical conditions", "medicalConditions", "textarea"], ["Allergies", "allergies", "textarea"], ["Current medications", "currentMedications", "textarea"], ["Important medical information", "importantMedicalInformation", "textarea"], ["Additional notes", "additionalNotes", "textarea"]] }
    ]
  },
  pet: {
    title: "Pet Safety Tag", icon: "🐾", description: "Help a finder identify your pet and contact you quickly.", photoLabel: "Pet photo", nameField: "petName",
    groups: [
      { title: "Pet details", fields: [["Pet name", "petName", "text", true], ["Pet type", "petType", "select", true, ["Dog", "Cat", "Bird", "Rabbit", "Other"]], ["Breed", "breed"], ["Age or date of birth", "ageOrDateOfBirth"], ["Gender", "gender", "select", false, ["Female", "Male", "Unknown"]]] },
      { title: "Owner and contacts", fields: [["Owner name", "ownerName", "text", true], ["Owner contact number", "ownerContactNumber", "tel", true], ["Secondary contact number", "secondaryContactNumber", "tel"]] },
      { title: "Health and care", fields: [["Medical conditions", "medicalConditions", "textarea"], ["Allergies", "allergies", "textarea"], ["Vaccination information", "vaccinationInformation", "textarea"], ["Additional notes", "additionalNotes", "textarea"]] }
    ]
  },
  vehicle: {
    title: "Vehicle Safety Tag", icon: "▰", description: "Let someone contact you about your vehicle.", photoLabel: "Vehicle photo", nameField: "vehicleRegistrationNumber",
    groups: [
      { title: "Vehicle details", fields: [["Vehicle type", "vehicleType", "select", false, ["Car", "Motorcycle", "Scooter", "Commercial vehicle", "Other"]], ["Registration number", "vehicleRegistrationNumber", "text", true], ["Brand", "vehicleBrand"], ["Model", "vehicleModel"], ["Color", "vehicleColor"]] },
      { title: "Owner contact", fields: [["Owner name", "ownerName", "text", true], ["Emergency contact number", "emergencyContactNumber", "tel", true], ["Preferred contact method", "preferredContactMethod", "select", false, ["call", "sms", "whatsapp"]], ["Additional notes", "additionalNotes", "textarea"]] }
    ]
  },
  luggage: {
    title: "Luggage Safety Tag", icon: "▣", description: "Help lost luggage find its way back to you.", photoLabel: "Profile photo", nameField: "ownerName",
    groups: [
      { title: "Owner contact", fields: [["Owner name", "ownerName", "text", true], ["Contact number", "contactNumber", "tel", true], ["Secondary contact number", "secondaryContactNumber", "tel"], ["Email address", "emailAddress", "email"]] },
      { title: "Luggage details", fields: [["Luggage type", "luggageType", "select", false, ["Suitcase", "Backpack", "Duffel bag", "Handbag", "Other"]], ["Color", "luggageColor"], ["Brand", "luggageBrand"], ["Additional identification details", "identificationDetails", "textarea"], ["Additional notes", "additionalNotes", "textarea"]] }
    ]
  }
};

const emptyShipping = { fullName: "", phone: "", alternatePhone: "", addressLine1: "", addressLine2: "", city: "", state: "", country: "India", postalCode: "" };
const shippingFields = [["Recipient name", "fullName"], ["Phone number", "phone"], ["Alternate phone", "alternatePhone"], ["Country", "country"], ["Address line 1", "addressLine1"], ["Address line 2", "addressLine2"], ["City", "city"], ["State", "state"], ["Postal code", "postalCode"]];

function Field({ descriptor, value, onChange, disabled }) {
  const [label, name, type = "text", required = false, options] = descriptor;
  return <label className={`gr-field ${type === "textarea" ? "safety-tag-field--wide" : ""}`}><span>{label}{required && <b> *</b>}</span>{type === "textarea" ? <textarea value={value || ""} onChange={(event) => onChange(name, event.target.value)} maxLength={1500} rows={3} placeholder={`Add ${label.toLowerCase()}`} disabled={disabled} /> : type === "select" ? <select value={value || ""} onChange={(event) => onChange(name, event.target.value)} disabled={disabled}><option value="">Select {label.toLowerCase()}</option>{options.map((option) => <option value={option.toLowerCase() === "call" || option.toLowerCase() === "sms" || option.toLowerCase() === "whatsapp" || option.toLowerCase() === "email" ? option.toLowerCase() : option} key={option}>{option}</option>)}</select> : <input type={type} value={value || ""} onChange={(event) => onChange(name, event.target.value)} required={required} disabled={disabled} placeholder={type === "tel" ? "+91 98765 43210" : ""} />}</label>;
}

export default function SafetyTagDashboard() {
  const { tagType = "family" } = useParams();
  const config = productConfig[tagType];
  const { session } = useAuth();
  const navigate = useNavigate();
  const token = session?.accessToken;
  const [data, setData] = useState(null);
  const [profile, setProfile] = useState({});
  const [shipping, setShipping] = useState(emptyShipping);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const ordered = Boolean(data && (data.order.shippingStatus !== "pending" || ["processing", "completed"].includes(data.order.orderStatus)));

  const refresh = useCallback(async () => {
    const result = await apiRequest(`/safety-tags/${tagType}/dashboard`, { token });
    setData(result.data);
    setProfile(result.data.tag || {});
    setShipping({ ...emptyShipping, ...(result.data.shippingAddress || {}) });
    return result.data;
  }, [tagType, token]);

  useEffect(() => {
    if (!config) { setError("This safety tag type is not available."); setLoading(false); return; }
    if (!token) { navigate("/signin", { replace: true, state: { from: { pathname: `/dashboard/safety-tags/${tagType}` } } }); return; }
    let cancelled = false;
    apiRequest(`/safety-tags/${tagType}/dashboard`, { token })
      .then((result) => { if (!cancelled) { setData(result.data); setProfile(result.data.tag || {}); setShipping({ ...emptyShipping, ...(result.data.shippingAddress || {}) }); } })
      .catch((requestError) => {
        if (cancelled) return;
        if (requestError.message.includes("active ")) navigate("/dashboard", { replace: true });
        else setError(requestError.message || "Could not load this safety tag.");
      }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [config, tagType, token, navigate]);

  const updateProfile = (field, value) => setProfile((current) => ({ ...current, [field]: value }));
  async function saveProfile() {
    setError(""); setNotice(""); setSaving(true);
    try {
      const result = await apiRequest(`/safety-tags/${tagType}/profile`, { method: "PUT", token, body: { profile, shipping } });
      await refresh(); setNotice(result.message || "Safety tag information saved.");
    } catch (requestError) { setError(requestError.message || "Could not save safety tag information."); }
    finally { setSaving(false); }
  }
  async function uploadPhoto(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Choose a JPG, PNG, or WebP image."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Photo must be 5 MB or smaller."); return; }
    const body = new FormData(); body.append("photo", file); setError(""); setUploading(true);
    try {
      const result = await apiRequest(`/safety-tags/${tagType}/photo`, { method: "POST", token, body });
      updateProfile("profilePhoto", result.data.profilePhoto); setNotice(result.message);
    } catch (requestError) { setError(requestError.message || "Photo upload failed."); }
    finally { setUploading(false); }
  }
  async function applyPhoto(selection) {
    setError(""); setNotice("");
    if (selection.file) return uploadPhoto(selection.file);
    updateProfile("profilePhoto", selection.url);
    try {
      setSaving(true);
      const result = await apiRequest(`/safety-tags/${tagType}/profile`, { method: "PUT", token, body: { profile: { ...profile, profilePhoto: selection.url }, shipping } });
      setProfile((current) => ({ ...current, profilePhoto: result.data.tag.profilePhoto }));
      setNotice("Photo link saved to your safety tag.");
    } catch (requestError) { setError(requestError.message || "Could not save photo link."); }
    finally { setSaving(false); }
  }
  async function placeOrder() {
    setError(""); setNotice(""); setOrdering(true);
    try {
      await apiRequest(`/safety-tags/${tagType}/profile`, { method: "PUT", token, body: { profile, shipping } });
      const result = await apiRequest(`/safety-tags/${tagType}/order`, { method: "POST", token, body: {} });
      await refresh(); setNotice(`${result.message} Order ${result.data.orderNumber}.`);
    } catch (requestError) { setError(requestError.message || "Could not place this tag order."); }
    finally { setOrdering(false); }
  }

  const profileFields = useMemo(() => config?.groups.flatMap((group) => group.fields) || [], [config]);
  const hasRequiredProfile = config?.groups.flatMap((group) => group.fields).filter((field) => field[3]).every((field) => String(profile[field[1]] || "").trim());
  const hasShipping = ["fullName", "phone", "addressLine1", "city", "state", "postalCode"].every((field) => String(shipping[field] || "").trim());
  const qrImage = data?.tag?.qrCodeImage;
  const productSlug = `${tagType}-safety-tag`;

  if (!config) return <main className="gr-dashboard"><div className="gr-loading">{error}</div></main>;
  if (loading) return <main className="gr-dashboard"><div className="gr-loading">Loading your {config.title} dashboard…</div></main>;

  return <main className="gr-dashboard safety-tag-dashboard"><div className="gr-dashboard__wrap"><section className="gr-main safety-tag-main">
    <header className="gr-topbar"><nav className="gr-breadcrumb" aria-label="Breadcrumb"><Link to="/dashboard" className="gr-back-link">Master Dashboard</Link><span aria-hidden="true">/</span><span aria-current="page">{config.title}</span></nav><span>Safety tag workspace</span></header>
    <div className="gr-content">
      <div className="gr-title-row"><div><p className="gr-eyebrow">SAFETY TAG</p><h1>{config.title}</h1><p>{config.description}</p></div><span className="gr-subscription-pill"><i /> Subscription {data?.subscription?.status || "active"}</span></div>
      {error && <p className="gr-alert gr-alert--error" role="alert">{error}</p>}{notice && <p className="gr-alert gr-alert--success" role="status">{notice}</p>}
      <nav className="safety-tag-tabs" aria-label="Safety tag dashboard sections">{[["overview", "▦", "Overview"], ["insights", "▤", "Analytics"], ["plan", "₹", "Plan details"]].map(([id, icon, label]) => <button type="button" key={id} onClick={() => setActiveTab(id)} className={activeTab === id ? "is-active" : ""} aria-current={activeTab === id ? "page" : undefined}><span>{icon}</span>{label}</button>)}</nav>
      {activeTab === "overview" && <>
      <div className="safety-tag-layout"><div className="safety-tag-forms">
        <section className="gr-panel safety-tag-panel"><div className="gr-panel-heading"><div><p className="gr-eyebrow">SCAN PROFILE</p><h2>Your tag information</h2><p>These details can be seen by someone who scans this tag.</p></div></div>
          <div className="safety-tag-privacy">Only add information you want a finder or emergency contact to see. Your home delivery address is kept private.</div>
          <div className="safety-tag-photo"><div className="safety-tag-photo__preview">{profile.profilePhoto ? <img src={apiAssetUrl(profile.profilePhoto)} alt={config.photoLabel} /> : <span>{config.icon}</span>}</div><div><b>{config.photoLabel}</b><p>Use an upload, image link, or a suggested {tagType === "pet" ? "pet" : tagType === "vehicle" ? "vehicle" : "profile"} image.</p><MediaPicker value={profile.profilePhoto} category={tagType === "pet" || tagType === "vehicle" ? tagType : "profile"} label={uploading ? "Uploading…" : "Choose photo"} onApply={applyPhoto} disabled={uploading || saving || ordered} supportingText="Uploaded images are compressed before saving." /></div></div>
          {config.groups.map((group) => <section className="safety-tag-group" key={group.title}><div className="safety-tag-group__heading"><h3>{group.title}</h3></div><div className="gr-form-grid">{group.fields.map((descriptor) => <Field key={descriptor[1]} descriptor={descriptor} value={profile[descriptor[1]]} onChange={updateProfile} disabled={ordered} />)}</div></section>)}
        </section>
        <section className="gr-panel safety-tag-panel"><div className="gr-panel-heading"><div><p className="gr-eyebrow">DELIVERY</p><h2>Shipping details</h2><p>Used to deliver your physical safety tag. These details are not shown on the public profile.</p></div></div>
          {ordered && <p className="gr-lock-note">Delivery details are locked after the tag order is placed.</p>}
          <div className="gr-form-grid">{shippingFields.map(([label, key]) => <div key={key} className={key.startsWith("addressLine") ? "gr-form-grid__full" : ""}><label className="gr-field"><span>{label}{["fullName", "phone", "addressLine1", "city", "state", "postalCode"].includes(key) && <b> *</b>}</span><input type={key === "phone" || key === "alternatePhone" ? "tel" : "text"} value={shipping[key] || ""} disabled={ordered} onChange={(event) => setShipping((current) => ({ ...current, [key]: event.target.value }))} /></label></div>)}</div>
          <div className="gr-actions"><button type="button" className="gr-primary-button" onClick={saveProfile} disabled={saving || uploading}>{saving ? "Saving…" : "Save tag and delivery details"}</button></div>
        </section>
      </div>
      <aside className="safety-tag-side"><section className="gr-panel gr-preview-panel"><div className="gr-panel-heading"><div><p className="gr-eyebrow">TAG PREVIEW</p><h2>{profile[config.nameField] || config.title}</h2></div></div><div className="safety-tag-preview"><span className={`safety-tag-preview__icon safety-tag-preview__icon--${tagType}`}>{config.icon}</span>{profile.profilePhoto && <img className="safety-tag-preview__photo" src={apiAssetUrl(profile.profilePhoto)} alt="" />}<b>{profile[config.nameField] || config.title}</b><span>SCAN OR TAP FOR HELP</span>{qrImage ? <img className="safety-tag-preview__qr" src={qrImage} alt={`QR code for ${config.title}`} /> : <div className="safety-tag-preview__qr safety-tag-preview__qr--empty">QR</div>}</div>{qrImage && <a className="gr-download-qr" href={qrImage} download={`${tagType}-safety-tag-qr.png`}>Download QR code ↓</a>}</section>
        <section className="gr-panel gr-order-panel"><p className="gr-eyebrow">PHYSICAL TAG</p><h2>{ordered ? "Your tag is being prepared" : "Place your tag order"}</h2>{ordered ? <div className="gr-order-status"><span className="gr-status-check">✓</span><div><b>Order {data.order.orderNumber}</b><small>Status: {data.order.shipment?.shipmentStatus?.replaceAll("_", " ") || data.order.shippingStatus?.replaceAll("_", " ")}</small>{data.order.shipment?.trackingNumber && <small>Tracking: {data.order.shipment.trackingNumber}</small>}{data.order.shipment?.trackingUrl && <a className="gr-tracking-link" href={data.order.shipment.trackingUrl} target="_blank" rel="noreferrer">Track shipment ↗</a>}</div></div> : <><p>Save the required tag details and complete the delivery address to place your order.</p><button type="button" className="gr-order-button" disabled={ordering || saving || !hasRequiredProfile || !hasShipping} onClick={placeOrder}>{ordering ? "Placing order…" : "Order now"}<span>→</span></button></>}</section>
      </aside></div>
      </>}
      {activeTab === "insights" && <SafetyTagInsights tagType={tagType} />}
      {activeTab === "plan" && <GoogleReviewPlanDetails productSlug={productSlug} fallbackProductName={config.title} />}
    </div>
  </section></div></main>;
}
