import { useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronRight,
  Download,
  ExternalLink,
  Share2,
  X,
} from "lucide-react";
import { apiAssetUrl } from "../../api/client.js";
import {
  ACTION_TYPES,
  getActionHref,
  getCornerStyle,
  getFontPairing,
  normalizeBuilderConfig,
  resolveActivePalette,
  safeBuilderUrl,
} from "./builderSchema.js";
import { BrandGlyph, BlockTypeIcon } from "./ActionIcon.jsx";
import "./DynamicProfileView.css";

function HeaderMask({ style }) {
  if (style === "curtain") {
    return (
      <svg
        className="dpv-header-edge"
        viewBox="0 0 360 22"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,0 Q15,20 30,0 Q45,20 60,0 Q75,20 90,0 Q105,20 120,0 Q135,20 150,0 Q165,20 180,0 Q195,20 210,0 Q225,20 240,0 Q255,20 270,0 Q285,20 300,0 Q315,20 330,0 Q345,20 360,0 L360,22 L0,22 Z"
          fill="var(--dpv-bg)"
        />
      </svg>
    );
  }
  if (style === "wave") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 28" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,12 C90,32 220,-8 360,16 L360,28 L0,28 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  if (style === "rounded") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 26" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,26 L0,4 Q180,34 360,4 L360,26 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  return null;
}

function getLanguageStrings(items = []) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => (typeof item === "string" ? item : item?.language || ""))
    .map((s) => s.trim())
    .filter(Boolean);
}

function getBlockSummaryCount(block) {
  const data = block?.data || {};
  if (block.type === "gallery") return (Array.isArray(data.items) ? data.items : []).filter((i) => i?.image).length;
  if (
    [
      "socialPosts",
      "faq",
      "testimonials",
      "experience",
      "education",
      "certifications",
      "skills",
      "portfolio",
      "services",
      "files",
      "serviceAreas",
    ].includes(block.type)
  ) {
    return Array.isArray(data.items) ? data.items.length : 0;
  }
  if (
    ["petDetails", "petHealth", "familyMedical", "luggageDetails", "vehicleDetails"].includes(
      block.type
    )
  ) {
    return Object.values(data).filter((v) => String(v || "").trim()).length;
  }
  if (block.type === "languages") return getLanguageStrings(data.items).length;
  return 0;
}

