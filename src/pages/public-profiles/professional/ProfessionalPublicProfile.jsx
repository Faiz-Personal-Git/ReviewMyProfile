import { useNotificationMessage } from '../../../common/notifications.js';
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { toInternationalPhone } from "../../../common/phoneCountries.js";
import { downloadRichVcard } from "../../../common/vcard.js";
import Loader from "../../../components/common/Loader.jsx";
import RouteErrorPage from "../../../components/routing/RouteErrorPage.jsx";
import LeadCapturePopup from "../LeadCapturePopup.jsx";
import PublicProfileContactForm from "../PublicProfileContactForm.jsx";
import "./ProfessionalPublicProfile.css";
import { LocationExtrasDisplay } from "../../../components/common/LocationExtrasEditor.jsx";
import { DynamicProfileView, normalizeBuilderConfig } from "../../../components/profile-builder/index.js";
import { renderCategoryBlockContent } from "../../dashboards/professional/categoryBlockUtils.jsx";

function getSessionId() { const key = "rmp-digital-session"; let id = sessionStorage.getItem(key); if (!id) { id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`; sessionStorage.setItem(key, id); } return id; }
function safeUrl(value) { try { const input = String(value || "").trim(); if (!input) return ""; const candidate = /^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`; const url = new URL(candidate); return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) ? url.href : ""; } catch { return ""; } }

