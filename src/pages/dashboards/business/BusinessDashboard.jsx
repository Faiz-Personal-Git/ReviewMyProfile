import { confirmAction, useNotificationMessage } from '../../../common/notifications.js';

import { getAccentTextColor, getReadableAccent } from "./profileDesign.js";
import { apiAssetUrl } from "../../../api/client.js";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import MediaPicker from "../../../components/MediaPicker.jsx";
import PackageCardMarketplace from "../../../components/PackageCardMarketplace.jsx";
import { profileColors, templateOptions } from "./profileDesign.js";
import Loader from "../../../components/common/Loader.jsx";
import DigitalProfileLeads from "../DigitalProfileLeads.jsx";
import PhoneNumberInput from "../../../components/common/PhoneNumberInput.jsx";
import "./BusinessDashboard.css";
import DashboardHome from "../DashboardHome.jsx";

const configs = {
  business: { title: "Business Profile", icon: "▰", subtitle: "Manage your company profile and individual team member pages.", fields: [["Your display name", "displayName"], ["Your designation", "designation"], ["Professional bio", "bio", "textarea"], ["Work email", "contactEmail", "email"], ["Phone", "contactPhone", "tel"], ["Skills and expertise", "skillsText", "textarea"], ["Relevant links", "linksText", "textarea"]], sections: ["experience", "education", "services", "socialLinks", "customLinks", "ctas", "gallery", "videos", "embeds", "files", "faqs", "testimonials", "customFields", "languages"] }
};
const companySocialPlatforms = ["Instagram", "YouTube", "TikTok", "X", "Threads", "Snapchat", "Twitch", "Facebook", "LinkedIn", "Pinterest", "Discord", "Spotify", "SoundCloud", "GitHub", "Apple Music"];
const companyDocumentTypes = ["Company Profile / Brochure", "Pitch Deck / Investor Deck", "Product Catalog", "Portfolio", "Resume / CV (PDF)", "Client Testimonials", "Service Menu / Rate Card", "Awards & Recognition", "Work Samples / Case Studies", "Training Certificates", "Recommendation Letters", "GST Certificate", "ISO / Compliance Certificates", "User Manuals", "Others"];

const collectionConfig = {
  socialLinks: ["platform", "url"], customLinks: ["label", "url"], ctas: ["label", "url", "description"], gallery: ["title", "image", "caption"], videos: ["title", "url"], embeds: ["title", "url", "type"], files: ["title", "url", "type"], services: ["title", "description", "bookingUrl"], faqs: ["question", "answer"], testimonials: ["name", "role", "quote"], customFields: ["label", "value"], products: ["name", "description", "price", "url", "image"], openingHours: ["day", "open", "close"], socialPosts: ["platform", "title", "url", "thumbnail"], experience: ["role", "company", "from", "to", "city", "state", "country", "zip", "phone", "website", "description"], education: ["qualification", "school", "from", "to", "specialization", "marks", "description"], skills: ["name"], certifications: ["name", "issuer", "issuedDate", "expirationDate", "certificateNumber", "certificateUrl", "organizationUrl", "description", "certificateImage"], portfolio: ["title", "url", "image", "description"], tagActions: ["label", "url"], languages: ["language"]
};
const sectionTitles = { socialLinks: "Social media links", customLinks: "Custom links", ctas: "Custom CTA buttons", gallery: "Photo gallery", videos: "Video embeds", embeds: "Maps, forms & widgets", files: "Drive and file links", services: "Services list", faqs: "Frequently asked questions", testimonials: "Testimonials", customFields: "Custom fields", products: "Products catalogue", openingHours: "Weekly opening hours", socialPosts: "Social posts feed", experience: "Work experience", education: "Education and qualifications", skills: "Skills and expertise", certifications: "Certifications and documents", portfolio: "Portfolio and projects", tagActions: "Tag actions", languages: "Profile languages" };
function ListSection({ name, items = [], onChange, readOnly, applyMedia }) {
  const fields = collectionConfig[name] || ["title", "url"];
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: currentYear - 1949 }, (_, index) => currentYear - index);
  const add = () => onChange(name, [...items, Object.fromEntries(fields.map((field) => [field, ""]))]);
  const update = (index, field, value) => onChange(name, items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  return <section className="dp-collection"><div className="dp-collection__heading"><div><h3>{sectionTitles[name] || name}</h3><p>Shown on your public profile when provided.</p></div>{!readOnly && <button type="button" className="dp-small-button" onClick={add}>＋ Add item</button>}</div>
    {items.length ? <div className="dp-collection__list">{items.map((item, index) => <article className="dp-collection__item" key={item._id || index}><header><b>{item[fields[0]] || `${sectionTitles[name] || name} ${index + 1}`}</b>{!readOnly && <button type="button" className="dp-row-remove" aria-label={`Remove ${sectionTitles[name]} item ${index + 1}`} onClick={async () => { if (await confirmAction({ title: `Remove ${sectionTitles[name] || "this item"}?`, message: "This item will be removed from your profile draft.", confirmLabel: "Remove item", tone: "danger" })) onChange(name, items.filter((_, itemIndex) => itemIndex !== index)); }}>Remove</button>}</header><div className="dp-collection__fields">{fields.map((field) => {
      const label = field.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
      const wide = ["description", "quote", "answer", "caption", "certificateImage"].includes(field);
      const dateValue = item[field] ? String(item[field]).slice(0, 10) : "";
      let control;
      if (name === "certifications" && field === "certificateImage") {
        control = <MediaPicker value={item[field]} category="profile" disabled={readOnly} onApply={(selection) => applyMedia(`certificate:${index}`, selection)} supportingText="Upload the certificate image or choose an image." />;
      } else if (name === "certifications" && ["issuedDate", "expirationDate"].includes(field)) {
        control = <input type="date" value={dateValue} disabled={readOnly} onChange={(event) => update(index, field, event.target.value)} />;
      } else if (["experience", "education"].includes(name) && ["from", "to"].includes(field)) {
        control = <select value={item[field] || ""} disabled={readOnly} onChange={(event) => update(index, field, event.target.value)}><option value="">Select year</option>{field === "to" && <option value="Present">Present</option>}{yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}</select>;
      } else if (["description", "quote", "answer", "caption"].includes(field)) {
        control = <textarea rows={2} value={item[field] || ""} disabled={readOnly} onChange={(event) => update(index, field, event.target.value)} />;
      } else if (field === "phone") {
        control = <PhoneNumberInput value={item.phone} countryCode={item.phoneCountryCode} onValueChange={(value) => update(index, "phone", value)} onCountryCodeChange={(value) => update(index, "phoneCountryCode", value)} disabled={readOnly} />;
      } else {
        control = <input type={field.toLowerCase().includes("url") || field === "image" || field === "thumbnail" ? "url" : "text"} value={item[field] || ""} disabled={readOnly} onChange={(event) => update(index, field, event.target.value)} />;
      }
      return <label className={`dp-field ${wide ? "dp-field--wide" : ""}`} key={field}><span>{label}</span>{control}</label>;
    })}</div></article>)}</div> : <p className="dp-empty">No items yet. Add one to show it on your profile.</p>}
  </section>;
}

