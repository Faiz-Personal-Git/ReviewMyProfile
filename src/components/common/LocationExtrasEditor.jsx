import { useState } from "react";
import {
  Briefcase,
  Check,
  ExternalLink,
  Map as MapIcon,
  MapPin,
  Navigation,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { confirmAction } from "../../common/notifications.js";
import "./LocationExtrasEditor.css";

const SERVICE_AREA_SUGGESTIONS = [
  "City-wide",
  "Nationwide",
  "Within 5 km",
  "Within 10 km",
  "Within 25 km",
  "Pan-India",
  "Online / Remote",
  "On-site",
  "Worldwide",
];

const BUSINESS_SERVICE_SUGGESTIONS = [
  { title: "Consultation", description: "1-on-1 advisory and planning session." },
  { title: "Home Delivery", description: "Fast doorstep delivery across our area." },
  { title: "Custom Orders", description: "Tailored solutions built to your specs." },
  { title: "Online Support", description: "Remote assistance via call or chat." },
  { title: "Installation", description: "Professional setup and onboarding." },
  { title: "Maintenance", description: "Scheduled servicing and ongoing care." },
  { title: "Bulk / B2B", description: "Special pricing for business orders." },
];

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

function sanitizeSafeMapUrl(raw = "") {
  const input = String(raw || "").trim();
  if (!input) return "";
  try {
    const candidate = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    const url = new URL(candidate);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function isGoogleMapsHost(hostname = "") {
  const h = hostname.toLowerCase();
  return (
    h === "google.com" ||
    h.endsWith(".google.com") ||
    h === "google.co.in" ||
    h.endsWith(".google.co.in") ||
    /^maps\.google\.[a-z.]+$/i.test(h) ||
    /^www\.google\.[a-z.]+$/i.test(h)
  );
}

/**
 * Safely extracts an embeddable Google Maps iframe src from either:
 * - A full `<iframe src="https://www.google.com/maps/embed?..."></iframe>` snippet
 * - A direct `https://www.google.com/maps/embed...` or `?output=embed` URL
 */
function extractGoogleMapsEmbedSrc(raw = "") {
  const input = String(raw || "").trim();
  if (!input) return "";
  let candidate = input;
  const srcMatch = input.match(/src\s*=\s*["']([^"']+)["']/i);
  if (srcMatch?.[1]) candidate = srcMatch[1].trim();
  // Unescape HTML entities commonly present in pasted iframe snippets
  candidate = candidate.replace(/&amp;/g, "&");
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:") return "";
    if (!isGoogleMapsHost(url.hostname)) return "";
    const isEmbedPath =
      url.pathname.includes("/maps/embed") ||
      url.searchParams.get("output") === "embed";
    if (!isEmbedPath) return "";
    return url.href;
  } catch {
    return "";
  }
}

function getHostnameLabel(raw = "") {
  try {
    const href = sanitizeSafeMapUrl(raw);
    if (!href) return "";
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function normalizeAreas(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    const text = (typeof item === "string" ? item : item?.label || item?.name || "").trim();
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text.slice(0, 60));
  }
  return out;
}

/**
 * Multi-tag Service Areas editor with Enter/comma paste & QUICK ADD suggestions.
 */
export function ServiceAreasEditor({
  value = [],
  onChange,
  title = "Service areas",
  subtitle = "Add areas where you serve clients — type and press Enter or paste a comma-separated list.",
  suggestions = SERVICE_AREA_SUGGESTIONS,
}) {
  const [draft, setDraft] = useState("");
  const areas = normalizeAreas(value);

  const addMany = (rawList) => {
    const next = normalizeAreas([...areas, ...rawList]);
    if (next.length !== areas.length) {
      onChange?.(next.slice(0, 30));
    }
  };

  const addFromInput = (text) => {
    const parts = String(text || "")
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length) addMany(parts);
    setDraft("");
  };

  const removeAt = (idx) => {
    onChange?.(areas.filter((_, i) => i !== idx));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (draft.trim()) addFromInput(draft);
    } else if (e.key === "Backspace" && !draft && areas.length > 0) {
      removeAt(areas.length - 1);
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData?.getData("text") || "";
    if (pasted.includes(",") || pasted.includes("\n")) {
      e.preventDefault();
      addFromInput(pasted);
    }
  };

  return (
    <article className="bq-bento flex flex-col gap-4 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
            <MapPin size={18} />
          </span>
          <div>
            <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">{title}</h2>
            <p className="text-[12.5px] text-[#6f6a5f]">{subtitle}</p>
          </div>
        </div>
        <span className="rounded-full border border-[#e6decb] bg-[#f8f3e6] px-3 py-1 text-[11.5px] font-bold text-[#6f6a5f]">
          {areas.length} added
        </span>
      </div>

      {/* Tag input box */}
      <div className="flex min-h-[50px] flex-wrap items-center gap-2 rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3 py-2 transition focus-within:border-[#eab308] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#fde68a]/40">
        {areas.map((area, idx) => (
          <span
            key={area}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e6d18a] bg-[#fef4d1] px-3 py-1 text-[12.5px] font-semibold text-[#5a3e00]"
          >
            <span>{area}</span>
            <button
              type="button"
              aria-label={`Remove ${area}`}
              onClick={() => removeAt(idx)}
              className="flex h-4 w-4 items-center justify-center rounded-full text-[#7c5800] transition hover:bg-[#f2d878] hover:text-[#1e1d1a]"
            >
              <X size={11} strokeWidth={2.5} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={() => {
            if (draft.trim()) addFromInput(draft);
          }}
          placeholder={areas.length ? "Add another area…" : "Type an area & press Enter…"}
          className="min-w-[160px] flex-1 border-0 bg-transparent px-1 py-1 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
        />
      </div>

      <p className="text-[11.5px] text-[#7a7364]">
        Type a value and press <strong>Enter</strong> — or paste a comma-separated list.
      </p>

      {/* Quick Add Suggestions */}
      <div className="flex flex-col gap-2">
        <span className="text-[10.5px] font-bold tracking-[0.09em] text-[#8c8474] uppercase">
          Quick add
        </span>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => {
            const exists = areas.some(
              (a) => a.toLowerCase() === suggestion.toLowerCase()
            );
            return (
              <button
                key={suggestion}
                type="button"
                disabled={exists}
                onClick={() => addMany([suggestion])}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[12px] font-semibold transition ${
                  exists
                    ? "cursor-default border-[#e6decb] bg-[#f4ede0] text-[#9a9282]"
                    : "border-[#e6d18a] bg-[#fef9e7] text-[#6d4c00] hover:border-[#eab308] hover:bg-[#fef0b8]"
                }`}
              >
                {exists ? <Check size={11} /> : <Plus size={11} />}
                {suggestion}
              </button>
            );
          })}
        </div>
      </div>
    </article>
  );
}

/**
 * Embedded Google Map + Map Link + Get Directions editor.
 */
export function MapsAndDirectionsEditor({
  mapUrl = "",
  mapEmbed = "",
  directionsUrl = "",
  onChange,
}) {
  const safeMapHref = sanitizeSafeMapUrl(mapUrl);
  const safeDirHref = sanitizeSafeMapUrl(directionsUrl);
  const embedSrc = extractGoogleMapsEmbedSrc(mapEmbed);
  const hasInvalidEmbed = Boolean(String(mapEmbed || "").trim()) && !embedSrc;

  return (
    <div className="flex flex-col gap-5">
      {/* Embedded Map & Map Link */}
      <article className="bq-bento flex flex-col gap-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#e8f3fe] text-[#1d4ed8]">
              <MapIcon size={18} />
            </span>
            <div>
              <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">
                Map &amp; Embedded Map
              </h2>
              <p className="text-[12.5px] text-[#6f6a5f]">
                Save your Google Maps link and paste the embed iframe code to display an interactive map on your profile.
              </p>
            </div>
          </div>
          {(mapUrl || mapEmbed) && (
            <button
              type="button"
              onClick={() => onChange?.({ mapUrl: "", mapEmbed: "" })}
              className="inline-flex items-center gap-1 rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-2.5 py-1 text-[11.5px] font-semibold text-[#b91c1c] transition hover:bg-[#fbe1e1]"
            >
              <Trash2 size={12} /> Clear map
            </button>
          )}
        </div>

        <label className={labelClass}>
          <span>Map link (Google Maps URL)</span>
          <input
            type="url"
            value={mapUrl || ""}
            onChange={(e) => onChange?.({ mapUrl: e.target.value })}
            placeholder="https://www.google.com/maps/@29.3854,76.9682,15z"
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          <span>Embed map (Google Maps &lt;iframe&gt; or embed URL)</span>
          <textarea
            rows={3}
            value={mapEmbed || ""}
            onChange={(e) => onChange?.({ mapEmbed: e.target.value })}
            placeholder={'Paste Google Maps → Share → Embed a map code here (e.g. <iframe src="https://www.google.com/maps/embed?pb=..."></iframe>)'}
            className={`${inputClass} resize-y font-mono text-[12px]`}
          />
        </label>

        {hasInvalidEmbed && (
          <p className="rounded-xl border border-[#f3d1a2] bg-[#fff7e8] px-3.5 py-2 text-[12px] font-medium text-[#92400e]">
            Please paste a valid Google Maps embed code or URL containing <code>google.com/maps/embed</code> (HTTPS).
          </p>
        )}

        {embedSrc && (
          <div className="overflow-hidden rounded-2xl border border-[#e3dac6] bg-[#f8f3e6]">
            <iframe
              title="Embedded Google Map preview"
              src={embedSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-[220px] w-full border-0"
              allowFullScreen
            />
          </div>
        )}

        {safeMapHref && !embedSrc && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dbeafe] text-[#1d4ed8]">
                <MapIcon size={16} />
              </span>
              <div className="min-w-0">
                <strong className="block truncate text-[13px] font-bold text-[#1e1d1a]">
                  Map
                </strong>
                <span className="block truncate text-[11.5px] text-[#6f6a5f]">
                  {getHostnameLabel(safeMapHref)}
                </span>
              </div>
            </div>
            <a
              href={safeMapHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#e5b821] bg-[#fef4d1] px-3 py-1 text-[11.5px] font-bold text-[#6d4c00] no-underline hover:bg-[#fef0b8]"
            >
              VIEW <ExternalLink size={11} />
            </a>
          </div>
        )}
      </article>

      {/* Get Directions */}
      <article className="bq-bento flex flex-col gap-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dff5e8] text-[#059669]">
              <Navigation size={18} />
            </span>
            <div>
              <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">
                Get directions
              </h2>
              <p className="text-[12.5px] text-[#6f6a5f]">
                Add a direct navigation link so visitors can launch driving directions in one tap.
              </p>
            </div>
          </div>
          {safeMapHref && (
            <button
              type="button"
              onClick={() => onChange?.({ directionsUrl: safeMapHref })}
              className="rounded-xl border border-[#e6d18a] bg-[#fef9e7] px-3 py-1.5 text-[11.5px] font-bold text-[#6d4c00] transition hover:bg-[#fef0b8]"
            >
              Use map link
            </button>
          )}
        </div>

        <label className={labelClass}>
          <span>Directions link (Google Maps URL)</span>
          <input
            type="url"
            value={directionsUrl || ""}
            onChange={(e) => onChange?.({ directionsUrl: e.target.value })}
            placeholder="https://www.google.com/maps/dir/?api=1&destination=..."
            className={inputClass}
          />
        </label>

        {safeDirHref && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dff5e8] text-[#059669]">
                <Navigation size={16} />
              </span>
              <div className="min-w-0">
                <strong className="block truncate text-[13px] font-bold text-[#1e1d1a]">
                  Directions
                </strong>
                <span className="block truncate text-[11.5px] text-[#6f6a5f]">
                  {getHostnameLabel(safeDirHref)}
                </span>
              </div>
            </div>
            <a
              href={safeDirHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#e5b821] bg-[#fef4d1] px-3 py-1 text-[11.5px] font-bold text-[#6d4c00] no-underline hover:bg-[#fef0b8]"
            >
              DRIVE <ExternalLink size={11} />
            </a>
          </div>
        )}
      </article>
    </div>
  );
}

/**
 * Multi-item Services editor with QUICK ADD suggested services (for Business company profile).
 */
export function CompanyServicesEditor({ items = [], onChange }) {
  const list = Array.isArray(items) ? items : [];

  const addService = (seed = { title: "", description: "", bookingUrl: "" }) => {
    onChange?.([...list, { title: "", description: "", bookingUrl: "", ...seed }]);
  };

  const updateService = (index, field, value) => {
    onChange?.(
      list.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const removeService = async (index) => {
    const ok = await confirmAction({
      title: "Remove this service?",
      message: "This service will be removed from your company profile draft.",
      confirmLabel: "Remove service",
      tone: "danger",
    });
    if (ok) {
      onChange?.(list.filter((_, i) => i !== index));
    }
  };

  return (
    <article className="bq-bento flex flex-col gap-4 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f2edfe] text-[#7c3aed]">
            <Briefcase size={18} />
          </span>
          <div>
            <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">Services</h2>
            <p className="text-[12.5px] text-[#6f6a5f]">
              Add multiple services you offer, or tap a suggestion below to add quickly.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => addService()}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#e5b821] bg-gradient-to-b from-[#fde047] to-[#eab308] px-3.5 py-2 text-[12.5px] font-bold text-[#1e1d1a] transition hover:brightness-95"
        >
          <Plus size={14} /> Add service
        </button>
      </div>

      {/* Quick Add Suggestions */}
      <div className="flex flex-col gap-2">
        <span className="text-[10.5px] font-bold tracking-[0.09em] text-[#8c8474] uppercase">
          Suggested services
        </span>
        <div className="flex flex-wrap gap-2">
          {BUSINESS_SERVICE_SUGGESTIONS.map((s) => {
            const exists = list.some(
              (item) =>
                String(item?.title || item?.name || "").toLowerCase() ===
                s.title.toLowerCase()
            );
            return (
              <button
                key={s.title}
                type="button"
                disabled={exists}
                onClick={() => addService(s)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[12px] font-semibold transition ${
                  exists
                    ? "cursor-default border-[#e6decb] bg-[#f4ede0] text-[#9a9282]"
                    : "border-[#e6d18a] bg-[#fef9e7] text-[#6d4c00] hover:border-[#eab308] hover:bg-[#fef0b8]"
                }`}
              >
                {exists ? <Check size={11} /> : <Plus size={11} />}
                {s.title}
              </button>
            );
          })}
        </div>
      </div>

      {list.length > 0 ? (
        <div className="flex flex-col gap-3">
          {list.map((item, index) => (
            <div
              key={item._id || index}
              className="flex flex-col gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="truncate text-[13.5px] font-bold text-[#1e1d1a]">
                  {item.title || item.name || `Service ${index + 1}`}
                </strong>
                <button
                  type="button"
                  onClick={() => removeService(index)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-2.5 py-1 text-[11.5px] font-semibold text-[#b91c1c] transition hover:bg-[#fbe1e1]"
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className={labelClass}>
                  <span>Service title</span>
                  <input
                    type="text"
                    value={item.title || item.name || ""}
                    onChange={(e) => updateService(index, "title", e.target.value)}
                    placeholder="e.g. Consultation"
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  <span>Booking / inquiry link (optional)</span>
                  <input
                    type="url"
                    value={item.bookingUrl || ""}
                    onChange={(e) => updateService(index, "bookingUrl", e.target.value)}
                    placeholder="https://…"
                    className={inputClass}
                  />
                </label>
                <label className={`${labelClass} md:col-span-2`}>
                  <span>Description</span>
                  <textarea
                    rows={2}
                    value={item.description || ""}
                    onChange={(e) => updateService(index, "description", e.target.value)}
                    placeholder="Briefly describe what's included…"
                    className={`${inputClass} resize-y`}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-4 py-6 text-center text-[13px] text-[#6f6a5f]">
          No services added yet. Pick a suggested service above or click &ldquo;Add service&rdquo;.
        </div>
      )}
    </article>
  );
}

/**
 * Shared public-profile renderer for Service Areas, Embedded Google Map, Map link, and Get Directions.
 */
export function LocationExtrasDisplay({
  serviceAreas = [],
  mapUrl = "",
  mapEmbed = "",
  directionsUrl = "",
  onTrack,
}) {
  const areas = normalizeAreas(serviceAreas);
  const safeMapHref = sanitizeSafeMapUrl(mapUrl);
  const safeDirHref = sanitizeSafeMapUrl(directionsUrl);
  const embedSrc = extractGoogleMapsEmbedSrc(mapEmbed);

  if (!areas.length && !safeMapHref && !embedSrc && !safeDirHref) return null;

  return (
    <section className="pdp-section pdp-loc-extras">
      {areas.length > 0 && (
        <div className="pdp-loc-card">
          <div className="pdp-loc-head">
            <MapPin size={15} />
            <h3>Service areas</h3>
          </div>
          <div className="pdp-loc-chips">
            {areas.map((area) => (
              <span key={area} className="pdp-loc-chip">
                <MapPin size={12} />
                {area}
              </span>
            ))}
          </div>
        </div>
      )}

      {embedSrc && (
        <div className="pdp-loc-map-frame">
          <iframe
            title="Location map"
            src={embedSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      )}

      {(safeMapHref || safeDirHref) && (
        <div className="pdp-loc-actions">
          {safeMapHref && (
            <a
              href={safeMapHref}
              target="_blank"
              rel="noreferrer"
              className="pdp-loc-action-row"
              onClick={() => onTrack?.("link_click", "map_link")}
            >
              <span className="pdp-loc-action-icon is-map">
                <MapIcon size={18} />
              </span>
              <span className="pdp-loc-action-copy">
                <strong>Map</strong>
                <small>{getHostnameLabel(safeMapHref)}</small>
              </span>
              <span className="pdp-loc-action-btn">
                VIEW <ExternalLink size={11} />
              </span>
            </a>
          )}

          {safeDirHref && (
            <a
              href={safeDirHref}
              target="_blank"
              rel="noreferrer"
              className="pdp-loc-action-row"
              onClick={() => onTrack?.("link_click", "get_directions")}
            >
              <span className="pdp-loc-action-icon is-dir">
                <Navigation size={18} />
              </span>
              <span className="pdp-loc-action-copy">
                <strong>Directions</strong>
                <small>{getHostnameLabel(safeDirHref)}</small>
              </span>
              <span className="pdp-loc-action-btn">
                DRIVE <ExternalLink size={11} />
              </span>
            </a>
          )}
        </div>
      )}
    </section>
  );
}
