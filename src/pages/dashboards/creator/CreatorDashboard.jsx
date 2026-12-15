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
import DashboardHome from "../DashboardHome.jsx";
import "./CreatorDashboard.css";

const creatorPlatforms = ["Instagram", "YouTube", "TikTok", "X", "Threads", "Snapchat", "Twitch", "Facebook", "LinkedIn", "Pinterest", "Discord", "Spotify", "SoundCloud", "GitHub"];
const configs = {
  creator: { title: "Creator Profile", icon: "✳", subtitle: "Showcase your content, channels, and collaboration links.", fields: [["Display name", "displayName"], ["Niche", "niche"], ["Audience", "audience"], ["Bio", "bio", "textarea"], ["Collaboration email", "collaborationEmail", "email"], ["Website", "website", "url"]], sections: ["socialLinks", "socialPosts", "customLinks", "faqs", "testimonials", "languages"] },
};

const collectionConfig = {
  socialLinks: ["platform", "url"], customLinks: ["label", "url"], faqs: ["question", "answer"], testimonials: ["name", "role", "quote", "image"], socialPosts: ["platform", "title", "url"], languages: ["language"]
};
const sectionTitles = { socialLinks: "Social media links", customLinks: "Custom links", faqs: "FAQs", testimonials: "Testimonials", socialPosts: "Social posts feed", languages: "Profile languages" };
const companyFieldLabels = { companyName: "Company name", logo: "Company logo", coverImages: "Cover images", about: "About us", description: "Company description", contact: "Company contact JSON", location: "Business location JSON", services: "Services JSON", products: "Products catalogue JSON", gallery: "Photo gallery JSON", videos: "Videos JSON", articles: "Blogs and articles JSON", testimonials: "Testimonials JSON", openingHours: "Weekly opening hours JSON", socialLinks: "Website and social links JSON", customLinks: "Custom links JSON", ctas: "Custom CTA buttons JSON", bookingUrl: "Booking link", embeds: "Maps, forms and widgets JSON", faqs: "FAQ section JSON" };
const companyCollectionKeys = new Set(["coverImages", "services", "products", "gallery", "videos", "articles", "testimonials", "openingHours", "socialLinks", "customLinks", "ctas", "embeds", "faqs", "contact", "location"]);

function platformSymbol(platform) {
  return ({ Instagram: "◎", YouTube: "▶", TikTok: "♪", X: "𝕏", Threads: "@", Snapchat: "◉", Twitch: "▣", Facebook: "f", LinkedIn: "in", Pinterest: "P", Discord: "◉", Spotify: "●", SoundCloud: "☁", GitHub: "⌘", "Apple Music": "♫" })[platform] || "↗";
}