function ScalarFields({ fields, data, onChange, readOnly = false }) {
  return <div className="dp-fields">{fields.map(([label, key, type = "text"]) => <label className={`dp-field ${type === "textarea" ? "dp-field--wide" : ""}`} key={key}><span>{label}</span>{type === "textarea" ? <textarea rows={4} value={data[key] || ""} disabled={readOnly} onChange={(event) => onChange(key, event.target.value)} /> : type === "tel" ? <PhoneNumberInput value={data[key]} countryCode={data[`${key}CountryCode`]} onValueChange={(value) => onChange(key, value)} onCountryCodeChange={(value) => onChange(`${key}CountryCode`, value)} disabled={readOnly} /> : <input type={type} value={data[key] || ""} disabled={readOnly} onChange={(event) => onChange(key, event.target.value)} />}</label>)}</div>;
}

function CompanyDetailsForm({ company, updateCompany, members, applyMedia, uploadDocument, uploading, slugState }) {
  const [documentDraft, setDocumentDraft] = useState({ documentType: "", label: "", file: null });
  const [documentBusy, setDocumentBusy] = useState(false);
  const addItem = (key, seed) => updateCompany(key, [...(company[key] || []), seed]);
  const updateItem = (key, index, field, value) => updateCompany(key, (company[key] || []).map((row, i) => i === index ? { ...row, [field]: value } : row));
  const removeItem = async (key, index) => {
    if (!(await confirmAction({ title: "Remove this company item?", message: "This content will be removed from the company profile draft.", confirmLabel: "Remove item", tone: "danger" }))) return;
    updateCompany(key, (company[key] || []).filter((_, i) => i !== index));
  };
  const field = (label, value, onChange, opts = {}) => <label className={`dp-field ${opts.wide ? "dp-field--wide" : ""}`} key={label}><span>{label}</span>{opts.textarea ? <textarea rows={opts.rows || 3} value={value || ""} onChange={(event) => onChange(event.target.value)} /> : opts.type === "tel" ? <PhoneNumberInput value={value} countryCode={opts.countryCode} onValueChange={onChange} onCountryCodeChange={opts.onCountryCodeChange} /> : <input type={opts.type || "text"} value={value || ""} onChange={(event) => onChange(event.target.value)} />}</label>;
  const simpleList = (key, title, fields) => <section className="dp-card dp-section" key={key}><div className="dp-section-heading"><div><p className="dp-eyebrow">BUSINESS DETAILS</p><h2>{title}</h2></div><button type="button" className="dp-small-button" onClick={() => addItem(key, Object.fromEntries(fields.map((f) => [f, ""]))) }>＋ Add item</button></div>{(company[key] || []).map((item, index) => <div className="dp-company-item-editor" key={item._id || index}><div className="dp-fields">{fields.map((name) => field(name[0].toUpperCase() + name.slice(1), item[name], (value) => updateItem(key, index, name, value), { wide: ["description", "quote"].includes(name), textarea: ["description", "quote"].includes(name), type: name.toLowerCase().includes("url") ? "url" : "text" }))}</div><button type="button" className="dp-row-remove" onClick={() => removeItem(key, index)}>Remove</button></div>)}</section>;
  const imageList = (key, title, category) => <section className="dp-card dp-section" key={key}><div className="dp-section-heading"><div><p className="dp-eyebrow">BUSINESS DETAILS</p><h2>{title}</h2><p>Upload images to show across company profiles.</p></div><MediaPicker category={category} compact label={uploading ? "Uploading…" : "＋ Upload image"} onApply={(selection) => applyMedia(key, selection)} disabled={uploading} supportingText="Upload or choose an image." /></div><div className="dp-company-media-grid">{(company[key] || []).map((row, index) => { const src = typeof row === "string" ? row : row.image || row.url; return <figure key={row._id || src || index}>{src && <img src={apiAssetUrl(src)} alt={row.title || title} />}<button type="button" className="dp-row-remove" onClick={() => removeItem(key, index)}>Remove</button></figure>; })}</div></section>;
  return <div className="dp-company-details">
    <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">COMPANY PROFILE</p><h2>Business details</h2><p>Shared company information appears on every member’s public profile.</p></div></div><div className="dp-fields">
      {field("Company name *", company.companyName, (v) => updateCompany("companyName", v))}
      {field("Company URL slug *", company.slug, (v) => updateCompany("slug", v.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/--+/g, "-").replace(/^-|-$/g, "")))}
      <div className="dp-field"><span>Public company URL</span><strong>{window.location.host}/{company.slug || "company-slug"}/{"member-slug"}</strong><small>{slugState === "checking" ? "Checking availability…" : slugState === "available" ? "Slug is available." : slugState === "taken" ? "Slug is already in use." : "Use 3–40 lowercase letters, numbers, and hyphens."}</small></div>
      {field("Company email", company.contact?.email, (v) => updateCompany("contact", { ...(company.contact || {}), email: v }), { type: "email" })}
      {field("Company phone", company.contact?.phone, (v) => updateCompany("contact", { ...(company.contact || {}), phone: v }), { type: "tel", countryCode: company.contact?.phoneCountryCode, onCountryCodeChange: (v) => updateCompany("contact", { ...(company.contact || {}), phoneCountryCode: v }) })}
      {field("Website", company.contact?.website, (v) => updateCompany("contact", { ...(company.contact || {}), website: v }), { type: "url" })}
      {field("Address", company.location?.address, (v) => updateCompany("location", { ...(company.location || {}), address: v }), { wide: true })}
      {field("City", company.location?.city, (v) => updateCompany("location", { ...(company.location || {}), city: v }))}
      {field("State", company.location?.state, (v) => updateCompany("location", { ...(company.location || {}), state: v }))}
      {field("Country", company.location?.country, (v) => updateCompany("location", { ...(company.location || {}), country: v }))}
      {field("Postal code", company.location?.postalCode, (v) => updateCompany("location", { ...(company.location || {}), postalCode: v }))}
    </div></section>
    <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">BRAND</p><h2>Cover image & tagline</h2></div></div><div className="dp-fields">{field("Tagline", company.tagline, (v) => updateCompany("tagline", v), { wide: true })}<div className="dp-field"><span>Cover image</span><MediaPicker value={company.coverImages?.[0]} category="cover" onApply={(selection) => applyMedia("companyCover", selection)} disabled={uploading} supportingText="Upload or choose a wide cover image." /></div></div></section>
    <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">BUSINESS DETAILS</p><h2>Social networks</h2></div><button type="button" className="dp-small-button" onClick={() => addItem("socialLinks", { platform: "Instagram", url: "" })}>＋ Add item</button></div>{(company.socialLinks || []).map((item, index) => <div className="dp-company-item-editor" key={item._id || index}><div className="dp-fields"><label className="dp-field"><span>Platform</span><select value={item.platform || "Instagram"} onChange={(event) => updateItem("socialLinks", index, "platform", event.target.value)}>{companySocialPlatforms.map((platform) => <option key={platform}>{platform}</option>)}</select></label><label className="dp-field"><span>Profile URL</span><input type="url" value={item.url || ""} placeholder="https://" onChange={(event) => updateItem("socialLinks", index, "url", event.target.value)} /></label></div><button type="button" className="dp-row-remove" onClick={() => removeItem("socialLinks", index)}>Remove</button></div>)}</section>
    <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">ABOUT</p><h2>About us</h2></div></div><div className="dp-fields">{field("Company description", company.about || company.description, (v) => { updateCompany("about", v); updateCompany("description", v); }, { wide: true, textarea: true, rows: 6 })}</div></section>
    {imageList("gallery", "Image gallery", "gallery")}
    <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">BRAND ASSET</p><h2>Company logo</h2></div></div><MediaPicker value={company.logo} category="business" onApply={(selection) => applyMedia("companyLogo", selection)} disabled={uploading} supportingText="Upload or choose the company logo." /></section>
    <section className="dp-card dp-section dp-document-vault"><div className="dp-section-heading"><div><p className="dp-eyebrow">BUSINESS DETAILS</p><h2>Document Vault</h2><p>Add company documents that visitors can open from your public profile.</p></div></div><div className="dp-fields"><label className="dp-field dp-field--wide"><span>Document Type</span><select value={documentDraft.documentType} onChange={(event) => setDocumentDraft((current) => ({ ...current, documentType: event.target.value }))}><option value="">Select Document Type</option>{companyDocumentTypes.map((type) => <option key={type}>{type}</option>)}</select></label><label className="dp-field dp-field--wide"><span>Document Label *</span><input required value={documentDraft.label} onChange={(event) => setDocumentDraft((current) => ({ ...current, label: event.target.value }))} placeholder="Enter a document label" /></label><label className="dp-field dp-field--wide"><span>Document File *</span><input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png" onChange={(event) => setDocumentDraft((current) => ({ ...current, file: event.target.files?.[0] || null }))} /><small>PDF, Word, PowerPoint, Excel, JPG, or PNG. Maximum 15 MB.</small></label><button className="dp-primary dp-field--wide" type="button" disabled={documentBusy || uploading || !documentDraft.documentType || !documentDraft.label.trim() || !documentDraft.file} onClick={async () => { setDocumentBusy(true); try { if (await uploadDocument(documentDraft)) setDocumentDraft({ documentType: "", label: "", file: null }); } finally { setDocumentBusy(false); } }}>{documentBusy ? "Uploading…" : "Upload Document"}</button></div>{(company.documents || []).length > 0 && <div className="dp-document-list">{company.documents.map((doc, index) => <article key={doc.url || index}><div><b>{doc.label || doc.title || doc.fileName || "Company document"}</b><span>{doc.documentType || doc.type || "Document"}{doc.fileName ? ` · ${doc.fileName}` : ""}</span></div><a href={apiAssetUrl(doc.url)} target="_blank" rel="noreferrer">Open ↗</a><button type="button" className="dp-row-remove" onClick={async () => { if (await confirmAction({ title: "Remove this document?", message: "The document will be removed from your company profile draft.", confirmLabel: "Remove document", tone: "danger" })) updateCompany("documents", company.documents.filter((_, itemIndex) => itemIndex !== index)); }}>Remove</button></article>)}</div>}</section>
    {simpleList("videos", "YouTube video gallery", ["title", "url"])}
    <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">MY TEAM</p><h2>Company members</h2><p>Manage employee accounts and profile access from the Team tab.</p></div></div><div className="dp-team-list">{members.map((member) => <article className="dp-team-member" key={member._id}><div><b>{member.employeeUserId?.name || "Employee"}</b><span>{member.employeeUserId?.email || member.designation || "Team member"}</span><small>{member.designation || "Team member"}</small></div></article>)}</div></section>
    {simpleList("articles", "My blogs", ["title", "url", "excerpt", "description"])}
    <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">BUSINESS DETAILS</p><h2>Client testimonials</h2></div><button type="button" className="dp-small-button" onClick={() => addItem("testimonials", { name: "", role: "", quote: "", image: "" })}>＋ Add item</button></div>{(company.testimonials || []).map((item, index) => <div className="dp-company-item-editor" key={item._id || index}><div className="dp-fields">{field("Name", item.name, (value) => updateItem("testimonials", index, "name", value))}{field("Role", item.role, (value) => updateItem("testimonials", index, "role", value))}{field("Testimonial", item.quote, (value) => updateItem("testimonials", index, "quote", value), { wide: true, textarea: true })}<div className="dp-field dp-field--wide"><span>Testimonial image</span><MediaPicker value={item.image} category="profile" onApply={(selection) => applyMedia(`companyTestimonial:${index}`, selection)} disabled={uploading} supportingText="Upload the person’s photo or choose an image." /></div></div><button type="button" className="dp-row-remove" onClick={() => removeItem("testimonials", index)}>Remove</button></div>)}</section>
  </div>;
}