function renderBlockInner(block, preview, onTrack, onOpenLightbox, inModal = false) {
  const { type, variant, data = {} } = block;
  const openAttr = (href) =>
    preview || !href
      ? { onClick: (e) => e.preventDefault() }
      : {
          href,
          target: href.startsWith("http") ? "_blank" : undefined,
          rel: href.startsWith("http") ? "noreferrer" : undefined,
          onClick: () => onTrack?.("link_click", `${type}:${block.title}`),
        };

  if (
    [
      "about",
      "petNotes",
      "familyNotes",
      "luggageIdentification",
      "luggageNotes",
      "vehicleNotes",
      "medicalInfo",
    ].includes(type)
  ) {
    const text = String(data.text || "").trim();
    if (!text && !preview) return null;
    const placeholders = {
      about: "Tell your audience what you do.",
      petNotes: "Add feeding, care, or handling instructions.",
      familyNotes: "Add emergency instructions for helpers.",
      luggageIdentification: "Add stickers, marks, or bag identifiers.",
      luggageNotes: "Add return instructions or travel notes.",
      vehicleNotes: "Add parking, towing, or emergency notes.",
      medicalInfo: "Add optional public medical information.",
    };
    const display = text || placeholders[type] || "Add details in editor.";
    return (
      <p
        className={`dpv-about-text ${!inModal && variant === "compact" ? "is-compact" : ""} ${
          variant === "card" || inModal ? "is-card" : ""
        }`}
      >
        {display}
      </p>
    );
  }

  // Structured Safety Tag Key/Value blocks (Pet, Family, Luggage, Vehicle)
  const kvSpecs = {
    petDetails: [
      ["petType", "Pet type"],
      ["breed", "Breed"],
      ["ageOrDateOfBirth", "Age / DOB"],
      ["gender", "Gender"],
    ],
    petHealth: [
      ["medicalConditions", "Medical conditions", true],
      ["allergies", "Allergies", true],
      ["vaccinationInformation", "Vaccination info", false],
    ],
    familyMedical: [
      ["bloodGroup", "Blood group", true],
      ["medicalConditions", "Medical conditions", true],
      ["allergies", "Allergies", true],
      ["currentMedications", "Current medications", false],
      ["importantMedicalInformation", "Important medical info", true],
    ],
    luggageDetails: [
      ["luggageType", "Bag type"],
      ["luggageBrand", "Brand"],
      ["luggageColor", "Color"],
    ],
    vehicleDetails: [
      ["vehicleType", "Vehicle type"],
      ["vehicleBrand", "Brand"],
      ["vehicleModel", "Model"],
      ["vehicleColor", "Color"],
    ],
  };

  if (kvSpecs[type]) {
    const filled = kvSpecs[type].filter(([key]) => String(data[key] || "").trim());
    if (!filled.length && !preview) return null;
    if (!filled.length) return <p className="dpv-empty-hint">Fill in details inside the editor.</p>;
    const isGrid = (variant === "grid" || (!inModal && ["petDetails", "luggageDetails", "vehicleDetails"].includes(type) && variant !== "list"));
    return (
      <div className={isGrid && !inModal ? "dpv-kv-grid" : "dpv-kv-list"}>
        {filled.map(([key, label, isAlert]) => (
          <div
            key={key}
            className={`dpv-kv-card ${isAlert && ["petHealth", "familyMedical"].includes(type) ? "is-alert" : ""}`}
          >
            <small>{label}</small>
            <strong>{data[key]}</strong>
          </div>
        ))}
      </div>
    );
  }

  // Career blocks (Business Profile: Experience, Education, Certifications)
  if (type === "experience" || type === "education" || type === "certifications") {
    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length && !preview) return null;
    if (!items.length) return <p className="dpv-empty-hint">Add items inside the editor.</p>;
    return (
      <div className={variant === "list" && !inModal ? "dpv-post-list" : "dpv-career-list"}>
        {items.map((item, idx) => {
          if (type === "experience") {
            const period = [item.from, item.to].filter(Boolean).join(" – ");
            const loc = [item.city, item.state, item.country].filter(Boolean).join(", ");
            return (
              <div key={item._id || idx} className="dpv-career-card">
                <strong>{item.role || "Role"}</strong>
                <span className="dpv-career-meta">
                  {[item.company, period].filter(Boolean).join(" · ")}
                </span>
                {loc && <small className="dpv-career-sub">{loc}</small>}
                {item.description && <p className="dpv-career-desc">{item.description}</p>}
              </div>
            );
          }
          if (type === "education") {
            const period = [item.from || item.year, item.to].filter(Boolean).join(" – ");
            return (
              <div key={item._id || idx} className="dpv-career-card">
                <strong>{item.qualification || "Qualification"}</strong>
                <span className="dpv-career-meta">
                  {[item.school, period].filter(Boolean).join(" · ")}
                </span>
                {(item.specialization || item.marks) && (
                  <small className="dpv-career-sub">
                    {[item.specialization, item.marks].filter(Boolean).join(" · ")}
                  </small>
                )}
                {item.description && <p className="dpv-career-desc">{item.description}</p>}
              </div>
            );
          }
          const certHref = safeBuilderUrl(item.certificateUrl || item.url);
          return (
            <div key={item._id || idx} className="dpv-career-card">
              <strong>{item.name || "Certificate"}</strong>
              <span className="dpv-career-meta">
                {[item.issuer, item.issuedDate ? `Issued ${item.issuedDate}` : ""]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              {item.certificateNumber && (
                <small className="dpv-career-sub">ID: {item.certificateNumber}</small>
              )}
              {certHref && (
                <a className="dpv-career-link" {...openAttr(certHref)}>
                  View credential <ExternalLink size={12} />
                </a>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Professional chips sections: Skills & Service Areas
  if (type === "skills" || type === "serviceAreas") {
    const names = (Array.isArray(data.items) ? data.items : [])
      .map((item) => (typeof item === "string" ? item : item?.name || ""))
      .map((s) => String(s).trim())
      .filter(Boolean);
    if (!names.length && !preview) return null;
    if (!names.length) {
      return (
        <p className="dpv-empty-hint">
          {type === "skills" ? "Add skills in editor." : "Add service areas in editor."}
        </p>
      );
    }
    if (variant === "list" && !inModal) {
      return (
        <ul className="dpv-list">
          {names.map((val, idx) => (
            <li key={`${val}-${idx}`}>
              <span className="dpv-dot" />
              {val}
            </li>
          ))}
        </ul>
      );
    }
    if (variant === "grid" && !inModal) {
      return (
        <div className="dpv-pill-grid">
          {names.map((val, idx) => (
            <span key={`${val}-${idx}`} className="dpv-grid-chip">
              {val}
            </span>
          ))}
        </div>
      );
    }
    return (
      <div className="dpv-chips">
        {names.map((val, idx) => (
          <span key={`${val}-${idx}`} className="dpv-chip">
            {val}
          </span>
        ))}
      </div>
    );
  }

  // Professional list/card sections: Portfolio, Services, Files
  if (type === "portfolio" || type === "services" || type === "files") {
    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length && !preview) return null;
    if (!items.length) return <p className="dpv-empty-hint">Add items inside the editor.</p>;
    return (
      <div className={variant === "list" && !inModal ? "dpv-post-list" : "dpv-career-list"}>
        {items.map((item, idx) => {
          const href = safeBuilderUrl(item.url || item.bookingUrl);
          return (
            <div key={item._id || idx} className="dpv-career-card">
              <strong>{item.title || "Item"}</strong>
              {item.type && <small className="dpv-career-sub">{item.type}</small>}
              {item.description && <p className="dpv-career-desc">{item.description}</p>}
              {href && (
                <a className="dpv-career-link" {...openAttr(href)}>
                  {type === "services"
                    ? "Book service"
                    : type === "files"
                      ? "Open file"
                      : "View project"}{" "}
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Professional Location Map, Embedded Map & Get Directions
  if (type === "locationMap") {
    const mapHref = safeBuilderUrl(data.mapUrl);
    const dirHref = safeBuilderUrl(data.directionsUrl);
    const rawEmbed = String(data.mapEmbed || "").trim();
    const iframeMatch = rawEmbed.match(/src=["']([^"']+)["']/i);
    const embedSrc = safeBuilderUrl(iframeMatch ? iframeMatch[1] : rawEmbed);
    if (!mapHref && !dirHref && !embedSrc && !preview) return null;
    if (!mapHref && !dirHref && !embedSrc) {
      return <p className="dpv-empty-hint">Add a map link, embed, or directions URL.</p>;
    }
    return (
      <div className="dpv-career-list">
        {embedSrc && !preview && (
          <div className="dpv-map-embed">
            <iframe
              src={embedSrc}
              title="Location map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        )}
        {embedSrc && preview && (
          <div className="dpv-kv-card">
            <small>Embedded map</small>
            <strong>Live interactive map ready on public profile</strong>
          </div>
        )}
        {(mapHref || dirHref) && (
          <div className="dpv-map-actions">
            {mapHref && (
              <a className="dpv-career-link dpv-map-btn" {...openAttr(mapHref)}>
                View map <ExternalLink size={12} />
              </a>
            )}
            {dirHref && (
              <a className="dpv-career-link dpv-map-btn is-primary" {...openAttr(dirHref)}>
                Get directions <ExternalLink size={12} />
              </a>
            )}
          </div>
        )}
      </div>
    );
  }

  if (type === "socialPosts") {
    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length && !preview) return null;
    if (!items.length) return <p className="dpv-empty-hint">Add recent posts in editor.</p>;
    return (
      <div className={variant === "list" && !inModal ? "dpv-post-list" : "dpv-post-cards"}>
        {items.map((item, idx) => {
          const href = safeBuilderUrl(item.url);
          return (
            <a key={item._id || idx} className="dpv-post-item" {...openAttr(href)}>
              <div className="dpv-post-copy">
                <small>{item.platform || "Post"}</small>
                <strong>{item.title || item.platform || "View post"}</strong>
              </div>
              <ExternalLink size={14} className="dpv-muted-icon" />
            </a>
          );
        })}
      </div>
    );
  }

  if (type === "gallery") {
    const items = (Array.isArray(data.items) ? data.items : []).filter((i) => i?.image);
    if (!items.length && !preview) return null;
    if (!items.length) return <p className="dpv-empty-hint">Add photos inside the editor.</p>;
    const shown = inModal ? items : preview ? items.slice(0, 6) : items;
    return (
      <div className={variant === "list" && !inModal ? "dpv-gallery-list" : "dpv-gallery-grid"}>
        {shown.map((item, idx) => {
          const url = apiAssetUrl(item.image);
          return (
            <button
              key={item._id || `${item.image}-${idx}`}
              type="button"
              className="dpv-gallery-item"
              onClick={() => onOpenLightbox?.({ url, title: item.title || `Photo ${idx + 1}` })}
            >
              <img src={url} alt={item.title || `Gallery ${idx + 1}`} loading="lazy" />
              {(variant === "list" || inModal) && item.title && <strong>{item.title}</strong>}
            </button>
          );
        })}
      </div>
    );
  }

  if (type === "faq") {
    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length && !preview) return null;
    if (!items.length) return <p className="dpv-empty-hint">Add FAQ items in editor.</p>;
    return (
      <div className="dpv-faq-list">
        {items.map((item, idx) => (
          <details key={idx} className="dpv-faq-item" open={inModal && idx === 0}>
            <summary>{item.question || "Question"}</summary>
            <p>{item.answer || ""}</p>
          </details>
        ))}
      </div>
    );
  }

  if (type === "testimonials") {
    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length && !preview) return null;
    if (!items.length) return <p className="dpv-empty-hint">Add collaborator quotes in editor.</p>;
    return (
      <div className="dpv-test-list">
        {items.map((item, idx) => (
          <blockquote key={idx} className="dpv-test-card">
            <p>&ldquo;{item.quote || "Great to work with!"}&rdquo;</p>
            <footer>
              {item.image && (
                <img src={apiAssetUrl(item.image)} alt={item.name || ""} className="dpv-test-avatar" />
              )}
              <div>
                <strong>{item.name || "Partner"}</strong>
                {item.role && <span>{item.role}</span>}
              </div>
            </footer>
          </blockquote>
        ))}
      </div>
    );
  }

  if (type === "languages") {
    const langs = getLanguageStrings(data.items);
    if (!langs.length && !preview) return null;
    const shown = langs.length ? langs : ["English", "Hindi"];
    if (variant === "list" && !inModal) {
      return (
        <ul className="dpv-list">
          {shown.map((lang, idx) => (
            <li key={`${lang}-${idx}`}>
              <span className="dpv-dot" />
              {lang}
            </li>
          ))}
        </ul>
      );
    }
    if (variant === "grid") {
      return (
        <div className="dpv-pill-grid">
          {shown.map((lang, idx) => (
            <span key={`${lang}-${idx}`} className="dpv-grid-chip">
              {lang}
            </span>
          ))}
        </div>
      );
    }
    return (
      <div className="dpv-chips">
        {shown.map((lang, idx) => (
          <span key={`${lang}-${idx}`} className="dpv-chip">
            {lang}
          </span>
        ))}
      </div>
    );
  }

  return null;
}

export default function DynamicProfileView({
  profile = {},
  builderConfig = null,
  preview = false,
  onSaveContact,
  onShare,
  onTrack,
  footerSlot = null,
  customBlockRenderer = null,
}) {
  const [modalBlock, setModalBlock] = useState(null);
  const [lightboxItem, setLightboxItem] = useState(null);

  const config = builderConfig || normalizeBuilderConfig(profile);
  const palette = resolveActivePalette(config);
  const fonts = getFontPairing(config.fontPairing);
  const corners = getCornerStyle(config.corners);
  const template = config.template || "classic";
  const headerStyle = template === "curtain-call" ? "curtain" : config.headerStyle || "curtain";
  const ctaPosition = config.ctaPosition || "side-by-side";
  const mainLinksLayout = config.mainLinksLayout || "rows";
  const socialLayout = config.socialLayout || "circles";
  const coverTint = typeof config.coverTint === "number" ? config.coverTint : 0.3;

  const isOverlayCta = [
    "bottom-tab",
    "dock",
    "top-right",
    "top-left",
    "float-right",
    "float-left",
    "bottom-fab",
  ].includes(ctaPosition);

  const name = profile.displayName || "Blinq Profile";
  const subtitle = [profile.headline || profile.niche, profile.audience]
    .filter(Boolean)
    .join(" · ");
  const photo = profile.profilePhoto ? apiAssetUrl(profile.profilePhoto) : "";
  const cover =
    config.showCover !== false && profile.coverPhoto
      ? apiAssetUrl(profile.coverPhoto)
      : "";

  const visibleActions = (config.actions || []).filter((a) => a.visible !== false);
  const mainActions = visibleActions.filter((a) => (a.placement || "main") === "main");
  const socialActions = visibleActions.filter((a) => a.placement === "social");
  const whatsappAction = visibleActions.find((a) => a.type === "whatsapp" && a.value);
  const visibleBlocks = (config.blocks || []).filter((b) => b.visible !== false);

  const cssVars = {
    "--dpv-primary": palette.primary,
    "--dpv-primary-fg": palette.textOnPrimary,
    "--dpv-tint": palette.tint,
    "--dpv-accent": palette.accent,
    "--dpv-bg": palette.bg,
    "--dpv-card": palette.card,
    "--dpv-card-border": palette.cardBorder,
    "--dpv-ink": palette.ink,
    "--dpv-muted": palette.muted,
    "--dpv-font-heading": fonts.heading,
    "--dpv-font-body": fonts.body,
    "--dpv-radius-card": corners.card,
    "--dpv-radius-btn": corners.btn,
    "--dpv-cover-tint": String(coverTint),
  };

  const renderCtaButtons = (compact = false) => (
    <>
      <button
        type="button"
        className="dpv-cta-primary"
        title="Save contact"
        onClick={preview ? (e) => e.preventDefault() : onSaveContact}
      >
        <Download size={compact ? 16 : 16} strokeWidth={2.2} />
        {!compact && <span>Save</span>}
      </button>

      {whatsappAction ? (
        <a
          className="dpv-cta-secondary"
          title="WhatsApp"
          href={preview ? undefined : getActionHref(whatsappAction)}
          target={!preview ? "_blank" : undefined}
          rel={!preview ? "noreferrer" : undefined}
          onClick={
            preview
              ? (e) => e.preventDefault()
              : () => onTrack?.("link_click", "whatsapp_cta")
          }
        >
          <BrandGlyph type="whatsapp" size={16} />
          {!compact && <span>WhatsApp</span>}
        </a>
      ) : (
        <button
          type="button"
          className="dpv-cta-secondary"
          title="Share"
          onClick={preview ? (e) => e.preventDefault() : onShare}
        >
          <Share2 size={15} strokeWidth={2.2} />
          {!compact && <span>Share</span>}
        </button>
      )}
    </>
  );

  return (
    <div
      className={`dpv dpv--${template} dpv-mode--${palette.mode} ${
        preview ? "dpv--preview" : "dpv--public"
      }`}
      style={cssVars}
    >
      <div
        className={`dpv-canvas ${
          ["bottom-tab", "dock"].includes(ctaPosition) ? "has-bottom-bar" : ""
        }`}
      >
        {/* Full-bleed atmospheric backdrop for Blinq Classic, Glass Luxe, Cyber Glow */}
        {(template === "blinq-classic" ||
          template === "glass-luxe" ||
          template === "cyber-glow" ||
          template === "mesh-poster" ||
          template === "double-frame") && (
          <div
            className={`dpv-classic-backdrop ${
              template === "glass-luxe"
                ? "dpv-aurora-backdrop"
                : template === "cyber-glow"
                  ? "dpv-cyber-backdrop"
                  : template === "mesh-poster"
                    ? "dpv-mesh-backdrop"
                    : template === "double-frame"
                      ? "dpv-double-backdrop"
                      : ""
            }`}
            aria-hidden="true"
          >
            {(template === "blinq-classic" || template === "mesh-poster") &&
              (cover ? <img src={cover} alt="" /> : <div className="dpv-cover-fallback" />)}
            <span />
          </div>
        )}

        {/* Animated Left/Right Opening Stage Curtains for Curtain Call template */}
        {template === "curtain-call" && (
          <div key={`curtain-${template}-${preview}`} className="dpv-curtain-stage" aria-hidden="true">
            <div className="dpv-curtain dpv-curtain--left" />
            <div className="dpv-curtain dpv-curtain--right" />
            <div className="dpv-curtain-valance" />
          </div>
        )}

        {/* Animated Circular Camera Iris Reveal for Cinema Iris template */}
        {template === "cinema-iris" && (
          <div key={`iris-${template}-${preview}`} className="dpv-iris-stage" aria-hidden="true">
            <div className="dpv-iris-ring" />
          </div>
        )}

        {/* Overlay CTA Anchors */}
        {ctaPosition === "top-right" && (
          <div className="dpv-cta-overlay dpv-cta-overlay--top-right">
            {renderCtaButtons(true)}
          </div>
        )}
        {ctaPosition === "top-left" && (
          <div className="dpv-cta-overlay dpv-cta-overlay--top-left">
            {renderCtaButtons(true)}
          </div>
        )}
        {ctaPosition === "float-right" && (
          <div className="dpv-cta-overlay dpv-cta-overlay--float-right">
            {renderCtaButtons(true)}
          </div>
        )}
        {ctaPosition === "float-left" && (
          <div className="dpv-cta-overlay dpv-cta-overlay--float-left">
            {renderCtaButtons(true)}
          </div>
        )}
        {ctaPosition === "bottom-fab" && (
          <div className="dpv-cta-overlay dpv-cta-overlay--fab">
            <button
              type="button"
              className="dpv-fab-btn"
              title="Save contact"
              onClick={preview ? (e) => e.preventDefault() : onSaveContact}
            >
              <Download size={20} strokeWidth={2.2} />
            </button>
          </div>
        )}

        {/* Hero Header */}
        <header className={`dpv-hero dpv-hero--${template}`}>
          {template !== "blinq-classic" &&
            template !== "mesh-poster" &&
            template !== "double-frame" &&
            template !== "glass-luxe" &&
            template !== "cyber-glow" &&
            template !== "spotlight" &&
            template !== "obsidian-gold" &&
            template !== "paper-luxe" &&
            template !== "arch-gallery" &&
            template !== "cinema-iris" &&
            template !== "polaroid-float" &&
            template !== "editorial" && (
            <div className="dpv-cover">
              {cover ? (
                <img src={cover} alt="" className="dpv-cover-img" />
              ) : (
                <div className="dpv-cover-fallback" />
              )}
              <div className="dpv-cover-scrim" />
              {template !== "blinq-pro" &&
                template !== "bento-grid" &&
                template !== "ticket" &&
                template !== "hairline-mono" &&
                template !== "stitched-card" &&
                template !== "bronze-luxe" && (
                <HeaderMask
                  style={
                    template === "gradient-wave"
                      ? "wave"
                      : template === "scallop-offset"
                        ? "curtain"
                        : headerStyle
                  }
                />
              )}
            </div>
          )}

          {template === "editorial" && (
            <div className="dpv-editorial-cover">
              {photo ? (
                <img src={photo} alt={name} />
              ) : cover ? (
                <img src={cover} alt={name} />
              ) : (
                <div className="dpv-cover-fallback" />
              )}
              <div className="dpv-editorial-scrim" />
              <div className="dpv-editorial-caption">
                {profile.niche && <span className="dpv-role-eyebrow">{profile.niche}</span>}
                <h1 className="dpv-name">{name}</h1>
                {subtitle && <p className="dpv-subtitle">{subtitle}</p>}
              </div>
            </div>
          )}

          {template !== "editorial" && (
            <div className="dpv-identity">
              <div className="dpv-avatar">
                {photo ? (
                  <img src={photo} alt={name} />
                ) : (
                  <span>{name.charAt(0).toUpperCase()}</span>
                )}
              </div>

              <div className="dpv-identity-copy">
                {profile.niche && <span className="dpv-role-eyebrow">{profile.niche}</span>}
                <h1 className="dpv-name">{name}</h1>
                {subtitle && <p className="dpv-subtitle">{subtitle}</p>}
              </div>
            </div>
          )}

          {template === "bento-grid" && (
            <div className="dpv-bento-stats">
              <div className="dpv-bento-chip">
                <strong>{visibleActions.length}</strong>
                <span>Links</span>
              </div>
              <div className="dpv-bento-chip">
                <strong>{visibleBlocks.length}</strong>
                <span>Sections</span>
              </div>
              <div className="dpv-bento-chip">
                <strong>{profile.audience ? "Active" : "Live"}</strong>
                <span>{profile.audience || "Profile"}</span>
              </div>
            </div>
          )}
        </header>

        {/* In-flow Primary CTAs */}
        {!isOverlayCta && (
          <div className={`dpv-ctas dpv-ctas--${ctaPosition}`}>
            {renderCtaButtons(false)}
          </div>
        )}

        {/* Icon-Grid Template Tiles */}
        {template === "icon-grid" && visibleActions.length > 0 && (
          <div className="dpv-icon-grid">
            {visibleActions.slice(0, 8).map((action) => {
              const href = getActionHref(action);
              const meta = ACTION_TYPES[action.type] || ACTION_TYPES.custom;
              return (
                <a
                  key={action.id}
                  className="dpv-icon-grid-item"
                  href={preview ? undefined : href || undefined}
                  target={!preview && href.startsWith("http") ? "_blank" : undefined}
                  rel={!preview && href.startsWith("http") ? "noreferrer" : undefined}
                  onClick={
                    preview
                      ? (e) => e.preventDefault()
                      : () => onTrack?.("link_click", `${action.type}:${action.label}`)
                  }
                >
                  <span className="dpv-icon-tile" style={{ background: meta.color }}>
                    <BrandGlyph type={action.type} size={19} />
                  </span>
                  <small>{action.label || meta.label}</small>
                </a>
              );
            })}
          </div>
        )}

        {/* Main Action Rows / Cards / Compact */}
        {template !== "icon-grid" && mainActions.length > 0 && (
          <div className={`dpv-main-actions dpv-main-actions--${mainLinksLayout}`}>
            {mainActions.map((action) => {
              const href = getActionHref(action);
              const meta = ACTION_TYPES[action.type] || ACTION_TYPES.custom;
              return (
                <a
                  key={action.id}
                  className="dpv-action-row"
                  href={preview ? undefined : href || undefined}
                  target={!preview && href.startsWith("http") ? "_blank" : undefined}
                  rel={!preview && href.startsWith("http") ? "noreferrer" : undefined}
                  onClick={
                    preview
                      ? (e) => e.preventDefault()
                      : () => onTrack?.("link_click", `${action.type}:${action.label}`)
                  }
                >
                  <span className="dpv-action-badge" style={{ background: meta.color }}>
                    <BrandGlyph type={action.type} size={16} />
                  </span>
                  <span className="dpv-action-label">
                    {action.label || meta.label || action.value}
                  </span>
                  {mainLinksLayout !== "compact" && (
                    <ChevronRight size={15} className="dpv-muted-icon" />
                  )}
                </a>
              );
            })}
          </div>
        )}

        {/* Social Bar */}
        {template !== "icon-grid" && socialActions.length > 0 && (
          <div className={`dpv-social-bar dpv-social-bar--${socialLayout}`}>
            {socialActions.map((action) => {
              const href = getActionHref(action);
              const meta = ACTION_TYPES[action.type] || ACTION_TYPES.custom;
              return (
                <a
                  key={action.id}
                  className="dpv-social-orb"
                  style={{ background: socialLayout === "grid" ? undefined : meta.color }}
                  title={action.label || meta.label}
                  href={preview ? undefined : href || undefined}
                  target={!preview && href.startsWith("http") ? "_blank" : undefined}
                  rel={!preview && href.startsWith("http") ? "noreferrer" : undefined}
                  onClick={
                    preview
                      ? (e) => e.preventDefault()
                      : () => onTrack?.("link_click", `${action.type}:${action.label}`)
                  }
                >
                  <span
                    className="dpv-social-glyph"
                    style={socialLayout === "grid" ? { background: meta.color } : undefined}
                  >
                    <BrandGlyph type={action.type} size={17} />
                  </span>
                  {socialLayout === "grid" && (
                    <small>{action.label || meta.label}</small>
                  )}
                </a>
              );
            })}
          </div>
        )}

        {/* Dynamic Body Blocks */}
        {visibleBlocks.length > 0 && (
          <div className="dpv-blocks">
            {visibleBlocks.map((block) => {
              const count = getBlockSummaryCount(block);
              if (block.variant === "button") {
                return (
                  <button
                    key={block.id}
                    type="button"
                    className="dpv-section-btn"
                    onClick={() => {
                      setModalBlock(block);
                      if (!preview) onTrack?.("section_open", `${block.type}:${block.title}`);
                    }}
                  >
                    <span className="dpv-block-icon">
                      <BlockTypeIcon type={block.type} size={15} />
                    </span>
                    <span className="dpv-section-btn-copy">
                      <strong>{block.title}</strong>
                      {count > 0 && <small>{count} items</small>}
                    </span>
                    <ChevronRight size={16} className="dpv-muted-icon" />
                  </button>
                );
              }

              const builtIn = renderBlockInner(
                block,
                preview,
                onTrack,
                (item) => setLightboxItem(item),
                false
              );
              const inner =
                builtIn ??
                (customBlockRenderer
                  ? customBlockRenderer(block, { preview, inModal: false, onTrack })
                  : null);
              if (!inner) return null;

              return (
                <section key={block.id} className={`dpv-block dpv-block--${block.type}`}>
                  <header className="dpv-block-head">
                    <span className="dpv-block-icon">
                      <BlockTypeIcon type={block.type} size={13} />
                    </span>
                    <h2>{block.title}</h2>
                  </header>
                  <div className="dpv-block-body">{inner}</div>
                </section>
              );
            })}
          </div>
        )}

        {footerSlot && <div className="dpv-extra">{footerSlot}</div>}

        <footer className="dpv-powered">
          <span>Powered by</span>
          <strong>Blinq</strong>
        </footer>

        {/* Bottom Dock / Tab Bar CTA Anchors */}
        {ctaPosition === "bottom-tab" && (
          <div className="dpv-cta-overlay dpv-cta-overlay--bottom-tab">
            {renderCtaButtons(false)}
          </div>
        )}
        {ctaPosition === "dock" && (
          <div className="dpv-cta-overlay dpv-cta-overlay--dock">
            {renderCtaButtons(false)}
          </div>
        )}
      </div>

      {/* Interactive Popup Modal for Button-mode Sections */}
      {modalBlock &&
        createPortal(
          <div
            className="dpv-modal-backdrop"
            style={cssVars}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setModalBlock(null);
            }}
          >
            <section
              className="dpv-modal"
              role="dialog"
              aria-modal="true"
              aria-label={modalBlock.title}
            >
              <header className="dpv-modal-head">
                <div className="dpv-modal-title">
                  <span className="dpv-block-icon">
                    <BlockTypeIcon type={modalBlock.type} size={16} />
                  </span>
                  <h2>{modalBlock.title}</h2>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setModalBlock(null)}
                >
                  <X size={19} />
                </button>
              </header>
              <div className="dpv-modal-body">
                {renderBlockInner(
                  modalBlock,
                  preview,
                  onTrack,
                  (item) => setLightboxItem(item),
                  true
                ) ||
                  (customBlockRenderer
                    ? customBlockRenderer(modalBlock, { preview, inModal: true, onTrack })
                    : null) || (
                  <p className="dpv-empty-hint">
                    No content added to {modalBlock.title} yet.
                  </p>
                )}
              </div>
            </section>
          </div>,
          document.body
        )}

      {/* Fullscreen Photo Lightbox */}
      {lightboxItem &&
        createPortal(
          <div
            className="dpv-lightbox"
            onClick={() => setLightboxItem(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
          >
            <button
              type="button"
              className="dpv-lightbox-close"
              onClick={() => setLightboxItem(null)}
              aria-label="Close image"
            >
              <X size={22} />
            </button>
            <img
              src={lightboxItem.url}
              alt={lightboxItem.title}
              onClick={(e) => e.stopPropagation()}
            />
            {lightboxItem.title && <span>{lightboxItem.title}</span>}
          </div>,
          document.body
        )}
    </div>
  );
}