function safeExternalUrl(value) { try { const input = String(value || "").trim(); if (!input) return ""; const candidate = /^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`; const url = new URL(candidate); return ["https:", "http:"].includes(url.protocol) ? url.href : ""; } catch { return ""; } }

function platformProfileUrl(platform, handle) {
  const value = String(handle || "").trim().replace(/^@/, "");
  if (!value) return "";
  const paths = { Instagram: `https://instagram.com/${value}`, YouTube: `https://youtube.com/@${value}`, TikTok: `https://tiktok.com/@${value}`, X: `https://x.com/${value}`, Threads: `https://threads.net/@${value}`, Snapchat: `https://www.snapchat.com/add/${value}`, Twitch: `https://twitch.tv/${value}`, Facebook: `https://facebook.com/${value}`, LinkedIn: `https://linkedin.com/in/${value}`, Pinterest: `https://pinterest.com/${value}`, Discord: `https://discord.com/users/${value}`, Spotify: `https://open.spotify.com/user/${value}`, SoundCloud: `https://soundcloud.com/${value}`, GitHub: `https://github.com/${value}` };
  return paths[platform] || "";
}

function ListSection({ name, items = [], onChange, readOnly, applyMedia }) {
  const fields = collectionConfig[name] || ["title", "url"];
  const add = () => onChange(name, [...items, Object.fromEntries(fields.map((field) => [field, field === "platform" ? "Instagram" : ""]))]);
  const update = (index, field, value) => onChange(name, items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  return <section className="dp-collection"><div className="dp-collection__heading"><div><h3>{sectionTitles[name] || name}</h3><p>Shown on your public profile when provided.</p></div>{!readOnly && <button type="button" className="dp-small-button" onClick={add}>＋ Add item</button>}</div>
    {items.length ? <div className="dp-collection__list">{items.map((item, index) => <article className="dp-collection__item" key={item._id || index}><header><b>{item[fields[0]] || `${sectionTitles[name] || name} ${index + 1}`}</b>{!readOnly && <button type="button" aria-label={`Remove ${sectionTitles[name]} item ${index + 1}`} onClick={async () => { if (await confirmAction({ title: `Remove ${sectionTitles[name] || "this item"}?`, message: "This item will be removed from your profile draft.", confirmLabel: "Remove item", tone: "danger" })) onChange(name, items.filter((_, itemIndex) => itemIndex !== index)); }}>Remove</button>}</header><div className="dp-collection__fields">{fields.filter((field) => !(name === "testimonials" && field === "image")).map((field) => <label className={field === "description" || field === "quote" || field === "answer" || field === "caption" ? "dp-field dp-field--wide" : "dp-field"} key={field}><span>{field.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase())}</span>{field === "platform" ? <div className="dp-platform-select"><span aria-hidden="true">{platformSymbol(item[field] || "Instagram")}</span><select value={item[field] || "Instagram"} disabled={readOnly} onChange={(event) => update(index, field, event.target.value)}>{creatorPlatforms.map((platform) => <option key={platform}>{platform}</option>)}</select></div> : ["description", "quote", "answer", "caption"].includes(field) ? <textarea rows={2} value={item[field] || ""} disabled={readOnly} onChange={(event) => update(index, field, event.target.value)} /> : field === "phone" ? <PhoneNumberInput value={item.phone} countryCode={item.phoneCountryCode} onValueChange={(value) => update(index, "phone", value)} onCountryCodeChange={(value) => update(index, "phoneCountryCode", value)} disabled={readOnly} /> : <input type={field.toLowerCase().includes("url") || field === "thumbnail" ? "url" : "text"} value={item[field] || ""} disabled={readOnly} onChange={(event) => update(index, field, event.target.value)} />}</label>)}{name === "testimonials" && <div className="dp-field dp-field--wide"><span>Testimonial photo</span><MediaPicker value={item.image} category="profile" onApply={(selection) => applyMedia(`testimonial:${index}`, selection)} supportingText="Upload the testimonial author’s photo." /></div>}</div></article>)}</div> : <p className="dp-empty">No items yet. Add one to show it on your profile.</p>}
  </section>;
}

function ScalarFields({ fields, data, onChange, readOnly = false }) {
  return <div className="dp-fields">{fields.map(([label, key, type = "text"]) => <label className={`dp-field ${type === "textarea" ? "dp-field--wide" : ""}`} key={key}><span>{label}</span>{type === "textarea" ? <textarea rows={4} value={data[key] || ""} disabled={readOnly} onChange={(event) => onChange(key, event.target.value)} /> : type === "tel" ? <PhoneNumberInput value={data[key]} countryCode={data[`${key}CountryCode`]} onValueChange={(value) => onChange(key, value)} onCountryCodeChange={(value) => onChange(`${key}CountryCode`, value)} disabled={readOnly} /> : <input type={type} value={data[key] || ""} disabled={readOnly} onChange={(event) => onChange(key, event.target.value)} />}</label>)}</div>;
}

function CompanyContentEditor({ company, updateCompany }) {
  return <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">BUSINESS CONTENT</p><h2>Company information and sections</h2><p>Manage the shared content displayed on your business and employee profiles.</p></div></div><div className="dp-company-content">{[...companyCollectionKeys].map((key) => <label className="dp-field" key={key}><span>{companyFieldLabels[key]}</span><textarea rows={4} value={Array.isArray(company[key]) || (company[key] && typeof company[key] === "object") ? JSON.stringify(company[key], null, 2) : company[key] || ""} onChange={(event) => { const value = event.target.value; if (["contact", "location"].includes(key)) { try { updateCompany(key, JSON.parse(value || "{}")); } catch { updateCompany(key, value); } } else { try { updateCompany(key, JSON.parse(value || "[]")); } catch { updateCompany(key, value); } } }} placeholder={["contact", "location"].includes(key) ? "Enter valid JSON object" : "Enter a JSON list"} /></label>)}</div></section>;
}

export default function CreatorDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session } = useAuth();
  const kind = "creator";
  const productSlug = "creator-profile";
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
  const [slugAvailability, setSlugAvailability] = useState({ status: "idle", suggestion: "" });
  const [memberForm, setMemberForm] = useState({ name: "", email: "", password: "", designation: "" });
  const [addingMember, setAddingMember] = useState(false);
  const [uploading, setUploading] = useState(false);
  const token = session?.accessToken;
  const isBusinessOwner = kind === "business" && dashboard?.canManageCompany;
  const currentTheme = profile.theme || dashboard?.profile?.theme;
  const selectedTheme = packageTemplates.some((template) => template.id === currentTheme) ? currentTheme : packageTemplates[0].id;
  const selectedColor = profileColors.some((color) => color.value === profile.themeColor) ? profile.themeColor : "#788879";

  useEffect(() => {
    if (activeTab === "team" && !isBusinessOwner) setActiveTab("home");
  }, [activeTab, isBusinessOwner]);

  const refresh = useCallback(async () => {
    const result = await apiRequest(`/profile-cards/${productSlug}/dashboard`, { token });
    const profileData = { ...(result.data.profile?.data || {}), slug: result.data.profile?.slug || result.data.profile?.data?.slug || "" };
    if (!profileData.creatorHandle && profileData.headline) {
      const legacyHandle = String(profileData.headline).match(/(?:^@|·\s*@)([a-z0-9._-]+)/i)?.[1];
      if (legacyHandle) {
        profileData.creatorHandle = legacyHandle;
        profileData.creatorPlatform = String(profileData.headline).includes("·") ? String(profileData.headline).split("·")[0].trim() : "Instagram";
      }
    }
    profileData.headline = profileData.niche || "";
    setDashboard(result.data); setProfile(profileData); setCompany(result.data.company || {});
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

  useEffect(() => {
    const slug = String(profile.slug || "").trim().toLowerCase();
    if (slug.length < 3 || slug.length > 40 || !/^[a-z0-9]+(?:[-.][a-z0-9]+)*$/.test(slug)) {
      setSlugAvailability({ status: slug ? "invalid" : "empty", suggestion: "" });
      return undefined;
    }
    let cancelled = false;
    setSlugAvailability({ status: "checking", suggestion: "" });
    const timer = window.setTimeout(async () => {
      try {
        const result = await apiRequest(`/profile-cards/${productSlug}/slug-availability?slug=${encodeURIComponent(slug)}`, { token });
        if (!cancelled) setSlugAvailability({ status: result.data.available ? "available" : result.data.reason || "taken", suggestion: result.data.suggestion || "" });
      } catch {
        if (!cancelled) setSlugAvailability({ status: "error", suggestion: "" });
      }
    }, 400);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [profile.slug, productSlug, token]);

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
      else if (target.startsWith("testimonial:")) { const index = Number(target.split(":")[1]); updateProfile("testimonials", (profile.testimonials || []).map((item, itemIndex) => itemIndex === index ? { ...item, image: imageUrl } : item)); }
      else updateProfile(target, imageUrl);
      setNotice("Image selected. Save changes to publish it.");
    } catch (requestError) { setError(requestError.message || "Could not upload this image."); }
    finally { setUploading(false); }
  }

  async function saveProfile() {
    setSaving(true); setError(""); setNotice("");
    try {
      if (!["available", "error"].includes(slugAvailability.status)) throw new Error("Choose an available profile URL slug before saving.");
      const profilePayload = { ...profile, headline: profile.niche || "", theme: selectedTheme, themeColor: selectedColor };
      const result = await apiRequest(`/profile-cards/${productSlug}/profile`, { method: "PUT", token, body: { profile: profilePayload, ...(isBusinessOwner ? { company } : {}) } });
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
    setError("");
    try {
      await apiRequest("/payments/razorpay/subscriptions/business-profile/cancel", { method: "POST", token, body: { beneficiaryUserId: member.employeeUserId._id } });
      await refresh(); setNotice("Employee subscription cancellation was scheduled.");
    } catch (requestError) { setError(requestError.message || "Could not cancel this employee subscription."); }
  }

  async function toggleMember(member) {
    const nextStatus = member.status === "suspended" ? "active" : "suspended";
    if (!(await confirmAction({ title: `${nextStatus === "suspended" ? "Suspend" : "Restore"} dashboard access?`, message: `${member.employeeUserId?.name || "This team member"} will ${nextStatus === "suspended" ? "lose access to" : "regain access to"} the dashboard.`, confirmLabel: nextStatus === "suspended" ? "Suspend access" : "Restore access", tone: nextStatus === "suspended" ? "danger" : "info" }))) return;
    try { await apiRequest(`/profile-cards/business/team/${member._id}/status`, { method: "PATCH", token, body: { status: nextStatus } }); await refresh(); }
    catch (requestError) { setError(requestError.message || "Could not update this team member."); }
  }

  const tabs = [["home", "⌂", "Home"], ["edit-content", "✎", "Edit Content"], ["leads", "✉", "Leads"], ["analytics", "⌁", "Analytics"], ...(dashboard?.canManageSubscription ? [["plan", "₹", "Plan details"]] : []), ...(isBusinessOwner ? [["team", "♧", "Team"]] : [])];
  const visibleContent = config.sections.filter((key) => !(key === "products" || key === "openingHours" || key === "articles") || kind === "business");

  if (loading) return <main className="dp-dashboard"><Loader label={`Loading your ${config.title}...`} /></main>;

  return <main className="dp-dashboard"><div className="dp-shell">
    <header className="dp-topbar"><nav aria-label="Breadcrumb"><Link to="/dashboard">Master Dashboard</Link><span>/</span><span>{dashboard?.product?.name || config.title}</span></nav><span>{dashboard?.member ? `Team profile · ${dashboard.member.designation || "Employee"}` : "Profile workspace"}</span></header>
    <div className="dp-content"><header className="dp-heading"><div><p className="dp-eyebrow">DIGITAL PROFILE</p><h1>{dashboard?.product?.name || config.title}</h1><p>{config.subtitle}</p></div><span className="dp-status"><i /> {dashboard?.subscription?.cancelAtPeriodEnd ? "Cancels at period end" : "Subscription active"}</span></header>
      {error && <p className="dp-alert dp-alert--error" role="alert">{error}</p>}{notice && <p className="dp-alert dp-alert--success" role="status">{notice}</p>}
      <nav className="dp-tabs" aria-label="Profile dashboard sections">{tabs.map(([id, icon, label]) => <button type="button" key={id} className={activeTab === id ? "is-active" : ""} onClick={() => setActiveTab(id)}><span>{icon}</span>{label}</button>)}</nav>
      <div className={`dp-workspace ${activeTab !== "edit-content" ? "dp-workspace--single" : ""}`}><div className="dp-workspace__main">
      {activeTab === "home" && <DashboardHome />}
      {activeTab === "overview" && <section className="dp-card dp-overview-main"><p className="dp-eyebrow">YOUR PROFILE</p><h2>{isBusinessOwner ? company.companyName || "Your business" : profile.displayName || "Your profile"}</h2><p>{isBusinessOwner ? company.description || "Add your business details and shared company content." : profile.headline || profile.niche || profile.designation || config.subtitle}</p><div className="dp-kpis"><article><b>{dashboard?.plan?.price ? `₹${dashboard.plan.price}` : "₹99"}</b><span>/ month · profile plan</span></article>{isBusinessOwner && <article><b>{members.length || 0}</b><span>team members</span></article>}<article><b>{dashboard?.profile?.status || "draft"}</b><span>profile status</span></article></div><button type="button" className="dp-primary" onClick={() => setActiveTab("edit-content")}>Edit profile details →</button></section>}

      {activeTab === "edit-content" && <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">{isBusinessOwner ? "COMPANY PROFILE" : "IDENTITY & CONTACT"}</p><h2>{isBusinessOwner ? "Business details" : dashboard?.member ? "Your employee profile" : `${config.title} details`}</h2><p>{isBusinessOwner ? "Add the business information customers should see." : "Personal information shown on your public profile."}</p></div></div>{isBusinessOwner ? <div className="dp-fields"><label className="dp-field"><span>Business name *</span><input required value={company.companyName || ""} onChange={(event) => updateCompany("companyName", event.target.value)} /></label><label className="dp-field"><span>Website</span><input type="url" value={company.contact?.website || ""} onChange={(event) => updateCompany("contact", { ...(company.contact || {}), website: event.target.value })} /></label><label className="dp-field"><span>Business email</span><input type="email" value={company.contact?.email || ""} onChange={(event) => updateCompany("contact", { ...(company.contact || {}), email: event.target.value })} /></label><label className="dp-field"><span>Business phone</span><PhoneNumberInput value={company.contact?.phone} countryCode={company.contact?.phoneCountryCode} onValueChange={(phone) => updateCompany("contact", { ...(company.contact || {}), phone })} onCountryCodeChange={(phoneCountryCode) => updateCompany("contact", { ...(company.contact || {}), phoneCountryCode })} /></label><label className="dp-field dp-field--wide"><span>Business address</span><input value={company.location?.address || ""} onChange={(event) => updateCompany("location", { ...(company.location || {}), address: event.target.value })} /></label><label className="dp-field"><span>City</span><input value={company.location?.city || ""} onChange={(event) => updateCompany("location", { ...(company.location || {}), city: event.target.value })} /></label><label className="dp-field"><span>Country</span><input value={company.location?.country || ""} onChange={(event) => updateCompany("location", { ...(company.location || {}), country: event.target.value })} /></label><label className="dp-field dp-field--wide"><span>About the business</span><textarea rows={5} value={company.about || company.description || ""} onChange={(event) => { updateCompany("about", event.target.value); updateCompany("description", event.target.value); }} /></label><div className="dp-field"><span>Business logo</span><MediaPicker value={company.logo} category="business" onApply={(selection) => applyMedia("companyLogo", selection)} disabled={uploading} supportingText="Upload, paste a link, or choose a suggested logo." /></div><div className="dp-field"><span>Cover image</span><MediaPicker value={company.coverImages?.[0]?.image || company.coverImages?.[0]} category="cover" onApply={(selection) => applyMedia("companyCover", selection)} disabled={uploading} supportingText="Choose a wide image for the public business profile." /></div><label className="dp-field"><span>Business profile URL</span><input value={company.slug || ""} onChange={(event) => updateCompany("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/--+/g, "-").replace(/^-|-$/g, ""))} /><small>blinq.com/{company.slug || "your-business"}/{profile.slug || "your.name"}</small></label><label className="dp-field"><span>Your public display name *</span><input required value={profile.displayName || ""} onChange={(event) => updateProfile("displayName", event.target.value)} /></label><label className="dp-field"><span>Public contact email</span><input type="email" value={profile.contactEmail || ""} onChange={(event) => updateProfile("contactEmail", event.target.value)} /></label><label className="dp-field"><span>Public contact phone</span><PhoneNumberInput value={profile.contactPhone} countryCode={profile.contactPhoneCountryCode} onValueChange={(value) => updateProfile("contactPhone", value)} onCountryCodeChange={(value) => updateProfile("contactPhoneCountryCode", value)} /></label><label className="dp-field dp-field--wide"><span>Professional bio</span><textarea rows={4} value={profile.bio || ""} onChange={(event) => updateProfile("bio", event.target.value)} /></label><label className="dp-field"><span>Individual profile URL</span><input value={profile.slug || ""} onChange={(event) => updateProfile("slug", event.target.value.toLowerCase().replace(/[^a-z0-9.-]+/g, ""))} /><small>3–40 characters: lowercase letters, numbers, dots and hyphens.</small></label><div className="dp-field"><span>Profile photo</span><MediaPicker value={profile.profilePhoto} category="profile" onApply={(selection) => applyMedia("profilePhoto", selection)} disabled={uploading} supportingText="Upload or choose a photo for your individual profile." /></div></div> : <><ScalarFields fields={config.fields} data={profile} onChange={updateProfile} /><div className="dp-fields dp-creator-profile-fields"><label className="dp-field dp-field--wide"><span>Creator handle</span><div className="dp-creator-handle"><div className="dp-platform-select dp-platform-select--handle"><span aria-hidden="true">{platformSymbol(profile.creatorPlatform || "Instagram")}</span><select aria-label="Creator handle platform" value={profile.creatorPlatform || "Instagram"} onChange={(event) => updateProfile("creatorPlatform", event.target.value)}>{creatorPlatforms.map((platform) => <option key={platform}>{platform}</option>)}</select></div><span>@</span><input aria-label="Creator handle" maxLength={50} pattern="[a-zA-Z0-9._-]*" autoCapitalize="none" autoComplete="off" value={(profile.creatorHandle || "").replace(/^@/, "")} onChange={(event) => updateProfile("creatorHandle", event.target.value.replace(/^@/, "").replace(/[^a-zA-Z0-9._-]/g, ""))} placeholder="beingfaizee" /></div><small>Your selected platform and handle appear on the public profile.</small></label><label className="dp-field dp-field--wide"><span>Apple Music</span><input type="url" value={profile.appleMusicUrl || ""} onChange={(event) => updateProfile("appleMusicUrl", event.target.value)} placeholder="https://music.apple.com/…" /></label><label className="dp-field dp-field--wide"><span>Profile URL slug *</span><div className="dp-slug-input"><span>{window.location.host}/</span><input required minLength={3} maxLength={40} pattern="[a-z0-9]+([-.][a-z0-9]+)*" autoCapitalize="none" autoComplete="off" spellCheck="false" value={profile.slug || ""} onChange={(event) => updateProfile("slug", event.target.value.toLowerCase())} placeholder="your.name" /></div><small className={`dp-slug-status is-${slugAvailability.status}`} aria-live="polite">{slugAvailability.status === "checking" && "Checking availability…"}{slugAvailability.status === "available" && "This slug is available."}{slugAvailability.status === "taken" && `This slug is already taken.${slugAvailability.suggestion ? ` Try ${slugAvailability.suggestion}.` : ""}`}{slugAvailability.status === "reserved" && "This slug is reserved. Choose another."}{slugAvailability.status === "format" && "Use 3–40 lowercase letters, numbers, dots, or hyphens."}{slugAvailability.status === "invalid" && "Use 3–40 characters, starting and ending with a letter or number."}{slugAvailability.status === "error" && "Could not check availability. Saving will validate it on the server."}</small>{slugAvailability.suggestion && slugAvailability.status === "taken" && <button type="button" className="dp-slug-suggestion" onClick={() => updateProfile("slug", slugAvailability.suggestion)}>Use {slugAvailability.suggestion}</button>}</label></div><div className="dp-inline-settings"><div className="dp-field"><span>Cover photo</span><MediaPicker value={profile.coverPhoto} category="cover" onApply={(selection) => applyMedia("coverPhoto", selection)} disabled={uploading} supportingText="Upload, paste a link, or choose a Google cover suggestion." /></div><div className="dp-field"><span>Profile photo</span><MediaPicker value={profile.profilePhoto} category="profile" onApply={(selection) => applyMedia("profilePhoto", selection)} disabled={uploading} supportingText="Upload, paste a link, or choose a suggested avatar." /></div></div></>}{dashboard?.member && <p className="dp-info">Shared company information, such as its logo, about section, services, and articles, is managed by your business owner.</p>}</section>}

      {activeTab === "edit-content" && (isBusinessOwner ? <CompanyContentEditor company={company} updateCompany={updateCompany} /> : <div className="dp-content-stack">{visibleContent.map((key) => <ListSection key={key} name={key} items={profile[key] || []} onChange={updateProfile} applyMedia={applyMedia} />)}<section className="dp-card dp-section dp-gallery-editor"><div className="dp-section-heading"><div><p className="dp-eyebrow">MEDIA</p><h2>Photo gallery</h2><p>Upload images to display them in your public gallery.</p></div><MediaPicker category="gallery" compact label={uploading ? "Uploading…" : "＋ Upload photo"} onApply={(selection) => applyMedia("gallery", selection)} disabled={uploading} supportingText="Upload an image for your gallery." /></div>{profile.gallery?.length ? <div className="dp-gallery-grid">{profile.gallery.map((item, index) => <article className="dp-gallery-item" key={item._id || `${item.image}-${index}`}><img src={apiAssetUrl(item.image)} alt={item.title || `Gallery image ${index + 1}`} loading="lazy" /><button type="button" onClick={async () => { if (await confirmAction({ title: "Remove this image?", message: "This image will be removed from your profile draft.", confirmLabel: "Remove image", tone: "danger" })) updateProfile("gallery", profile.gallery.filter((_, itemIndex) => itemIndex !== index)); }}>Remove image</button></article>)}</div> : <p className="dp-empty">Uploaded images will appear here.</p>}</section>{kind === "professional" && <section className="dp-card dp-section"><p className="dp-eyebrow">PORTFOLIO SETTINGS</p><label className="dp-field"><span>Resume / CV download link</span><input type="url" value={profile.resumeUrl || ""} onChange={(event) => updateProfile("resumeUrl", event.target.value)} /></label></section>}</div>)}


      {activeTab === "analytics" && <DigitalProfileInsights productSlug={productSlug} />}
      {activeTab === "leads" && <DigitalProfileLeads productSlug={productSlug} />}
      {activeTab === "plan" && dashboard?.canManageSubscription && <GoogleReviewPlanDetails productSlug={productSlug} fallbackProductName={config.title} />}
      {activeTab === "team" && dashboard?.canManageCompany && <div className="dp-team"><section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">COMPANY PROFILE</p><h2>Shared company information</h2><p>These details appear across your company and employee profiles.</p></div></div><div className="dp-fields">{["companyName", "logo", "bookingUrl", "about", "description"].map((key) => <label key={key} className={`dp-field ${["about", "description"].includes(key) ? "dp-field--wide" : ""}`}><span>{companyFieldLabels[key]}</span>{["about", "description"].includes(key) ? <textarea rows={4} value={company[key] || ""} onChange={(event) => updateCompany(key, event.target.value)} /> : <input type={key === "bookingUrl" || key === "logo" ? "url" : "text"} value={company[key] || ""} onChange={(event) => updateCompany(key, event.target.value)} />}</label>)}</div><div className="dp-company-content">{[...companyCollectionKeys].map((key) => <label className="dp-field" key={key}><span>{companyFieldLabels[key]}</span><textarea rows={3} value={Array.isArray(company[key]) || (company[key] && typeof company[key] === "object") ? JSON.stringify(company[key], null, 2) : company[key] || ""} onChange={(event) => { const value = event.target.value; if (["contact", "location"].includes(key)) { try { updateCompany(key, JSON.parse(value || "{}")); } catch { updateCompany(key, value); } } else if (companyCollectionKeys.has(key)) { try { updateCompany(key, JSON.parse(value || "[]")); } catch { updateCompany(key, value); } } }} placeholder="Enter valid JSON for this shared content section" /></label>)}</div></section>
        <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">TEAM MANAGEMENT</p><h2>Employee profiles</h2><p>Each employee has a separate login and their own ₹99/month profile subscription.</p></div></div><form className="dp-team-form" onSubmit={addMember}><label className="dp-field"><span>Employee name</span><input required value={memberForm.name} onChange={(event) => setMemberForm({ ...memberForm, name: event.target.value })} /></label><label className="dp-field"><span>Employee email</span><input type="email" required value={memberForm.email} onChange={(event) => setMemberForm({ ...memberForm, email: event.target.value })} /></label><label className="dp-field"><span>Designation</span><input value={memberForm.designation} onChange={(event) => setMemberForm({ ...memberForm, designation: event.target.value })} /></label><label className="dp-field"><span>Initial password (10+ characters)</span><input type="password" minLength={10} required value={memberForm.password} onChange={(event) => setMemberForm({ ...memberForm, password: event.target.value })} /></label><p className="dp-info dp-field--wide">Share the login details directly with the employee. They can change their password in My Profile. Email invitations are not configured yet.</p><button className="dp-primary" type="submit" disabled={addingMember}>{addingMember ? "Creating account…" : "Create employee account"}</button></form>
          <div className="dp-team-list">{members.map((member) => <article className="dp-team-member" key={member._id}><div><b>{member.employeeUserId?.name || "Employee"}</b><span>{member.employeeUserId?.email} · {member.designation || "Team member"}</span><small>Profile: {member.profileId?.slug || "Set up after subscription"} · {member.subscription?.status || "No active subscription"}{member.subscription?.cancelAtPeriodEnd ? " · Cancels at period end" : ""}</small></div><div className="dp-team-actions">{member.status === "pending_payment" && <button type="button" className="dp-small-button" onClick={() => purchaseEmployee(member)}>Purchase profile · ₹99/mo</button>}{member.subscription && ["active", "authenticated"].includes(member.subscription.status) && !member.subscription.cancelAtPeriodEnd && <button type="button" className="dp-danger-button" onClick={() => cancelEmployee(member)}>Cancel subscription</button>}<button type="button" className="dp-text-button" onClick={() => toggleMember(member)}>{member.status === "suspended" ? "Restore access" : "Suspend access"}</button></div></article>)}</div>
        </section></div>}
      {activeTab === "edit-content" && <div className="dp-save-row"><span>Changes remain drafts until saved.</span><button type="button" className="dp-primary" disabled={saving || uploading || !(["available", "error"].includes(slugAvailability.status))} onClick={saveProfile}>{saving ? "Saving…" : "Save changes"}</button></div>}
      </div>{activeTab === "edit-content" && <aside className="dp-workspace__preview"><MobileProfilePreview kind={kind} profile={profile} company={company} profileKind={dashboard?.profile?.profileKind} theme={selectedTheme} color={selectedColor} /><PackageCardMarketplace productSlugs={["custom-nfc-business-card", "metal-nfc-business-card", "wooden-nfc-business-card"]} title={`Cards for your ${kind} profile`} /></aside>}</div>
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
  const links = [...(profile.socialLinks || []), ...(business ? company.socialLinks || [] : [])].filter((link) => safeExternalUrl(link?.url)).slice(0, 3);
  const handle = profile.creatorHandle || "";
  const handleUrl = platformProfileUrl(profile.creatorPlatform || "Instagram", handle);
  const profileUrl = profile.slug ? `${window.location.origin}/${encodeURIComponent(profile.slug)}` : "";
  const style = { "--pdp-accent": color, "--pdp-accent-foreground": getAccentTextColor(color), "--pdp-accent-readable": getReadableAccent(color, theme) };

  return <section className="dp-live-preview" aria-label="Live mobile profile preview">
    <div className="dp-live-preview__heading"><div><p className="dp-eyebrow">LIVE PREVIEW</p><h2>Your mobile profile</h2></div>{profileUrl ? <a className="dp-live-preview__link" href={profileUrl} target="_blank" rel="noreferrer">↗ Live Preview</a> : <span>Set a profile slug to preview</span>}</div>
    <div className="dp-phone-frame"><div className="dp-phone-screen">
      <article className={`pdp pdp--${theme}`} style={style}>
        <div className="pdp-card">
          <div className="pdp-cover">{cover && <img src={apiAssetUrl(cover)} alt="" />}</div>
          <header className="pdp-identity">
            {photo ? <img className="pdp-avatar" src={apiAssetUrl(photo)} alt="" /> : <span className="pdp-avatar dp-phone-avatar-fallback">{name.slice(0, 1).toUpperCase()}</span>}
            <div><p className="pdp-brand">{company.companyName || "Blinq"}</p><h1>{name}</h1><p className="pdp-headline">{subtitle}</p></div>
          </header>
          {profile.bio && <p className="pdp-bio">{profile.bio}</p>}
          {kind === "business" && company.about && <p className="pdp-bio">{company.about}</p>}{kind === "creator" && profile.audience && <p className="pdp-bio">Audience: {profile.audience}</p>}
          {(handleUrl || profile.appleMusicUrl || links.length > 0) && <section className="pdp-section"><h2>Connect</h2><div className="dp-preview-social-icons">{handleUrl && <a href={handleUrl} target="_blank" rel="noreferrer" aria-label={`${profile.creatorPlatform || "Instagram"} profile`}>{platformSymbol(profile.creatorPlatform || "Instagram")}</a>}{safeExternalUrl(profile.appleMusicUrl) && <a href={safeExternalUrl(profile.appleMusicUrl)} target="_blank" rel="noreferrer" aria-label="Apple Music">{platformSymbol("Apple Music")}</a>}{links.map((link, index) => <a key={link.url || index} href={safeExternalUrl(link.url)} target="_blank" rel="noreferrer" aria-label={link.platform || "Social profile"}>{platformSymbol(link.platform)}</a>)}</div></section>}
          {profile.socialPosts?.length > 0 && <section className="pdp-section"><h2>Social posts</h2>{profile.socialPosts.map((item, index) => <article className="dp-phone-preview-item" key={item._id || index}><b>{item.title || item.platform || "Post"}</b>{safeExternalUrl(item.url) && <a href={safeExternalUrl(item.url)} target="_blank" rel="noreferrer">View post ↗</a>}</article>)}</section>}
          {profile.customLinks?.length > 0 && <section className="pdp-section"><h2>Links</h2>{profile.customLinks.map((item, index) => safeExternalUrl(item.url) && <a className="dp-phone-text-link" key={item._id || index} href={safeExternalUrl(item.url)} target="_blank" rel="noreferrer">{item.label || "Open link"} ↗</a>)}</section>}
          {profile.gallery?.length > 0 && <section className="pdp-section"><h2>Photo gallery</h2><div className="dp-phone-gallery">{profile.gallery.map((item, index) => <img key={item._id || index} src={apiAssetUrl(item.image)} alt={item.title || `Gallery image ${index + 1}`} loading="lazy" />)}</div></section>}
          {profile.testimonials?.length > 0 && <section className="pdp-section"><h2>Testimonials</h2>{profile.testimonials.map((item, index) => <article className="dp-phone-preview-item" key={item._id || index}>{item.image && <img className="dp-phone-testimonial-photo" src={apiAssetUrl(item.image)} alt={item.name || "Testimonial author"} loading="lazy" />}<b>{item.name}</b><span>{item.role}</span><p>“{item.quote}”</p></article>)}</section>}
          {profile.faqs?.length > 0 && <section className="pdp-section"><h2>FAQs</h2>{profile.faqs.map((item, index) => <article className="dp-phone-preview-item" key={item._id || index}><b>{item.question}</b><span>{item.answer}</span></article>)}</section>}{profile.languages?.length > 0 && <section className="pdp-section"><h2>Languages</h2>{profile.languages.map((item, index) => <p key={index}>{typeof item === "string" ? item : item.language}</p>)}</section>}
          {kind === "professional" && (profile.experience || []).length > 0 && <section className="pdp-section"><h2>Experience</h2>{profile.experience.slice(0, 2).map((item, index) => <div className="dp-phone-preview-item" key={index}><b>{item.role || "Role"}</b><span>{item.company}</span></div>)}</section>}
          {kind === "creator" && (profile.featuredContent || []).length > 0 && <section className="pdp-section"><h2>Featured</h2>{profile.featuredContent.slice(0, 2).map((item, index) => <div className="dp-phone-preview-item" key={index}><b>{item.title || "Featured work"}</b><span>{item.description}</span></div>)}</section>}
          {(profile.collaborationEmail || profile.contactEmail) && <p className="pdp-contact">{profile.collaborationEmail || profile.contactEmail}</p>}{safeExternalUrl(profile.website) && <p className="pdp-contact"><a href={safeExternalUrl(profile.website)} target="_blank" rel="noreferrer">{profile.website}</a></p>}
          {company.contact?.email && <p className="pdp-contact">{company.contact.email}</p>}
          <footer className="pdp-footer">Blinq · Tap or scan to connect</footer>
        </div>
      </article>
    </div></div>
    <a className="dp-live-preview__url" href={profileUrl || undefined} target="_blank" rel="noreferrer">{business && company.slug ? `${window.location.host}/${company.slug}/` : `${window.location.host}/`}{profile.slug || "your.name"}</a>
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