export default function BusinessDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session } = useAuth();
  const kind = "business";
  const productSlug = "business-profile";
  const config = configs[kind];
  const packageTemplates = templateOptions[kind];
  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState({});
  const [company, setCompany] = useState({});
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState("home");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useNotificationMessage('error');
  const [notice, setNotice] = useNotificationMessage('success');
  const [memberForm, setMemberForm] = useState({ name: "", email: "", password: "", designation: "" });
  const [addingMember, setAddingMember] = useState(false);
  const [cancellingMemberId, setCancellingMemberId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [profileSlugState, setProfileSlugState] = useState("idle");
  const [companySlugState, setCompanySlugState] = useState("idle");
  const token = session?.accessToken;
  const isBusinessOwner = kind === "business" && dashboard?.canManageCompany;
  const currentTheme = profile.theme || dashboard?.profile?.theme;
  const selectedTheme = packageTemplates.some((template) => template.id === currentTheme) ? currentTheme : packageTemplates[0].id;
  const selectedColor = profileColors.some((color) => color.value === profile.themeColor) ? profile.themeColor : "#788879";

  useEffect(() => {
    if (activeTab !== "profile" || !token || !profile.slug) { setProfileSlugState("idle"); return; }
    setProfileSlugState("checking");
    const timer = window.setTimeout(() => apiRequest(`/profile-cards/${productSlug}/slug-availability?slug=${encodeURIComponent(profile.slug)}`, { token }).then((result) => setProfileSlugState(result.data.available ? "available" : result.data.reason === "format" ? "invalid" : "taken")).catch(() => setProfileSlugState("idle")), 300);
    return () => window.clearTimeout(timer);
  }, [activeTab, profile.slug, productSlug, token]);

  useEffect(() => {
    if (activeTab !== "business" || !isBusinessOwner || !token || !company.slug) { setCompanySlugState("idle"); return; }
    setCompanySlugState("checking");
    const timer = window.setTimeout(() => apiRequest(`/profile-cards/business-profile/company-slug-availability?slug=${encodeURIComponent(company.slug)}`, { token }).then((result) => setCompanySlugState(result.data.available ? "available" : result.data.reason === "format" ? "invalid" : "taken")).catch(() => setCompanySlugState("idle")), 300);
    return () => window.clearTimeout(timer);
  }, [activeTab, company.slug, isBusinessOwner, token]);

  useEffect(() => {
    if (activeTab === "team" && !isBusinessOwner) setActiveTab("home");
  }, [activeTab, isBusinessOwner]);

  const refresh = useCallback(async () => {
    const result = await apiRequest(`/profile-cards/${productSlug}/dashboard`, { token });
        setDashboard(result.data); setProfile({ ...(result.data.profile?.data || {}), ...(result.data.user?.businessProfile || {}), slug: result.data.profile?.slug || result.data.profile?.data?.slug || "" }); setCompany(result.data.company || {});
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
      else if (target === "gallery") updateCompany("gallery", [...(company.gallery || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Gallery image", image: imageUrl, caption: "" }]);
      else if (target.startsWith("companyTestimonial:")) { const index = Number(target.split(":")[1]); updateCompany("testimonials", (company.testimonials || []).map((item, itemIndex) => itemIndex === index ? { ...item, image: imageUrl } : item)); }
      else if (target.startsWith("certificate:")) { const index = Number(target.split(":")[1]); updateProfile("certifications", (profile.certifications || []).map((item, itemIndex) => itemIndex === index ? { ...item, certificateImage: imageUrl } : item)); }
      else updateProfile(target, imageUrl);
      setNotice("Image selected. Save changes to publish it.");
    } catch (requestError) { setError(requestError.message || "Could not upload this image."); }
    finally { setUploading(false); }
  }

  async function uploadDocument(documentDraft) {
    setUploading(true); setError("");
    try {
      const form = new FormData();
      form.append("document", documentDraft.file);
      form.append("documentType", documentDraft.documentType);
      form.append("label", documentDraft.label.trim());
      const result = await apiRequest(`/profile-cards/${productSlug}/documents`, { method: "POST", token, body: form });
      updateCompany("documents", [...(company.documents || []), result.data.document]);
      setNotice("Document uploaded and saved to your company profile.");
      return true;
    } catch (requestError) { setError(requestError.message || "Could not upload this document."); return false; }
    finally { setUploading(false); }
  }

  async function saveProfile() {
    setSaving(true); setError(""); setNotice("");
    try {
      const result = await apiRequest(`/profile-cards/${productSlug}/profile`, { method: "PUT", token, body: { profile: { ...profile, theme: selectedTheme, themeColor: selectedColor }, ...(isBusinessOwner ? { company } : {}) } });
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
    if (!member.employeeUserId?._id || !(await confirmAction({ title: "Cancel this subscription?", message: `${member.employeeUserId.name}'s ₹99/month subscription will be cancelled. Their dashboard remains available until the current billing period ends.`, confirmLabel: "Cancel subscription", tone: "danger" }))) return;
    setError(""); setNotice(""); setCancellingMemberId(member._id);
    try {
      await apiRequest("/payments/razorpay/subscriptions/business-profile/cancel", { method: "POST", token, body: { beneficiaryUserId: member.employeeUserId._id } });
      await refresh(); setNotice("Employee subscription cancellation was scheduled.");
    } catch (requestError) { setError(requestError.message || "Could not cancel this employee subscription."); }
    finally { setCancellingMemberId(""); }
  }

  async function toggleMember(member) {
    const nextStatus = member.status === "suspended" ? "active" : "suspended";
    if (!(await confirmAction({ title: `${nextStatus === "suspended" ? "Suspend" : "Restore"} dashboard access?`, message: `${member.employeeUserId?.name || "This team member"} will ${nextStatus === "suspended" ? "lose access to" : "regain access to"} the dashboard.`, confirmLabel: nextStatus === "suspended" ? "Suspend access" : "Restore access", tone: nextStatus === "suspended" ? "danger" : "info" }))) return;
    try { await apiRequest(`/profile-cards/business/team/${member._id}/status`, { method: "PATCH", token, body: { status: nextStatus } }); await refresh(); }
    catch (requestError) { setError(requestError.message || "Could not update this team member."); }
  }

  const tabs = [["home", "⌂", "Home"], ["profile", "◉", "My Business Profile"], ...(isBusinessOwner ? [["business", "▰", "Business Details"]] : []), ["leads", "✉", "Leads"], ["analytics", "⌁", "Analytics"], ...(dashboard?.canManageSubscription ? [["plan", "₹", "Plan details"]] : []), ...(isBusinessOwner ? [["team", "♧", "Team"]] : [])];

  if (loading) return <main className="dp-dashboard"><Loader label={`Loading your ${config.title}...`} /></main>;

  return <main className="dp-dashboard"><div className="dp-shell">
    <header className="dp-topbar"><nav aria-label="Breadcrumb"><Link to="/dashboard">Master Dashboard</Link><span>/</span><span>{dashboard?.product?.name || config.title}</span></nav><span>{dashboard?.member ? `Team profile · ${dashboard.member.designation || "Employee"}` : "Profile workspace"}</span></header>
    <div className="dp-content"><header className="dp-heading"><div><p className="dp-eyebrow">DIGITAL PROFILE</p><h1>{dashboard?.product?.name || config.title}</h1><p>{config.subtitle}</p></div><span className="dp-status"><i /> {dashboard?.subscription?.cancelAtPeriodEnd ? "Cancels at period end" : "Subscription active"}</span></header>
      {error && <p className="dp-alert dp-alert--error" role="alert">{error}</p>}{notice && <p className="dp-alert dp-alert--success" role="status">{notice}</p>}
      <nav className="dp-tabs" aria-label="Profile dashboard sections">{tabs.map(([id, icon, label]) => <button type="button" key={id} className={activeTab === id ? "is-active" : ""} onClick={() => setActiveTab(id)}><span>{icon}</span>{label}</button>)}</nav>
      <div className={`dp-workspace ${["profile", "business"].includes(activeTab) ? "" : "dp-workspace--single"}`}><div className="dp-workspace__main">
      {activeTab === "home" && <DashboardHome />}
      {activeTab === "overview" && <section className="dp-card dp-overview-main"><p className="dp-eyebrow">YOUR PROFILE</p><h2>{isBusinessOwner ? company.companyName || "Your business" : profile.displayName || "Your profile"}</h2><p>{isBusinessOwner ? company.description || "Add your business details and shared company content." : profile.headline || profile.niche || profile.designation || config.subtitle}</p><div className="dp-kpis"><article><b>{dashboard?.plan?.price ? `₹${dashboard.plan.price}` : "₹99"}</b><span>/ month · profile plan</span></article><article><b>{members.length || 0}</b><span>team members</span></article><article><b>{dashboard?.profile?.status || "draft"}</b><span>profile status</span></article></div><button type="button" className="dp-primary" onClick={() => setActiveTab("profile")}>Edit profile details →</button></section>}

      {activeTab === "profile" && <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">MY BUSINESS PROFILE</p><h2>Your public profile</h2><p>Your personal information is stored separately from company details.</p></div></div><div className="dp-fields">
        <label className="dp-field"><span>Display name *</span><input required value={profile.displayName || ""} onChange={(event) => updateProfile("displayName", event.target.value)} /></label>
        <label className="dp-field"><span>Designation</span><input value={profile.designation || ""} onChange={(event) => updateProfile("designation", event.target.value)} /></label>
        <label className="dp-field"><span>Date of birth</span><input type="date" value={profile.dateOfBirth ? String(profile.dateOfBirth).slice(0, 10) : ""} onChange={(event) => updateProfile("dateOfBirth", event.target.value)} /></label>
        <label className="dp-field"><span>Gender</span><select value={profile.gender || ""} onChange={(event) => updateProfile("gender", event.target.value)}><option value="">Select</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Prefer not to say</option></select></label>
        <label className="dp-field"><span>Public contact email</span><input type="email" value={profile.contactEmail || ""} onChange={(event) => updateProfile("contactEmail", event.target.value)} /></label>
        <label className="dp-field"><span>Public contact phone</span><PhoneNumberInput value={profile.contactPhone} countryCode={profile.contactPhoneCountryCode} onValueChange={(value) => updateProfile("contactPhone", value)} onCountryCodeChange={(value) => updateProfile("contactPhoneCountryCode", value)} /></label>
        <label className="dp-field dp-field--wide"><span>Bio</span><textarea rows={4} value={profile.bio || ""} onChange={(event) => updateProfile("bio", event.target.value)} /></label>
        <label className="dp-field"><span>Profile URL slug *</span><input required value={profile.slug || ""} onChange={(event) => updateProfile("slug", event.target.value.toLowerCase().replace(/[^a-z0-9.-]+/g, "").replace(/\.{2,}/g, ".").replace(/-{2,}/g, "-"))} /><small>{window.location.host}/{company.slug || "company-slug"}/{profile.slug || "your-slug"} · {profileSlugState === "checking" ? "Checking…" : profileSlugState === "available" ? "Available" : profileSlugState === "taken" ? "Already in use" : profileSlugState === "invalid" ? "Use 3–40 lowercase letters, numbers, dots, or hyphens" : ""}</small></label>
        <div className="dp-field"><span>Profile photo</span><MediaPicker value={profile.profilePhoto} category="profile" onApply={(selection) => applyMedia("profilePhoto", selection)} disabled={uploading} supportingText="Upload or choose a profile photo." /></div>
        <label className="dp-field dp-field--wide"><span>Medical information (public)</span><textarea rows={3} value={profile.medicalInfo || ""} onChange={(event) => updateProfile("medicalInfo", event.target.value)} /><small>This information is visible to anyone who opens your public profile.</small></label>
      </div><div className="dp-content-stack">{["experience", "education", "certifications"].map((key) => <ListSection key={key} name={key} items={profile[key] || []} onChange={updateProfile} applyMedia={applyMedia} />)}</div>{dashboard?.member && <p className="dp-info">Company details are maintained by your business owner and appear on your public profile.</p>}</section>}
      {activeTab === "business" && isBusinessOwner && <CompanyDetailsForm company={company} updateCompany={updateCompany} members={members} applyMedia={applyMedia} uploadDocument={uploadDocument} uploading={uploading} slugState={companySlugState} />}      {activeTab === "analytics" && <DigitalProfileInsights productSlug={productSlug} />}
      {activeTab === "leads" && <DigitalProfileLeads productSlug={productSlug} />}
      {activeTab === "plan" && dashboard?.canManageSubscription && <GoogleReviewPlanDetails productSlug={productSlug} fallbackProductName={config.title} />}
      {activeTab === "team" && dashboard?.canManageCompany && <div className="dp-team"><section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">TEAM MANAGEMENT</p><h2>Employee profiles</h2><p>Each employee has a separate login and their own ₹99/month profile subscription.</p></div></div><form className="dp-team-form" onSubmit={addMember}><label className="dp-field"><span>Employee name</span><input required value={memberForm.name} onChange={(event) => setMemberForm({ ...memberForm, name: event.target.value })} /></label><label className="dp-field"><span>Employee email</span><input type="email" required value={memberForm.email} onChange={(event) => setMemberForm({ ...memberForm, email: event.target.value })} /></label><label className="dp-field"><span>Designation</span><input value={memberForm.designation} onChange={(event) => setMemberForm({ ...memberForm, designation: event.target.value })} /></label><label className="dp-field"><span>Initial password (10+ characters)</span><input type="password" minLength={10} required value={memberForm.password} onChange={(event) => setMemberForm({ ...memberForm, password: event.target.value })} /></label><p className="dp-info dp-field--wide">Share the login details directly with the employee. They can change their password in My Profile. Email invitations are not configured yet.</p><button className="dp-primary" type="submit" disabled={addingMember}>{addingMember ? "Creating account…" : "Create employee account"}</button></form>
          <div className="dp-team-list">{members.map((member) => <article className="dp-team-member" key={member._id}><div><b>{member.employeeUserId?.name || "Employee"}</b><span>{member.employeeUserId?.email || "Email unavailable"} · {member.designation || "Team member"}</span><small>Profile: {member.profileId?.slug || "Set up after subscription"} · {member.subscription?.status || "No active subscription"}{member.subscription?.cancelAtPeriodEnd ? " · Cancels at period end" : ""}</small></div><div className="dp-team-actions">{member.status === "pending_payment" && <button type="button" className="dp-small-button" onClick={() => purchaseEmployee(member)}>Purchase profile · ₹99/mo</button>}{member.subscription && ["active", "authenticated"].includes(member.subscription.status) && !member.subscription.cancelAtPeriodEnd && <button type="button" className="dp-danger-button" disabled={cancellingMemberId === member._id} onClick={() => cancelEmployee(member)}>{cancellingMemberId === member._id ? "Cancelling…" : "Cancel subscription"}</button>}<button type="button" className="dp-text-button" onClick={() => toggleMember(member)}>{member.status === "suspended" ? "Restore access" : "Suspend access"}</button></div></article>)}</div>
        </section></div>}
      {["profile", "business"].includes(activeTab) && <div className="dp-save-row"><span>Changes remain drafts until saved.</span><button type="button" className="dp-primary" disabled={saving || uploading || profileSlugState === "checking" || profileSlugState === "taken" || profileSlugState === "invalid" || companySlugState === "checking" || companySlugState === "taken" || companySlugState === "invalid"} onClick={saveProfile}>{saving ? "Saving…" : "Save changes"}</button></div>}
      </div>{["profile", "business"].includes(activeTab) && <aside className="dp-workspace__preview"><div className="dp-preview-link"><a href={dashboard?.publicUrl?.replace("?source=qr", "") || "#profile-preview"} target="_blank" rel="noreferrer">Live Preview ↗</a></div><MobileProfilePreview kind={kind} profile={profile} company={company} profileKind={dashboard?.profile?.profileKind} theme={selectedTheme} color={selectedColor} />{activeTab === "profile" && <PackageCardMarketplace productSlugs={["custom-nfc-business-card", "metal-nfc-business-card", "wooden-nfc-business-card"]} title="Cards for your business profile" />}</aside>}</div>
    </div>
  </div></main>;
}


const windows = [["week", "7 days"], ["month", "30 days"], ["year", "12 months"]];
function pathFor(rows, field, max) { return rows.map((item, index) => { const x = rows.length === 1 ? 50 : 12 + index / (rows.length - 1) * 976; const y = 150 - (item[field] / max) * 126; return `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`; }).join(" "); }

function DigitalProfileInsights({ productSlug }) {
  const { session } = useAuth();
  const [period, setPeriod] = useState("month");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useNotificationMessage('error');
  useEffect(() => {
    let cancelled = false; setLoading(true); setError("");
    apiRequest(`/profile-cards/${productSlug}/insights?period=${period}`, { token: session?.accessToken }).then((result) => { if (!cancelled) setData(result.data); }).catch((requestError) => { if (!cancelled) setError(requestError.message || "Could not load profile analytics."); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [productSlug, period, session?.accessToken]);
  const chart = data?.chart || [];
  const max = Math.max(1, ...chart.map((row) => row.views));
  const viewLine = useMemo(() => pathFor(chart, "views", max), [chart, max]);
  const qrLine = useMemo(() => pathFor(chart, "qr", max), [chart, max]);
  const nfcLine = useMemo(() => pathFor(chart, "nfc", max), [chart, max]);
  const totals = data?.totals || {};
  if (loading && !data) return <Loader variant="inline" label="Loading analytics..." />;
  return <div className={`dpi ${loading ? "is-refreshing" : ""}`}>
    {loading && <Loader variant="compact" label="Refreshing analytics..." />}
    <header className="dpi-heading"><div><p className="dp-eyebrow">PROFILE PERFORMANCE</p><h2>Analytics</h2><p>Views, engagement, saves, downloads, and visitor sources.</p></div><div className="gr-period-tabs" role="tablist" aria-label="Analytics time range">{windows.map(([key, label]) => <button type="button" role="tab" aria-selected={period === key} className={period === key ? "is-active" : ""} key={key} onClick={() => setPeriod(key)}>{label}</button>)}</div></header>
    {error && <p className="dp-alert dp-alert--error" role="alert">{error}</p>}
    <div className="dpi-kpis">{[["PROFILE VIEWS", totals.views, "◉"], ["UNIQUE VISITORS", totals.uniqueVisitors, "◎"], ["LINK & CTA CLICKS", (totals.linkClicks || 0) + (totals.ctaClicks || 0), "↗"], ["LEADS", totals.leads, "✉"], ["SAVES", totals.saves, "☆"], ["VCARD DOWNLOADS", totals.vcardDownloads, "▤"]].map(([label, value, icon]) => <article key={label}><span>{icon}</span><small>{label}</small><b>{value ?? "—"}</b></article>)}</div>
    <section className="dp-card dpi-chart"><header><div><h3>Views and QR / NFC split</h3><p>Activity over the selected period</p></div><div className="dpi-legend"><span><i /> Views</span><span><i className="is-qr" /> QR</span><span><i className="is-nfc" /> NFC</span></div></header><div className="dpi-chart__plot"><svg viewBox="0 0 1000 175" preserveAspectRatio="none" role="img" aria-label="Profile views and QR and NFC scan activity chart"><path className="dpi-grid" d="M12 24H988 M12 66H988 M12 108H988 M12 150H988" />{viewLine && <path className="dpi-line" d={viewLine} />}{qrLine && <path className="dpi-line dpi-line--qr" d={qrLine} />}{nfcLine && <path className="dpi-line dpi-line--nfc" d={nfcLine} />}{chart.map((row, index) => { const x = chart.length === 1 ? 500 : 12 + index / (chart.length - 1) * 976; const y = 150 - row.views / max * 126; return <circle key={row.key} cx={x} cy={y} r="3.5" className="dpi-dot"><title>{row.label}: {row.views} views</title></circle>; })}</svg>{!loading && !totals.views && <span className="dpi-empty">Your profile views will appear here</span>}</div><div className="dpi-labels">{chart.filter((_, i) => i === 0 || i === chart.length - 1 || (chart.length > 8 && i % (chart.length > 20 ? 5 : 4) === 0) || (chart.length <= 8 && i % 2 === 0)).map((row) => <span key={row.key}>{row.label}</span>)}</div></section>
    <section className="dp-card dpi-countries"><header><div><h3>Top visitor countries</h3><p>Based on country information made available by the hosting provider.</p></div></header>{data?.countries?.length ? data.countries.map((country) => <div className="dpi-country" key={country.name}><span>{country.name}</span><i><b style={{ width: `${(country.count / Math.max(1, ...data.countries.map((item) => item.count))) * 100}%` }} /></i><strong>{country.count}</strong></div>) : <p className="dpi-empty-text">Country breakdown will appear when requests include location headers.</p>}</section>
  </div>;
}


function MobileProfilePreview({ kind, profile = {}, company = {}, profileKind, theme = "clean", color = "#788879" }) {
  const business = profileKind === "business" || profileKind === "employee";
  const cover = profile.coverPhoto || company.coverImages?.[0]?.image || company.coverImages?.[0];
  const photo = profile.profilePhoto || (business ? company.logo : "");
  const name = profile.displayName || company.companyName || "Your name";
  const subtitle = profile.headline || profile.designation || profile.niche || (business ? company.description : "") || ({ creator: "Creator profile", professional: "Professional profile", business: "Business profile" }[kind]);
  const links = [...(profile.socialLinks || []), ...(business ? company.socialLinks || [] : [])].filter((link) => link?.url).slice(0, 3);
  const style = { "--pdp-accent": color, "--pdp-accent-foreground": getAccentTextColor(color), "--pdp-accent-readable": getReadableAccent(color, theme) };

  return <section className="dp-live-preview" aria-label="Live mobile profile preview">
    <div className="dp-live-preview__heading"><div><p className="dp-eyebrow">LIVE PREVIEW</p><h2>Your mobile profile</h2></div><span>Updates as you edit</span></div>
    <div className="dp-phone-frame"><div className="dp-phone-screen">
      <article className={`pdp pdp--${theme}`} style={style}>
        <div className="pdp-card">
          <div className="pdp-cover">{cover && <img src={apiAssetUrl(cover)} alt="" />}</div>
          <header className="pdp-identity">
            {photo ? <img className="pdp-avatar" src={apiAssetUrl(photo)} alt="" /> : <span className="pdp-avatar dp-phone-avatar-fallback">{name.slice(0, 1).toUpperCase()}</span>}
            <div><p className="pdp-brand">{company.companyName || "Blinq"}</p><h1>{name}</h1><p className="pdp-headline">{subtitle}</p>{company.tagline && <p className="pdp-headline">{company.tagline}</p>}</div>
          </header>
          {profile.bio && <p className="pdp-bio">{profile.bio}</p>}
          {kind === "business" && company.about && <p className="pdp-bio">{company.about}</p>}
          {kind === "business" && ["services", "products", "gallery", "videos", "articles", "testimonials", "faqs", "openingHours", "documents"].map((key) => Array.isArray(company[key]) && company[key].length > 0 && <section className="pdp-section" key={key}><h2>{key === "articles" ? "My blogs" : key === "documents" ? "Document vault" : key.replace(/([A-Z])/g, " $1").replace(/^./, (x) => x.toUpperCase())}</h2>{company[key].slice(0, 3).map((item, index) => <div className="dp-phone-preview-item" key={index}>{item.image && <img src={apiAssetUrl(item.image)} alt="" />}<b>{item.title || item.name || item.role || item.question || ""}</b><span>{item.description || item.quote || item.excerpt || item.answer || item.url || ""}</span></div>)}</section>)}
          {kind === "business" && profile.medicalInfo && <section className="pdp-section"><h2>Medical information</h2><p>{profile.medicalInfo}</p></section>}
          {links.length > 0 && <section className="pdp-section"><h2>Connect</h2><div className="pdp-link-list">{links.map((link, index) => <span key={link.url || index}>{link.platform || link.label || "Link"} ↗</span>)}</div></section>}
          {kind === "professional" || kind === "business" ? (profile.experience || []).length > 0 && <section className="pdp-section"><h2>Experience</h2>{profile.experience.slice(0, 2).map((item, index) => <div className="dp-phone-preview-item" key={index}><b>{item.role || "Role"}</b><span>{item.company} · {item.from} – {item.to}</span></div>)}</section> : null}
          {kind === "business" && (profile.education || []).length > 0 && <section className="pdp-section"><h2>Education</h2>{profile.education.slice(0, 2).map((item, index) => <div className="dp-phone-preview-item" key={index}><b>{item.qualification || "Degree"}</b><span>{item.school} · {item.from} – {item.to}</span></div>)}</section>}
          {kind === "business" && (profile.certifications || []).length > 0 && <section className="pdp-section"><h2>Certifications</h2>{profile.certifications.slice(0, 2).map((item, index) => <div className="dp-phone-preview-item" key={index}>{item.certificateImage && <img src={apiAssetUrl(item.certificateImage)} alt={item.name || "Certificate image"} />}<b>{item.name || "Certification"}</b><span>{item.issuer}</span></div>)}</section>}
          {kind === "creator" && (profile.featuredContent || []).length > 0 && <section className="pdp-section"><h2>Featured</h2>{profile.featuredContent.slice(0, 2).map((item, index) => <div className="dp-phone-preview-item" key={index}><b>{item.title || "Featured work"}</b><span>{item.description}</span></div>)}</section>}
          {profile.contactEmail && <p className="pdp-contact">{profile.contactEmail}</p>}
          {company.contact?.email && <p className="pdp-contact">{company.contact.email}</p>}
          {company.contact?.phone && <p className="pdp-contact">{company.contact.phone}</p>}
          {company.contact?.website && <p className="pdp-contact">{company.contact.website}</p>}
          <footer className="pdp-footer">Blinq · Tap or scan to connect</footer>
        </div>
      </article>
    </div></div>
    <p className="dp-live-preview__url">{business && company.slug ? `blinq.com/${company.slug}/` : "blinq.com/"}{profile.slug || "your.name"}</p>
  </section>;
}


function formatMoney(amount, currency = "INR") {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  } catch {
    return `₹${(Number(amount) || 0).toLocaleString("en-IN")}`;
  }
}

function formatPlanDetailsDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function StatusPill({ status }) {
  const label = String(status || "unknown").replaceAll("_", " ");
  const statusClass = label.toLowerCase().replaceAll(" ", "-");

  return (
    <span className={`gr-history-status gr-history-status--${statusClass}`}>
      {label}
    </span>
  );
}

function GoogleReviewPlanDetails({
  productSlug = "google-review-card",
  fallbackProductName = "Google Review Card",
}) {
  const { session } = useAuth();
  const token = session?.accessToken;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useNotificationMessage('error', { preserveState: true, announce: false });

  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useNotificationMessage('error');

  useEffect(() => {
    let cancelled = false;

    async function loadPlanDetails() {
      setLoading(true);
      setError("");

      try {
        const result = await apiRequest(
          `/payments/products/${encodeURIComponent(productSlug)}/plan`,
          { token }
        );

        if (!cancelled) {
          setData(result?.data || null);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError.message || "Could not load plan history."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPlanDetails();

    return () => {
      cancelled = true;
    };
  }, [token, productSlug]);

  async function confirmCancellation() {
    setCancelLoading(true);
    setCancelError("");

    try {
      const encodedSlug = encodeURIComponent(productSlug);

      await apiRequest(
        `/payments/razorpay/subscriptions/${encodedSlug}/cancel`,
        {
          method: "POST",
          token,
        }
      );

      const result = await apiRequest(
        `/payments/products/${encodedSlug}/plan`,
        { token }
      );

      setData(result?.data || null);
      setShowCancelDialog(false);
    } catch (requestError) {
      setCancelError(
        requestError.message ||
          "Could not cancel this subscription. Please try again."
      );
    } finally {
      setCancelLoading(false);
    }
  }

  if (loading) {
    return (
      <Loader
        variant="inline"
        label="Loading your plan details..."
      />
    );
  }

  if (error) return null;

  const plan = data?.currentPlan;
  const productName = data?.productName || fallbackProductName;
  const subscription = data?.currentSubscription;

  const billingInterval =
    plan?.billingInterval === "yearly" ? "year" : "month";

  const canCancel =
    ["active", "authenticated"].includes(subscription?.status) &&
    !subscription?.cancelAtPeriodEnd;

  const subscriptionHistory = Array.isArray(data?.subscriptionHistory)
    ? data.subscriptionHistory
    : [];

  const paymentHistory = Array.isArray(data?.paymentHistory)
    ? data.paymentHistory
    : [];

  const renewalDate = formatPlanDetailsDate(
    subscription?.currentPeriodEnd ||
      subscription?.nextBillingDate
  );

  return (
    <div className="gr-plan-page">
      <div className="gr-panel-heading gr-analytics-heading">
        <div>
          <p className="gr-eyebrow">BILLING</p>
          <h2>Plan details</h2>
          <p>
            Review your {productName} plan and billing history.
          </p>
        </div>
      </div>

      <section className="gr-panel gr-current-plan">
        <div className="gr-current-plan__main">
          <span className="gr-plan-icon">₹</span>

          <div>
            <p className="gr-eyebrow">CURRENT PLAN</p>
            <h3>
              {plan?.name || `${productName} Monthly`}
            </h3>
            <p>
              Dashboard access and {productName} profile
            </p>
          </div>
        </div>

        <div className="gr-current-plan__price">
          <b>{formatMoney(plan?.price)}</b>
          <span>/ {billingInterval}</span>
        </div>

        <div className="gr-plan-features">
          {(Array.isArray(plan?.features) ? plan.features : []).map(
            (feature, index) => (
              <span key={`${feature}-${index}`}>
                ✓ {feature}
              </span>
            )
          )}
        </div>

        {subscription?.cancelAtPeriodEnd ? (
          <div className="gr-cancel-notice" role="status">
            <b>Cancellation scheduled</b>
            <span>
              Your access remains active until {renewalDate}.
              No further renewal will be charged.
            </span>
          </div>
        ) : canCancel ? (
          <div className="gr-cancel-action">
            <span>
              Cancel renewal whenever you need. Your access stays
              active through the current billing period.
            </span>

            <button
              type="button"
              onClick={() => {
                setCancelError("");
                setShowCancelDialog(true);
              }}
            >
              Cancel subscription
            </button>
          </div>
        ) : null}
      </section>

      <section className="gr-panel gr-history-panel">
        <div className="gr-panel-heading">
          <div>
            <h3>Subscription history</h3>
            <p>Status and dates for your subscriptions</p>
          </div>

          <span className="gr-history-count">
            {subscriptionHistory.length} records
          </span>
        </div>

        {subscriptionHistory.length ? (
          <div className="gr-table-scroll">
            <table className="gr-history-table">
              <thead>
                <tr>
                  <th>Plan</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Started</th>
                  <th>Next billing</th>
                </tr>
              </thead>

              <tbody>
                {subscriptionHistory.map((item, index) => (
                  <tr key={item.id || `subscription-${index}`}>
                    <td>
                      <b>{item.planName || "—"}</b>
                      <small>
                        {formatMoney(item.amount)} / {item.interval || "—"}
                      </small>
                    </td>

                    <td>{item.orderNumber || "—"}</td>

                    <td>
                      <StatusPill status={item.status} />
                    </td>

                    <td>
                      {formatPlanDetailsDate(item.startDate || item.createdAt)}
                    </td>

                    <td>
                      {["active", "authenticated"].includes(item.status)
                        ? formatPlanDetailsDate(item.nextBillingDate)
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="gr-history-empty">
            No subscription history found.
          </p>
        )}
      </section>

      <section className="gr-panel gr-history-panel">
        <div className="gr-panel-heading">
          <div>
            <h3>Payment history</h3>
            <p>
              Payments and billing events recorded for this product
            </p>
          </div>

          <span className="gr-history-count">
            {paymentHistory.length} records
          </span>
        </div>

        {paymentHistory.length ? (
          <div className="gr-table-scroll">
            <table className="gr-history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Payment</th>
                  <th>Transaction</th>
                  <th>Method</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {paymentHistory.map((item, index) => (
                  <tr key={item.id || `payment-${index}`}>
                    <td>
                      {formatPlanDetailsDate(item.paidAt || item.createdAt)}
                    </td>

                    <td>
                      <b>
                        {formatMoney(item.amount, item.currency)}
                      </b>
                      <small>{item.orderNumber || "—"}</small>
                    </td>

                    <td>
                      {item.transactionId || "Authorization"}
                    </td>

                    <td>{item.method || "Razorpay"}</td>

                    <td>
                      <StatusPill status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="gr-history-empty">
            No payments recorded yet.
          </p>
        )}
      </section>

      {showCancelDialog && (
        <div
          className="gr-dialog-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !cancelLoading
            ) {
              setShowCancelDialog(false);
            }
          }}
        >
          <section
            className="gr-cancel-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gr-cancel-title"
          >
            <span
              className="gr-cancel-dialog__icon"
              aria-hidden="true"
            >
              ↻
            </span>

            <h3 id="gr-cancel-title">
              Cancel your subscription?
            </h3>

            <p>
              We’ll turn off renewal at the end of your current
              billing period. You can keep using your {productName}
              dashboard until {renewalDate}.
            </p>

            {cancelError && (
              <p className="gr-alert gr-alert--error" role="alert">
                {cancelError}
              </p>
            )}

            <div className="gr-cancel-dialog__actions">
              <button
                type="button"
                className="gr-cancel-dialog__keep"
                disabled={cancelLoading}
                onClick={() => setShowCancelDialog(false)}
              >
                Keep subscription
              </button>

              <button
                type="button"
                className="gr-cancel-dialog__confirm"
                disabled={cancelLoading}
                onClick={confirmCancellation}
              >
                {cancelLoading
                  ? "Scheduling…"
                  : "Confirm cancellation"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
