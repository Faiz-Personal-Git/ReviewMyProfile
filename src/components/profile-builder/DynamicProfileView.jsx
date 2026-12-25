import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import {
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Pause,
  Phone,
  Play,
  Share2,
  Star,
  UserPlus,
  X,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { notifyError, notifySuccess } from "../../common/notifications.js";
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
import {
  BookingBlock,
  CatalogueBlock,
  RateCardBlock,
  UpiPaymentBlock,
  VideosBlock,
  WifiShareBlock,
} from "./InteractiveFeatureBlocks.jsx";
import { getProfileT, PROFILE_UI_LANGUAGES } from "./profileTranslations.js";
import "./DynamicProfileView.css";

function AutoCarouselBody({ children }) {
  const wrapRef = useRef(null);
  const pausedRef = useRef(false);

  const getTrack = () => {
    const root = wrapRef.current;
    if (!root) return null;
    return root.querySelector(
      ".dpv-gallery-grid, .dpv-career-list, .dpv-post-cards, .dpv-kv-grid, .dpv-kv-list, .ifb-cat-list, .dpv-chips, .dpv-pill-grid"
    );
  };

  const slideBy = (direction = 1) => {
    const track = getTrack();
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 4) return;
    const step = track.clientWidth;
    if (direction > 0 && track.scrollLeft >= maxScroll - 8) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else if (direction < 0 && track.scrollLeft <= 8) {
      track.scrollTo({ left: maxScroll, behavior: "smooth" });
    } else {
      const nextIndex = Math.round(track.scrollLeft / step) + direction;
      track.scrollTo({ left: Math.max(0, Math.min(maxScroll, nextIndex * step)), behavior: "smooth" });
    }
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!pausedRef.current) slideBy(1);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      ref={wrapRef}
      className="dpv-carousel-shell"
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; }}
      onTouchStart={() => { pausedRef.current = true; }}
      onTouchEnd={() => { pausedRef.current = false; }}
    >
      {children}
      <button
        type="button"
        className="dpv-carousel-nav is-prev"
        aria-label="Previous slide"
        onClick={() => slideBy(-1)}
      >
        <ChevronLeft size={15} />
      </button>
      <button
        type="button"
        className="dpv-carousel-nav is-next"
        aria-label="Next slide"
        onClick={() => slideBy(1)}
      >
        <ChevronRight size={15} />
      </button>
    </div>
  );
}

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
  if (style === "dome") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 28" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,28 Q180,-8 360,28 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  if (style === "double-wave") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 30" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,16 C80,2 140,28 220,12 C280,0 320,20 360,10 L360,30 L0,30 Z" fill="var(--dpv-bg)" opacity="0.45" />
        <path d="M0,22 C90,6 180,30 270,14 C315,6 340,18 360,16 L360,30 L0,30 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  if (style === "diagonal-left") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 28" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,26 L360,0 L360,28 L0,28 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  if (style === "diagonal-right") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 28" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,0 L360,26 L360,28 L0,28 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  if (style === "chevron") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 28" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,26 L180,2 L360,26 L360,28 L0,28 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  if (style === "zigzag") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 22" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,18 L20,4 L40,18 L60,4 L80,18 L100,4 L120,18 L140,4 L160,18 L180,4 L200,18 L220,4 L240,18 L260,4 L280,18 L300,4 L320,18 L340,4 L360,18 L360,22 L0,22 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  if (style === "cloud") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 28" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,24 Q20,2 45,18 Q72,-2 105,16 Q135,0 165,18 Q195,-4 230,16 Q265,2 295,18 Q325,0 360,20 L360,28 L0,28 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  if (style === "mountain") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 30" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,28 L55,8 L105,22 L175,2 L245,20 L300,8 L360,26 L360,30 L0,30 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  if (style === "notch") {
    return (
      <svg className="dpv-header-edge" viewBox="0 0 360 24" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,4 L145,4 Q158,4 162,14 Q180,24 198,14 Q202,4 215,4 L360,4 L360,24 L0,24 Z" fill="var(--dpv-bg)" />
      </svg>
    );
  }
  if (style === "fade") {
    return (
      <div
        className="dpv-header-edge"
        aria-hidden="true"
        style={{
          height: 54,
          background: "linear-gradient(180deg, transparent 0%, var(--dpv-bg) 100%)",
          pointerEvents: "none",
        }}
      />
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
  if (block.type === "catalogue" || block.type === "videos") return Array.isArray(data.items) ? data.items.length : 0;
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

function renderBlockInner(block, preview, onTrack, onOpenLightbox, inModal = false, ctx = {}) {
  const { type, variant, data = {} } = block;
  const t = ctx.t || getProfileT("en");

  if (type === "upiPayment") {
    return (
      <UpiPaymentBlock
        data={data}
        preview={preview}
        t={t}
        profileName={ctx.profileName}
        onTrack={onTrack}
      />
    );
  }
  if (type === "wifiShare") {
    return <WifiShareBlock data={data} preview={preview} t={t} />;
  }
  if (type === "catalogue") {
    return (
      <CatalogueBlock
        data={data}
        preview={preview}
        t={t}
        profileName={ctx.profileName}
        fallbackPhone={ctx.fallbackPhone}
        onTrack={onTrack}
      />
    );
  }
  if (type === "booking") {
    return (
      <BookingBlock
        data={data}
        preview={preview}
        t={t}
        profileSlug={ctx.profileSlug}
        profileName={ctx.profileName}
        fallbackPhone={ctx.fallbackPhone}
        onTrack={onTrack}
      />
    );
  }
  if (type === "rateCard") {
    return (
      <RateCardBlock
        data={data}
        preview={preview}
        profileSlug={ctx.profileSlug}
        onTrack={onTrack}
      />
    );
  }
  if (type === "videos") {
    return <VideosBlock data={data} preview={preview} />;
  }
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
  const [modalMode, setModalMode] = useState("modal");
  const [openAccordions, setOpenAccordions] = useState({});
  const [lightboxItem, setLightboxItem] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [exchangeOpen, setExchangeOpen] = useState(false);
  const [exchangeForm, setExchangeForm] = useState({ name: "", phone: "", email: "", note: "" });
  const [exchangeSubmitting, setExchangeSubmitting] = useState(false);
  const [exchangeSent, setExchangeSent] = useState(false);
  const [playingVoice, setPlayingVoice] = useState(false);
  const voiceAudioRef = useRef(null);

  const config = builderConfig || normalizeBuilderConfig(profile);
  const [uiLang, setUiLang] = useState(config.defaultUiLanguage || "en");
  useEffect(() => {
    setUiLang(config.defaultUiLanguage || "en");
  }, [config.defaultUiLanguage]);
  const t = getProfileT(uiLang);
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
  const phoneAction = visibleActions.find((a) => a.type === "phone" && a.value);
  const visibleBlocks = (config.blocks || []).filter((b) => b.visible !== false);

  const avatarShape = config.avatarShape || "circle";
  const avatarRing = config.avatarRing || "solid";
  const coverPattern = config.coverPattern || "none";
  const coverHeight = config.coverHeight || "balanced";
  const cardSurface = config.cardSurface || "default";
  const buttonStyle = config.buttonStyle || "filled";
  const wallpaperMode = config.wallpaperMode || "none";
  const layoutMode = config.layoutMode || "stack";
  const socialIconStyle = config.socialIconStyle || "brand";
  const trustStats = (Array.isArray(config.trustStats) ? config.trustStats : []).filter(
    (s) => s && (String(s.value || "").trim() || String(s.label || "").trim())
  );
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  const renderCtx = {
    t,
    profileName: name,
    profileSlug: profile.slug || "",
    fallbackPhone: whatsappAction?.value || profile.contactPhone || "",
  };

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

  const handleShareClick = () => {
    if (preview) return;
    setShareOpen(true);
    onShare?.();
  };

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      notifySuccess("Profile link copied!");
    } catch {
      // ignore
    }
  };

  const handleToggleVoice = () => {
    const audio = voiceAudioRef.current;
    if (!audio) return;
    if (playingVoice) {
      audio.pause();
      setPlayingVoice(false);
    } else {
      audio.play().then(() => setPlayingVoice(true)).catch(() => notifyError("Could not play audio clip."));
    }
  };

  const handleExchangeSubmit = async (e) => {
    e.preventDefault();
    if (preview) {
      notifySuccess("Visitors can send their contact back to your Leads tab here.");
      setExchangeOpen(false);
      return;
    }
    if (!exchangeForm.name.trim() || (!exchangeForm.phone.trim() && !exchangeForm.email.trim())) {
      notifyError("Enter your name and either a phone number or email.");
      return;
    }
    setExchangeSubmitting(true);
    try {
      await apiRequest(`/public/digital-profile/${encodeURIComponent(profile.slug || "")}/exchange`, {
        method: "POST",
        body: {
          name: exchangeForm.name.trim(),
          phone: exchangeForm.phone.trim(),
          email: exchangeForm.email.trim(),
          note: exchangeForm.note.trim(),
        },
      });
      setExchangeSent(true);
      onTrack?.("cta_click", "exchange_contact");
      notifySuccess("Contact shared with the owner!");
    } catch (err) {
      notifyError(err?.message || "Could not share contact.");
    } finally {
      setExchangeSubmitting(false);
    }
  };

  const renderCtaButtons = (compact = false) => (
    <>
      <button
        type="button"
        className="dpv-cta-primary"
        title={t("saveContact")}
        onClick={preview ? (e) => e.preventDefault() : onSaveContact}
      >
        <Download size={compact ? 16 : 16} strokeWidth={2.2} />
        {!compact && <span>{t("saveContact")}</span>}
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
          title={t("share")}
          onClick={preview ? (e) => e.preventDefault() : handleShareClick}
        >
          <Share2 size={15} strokeWidth={2.2} />
          {!compact && <span>{t("share")}</span>}
        </button>
      )}
    </>
  );

  return (
    <div
      className={`dpv dpv--${template} dpv-mode--${palette.mode} dpv-avatar-shape--${avatarShape} dpv-avatar-ring--${avatarRing} dpv-cover-pat--${coverPattern} dpv-cover-h--${coverHeight} dpv-surface--${cardSurface} dpv-btn-style--${buttonStyle} dpv-wallpaper--${wallpaperMode} dpv-layout--${layoutMode} dpv-icons--${socialIconStyle} ${
        preview ? "dpv--preview" : "dpv--public"
      }`}
      style={cssVars}
    >
      {/* Desktop Atmospheric Blurred Cover Wallpaper */}
      {!preview && cover && (
        <div
          className="dpv-desktop-backdrop"
          style={{ backgroundImage: `url(${cover})` }}
          aria-hidden="true"
        />
      )}

      {/* Branded Colored Desktop QR Companion Card (public desktop viewports ≥1024px) */}
      {!preview && config.showDesktopQr !== false && currentUrl && (
        <aside className="dpv-desktop-qr" aria-label="Scan on phone">
          <div className="dpv-desktop-qr-box">
            <QRCodeSVG
              value={currentUrl}
              size={120}
              level="H"
              fgColor={palette.primary}
              includeMargin={false}
              imageSettings={
                photo
                  ? {
                      src: photo,
                      height: 26,
                      width: 26,
                      excavate: true,
                    }
                  : undefined
              }
            />
          </div>
          <strong>Scan on phone</strong>
          <small>Open &amp; save {name} instantly</small>
        </aside>
      )}
      <div
        className={`dpv-canvas ${
          ["bottom-tab", "dock"].includes(ctaPosition) || config.stickyQuickBar ? "has-bottom-bar" : ""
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
              (cover ? <img src={cover} alt="Profile cover banner" /> : <div className="dpv-cover-fallback" />)}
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

        {/* Event / Expo Welcome Badge (shown when visited via ?tag=...) */}
        {!preview && (() => {
          try {
            const rawTag = new URLSearchParams(window.location.search).get("tag") || "";
            const cleaned = rawTag.trim().slice(0, 80);
            if (!cleaned) return null;
            const pretty = cleaned
              .replace(/[-_]+/g, " ")
              .replace(/\s+/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase());
            return (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "7px 14px",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.01em",
                  background: "var(--dpv-accent, #c59b47)",
                  color: "#1e1d1a",
                  textAlign: "center",
                }}
              >
                <span aria-hidden="true">📍</span>
                <span>Met us at {pretty}</span>
              </div>
            );
          } catch {
            return null;
          }
        })()}

        {/* Top Announcement Ribbon */}
        {config.announcementText && (
          config.announcementUrl ? (
            <a
              href={preview ? undefined : safeBuilderUrl(config.announcementUrl)}
              target={preview ? undefined : "_blank"}
              rel={preview ? undefined : "noreferrer"}
              className="dpv-ribbon"
              onClick={preview ? (e) => e.preventDefault() : undefined}
            >
              {config.announcementText}
            </a>
          ) : (
            <div className="dpv-ribbon">{config.announcementText}</div>
          )
        )}

        {/* Floating Multi-Language Toggle */}
        {config.uiLanguageToggle && (
          <div style={{ display: "flex", justifyContent: "flex-end", padding: "10px 14px 0", position: "relative", zIndex: 25 }}>
            <div className="dpv-lang-toggle" role="group" aria-label="Profile language">
              {PROFILE_UI_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  title={lang.label}
                  className={uiLang === lang.code ? "is-active" : ""}
                  onClick={() => setUiLang(lang.code)}
                >
                  {lang.short}
                </button>
              ))}
            </div>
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
                <img src={cover} alt="Profile cover banner" className="dpv-cover-img" />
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
                {config.googleRating && (
                  config.googleReviewUrl ? (
                    <a
                      href={preview ? undefined : safeBuilderUrl(config.googleReviewUrl)}
                      target={preview ? undefined : "_blank"}
                      rel={preview ? undefined : "noreferrer"}
                      className="dpv-rating-pill"
                      onClick={preview ? (e) => e.preventDefault() : undefined}
                    >
                      <Star size={12} fill="#eab308" color="#eab308" />
                      <strong>{config.googleRating}</strong>
                      <span>on Google{config.googleReviewCount ? ` (${config.googleReviewCount})` : ""}</span>
                    </a>
                  ) : (
                    <span className="dpv-rating-pill">
                      <Star size={12} fill="#eab308" color="#eab308" />
                      <strong>{config.googleRating}</strong>
                      <span>on Google{config.googleReviewCount ? ` (${config.googleReviewCount})` : ""}</span>
                    </span>
                  )
                )}

                {config.voiceGreetingUrl && safeBuilderUrl(config.voiceGreetingUrl) && (
                  <>
                    <audio
                      ref={voiceAudioRef}
                      src={safeBuilderUrl(config.voiceGreetingUrl)}
                      onEnded={() => setPlayingVoice(false)}
                      preload="none"
                    />
                    <button
                      type="button"
                      className={`dpv-voice-pill ${playingVoice ? "is-playing" : ""}`}
                      onClick={handleToggleVoice}
                    >
                      {playingVoice ? <Pause size={12} /> : <Play size={12} />}
                      <span>{playingVoice ? "Playing..." : config.voiceGreetingLabel || "Play intro"}</span>
                      <span className="dpv-voice-bars" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {trustStats.length > 0 && (
            <div className="dpv-trust-stats">
              {trustStats.map((st, idx) => (
                <div key={idx} className="dpv-trust-stat">
                  <strong>{st.value}</strong>
                  <span>{st.label}</span>
                </div>
              ))}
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
                {config.statusBadgeText && (
                  <span className="dpv-status-pill">
                    <span className="dpv-status-dot" />
                    {config.statusBadgeText}
                  </span>
                )}
                {profile.niche && <span className="dpv-role-eyebrow">{profile.niche}</span>}
                <h1 className="dpv-name">
                  {name}
                  {config.showVerified && (
                    <BadgeCheck size={18} className="dpv-verified-tick" aria-label="Verified" />
                  )}
                </h1>
                {config.companyBadge && (
                  <span className="dpv-company-pill">{config.companyBadge}</span>
                )}
                {subtitle && <p className="dpv-subtitle">{subtitle}</p>}
                {config.googleRating && (
                  config.googleReviewUrl ? (
                    <a
                      href={preview ? undefined : safeBuilderUrl(config.googleReviewUrl)}
                      target={preview ? undefined : "_blank"}
                      rel={preview ? undefined : "noreferrer"}
                      className="dpv-rating-pill"
                      onClick={preview ? (e) => e.preventDefault() : undefined}
                    >
                      <Star size={12} fill="#eab308" color="#eab308" />
                      <strong>{config.googleRating}</strong>
                      <span>on Google{config.googleReviewCount ? ` (${config.googleReviewCount})` : ""}</span>
                    </a>
                  ) : (
                    <span className="dpv-rating-pill">
                      <Star size={12} fill="#eab308" color="#eab308" />
                      <strong>{config.googleRating}</strong>
                      <span>on Google{config.googleReviewCount ? ` (${config.googleReviewCount})` : ""}</span>
                    </span>
                  )
                )}

                {config.voiceGreetingUrl && safeBuilderUrl(config.voiceGreetingUrl) && (
                  <>
                    <audio
                      ref={voiceAudioRef}
                      src={safeBuilderUrl(config.voiceGreetingUrl)}
                      onEnded={() => setPlayingVoice(false)}
                      preload="none"
                    />
                    <button
                      type="button"
                      className={`dpv-voice-pill ${playingVoice ? "is-playing" : ""}`}
                      onClick={handleToggleVoice}
                    >
                      {playingVoice ? <Pause size={12} /> : <Play size={12} />}
                      <span>{playingVoice ? "Playing..." : config.voiceGreetingLabel || "Play intro"}</span>
                      <span className="dpv-voice-bars" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {trustStats.length > 0 && (
            <div className="dpv-trust-stats">
              {trustStats.map((st, idx) => (
                <div key={idx} className="dpv-trust-stat">
                  <strong>{st.value}</strong>
                  <span>{st.label}</span>
                </div>
              ))}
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
            {config.showExchangeButton !== false && (
              <button
                type="button"
                className="dpv-cta-secondary dpv-exchange-trigger"
                onClick={() => {
                  setExchangeSent(false);
                  setExchangeOpen(true);
                }}
              >
                <UserPlus size={15} strokeWidth={2.2} />
                <span>Exchange</span>
              </button>
            )}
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
                  className={`dpv-action-row ${action.featured ? "is-featured" : ""}`}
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
              if (block.variant === "button" || block.variant === "sheet") {
                return (
                  <button
                    key={block.id}
                    type="button"
                    className={`dpv-section-btn ${block.variant === "sheet" ? "is-sheet-trigger" : ""}`}
                    onClick={() => {
                      setModalMode(block.variant === "sheet" ? "sheet" : "modal");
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
                false,
                renderCtx
              );
              const inner =
                builtIn ??
                (customBlockRenderer
                  ? customBlockRenderer(block, { preview, inModal: false, onTrack })
                  : null);
              if (!inner) return null;

              if (block.variant === "accordion") {
                const isOpen = Boolean(openAccordions[block.id]);
                return (
                  <section
                    key={block.id}
                    className={`dpv-block dpv-block--${block.type} dpv-variant--accordion ${isOpen ? "is-open" : ""}`}
                  >
                    <button
                      type="button"
                      className="dpv-accordion-head"
                      onClick={() =>
                        setOpenAccordions((prev) => ({ ...prev, [block.id]: !prev[block.id] }))
                      }
                      aria-expanded={isOpen}
                    >
                      <span className="dpv-block-icon">
                        <BlockTypeIcon type={block.type} size={13} />
                      </span>
                      <h2>{block.title}</h2>
                      {count > 0 && <small className="dpv-accordion-count">{count}</small>}
                      <ChevronRight size={15} className="dpv-accordion-arrow" />
                    </button>
                    {isOpen && <div className="dpv-block-body dpv-accordion-body">{inner}</div>}
                  </section>
                );
              }

              return (
                <section
                  key={block.id}
                  className={`dpv-block dpv-block--${block.type} dpv-variant--${block.variant || "card"}`}
                >
                  <header className="dpv-block-head">
                    <span className="dpv-block-icon">
                      <BlockTypeIcon type={block.type} size={13} />
                    </span>
                    <h2>{block.title}</h2>
                  </header>
                  <div className="dpv-block-body">
                    {block.variant === "carousel" ? (
                      <AutoCarouselBody>{inner}</AutoCarouselBody>
                    ) : (
                      inner
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {footerSlot && <div className="dpv-extra">{footerSlot}</div>}

        <footer className="dpv-powered">
          <span>{t("poweredBy")}</span>
          <strong>Blinq</strong>
        </footer>

        {/* Floating Sticky Quick-Action Bar */}
        {config.stickyQuickBar && (
          <nav className="dpv-sticky-bar" aria-label="Quick actions">
            <button type="button" onClick={preview ? (e) => e.preventDefault() : onSaveContact}>
              <Download size={16} />
              <span>Save</span>
            </button>
            {phoneAction && (
              <a
                href={preview ? undefined : getActionHref(phoneAction)}
                onClick={preview ? (e) => e.preventDefault() : () => onTrack?.("cta_click", "sticky_call")}
              >
                <Phone size={16} />
                <span>Call</span>
              </a>
            )}
            {whatsappAction && (
              <a
                href={preview ? undefined : getActionHref(whatsappAction)}
                target={preview ? undefined : "_blank"}
                rel={preview ? undefined : "noreferrer"}
                onClick={preview ? (e) => e.preventDefault() : () => onTrack?.("cta_click", "sticky_wa")}
              >
                <BrandGlyph type="whatsapp" size={16} />
                <span>WhatsApp</span>
              </a>
            )}
            <button type="button" onClick={preview ? (e) => e.preventDefault() : handleShareClick}>
              <Share2 size={16} />
              <span>Share</span>
            </button>
          </nav>
        )}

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
            className={`dpv-modal-backdrop ${modalMode === "sheet" ? "is-sheet" : ""}`}
            style={cssVars}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setModalBlock(null);
            }}
          >
            <section
              className={`dpv-modal ${modalMode === "sheet" ? "is-sheet" : ""}`}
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
                  true,
                  renderCtx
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

      {/* Exchange Contact Bottom Sheet */}
      {exchangeOpen &&
        createPortal(
          <div
            className="dpv-modal-backdrop is-sheet"
            style={cssVars}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setExchangeOpen(false);
            }}
          >
            <section className="dpv-modal is-sheet" role="dialog" aria-modal="true" aria-label="Exchange contact">
              <header className="dpv-modal-head">
                <div className="dpv-modal-title">
                  <h2>Exchange Contact</h2>
                </div>
                <button type="button" aria-label="Close" onClick={() => setExchangeOpen(false)}>
                  <X size={19} />
                </button>
              </header>
              <div className="dpv-modal-body">
                {exchangeSent ? (
                  <div style={{ textAlign: "center", padding: "14px 4px", display: "flex", flexDirection: "column", gap: 8 }}>
                    <CheckCircle2 size={30} color="#16a34a" style={{ margin: "0 auto" }} />
                    <strong>Contact Shared!</strong>
                    <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--dpv-muted)" }}>
                      {name} now has your contact details in their dashboard.
                    </p>
                    <button type="button" className="dpv-cta-primary" style={{ marginTop: 6 }} onClick={() => setExchangeOpen(false)}>
                      Done
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleExchangeSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--dpv-muted)" }}>
                      Share your details back with {name} in one tap.
                    </p>
                    <input
                      type="text"
                      placeholder="Your full name *"
                      required
                      value={exchangeForm.name}
                      onChange={(e) => setExchangeForm((f) => ({ ...f, name: e.target.value }))}
                      className="ifb-input"
                    />
                    <input
                      type="tel"
                      placeholder="Phone / WhatsApp *"
                      value={exchangeForm.phone}
                      onChange={(e) => setExchangeForm((f) => ({ ...f, phone: e.target.value }))}
                      className="ifb-input"
                    />
                    <input
                      type="email"
                      placeholder="Email (optional)"
                      value={exchangeForm.email}
                      onChange={(e) => setExchangeForm((f) => ({ ...f, email: e.target.value }))}
                      className="ifb-input"
                    />
                    <input
                      type="text"
                      placeholder="Company / where we met (optional)"
                      value={exchangeForm.note}
                      onChange={(e) => setExchangeForm((f) => ({ ...f, note: e.target.value }))}
                      className="ifb-input"
                    />
                    <button type="submit" className="dpv-cta-primary" disabled={exchangeSubmitting}>
                      {exchangeSubmitting ? "Sending..." : "Send My Contact"}
                    </button>
                  </form>
                )}
              </div>
            </section>
          </div>,
          document.body
        )}

      {/* Interactive Branded Share & QR Bottom Sheet */}
      {shareOpen &&
        createPortal(
          <div
            className="dpv-modal-backdrop is-sheet"
            style={cssVars}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setShareOpen(false);
            }}
          >
            <section className="dpv-modal is-sheet" role="dialog" aria-modal="true" aria-label="Share profile">
              <header className="dpv-modal-head">
                <div className="dpv-modal-title">
                  <h2>Share {name}</h2>
                </div>
                <button type="button" aria-label="Close" onClick={() => setShareOpen(false)}>
                  <X size={19} />
                </button>
              </header>
              <div className="dpv-modal-body" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center" }}>
                <div className="dpv-desktop-qr-box" style={{ padding: 14 }}>
                  <QRCodeSVG
                    value={currentUrl || "https://blinq.in"}
                    size={164}
                    level="H"
                    fgColor={palette.primary}
                    imageSettings={photo ? { src: photo, height: 34, width: 34, excavate: true } : undefined}
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, width: "100%" }}>
                  <button type="button" className="dpv-cta-primary" onClick={handleCopyShareUrl}>
                    <Copy size={15} /> Copy link
                  </button>
                  <button type="button" className="dpv-cta-secondary" onClick={onSaveContact}>
                    <Download size={15} /> Save vCard
                  </button>
                </div>
                <a
                  className="dpv-cta-secondary"
                  style={{ width: "100%", justifyContent: "center" }}
                  href={`https://wa.me/?text=${encodeURIComponent(`Check out ${name}'s digital card: ${currentUrl}`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={15} /> Share on WhatsApp
                </a>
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