export default function PublicDigitalProfile({ initialPayload = null }) {
  const { slug, businessSlug } = useParams();
  const [payload, setPayload] = useState(initialPayload); const [error, setError] = useNotificationMessage('error'); const [errorStatus, setErrorStatus] = useState(404); const [loading, setLoading] = useState(true); const [, setLeadMessage] = useNotificationMessage('success');
  useEffect(() => { if (initialPayload) { setPayload(initialPayload); setLoading(false); return undefined; } let alive = true; const query = new URLSearchParams(location.search); const source = query.get("source") === "nfc" ? "nfc" : query.get("source") === "qr" ? "qr" : "link"; const route = businessSlug ? `/public/digital-profile/business/${encodeURIComponent(businessSlug)}/${encodeURIComponent(slug)}` : `/public/digital-profile/${encodeURIComponent(slug)}`; const params = new URLSearchParams({ source, sessionId: getSessionId() }); ["utm_source", "utm_medium", "utm_campaign", "tag"].forEach((k) => { const val = query.get(k); if (val) params.set(k, val); }); if (document.referrer) params.set("referrer", document.referrer); apiRequest(`${route}?${params.toString()}`).then((result) => { if (alive) setPayload(result.data); }).catch((e) => { if (alive) { setError(e.message); setErrorStatus(e.status || 404); } }).finally(() => { if (alive) setLoading(false); }); return () => { alive = false; }; }, [slug, businessSlug, initialPayload]);
  const profile = payload?.profile; const data = profile?.data || {}; const company = payload?.company;
  async function track(eventType, eventKey = "") { try { await apiRequest(`/public/digital-profile/${encodeURIComponent(slug)}/event`, { method: "POST", body: { eventType, eventKey, sessionId: getSessionId() } }); } catch { /* Profile actions remain usable if analytics are temporarily unavailable. */ } }
  async function share() { const url = window.location.href; try { if (navigator.share) await navigator.share({ title: data.displayName || company?.companyName || "Profile", url }); else { await navigator.clipboard.writeText(url); setLeadMessage("Profile link copied."); } await track("save", "share"); } catch { /* User dismissed the native share sheet. */ } }
  async function downloadVcard() { await downloadRichVcard({ data, company, profileUrl: window.location.href, fallbackName: data.displayName || company?.companyName || "Profile" }); track("vcard_download"); }
  if (loading) return <main className="public-digital-state"><Loader label="Loading profile..." /></main>;
  if (error) return <RouteErrorPage code={errorStatus === 403 ? "403" : errorStatus >= 500 ? "500" : "404"} />;
  if (payload?.state === "subscription_ended") return <main className="public-digital-state"><span className="pdp-brand">Blinq</span><h1>This profile is temporarily unavailable</h1><p>The profile owner’s subscription has ended. Please contact them directly for updated details.</p></main>;
  const image = (src, alt, cls = "") => src && <img className={cls} src={apiAssetUrl(src)} alt={alt} loading="lazy" />;
  const list = (key, render) => Array.isArray(data[key]) && data[key].length > 0 && <section className="pdp-section"><h2>{key.replace(/([A-Z])/g, " $1").replace(/^./, (x) => x.toUpperCase())}</h2><div className="pdp-grid">{data[key].map((item, index) => <article className="pdp-item" key={index}>{render(item)}</article>)}</div></section>;
  const builderProfile = {
    ...data,
    displayName: data.displayName || company?.companyName || data.companyName || "Professional Profile",
    headline: data.headline || data.designation || "",
    profilePhoto: data.profilePhoto || company?.logo || "",
    coverPhoto: data.coverPhoto || company?.coverImages?.[0]?.image || company?.coverImages?.[0] || "",
  };
  const builderConfig = normalizeBuilderConfig(builderProfile);
  const hasBuilderBlock = (type) =>
    Array.isArray(builderConfig.blocks) &&
    builderConfig.blocks.some((b) => b.type === type);
  const extraSections = (
    <>
      {data.bookingUrl && safeUrl(data.bookingUrl) && <section className="pdp-section"><div className="pdp-actions" style={{ padding: 0 }}><a href={safeUrl(data.bookingUrl)} target="_blank" rel="noreferrer" onClick={() => track("cta_click", "booking")}>Book a meeting ↗</a>{data.reviewCollectionEnabled && data.reviewUrl && <a href={safeUrl(data.reviewUrl)} target="_blank" rel="noreferrer">Leave a review ↗</a>}</div></section>}
      {!hasBuilderBlock("services") && list("services", (item) => <><h3>{item.title}</h3><p>{item.description}</p>{item.bookingUrl && <a href={safeUrl(item.bookingUrl)}>Book service ↗</a>}</>)}
      {list("products", (item) => <>{image(item.image, item.name, "pdp-item-image")}<h3>{item.name}</h3><p>{item.description}</p><b>{item.price}</b>{item.url && <a href={safeUrl(item.url)}>View product ↗</a>}</>)}
      {!hasBuilderBlock("experience") && list("experience", (item) => <div><h3>{item.role}</h3><p>{[item.company, [item.city, item.state, item.country].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}</p><p>{item.from} – {item.to || "Present"}</p>{item.description && <p>{item.description}</p>}{item.phone && <p><a href={`tel:${encodeURIComponent(toInternationalPhone(item.phone, item.phoneCountryCode))}`}>{item.phone}</a></p>}{item.website && safeUrl(item.website) && <a href={safeUrl(item.website)} target="_blank" rel="noreferrer">Website ↗</a>}</div>)}
      {!hasBuilderBlock("education") && list("education", (item) => <div><h3>{item.qualification || item.degree}</h3><p>{item.school || item.institute}</p><p>{[item.from || item.startYear, item.to || item.endYear || item.year].filter(Boolean).join(" – ")}</p>{item.specialization && <p>{item.specialization}</p>}{item.marks && <p>Marks: {item.marks}</p>}{item.description && <p>{item.description}</p>}</div>)}
      {!hasBuilderBlock("skills") && list("skills", (item) => <span>{typeof item === "string" ? item : item?.name || ""}</span>)}
      {!hasBuilderBlock("certifications") && list("certifications", (item) => <>{image(item.certificateFile, item.name || "Certificate", "pdp-item-image")}<h3>{item.name}</h3><p>{item.issuer}</p>{item.issuedDate && <p>Issued {item.issuedDate}{item.expirationDate ? ` · Expires ${item.expirationDate}` : ""}</p>}{item.certificateNumber && <p>Certificate number: {item.certificateNumber}</p>}{item.description && <p>{item.description}</p>}{item.url && safeUrl(item.url) && <a href={safeUrl(item.url)} target="_blank" rel="noreferrer">View certificate ↗</a>}{item.organizationUrl && safeUrl(item.organizationUrl) && <a href={safeUrl(item.organizationUrl)} target="_blank" rel="noreferrer">Issuing organization ↗</a>}</>)}
      {!hasBuilderBlock("files") && list("files", (item) => <><h3>{item.title}</h3><a href={safeUrl(item.url)} target="_blank" rel="noreferrer" onClick={() => track("link_click", item.title)}>Open file ↗</a></>)}
      {!hasBuilderBlock("portfolio") && list("portfolio", (item) => <>{image(item.image, item.title, "pdp-item-image")}<h3>{item.title}</h3><p>{item.description}</p>{item.url && <a href={safeUrl(item.url)}>View project ↗</a>}</>)}
      {list("articles", (item) => <><h3>{item.title}</h3><p>{item.description || item.excerpt}</p>{item.url && <a href={safeUrl(item.url)}>Read article ↗</a>}</>)}
      {Array.isArray(data.openingHours) && data.openingHours.length > 0 && <section className="pdp-section"><h2>Opening hours</h2>{data.openingHours.map((item, i) => <p key={i}>{item.day}: {item.open} – {item.close}</p>)}</section>}
      <LocationExtrasDisplay
        serviceAreas={
          hasBuilderBlock("serviceAreas")
            ? []
            : data.serviceAreas?.length
              ? data.serviceAreas
              : company?.serviceAreas
        }
        mapUrl={hasBuilderBlock("locationMap") ? "" : data.mapUrl || company?.mapUrl}
        mapEmbed={hasBuilderBlock("locationMap") ? "" : data.mapEmbed || company?.mapEmbed}
        directionsUrl={
          hasBuilderBlock("locationMap") ? "" : data.directionsUrl || company?.directionsUrl
        }
        onTrack={track}
      />
      {company && <section className="pdp-section pdp-company"><h2>{company.companyName}</h2>{company.logo && image(company.logo, `${company.companyName} logo`, "pdp-company-logo")}{company.about && <p>{company.about}</p>}{company.description && <p>{company.description}</p>}{["services", "products", "gallery", "videos", "articles", "testimonials", "faqs", "openingHours", "socialLinks", "customLinks", "ctas"].map((key) => Array.isArray(company[key]) && company[key].length > 0 && <div className="pdp-company-list" key={key}><h3>{key.replace(/([A-Z])/g, " $1").replace(/^./, (x) => x.toUpperCase())}</h3>{company[key].map((item, i) => <div className="pdp-company-item" key={i}>{item.image && image(item.image, item.title || "Company image", "pdp-item-image")}{item.title && <b>{item.title}</b>}{item.name && <b>{item.name}</b>}{item.question && <b>{item.question}</b>}{item.quote && <blockquote>“{item.quote}”</blockquote>}{item.answer && <p>{item.answer}</p>}{item.description && <p>{item.description}</p>}{item.caption && <p>{item.caption}</p>}{item.day && <p>{item.day}: {item.open} – {item.close}</p>}{(item.url || item.bookingUrl) && <a href={safeUrl(item.url || item.bookingUrl)} target="_blank" rel="noreferrer" onClick={() => track("link_click", item.title || item.label || key)}>{item.label || item.title || "Open link"} ↗</a>}</div>)}</div>)}</section>}
      {((company?.location || data.location) || data.resumeUrl) && (
        <section className="pdp-section">
          {(company?.location || data.location) && <p className="pdp-contact">{typeof (company?.location || data.location) === "string" ? (company?.location || data.location) : [(company?.location || data.location).address, (company?.location || data.location).city, (company?.location || data.location).state, (company?.location || data.location).country].filter(Boolean).join(", ")}</p>}
          {data.resumeUrl && <p className="pdp-contact"><a href={apiAssetUrl(data.resumeUrl)} target="_blank" rel="noreferrer" download>Download resume / CV (PDF) ↗</a></p>}
        </section>
      )}
      <PublicProfileContactForm slug={slug} profileName={data.displayName || company?.companyName || "this profile"} />
    </>
  );
  return (
    <>
      <DynamicProfileView
        profile={builderProfile}
        builderConfig={builderConfig}
        onSaveContact={downloadVcard}
        onShare={share}
        onTrack={track}
        footerSlot={extraSections}
        customBlockRenderer={(block, opts) =>
          renderCategoryBlockContent(block, data, opts)
        }
      />
      <LeadCapturePopup slug={slug} profileName={data.displayName || company?.companyName || "this profile"} />
    </>
  );
}
