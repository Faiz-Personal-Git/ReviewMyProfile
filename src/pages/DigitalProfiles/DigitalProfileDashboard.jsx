import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import MediaPicker from "../../components/MediaPicker.jsx";
import GoogleReviewPlanDetails from "../GoogleReview/GoogleReviewPlanDetails.jsx";
import DigitalProfileInsights from "./DigitalProfileInsights.jsx";
import "./DigitalProfileDashboard.css";

const slugByRoute = { creator: "creator-profile", professional: "professional-profile", business: "business-profile" };
const configs = {
  creator: { title: "Creator Profile", icon: "✳", subtitle: "Showcase your content, channels, and collaboration links.", fields: [["Display name", "displayName"], ["Creator handle", "headline"], ["Niche", "niche"], ["Audience", "audience"], ["Bio", "bio", "textarea"], ["Collaboration email", "collaborationEmail", "email"], ["Website", "website", "url"]], sections: ["socialLinks", "gallery", "videos", "socialPosts", "customLinks", "ctas", "faqs", "testimonials", "embeds", "files", "customFields", "tagActions", "languages"] },
  professional: { title: "Professional Profile", icon: "◉", subtitle: "Present your experience, expertise, and professional portfolio.", fields: [["Full name", "displayName"], ["Professional headline", "headline"], ["Current organization", "companyName"], ["Bio", "bio", "textarea"], ["Email", "contactEmail", "email"], ["Phone", "contactPhone", "tel"], ["Location", "location"], ["Resume / CV URL", "resumeUrl", "url"], ["Email signature", "emailSignature", "textarea"]], sections: ["experience", "education", "skills", "portfolio", "certifications", "services", "testimonials", "socialLinks", "customLinks", "ctas", "gallery", "videos", "embeds", "files", "faqs", "customFields", "tagActions", "languages"] },
  business: { title: "Business Profile", icon: "▰", subtitle: "Manage your company profile and individual team member pages.", fields: [["Your display name", "displayName"], ["Your designation", "designation"], ["Professional bio", "bio", "textarea"], ["Work email", "contactEmail", "email"], ["Phone", "contactPhone", "tel"], ["Skills and expertise", "skillsText", "textarea"], ["Relevant links", "linksText", "textarea"]], sections: ["experience", "education", "services", "socialLinks", "customLinks", "ctas", "gallery", "videos", "embeds", "files", "faqs", "testimonials", "customFields", "languages"] }
};

const collectionConfig = {
  socialLinks: ["platform", "url"], customLinks: ["label", "url"], ctas: ["label", "url", "description"], gallery: ["title", "image", "caption"], videos: ["title", "url"], embeds: ["title", "url", "type"], files: ["title", "url", "type"], services: ["title", "description", "bookingUrl"], faqs: ["question", "answer"], testimonials: ["name", "role", "quote"], customFields: ["label", "value"], products: ["name", "description", "price", "url", "image"], openingHours: ["day", "open", "close"], socialPosts: ["platform", "title", "url", "thumbnail"], experience: ["role", "company", "from", "to", "description"], education: ["qualification", "school", "year", "description"], skills: ["name"], certifications: ["name", "issuer", "url"], portfolio: ["title", "url", "image", "description"], tagActions: ["label", "url"], languages: ["language"]
};
const sectionTitles = { socialLinks: "Social media links", customLinks: "Custom links", ctas: "Custom CTA buttons", gallery: "Photo gallery", videos: "Video embeds", embeds: "Maps, forms & widgets", files: "Drive and file links", services: "Services list", faqs: "Frequently asked questions", testimonials: "Testimonials", customFields: "Custom fields", products: "Products catalogue", openingHours: "Weekly opening hours", socialPosts: "Social posts feed", experience: "Work experience", education: "Education and qualifications", skills: "Skills and expertise", certifications: "Certifications and documents", portfolio: "Portfolio and projects", tagActions: "Tag actions", languages: "Profile languages" };
const companyFieldLabels = { companyName: "Company name", logo: "Company logo", coverImages: "Cover images", about: "About us", description: "Company description", contact: "Company contact JSON", location: "Business location JSON", services: "Services JSON", products: "Products catalogue JSON", gallery: "Photo gallery JSON", videos: "Videos JSON", articles: "Blogs and articles JSON", testimonials: "Testimonials JSON", openingHours: "Weekly opening hours JSON", socialLinks: "Website and social links JSON", customLinks: "Custom links JSON", ctas: "Custom CTA buttons JSON", bookingUrl: "Booking link", embeds: "Maps, forms and widgets JSON", faqs: "FAQ section JSON" };
const companyCollectionKeys = new Set(["coverImages", "services", "products", "gallery", "videos", "articles", "testimonials", "openingHours", "socialLinks", "customLinks", "ctas", "embeds", "faqs", "contact", "location"]);

