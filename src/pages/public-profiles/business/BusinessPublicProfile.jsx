import { useNotificationMessage } from "../../../common/notifications.js";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { downloadRichVcard } from "../../../common/vcard.js";
import Loader from "../../../components/common/Loader.jsx";
import RouteErrorPage from "../../../components/routing/RouteErrorPage.jsx";
import { OpeningHoursDisplay } from "../../../components/common/OpeningHoursEditor.jsx";
import { LocationExtrasDisplay } from "../../../components/common/LocationExtrasEditor.jsx";
import {
  DynamicProfileView,
  normalizeBuilderConfig,
} from "../../../components/profile-builder/index.js";
import LeadCapturePopup from "../LeadCapturePopup.jsx";
import PublicProfileContactForm from "../PublicProfileContactForm.jsx";
import "./BusinessPublicProfile.css";

function getSessionId() {
  const key = "rmp-digital-session";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id =
      globalThis.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

function safeUrl(value) {
  try {
    const input = String(value || "").trim();
    if (input.startsWith("/uploads/")) return apiAssetUrl(input);
    const candidate = /^(https?:|mailto:|tel:)/i.test(input)
      ? input
      : `https://${input}`;
    const url = new URL(candidate);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export default function PublicDigitalProfile() {
  const { slug, businessSlug } = useParams();
  const [payload, setPayload] = useState(null);
  const [error, setError] = useNotificationMessage("error");
  const [errorStatus, setErrorStatus] = useState(404);
  const [loading, setLoading] = useState(true);
  const [, setLeadMessage] = useNotificationMessage("success");

  useEffect(() => {
    let alive = true;
    const query = new URLSearchParams(location.search);
    const source =
      query.get("source") === "nfc"
        ? "nfc"
        : query.get("source") === "qr"
          ? "qr"
          : "link";
    const route = businessSlug
      ? `/public/digital-profile/business/${encodeURIComponent(businessSlug)}/${encodeURIComponent(slug)}`
      : `/public/digital-profile/${encodeURIComponent(slug)}`;
    const params = new URLSearchParams({ source, sessionId: getSessionId() });
    ["utm_source", "utm_medium", "utm_campaign", "tag"].forEach((k) => {
      const val = query.get(k);
      if (val) params.set(k, val);
    });
    if (document.referrer) params.set("referrer", document.referrer);
    apiRequest(`${route}?${params.toString()}`)
      .then((result) => {
        if (alive) setPayload(result.data);
      })
      .catch((e) => {
        if (alive) {
          setError(e.message);
          setErrorStatus(e.status || 404);
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug, businessSlug, setError]);

  const profile = payload?.profile;
  const data = profile?.data || {};
  const company = payload?.company;

  async function track(eventType, eventKey = "") {
    try {
      await apiRequest(`/public/digital-profile/${encodeURIComponent(slug)}/event`, {
        method: "POST",
        body: { eventType, eventKey, sessionId: getSessionId() },
      });
    } catch {
      /* Profile actions remain usable if analytics are temporarily unavailable. */
    }
  }

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: data.displayName || company?.companyName || "Profile",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setLeadMessage("Profile link copied.");
      }
      await track("save", "share");
    } catch {
      /* User dismissed the native share sheet. */
    }
  }

  async function downloadVcard() {
    await downloadRichVcard({
      data,
      company,
      profileUrl: window.location.href,
      fallbackName: data.displayName || company?.companyName || "Profile",
    });
    track("vcard_download");
  }

  if (loading) {
    return (
      <main className="public-digital-state">
        <Loader label="Loading profile..." />
      </main>
    );
  }
  if (error) {
    return (
      <RouteErrorPage
        code={errorStatus === 403 ? "403" : errorStatus >= 500 ? "500" : "404"}
      />
    );
  }
  if (payload?.state === "subscription_ended") {
    return (
      <main className="public-digital-state">
        <span className="pdp-brand">Blinq</span>
        <h1>This profile is temporarily unavailable</h1>
        <p>
          The profile owner’s subscription has ended. Please contact them directly
          for updated details.
        </p>
      </main>
    );
  }

  const image = (src, alt, cls = "") =>
    src && <img className={cls} src={apiAssetUrl(src)} alt={alt} loading="lazy" />;
  const list = (key, render) =>
    Array.isArray(data[key]) &&
    data[key].length > 0 && (
      <section className="pdp-section">
        <h2>
          {key.replace(/([A-Z])/g, " $1").replace(/^./, (x) => x.toUpperCase())}
        </h2>
        <div className="pdp-grid">
          {data[key].map((item, index) => (
            <article className="pdp-item" key={index}>
              {render(item)}
            </article>
          ))}
        </div>
      </section>
    );

  const builderProfile = {
    ...data,
    displayName:
      data.displayName ||
      company?.companyName ||
      data.companyName ||
      "Business Profile",
    headline: data.headline || data.designation || company?.tagline || "",
    profilePhoto: data.profilePhoto || company?.logo || "",
    coverPhoto:
      data.coverPhoto ||
      company?.coverImages?.[0]?.image ||
      company?.coverImages?.[0] ||
      "",
    bio: data.bio || company?.about || "",
  };
  const builderConfig = normalizeBuilderConfig(builderProfile);
  const hasBuilderBlock = (type) =>
    Array.isArray(builderConfig.blocks) &&
    builderConfig.blocks.some((b) => b.type === type);

  const extraSections = (
    <>
      {data.bookingUrl && safeUrl(data.bookingUrl) && (
        <section className="pdp-section">
          <div className="pdp-actions" style={{ padding: 0 }}>
            <a
              href={safeUrl(data.bookingUrl)}
              target="_blank"
              rel="noreferrer"
              onClick={() => track("cta_click", "booking")}
            >
              Book a meeting ↗
            </a>
            {data.reviewCollectionEnabled && data.reviewUrl && (
              <a
                href={safeUrl(data.reviewUrl)}
                target="_blank"
                rel="noreferrer"
              >
                Leave a review ↗
              </a>
            )}
          </div>
        </section>
      )}
      {list("services", (item) => (
        <>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          {item.bookingUrl && <a href={safeUrl(item.bookingUrl)}>Book service ↗</a>}
        </>
      ))}
      {list("products", (item) => (
        <>
          {image(item.image, item.name, "pdp-item-image")}
          <h3>{item.name}</h3>
          <p>{item.description}</p>
          <b>{item.price}</b>
          {item.url && <a href={safeUrl(item.url)}>View product ↗</a>}
        </>
      ))}
      {!hasBuilderBlock("experience") &&
        list("experience", (item) => (
          <>
            <h3>{item.role}</h3>
            <p>
              {item.company} · {item.from} – {item.to}
            </p>
            <p>
              {[item.city, item.state, item.country, item.zip]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p>{item.description}</p>
          </>
        ))}
      {!hasBuilderBlock("education") &&
        list("education", (item) => (
          <>
            <h3>{item.qualification}</h3>
            <p>
              {item.school} · {item.from || item.year} – {item.to}
            </p>
            <p>
              {item.specialization}
              {item.marks ? ` · ${item.marks}` : ""}
            </p>
            <p>{item.description}</p>
          </>
        ))}
      {list("skills", (item) => (
        <span>{item.name || item}</span>
      ))}
      {!hasBuilderBlock("certifications") &&
        list("certifications", (item) => (
          <>
            {image(
              item.certificateImage,
              item.name || "Certificate image",
              "pdp-item-image"
            )}
            <h3>{item.name}</h3>
            <p>
              {item.issuer}
              {item.issuedDate ? ` · Issued ${item.issuedDate}` : ""}
              {item.expirationDate ? ` · Expires ${item.expirationDate}` : ""}
            </p>
            <p>{item.description}</p>
            {(item.certificateUrl || item.url) && (
              <a
                href={safeUrl(item.certificateUrl || item.url)}
                target="_blank"
                rel="noreferrer"
              >
                Credential ↗
              </a>
            )}
            {item.organizationUrl && (
              <a
                href={safeUrl(item.organizationUrl)}
                target="_blank"
                rel="noreferrer"
              >
                Issuing organization ↗
              </a>
            )}
          </>
        ))}
      {list("videos", (item) => (
        <>
          <h3>{item.title}</h3>
          <a href={safeUrl(item.url)} target="_blank" rel="noreferrer">
            Watch video ↗
          </a>
        </>
      ))}
      {list("files", (item) => (
        <>
          <h3>{item.title}</h3>
          <a
            href={safeUrl(item.url)}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("link_click", item.title)}
          >
            Open file ↗
          </a>
        </>
      ))}
      {list("embeds", (item) => (
        <>
          <h3>{item.title}</h3>
          {safeUrl(item.url) && (
            <a href={safeUrl(item.url)} target="_blank" rel="noreferrer">
              Open {item.type || "resource"} ↗
            </a>
          )}
        </>
      ))}
      {list("customFields", (item) => (
        <>
          <b>{item.label}</b>
          <p>{item.value}</p>
        </>
      ))}
      {list("portfolio", (item) => (
        <>
          {image(item.image, item.title, "pdp-item-image")}
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          {item.url && <a href={safeUrl(item.url)}>View project ↗</a>}
        </>
      ))}
      {list("articles", (item) => (
        <>
          <h3>{item.title}</h3>
          <p>{item.description || item.excerpt}</p>
          {item.url && <a href={safeUrl(item.url)}>Read article ↗</a>}
        </>
      ))}
      {list("tagActions", (item) => (
        <a
          href={safeUrl(item.url)}
          target="_blank"
          rel="noreferrer"
          onClick={() => track("cta_click", item.label)}
        >
          {item.label || "Open action"} ↗
        </a>
      ))}
      {Array.isArray(data.openingHours) && data.openingHours.length > 0 && (
        <section className="pdp-section">
          <OpeningHoursDisplay hours={data.openingHours} />
        </section>
      )}
      <LocationExtrasDisplay
        serviceAreas={
          company?.serviceAreas?.length ? company.serviceAreas : data.serviceAreas
        }
        mapUrl={company?.mapUrl || data.mapUrl}
        mapEmbed={company?.mapEmbed || data.mapEmbed}
        directionsUrl={company?.directionsUrl || data.directionsUrl}
        onTrack={track}
      />
      {!hasBuilderBlock("medicalInfo") && data.medicalInfo && (
        <section className="pdp-section">
          <h2>Medical information</h2>
          <p>{data.medicalInfo}</p>
        </section>
      )}
      {company && (
        <section className="pdp-section pdp-company">
          <h2>{company.companyName}</h2>
          {company.tagline && <p className="pdp-headline">{company.tagline}</p>}
          {company.logo &&
            image(company.logo, `${company.companyName} logo`, "pdp-company-logo")}
          {company.about && <p>{company.about}</p>}
          {company.description && !company.about && <p>{company.description}</p>}
          {Array.isArray(company.openingHours) &&
            company.openingHours.length > 0 && (
              <OpeningHoursDisplay hours={company.openingHours} />
            )}
          {[
            "services",
            "products",
            "gallery",
            "videos",
            "articles",
            "testimonials",
            "faqs",
            "socialLinks",
            "customLinks",
            "ctas",
            "documents",
          ].map(
            (key) =>
              Array.isArray(company[key]) &&
              company[key].length > 0 && (
                <div className="pdp-company-list" key={key}>
                  <h3>
                    {key === "articles"
                      ? "My blogs"
                      : key === "documents"
                        ? "Document vault"
                        : key
                            .replace(/([A-Z])/g, " $1")
                            .replace(/^./, (x) => x.toUpperCase())}
                  </h3>
                  {company[key].map((item, i) => (
                    <div className="pdp-company-item" key={i}>
                      {item.image &&
                        image(
                          item.image,
                          item.title || item.name || "Company image",
                          "pdp-item-image"
                        )}
                      {item.name && <b>{item.name}</b>}
                      {item.title && <b>{item.title}</b>}
                      {item.label && key === "documents" && <b>{item.label}</b>}
                      {item.documentType && <p>{item.documentType}</p>}
                      {item.question && <b>{item.question}</b>}
                      {item.quote && <blockquote>“{item.quote}”</blockquote>}
                      {item.answer && <p>{item.answer}</p>}
                      {item.description && <p>{item.description}</p>}
                      {item.excerpt && <p>{item.excerpt}</p>}
                      {item.caption && <p>{item.caption}</p>}
                      {(item.url || item.bookingUrl) && (
                        <a
                          href={safeUrl(item.url || item.bookingUrl)}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() =>
                            track(
                              "link_click",
                              item.title || item.label || item.platform || key
                            )
                          }
                        >
                          {key === "documents"
                            ? "Open document"
                            : item.platform ||
                              item.label ||
                              item.title ||
                              "Open link"}{" "}
                          ↗
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )
          )}
          {payload?.companyMembers?.length > 0 && (
            <div className="pdp-company-list">
              <h3>My Team</h3>
              {payload.companyMembers.map((member) => (
                <div className="pdp-company-item" key={member.slug}>
                  {member.profilePhoto &&
                    image(member.profilePhoto, member.displayName, "pdp-avatar")}
                  <b>{member.displayName}</b>
                  <p>{member.designation}</p>
                  <Link
                    to={`/${encodeURIComponent(company.slug)}/${encodeURIComponent(member.slug)}`}
                  >
                    View profile ↗
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      {(company?.location || data.location) && (
        <section className="pdp-section">
          <p className="pdp-contact">
            {typeof (company?.location || data.location) === "string"
              ? company?.location || data.location
              : [
                  (company?.location || data.location).address,
                  (company?.location || data.location).city,
                  (company?.location || data.location).state,
                  (company?.location || data.location).country,
                ]
                  .filter(Boolean)
                  .join(", ")}
          </p>
          {data.emailSignature && (
            <p className="pdp-contact">{data.emailSignature}</p>
          )}
        </section>
      )}
      <PublicProfileContactForm
        slug={slug}
        profileName={data.displayName || company?.companyName || "this profile"}
      />
    </>
  );

  const isRedirectedLeaver = payload?.state === "redirected_to_company";

  return (
    <>
      {isRedirectedLeaver && (
        <div
          role="status"
          style={{
            background: "linear-gradient(90deg, #fef3c7 0%, #fde68a 100%)",
            color: "#3c2a00",
            borderBottom: "1px solid #f2d079",
            padding: "10px 16px",
            textAlign: "center",
            fontSize: "13px",
            fontWeight: 600,
            lineHeight: 1.45,
          }}
        >
          {payload?.formerMemberName
            ? `${payload.formerMemberName} is no longer active here. `
            : "This team member is no longer active here. "}
          You&apos;re connected directly to{" "}
          <strong>{company?.companyName || "the company"}</strong>&apos;s main profile.
        </div>
      )}
      <DynamicProfileView
        profile={builderProfile}
        builderConfig={builderConfig}
        onSaveContact={downloadVcard}
        onShare={share}
        onTrack={track}
        footerSlot={extraSections}
      />
      <LeadCapturePopup
        slug={profile?.slug || slug}
        profileName={data.displayName || company?.companyName || "this profile"}
      />
    </>
  );
}