function ListSection({ name, items = [], onChange, readOnly }) {
  const fields = collectionConfig[name] || ["title", "url"];
  const add = () => onChange(name, [...items, Object.fromEntries(fields.map((field) => [field, ""]))]);
  const update = (index, field, value) => onChange(name, items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  return <section className="dp-collection"><div className="dp-collection__heading"><div><h3>{sectionTitles[name] || name}</h3><p>Shown on your public profile when provided.</p></div>{!readOnly && <button type="button" className="dp-small-button" onClick={add}>＋ Add item</button>}</div>
    {items.length ? <div className="dp-collection__list">{items.map((item, index) => <article className="dp-collection__item" key={item._id || index}><header><b>{item[fields[0]] || `${sectionTitles[name] || name} ${index + 1}`}</b>{!readOnly && <button type="button" aria-label={`Remove ${sectionTitles[name]} item ${index + 1}`} onClick={() => onChange(name, items.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>}</header><div className="dp-collection__fields">{fields.map((field) => <label className={field === "description" || field === "quote" || field === "answer" || field === "caption" ? "dp-field dp-field--wide" : "dp-field"} key={field}><span>{field.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase())}</span>{["description", "quote", "answer", "caption"].includes(field) ? <textarea rows={2} value={item[field] || ""} disabled={readOnly} onChange={(event) => update(index, field, event.target.value)} /> : <input type={field.toLowerCase().includes("url") || field === "image" || field === "thumbnail" ? "url" : "text"} value={item[field] || ""} disabled={readOnly} onChange={(event) => update(index, field, event.target.value)} />}</label>)}</div></article>)}</div> : <p className="dp-empty">No items yet. Add one to show it on your profile.</p>}
  </section>;
}

function ScalarFields({ fields, data, onChange, readOnly = false }) {
  return <div className="dp-fields">{fields.map(([label, key, type = "text"]) => <label className={`dp-field ${type === "textarea" ? "dp-field--wide" : ""}`} key={key}><span>{label}</span>{type === "textarea" ? <textarea rows={4} value={data[key] || ""} disabled={readOnly} onChange={(event) => onChange(key, event.target.value)} /> : <input type={type} value={data[key] || ""} disabled={readOnly} onChange={(event) => onChange(key, event.target.value)} />}</label>)}</div>;
}

function CompanyContentEditor({ company, updateCompany }) {
  return <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">BUSINESS CONTENT</p><h2>Company information and sections</h2><p>Manage the shared content displayed on your business and employee profiles.</p></div></div><div className="dp-company-content">{[...companyCollectionKeys].map((key) => <label className="dp-field" key={key}><span>{companyFieldLabels[key]}</span><textarea rows={4} value={Array.isArray(company[key]) || (company[key] && typeof company[key] === "object") ? JSON.stringify(company[key], null, 2) : company[key] || ""} onChange={(event) => { const value = event.target.value; if (["contact", "location"].includes(key)) { try { updateCompany(key, JSON.parse(value || "{}")); } catch { updateCompany(key, value); } } else { try { updateCompany(key, JSON.parse(value || "[]")); } catch { updateCompany(key, value); } } }} placeholder={["contact", "location"].includes(key) ? "Enter valid JSON object" : "Enter a JSON list"} /></label>)}</div></section>;
}

export default function DigitalProfileDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session } = useAuth();
  const routeType = location.pathname.split("/").filter(Boolean).at(-1);
  const kind = slugByRoute[routeType] ? routeType : "creator";
  const productSlug = slugByRoute[kind];
  const config = configs[kind];
  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState({});
  const [company, setCompany] = useState({});
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [memberForm, setMemberForm] = useState({ name: "", email: "", password: "", designation: "" });
  const [addingMember, setAddingMember] = useState(false);
  const [uploading, setUploading] = useState(false);
  const token = session?.accessToken;
  const isBusinessOwner = kind === "business" && dashboard?.canManageCompany;

  useEffect(() => {
    if (activeTab === "team" && !isBusinessOwner) setActiveTab("overview");
  }, [activeTab, isBusinessOwner]);

  const refresh = useCallback(async () => {
    const result = await apiRequest(`/profile-cards/${productSlug}/dashboard`, { token });
    setDashboard(result.data); setProfile({ ...(result.data.profile?.data || {}), slug: result.data.profile?.slug || result.data.profile?.data?.slug || "" }); setCompany(result.data.company || {});
    if (kind === "business" && result.data.canManageCompany) {
      const teamResult = await apiRequest("/profile-cards/business/team", { token });
      setMembers(teamResult.data.members || []); setCompany(teamResult.data.company || result.data.company || {});
    }
    return result.data;
  }, [productSlug, token, kind]);

  useEffect(() => {
    if (!token) { navigate("/signin", { replace: true, state: { from: { pathname: location.pathname } } }); return; }
    let cancelled = false;
    refresh().catch((requestError) => {
      if (cancelled) return;
      if (requestError.message.includes("active subscription")) navigate("/dashboard", { replace: true });
      else setError(requestError.message || "Could not load this profile workspace.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [token, navigate, location.pathname, refresh]);

  const updateProfile = (key, value) => setProfile((current) => ({ ...current, [key]: value }));
  const updateCompany = (key, value) => setCompany((current) => ({ ...current, [key]: value }));

  async function applyMedia(target, selection) {
    setUploading(true); setError("");
    try {
      let imageUrl = selection.url;
      if (selection.file) {
        const form = new FormData(); form.append("photo", selection.file);
        const result = await apiRequest(`/profile-cards/${productSlug}/media`, { method: "POST", token, body: form }); imageUrl = result.data.url;
      }
      if (target === "companyLogo") updateCompany("logo", imageUrl);
      else if (target === "companyCover") updateCompany("coverImages", [imageUrl, ...(company.coverImages || []).filter((item) => (item?.image || item) !== imageUrl)]);
      else if (target === "gallery") updateProfile("gallery", [...(profile.gallery || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Gallery image", image: imageUrl, caption: "" }]);
      else updateProfile(target, imageUrl);
      setNotice("Image selected. Save changes to publish it.");
    } catch (requestError) { setError(requestError.message || "Could not upload this image."); }
    finally { setUploading(false); }
  }

  async function saveProfile() {
    setSaving(true); setError(""); setNotice("");
    try {
      const result = await apiRequest(`/profile-cards/${productSlug}/profile`, { method: "PUT", token, body: { profile: { ...profile, theme: profile.theme || dashboard?.profile?.theme || "clean" }, ...(isBusinessOwner ? { company } : {}) } });
      await refresh(); setNotice(result.message || "Profile saved.");
    } catch (requestError) { setError(requestError.message || "Could not save profile changes."); }
    finally { setSaving(false); }
  }

  async function addMember(event) {
    event.preventDefault(); setError(""); setNotice(""); setAddingMember(true);
    try {
      const result = await apiRequest("/profile-cards/business/team", { method: "POST", token, body: memberForm });
      setMemberForm({ name: "", email: "", password: "", designation: "" });
      await refresh(); setNotice(result.message);
    } catch (requestError) { setError(requestError.message || "Could not create the employee account."); }
    finally { setAddingMember(false); }
  }

  async function purchaseEmployee(member) {
    navigate(`/payment?product=business-profile&beneficiaryUserId=${encodeURIComponent(member.employeeUserId._id)}`);
  }

  async function cancelEmployee(member) {
    if (!member.employeeUserId?._id || !window.confirm(`Cancel ${member.employeeUserId.name}'s ₹99/month subscription? Their dashboard remains available until the current billing period ends.`)) return;
    setError("");
    try {
      await apiRequest("/payments/razorpay/subscriptions/business-profile/cancel", { method: "POST", token, body: { beneficiaryUserId: member.employeeUserId._id } });
      await refresh(); setNotice("Employee subscription cancellation was scheduled.");
    } catch (requestError) { setError(requestError.message || "Could not cancel this employee subscription."); }
  }

  async function toggleMember(member) {
    const nextStatus = member.status === "suspended" ? "active" : "suspended";
    if (!window.confirm(`${nextStatus === "suspended" ? "Suspend" : "Restore"} ${member.employeeUserId?.name}'s dashboard access?`)) return;
    try { await apiRequest(`/profile-cards/business/team/${member._id}/status`, { method: "PATCH", token, body: { status: nextStatus } }); await refresh(); }
    catch (requestError) { setError(requestError.message || "Could not update this team member."); }
  }

  const tabs = [["overview", "▦", "Overview"], ["profile", "◉", "Profile"], ["content", "▤", "Content"], ["design", "✦", "Links & design"], ["analytics", "⌁", "Analytics"], ...(dashboard?.canManageSubscription ? [["plan", "₹", "Plan details"]] : []), ...(isBusinessOwner ? [["team", "♧", "Team"]] : [])];
  const visibleContent = config.sections.filter((key) => !(key === "products" || key === "openingHours" || key === "articles") || kind === "business");

  if (loading) return <main className="dp-dashboard"><div className="dp-loading">Loading your {config.title}…</div></main>;

  return <main className="dp-dashboard"><div className="dp-shell">
    <header className="dp-topbar"><nav aria-label="Breadcrumb"><Link to="/dashboard">Master Dashboard</Link><span>/</span><span>{dashboard?.product?.name || config.title}</span></nav><span>{dashboard?.member ? `Team profile · ${dashboard.member.designation || "Employee"}` : "Profile workspace"}</span></header>
    <div className="dp-content"><header className="dp-heading"><div><p className="dp-eyebrow">DIGITAL PROFILE</p><h1>{dashboard?.product?.name || config.title}</h1><p>{config.subtitle}</p></div><span className="dp-status"><i /> {dashboard?.subscription?.cancelAtPeriodEnd ? "Cancels at period end" : "Subscription active"}</span></header>
      {error && <p className="dp-alert dp-alert--error" role="alert">{error}</p>}{notice && <p className="dp-alert dp-alert--success" role="status">{notice}</p>}
      <nav className="dp-tabs" aria-label="Profile dashboard sections">{tabs.map(([id, icon, label]) => <button type="button" key={id} className={activeTab === id ? "is-active" : ""} onClick={() => setActiveTab(id)}><span>{icon}</span>{label}</button>)}</nav>
      {activeTab === "overview" && <div className="dp-overview-grid"><section className="dp-card dp-overview-main"><p className="dp-eyebrow">YOUR PROFILE</p><h2>{isBusinessOwner ? company.companyName || "Your business" : profile.displayName || dashboard?.user?.name || config.title}</h2><p>{isBusinessOwner ? company.description || "Add your business details and shared company content." : profile.headline || profile.niche || profile.designation || config.subtitle}</p><div className="dp-kpis"><article><b>{dashboard?.plan?.price ? `₹${dashboard.plan.price}` : "₹99"}</b><span>/ month · profile plan</span></article><article><b>{members.length || 0}</b><span>team members</span></article><article><b>{dashboard?.profile?.status || "draft"}</b><span>profile status</span></article></div><button type="button" className="dp-primary" onClick={() => setActiveTab("profile")}>{isBusinessOwner ? "Edit business details →" : "Edit profile details →"}</button></section>
        <aside className="dp-card dp-preview"><div className="dp-preview__cover" style={(isBusinessOwner ? company.coverImages?.[0] : profile.coverPhoto) ? { backgroundImage: `url(${apiAssetUrl(isBusinessOwner ? company.coverImages[0] : profile.coverPhoto)})` } : undefined} /><div className="dp-preview__identity"><span className="dp-preview__avatar">{(isBusinessOwner ? company.logo : profile.profilePhoto || dashboard?.user?.profilePhoto) ? <img src={apiAssetUrl(isBusinessOwner ? company.logo : profile.profilePhoto || dashboard.user.profilePhoto)} alt="" /> : config.icon}</span><b>{isBusinessOwner ? company.companyName || "Your business" : profile.displayName || dashboard?.user?.name || "Your name"}</b><small>{isBusinessOwner ? "Business profile" : profile.headline || profile.niche || profile.designation || config.title}</small></div><div className="dp-preview__links">{(isBusinessOwner ? company.socialLinks || [] : profile.socialLinks || []).slice(0, 3).map((item, index) => <span key={item.url || index}>{item.platform || "Link"}</span>)}</div><a className="dp-public-link" href={dashboard?.publicUrl} target="_blank" rel="noreferrer">Open public profile ↗</a><img className="dp-qr" src={dashboard?.qrCodeImage} alt="High resolution QR code for your profile" /><a className="dp-download" href={dashboard?.qrCodeImage} download={`${profile.slug || "digital-profile"}-qr.png`}>Download high-resolution QR ↓</a><a className="dp-download" href={dashboard?.nfcUrl} target="_blank" rel="noreferrer">Open NFC link ↗</a></aside></div>}

      {activeTab === "profile" && <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">{isBusinessOwner ? "COMPANY PROFILE" : "IDENTITY & CONTACT"}</p><h2>{isBusinessOwner ? "Business details" : dashboard?.member ? "Your employee profile" : `${config.title} details`}</h2><p>{isBusinessOwner ? "Add the business information customers should see." : "Personal information shown on your public profile."}</p></div></div>{isBusinessOwner ? <div className="dp-fields"><label className="dp-field"><span>Business name *</span><input required value={company.companyName || ""} onChange={(event) => updateCompany("companyName", event.target.value)} /></label><label className="dp-field"><span>Website</span><input type="url" value={company.contact?.website || ""} onChange={(event) => updateCompany("contact", { ...(company.contact || {}), website: event.target.value })} /></label><label className="dp-field"><span>Business email</span><input type="email" value={company.contact?.email || ""} onChange={(event) => updateCompany("contact", { ...(company.contact || {}), email: event.target.value })} /></label><label className="dp-field"><span>Business phone</span><input type="tel" value={company.contact?.phone || ""} onChange={(event) => updateCompany("contact", { ...(company.contact || {}), phone: event.target.value })} /></label><label className="dp-field dp-field--wide"><span>Business address</span><input value={company.location?.address || ""} onChange={(event) => updateCompany("location", { ...(company.location || {}), address: event.target.value })} /></label><label className="dp-field"><span>City</span><input value={company.location?.city || ""} onChange={(event) => updateCompany("location", { ...(company.location || {}), city: event.target.value })} /></label><label className="dp-field"><span>Country</span><input value={company.location?.country || ""} onChange={(event) => updateCompany("location", { ...(company.location || {}), country: event.target.value })} /></label><label className="dp-field dp-field--wide"><span>About the business</span><textarea rows={5} value={company.about || company.description || ""} onChange={(event) => { updateCompany("about", event.target.value); updateCompany("description", event.target.value); }} /></label><div className="dp-field"><span>Business logo</span><MediaPicker value={company.logo} category="business" onApply={(selection) => applyMedia("companyLogo", selection)} disabled={uploading} supportingText="Upload, paste a link, or choose a suggested logo." /></div><div className="dp-field"><span>Cover image</span><MediaPicker value={company.coverImages?.[0]?.image || company.coverImages?.[0]} category="cover" onApply={(selection) => applyMedia("companyCover", selection)} disabled={uploading} supportingText="Choose a wide image for the public business profile." /></div><label className="dp-field"><span>Custom business profile link</span><input value={profile.slug || ""} onChange={(event) => updateProfile("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/--+/g, "-").replace(/^-|-$/g, ""))} /><small>3–40 characters: lowercase letters, numbers and hyphens.</small></label></div> : <><ScalarFields fields={config.fields} data={profile} onChange={updateProfile} /><div className="dp-inline-settings"><label className="dp-field"><span>Custom profile URL slug</span><input value={profile.slug || ""} onChange={(event) => updateProfile("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/--+/g, "-").replace(/^-|-$/g, ""))} /><small>3–40 characters: lowercase letters, numbers and hyphens.</small></label><div className="dp-field"><span>Cover photo</span><MediaPicker value={profile.coverPhoto} category="cover" onApply={(selection) => applyMedia("coverPhoto", selection)} disabled={uploading} supportingText="Upload, paste a link, or choose a Google cover suggestion." /></div><div className="dp-field"><span>Profile photo</span><MediaPicker value={profile.profilePhoto} category="profile" onApply={(selection) => applyMedia("profilePhoto", selection)} disabled={uploading} supportingText="Upload, paste a link, or choose a suggested avatar." /></div></div></>}{dashboard?.member && <p className="dp-info">Shared company information, such as its logo, about section, services, and articles, is managed by your business owner.</p>}<button type="button" className="dp-primary" disabled={saving || uploading} onClick={saveProfile}>{saving ? "Saving…" : isBusinessOwner ? "Save business details" : "Save profile"}</button></section>}

      {activeTab === "content" && (isBusinessOwner ? <CompanyContentEditor company={company} updateCompany={updateCompany} /> : <div className="dp-content-stack">{visibleContent.map((key) => <ListSection key={key} name={key} items={profile[key] || []} onChange={updateProfile} />)}<section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">MEDIA</p><h2>Photo gallery</h2><p>Gallery images are compressed on upload. Save to publish.</p></div><MediaPicker category="gallery" compact label={uploading ? "Uploading…" : "＋ Upload photo"} onApply={(selection) => applyMedia("gallery", selection)} disabled={uploading} supportingText="Choose an upload, image link, or suggested image." /></div><p>{profile.gallery?.length || 0} images</p></section>{kind === "professional" && <section className="dp-card dp-section"><p className="dp-eyebrow">PORTFOLIO SETTINGS</p><label className="dp-field"><span>Resume / CV download link</span><input type="url" value={profile.resumeUrl || ""} onChange={(event) => updateProfile("resumeUrl", event.target.value)} /></label></section>}</div>)}

      {activeTab === "design" && <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">PROFILE EXPERIENCE</p><h2>Links, calls to action and themes</h2><p>Customize how people move through your profile.</p></div></div><div className="dp-fields"><label className="dp-field"><span>Theme</span><select value={profile.theme || dashboard?.profile?.theme || "clean"} onChange={(event) => updateProfile("theme", event.target.value)}>{["clean", "creator", "midnight", "studio", "professional", "business"].map((theme) => <option key={theme} value={theme}>{theme[0].toUpperCase() + theme.slice(1)}</option>)}</select></label><label className="dp-field"><span>Primary language</span><select value={profile.language || "en"} onChange={(event) => updateProfile("language", event.target.value)}><option value="en">English</option><option value="hi">Hindi</option><option value="es">Spanish</option><option value="fr">French</option><option value="ar">Arabic</option></select></label><label className="dp-field"><span>Booking link (Calendly or other)</span><input type="url" value={profile.bookingUrl || ""} onChange={(event) => updateProfile("bookingUrl", event.target.value)} /></label><label className="dp-checkbox"><input type="checkbox" checked={Boolean(profile.leadCaptureEnabled)} onChange={(event) => updateProfile("leadCaptureEnabled", event.target.checked)} /> Enable lead capture</label><label className="dp-checkbox"><input type="checkbox" checked={Boolean(profile.reviewCollectionEnabled)} onChange={(event) => updateProfile("reviewCollectionEnabled", event.target.checked)} /> Enable review collection link</label></div><div className="dp-design-editors">{["socialLinks", "customLinks", "ctas", "tagActions"].map((key) => <ListSection key={key} name={key} items={profile[key] || []} onChange={updateProfile} />)}</div><button type="button" className="dp-primary" disabled={saving} onClick={saveProfile}>{saving ? "Saving…" : "Save links and design"}</button></section>}

      {activeTab === "analytics" && <DigitalProfileInsights productSlug={productSlug} />}
      {activeTab === "plan" && dashboard?.canManageSubscription && <GoogleReviewPlanDetails productSlug={productSlug} fallbackProductName={config.title} />}
      {activeTab === "team" && dashboard?.canManageCompany && <div className="dp-team"><section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">COMPANY PROFILE</p><h2>Shared company information</h2><p>These details appear across your company and employee profiles.</p></div></div><div className="dp-fields">{["companyName", "logo", "bookingUrl", "about", "description"].map((key) => <label key={key} className={`dp-field ${["about", "description"].includes(key) ? "dp-field--wide" : ""}`}><span>{companyFieldLabels[key]}</span>{["about", "description"].includes(key) ? <textarea rows={4} value={company[key] || ""} onChange={(event) => updateCompany(key, event.target.value)} /> : <input type={key === "bookingUrl" || key === "logo" ? "url" : "text"} value={company[key] || ""} onChange={(event) => updateCompany(key, event.target.value)} />}</label>)}</div><div className="dp-company-content">{[...companyCollectionKeys].map((key) => <label className="dp-field" key={key}><span>{companyFieldLabels[key]}</span><textarea rows={3} value={Array.isArray(company[key]) || (company[key] && typeof company[key] === "object") ? JSON.stringify(company[key], null, 2) : company[key] || ""} onChange={(event) => { const value = event.target.value; if (["contact", "location"].includes(key)) { try { updateCompany(key, JSON.parse(value || "{}")); } catch { updateCompany(key, value); } } else if (companyCollectionKeys.has(key)) { try { updateCompany(key, JSON.parse(value || "[]")); } catch { updateCompany(key, value); } } }} placeholder="Enter valid JSON for this shared content section" /></label>)}</div><button type="button" className="dp-primary" disabled={saving} onClick={saveProfile}>{saving ? "Saving…" : "Save company profile"}</button></section>
        <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">TEAM MANAGEMENT</p><h2>Employee profiles</h2><p>Each employee has a separate login and their own ₹99/month profile subscription.</p></div></div><form className="dp-team-form" onSubmit={addMember}><label className="dp-field"><span>Employee name</span><input required value={memberForm.name} onChange={(event) => setMemberForm({ ...memberForm, name: event.target.value })} /></label><label className="dp-field"><span>Employee email</span><input type="email" required value={memberForm.email} onChange={(event) => setMemberForm({ ...memberForm, email: event.target.value })} /></label><label className="dp-field"><span>Designation</span><input value={memberForm.designation} onChange={(event) => setMemberForm({ ...memberForm, designation: event.target.value })} /></label><label className="dp-field"><span>Initial password (10+ characters)</span><input type="password" minLength={10} required value={memberForm.password} onChange={(event) => setMemberForm({ ...memberForm, password: event.target.value })} /></label><p className="dp-info dp-field--wide">Share the login details directly with the employee. They can change their password in My Profile. Email invitations are not configured yet.</p><button className="dp-primary" type="submit" disabled={addingMember}>{addingMember ? "Creating account…" : "Create employee account"}</button></form>
          <div className="dp-team-list">{members.map((member) => <article className="dp-team-member" key={member._id}><div><b>{member.employeeUserId?.name || "Employee"}</b><span>{member.employeeUserId?.email} · {member.designation || "Team member"}</span><small>Profile: {member.profileId?.slug || "Set up after subscription"} · {member.subscription?.status || "No active subscription"}{member.subscription?.cancelAtPeriodEnd ? " · Cancels at period end" : ""}</small></div><div className="dp-team-actions">{member.status === "pending_payment" && <button type="button" className="dp-small-button" onClick={() => purchaseEmployee(member)}>Purchase profile · ₹99/mo</button>}{member.subscription && ["active", "authenticated"].includes(member.subscription.status) && !member.subscription.cancelAtPeriodEnd && <button type="button" className="dp-danger-button" onClick={() => cancelEmployee(member)}>Cancel subscription</button>}<button type="button" className="dp-text-button" onClick={() => toggleMember(member)}>{member.status === "suspended" ? "Restore access" : "Suspend access"}</button></div></article>)}</div>
        </section></div>}
      {activeTab !== "plan" && activeTab !== "team" && <div className="dp-save-row"><span>Changes remain drafts until saved.</span><button type="button" className="dp-primary" disabled={saving} onClick={saveProfile}>{saving ? "Saving…" : "Save changes"}</button></div>}
    </div>
  </div></main>;
}
