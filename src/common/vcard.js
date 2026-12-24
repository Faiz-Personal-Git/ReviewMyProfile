import { apiAssetUrl } from "../api/client.js";
import { toInternationalPhone } from "./phoneCountries.js";
import {
  ACTION_TYPES,
  getActionHref,
  safeBuilderUrl,
} from "../components/profile-builder/builderSchema.js";

/**
 * RFC 2426 (vCard 3.0) safe text escaping for BOTH Android Contacts & iOS Contacts.
 */
function esc(value = "") {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/**
 * Fold lines longer than 75 chars per RFC 2426 (keeps iOS & Android parsers rock solid).
 */
function foldLine(line = "") {
  if (line.length <= 74) return line;
  const parts = [];
  let cursor = line;
  while (cursor.length > 74) {
    parts.push(cursor.slice(0, 74));
    cursor = ` ${cursor.slice(74)}`;
  }
  if (cursor) parts.push(cursor);
  return parts.join("\r\n");
}

function splitName(fullName = "") {
  const clean = String(fullName || "").trim();
  if (!clean) return { first: "Contact", last: "" };
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return { first: parts[0], last: "" };
  return {
    first: parts.slice(0, -1).join(" "),
    last: parts[parts.length - 1],
  };
}

function normalizePhone(raw, countryCode = "") {
  const str = String(raw || "").trim();
  if (!str) return "";
  if (countryCode) {
    return toInternationalPhone(str, countryCode).replace(/[^\d+]/g, "");
  }
  const cleaned = str.replace(/[^\d+]/g, "");
  return cleaned;
}

/**
 * Attempts to embed a crisp 240x240 JPEG avatar into the vCard as base64.
 * Fails silently if remote image blocks CORS so contact saving NEVER breaks.
 */
async function loadPhotoBase64(photoPath) {
  if (!photoPath) return null;
  try {
    const url = apiAssetUrl(photoPath);
    if (!url) return null;

    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      const timer = window.setTimeout(() => reject(new Error("timeout")), 2800);
      el.onload = () => {
        window.clearTimeout(timer);
        resolve(el);
      };
      el.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error("img error"));
      };
      el.src = url;
    });

    const size = 240;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const scale = Math.max(size / (img.naturalWidth || 1), size / (img.naturalHeight || 1));
    const drawW = (img.naturalWidth || size) * scale;
    const drawH = (img.naturalHeight || size) * scale;
    ctx.drawImage(img, (size - drawW) / 2, (size - drawH) / 2, drawW, drawH);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
    const base64 = dataUrl.split(",")[1];
    return base64 || null;
  } catch {
    return null;
  }
}

/**
 * Builds a complete, cross-platform vCard 3.0 (.vcf) containing almost ALL user info
 * (Name, Org, Title, Phones, WhatsApp, Emails, Website, Address, Bio/Notes,
 * Languages, Social Profiles, Live Profile URL, and embedded Avatar Photo)
 * and reliably triggers native "Add to Contacts" on BOTH Android & iOS.
 */
export async function downloadRichVcard({
  data = {},
  company = null,
  profileUrl = "",
  fallbackName = "Contact",
}) {
  const fullName = String(data.displayName || company?.companyName || fallbackName).trim();
  const { first, last } = splitName(fullName);
  const org = String(company?.companyName || data.companyName || "").trim();
  const title = String(
    data.designation || data.headline || data.niche || company?.tagline || ""
  ).trim();

  // Deduplicated collections
  const phoneSeen = new Set();
  const phones = [];
  const addPhone = (raw, countryCode = "", type = "CELL") => {
    const num = normalizePhone(raw, countryCode);
    const key = num.replace(/\D/g, "");
    if (!key || key.length < 6 || phoneSeen.has(key)) return;
    phoneSeen.add(key);
    phones.push({ num, type });
  };

  const emailSeen = new Set();
  const emails = [];
  const addEmail = (raw, type = "INTERNET,WORK") => {
    const addr = String(raw || "").trim();
    const key = addr.toLowerCase();
    if (!addr.includes("@") || emailSeen.has(key)) return;
    emailSeen.add(key);
    emails.push({ addr, type });
  };

  const urlSeen = new Set();
  const urls = [];
  const socialProfiles = [];
  const addUrl = (label, rawUrl, socialType = "") => {
    const href = safeBuilderUrl(rawUrl);
    if (!href) return;
    const key = href.toLowerCase().replace(/\/$/, "");
    if (urlSeen.has(key)) return;
    urlSeen.add(key);
    urls.push({ label: label || "Link", href });
    if (socialType) {
      socialProfiles.push({ type: socialType, href });
    }
  };

  // Core contact fields
  addPhone(data.contactPhone, data.contactPhoneCountryCode, "CELL,VOICE");
  addPhone(company?.contact?.phone, company?.contact?.phoneCountryCode, "WORK,VOICE");
  addPhone(data.whatsapp || data.whatsAppPhone, data.whatsappCountryCode, "CELL");

  addEmail(data.collaborationEmail, "INTERNET,WORK");
  addEmail(data.contactEmail, "INTERNET,HOME");
  addEmail(company?.contact?.email, "INTERNET,WORK");

  if (profileUrl) addUrl("Blinq Profile", profileUrl);
  addUrl("Website", data.website || company?.contact?.website);
  addUrl("Booking", data.bookingUrl || company?.bookingUrl);
  addUrl("Apple Music", data.appleMusicUrl);

  // Pull EVERYTHING from Dynamic Builder actions (if configured)
  const actions = Array.isArray(data.builderConfig?.actions)
    ? data.builderConfig.actions
    : [];
  actions.forEach((act) => {
    if (!act?.value || act.visible === false) return;
    const label = act.label || ACTION_TYPES[act.type]?.label || "Link";
    if (act.type === "phone") {
      addPhone(act.value, "", "CELL,VOICE");
    } else if (act.type === "whatsapp") {
      addPhone(act.value, "", "CELL");
      addUrl("WhatsApp", getActionHref(act), "whatsapp");
    } else if (act.type === "email") {
      addEmail(act.value, "INTERNET,WORK");
    } else {
      const href = getActionHref(act);
      if (href) addUrl(label, href, act.type !== "custom" && act.type !== "website" ? act.type : "");
    }
  });

  // Legacy socialLinks & customLinks fallback
  const legacySocial = [
    ...(Array.isArray(data.socialLinks) ? data.socialLinks : []),
    ...(Array.isArray(company?.socialLinks) ? company.socialLinks : []),
  ];
  legacySocial.forEach((item) => {
    if (item?.url) addUrl(item.platform || "Social", item.url, String(item.platform || "").toLowerCase());
  });

  const legacyCustom = [
    ...(Array.isArray(data.customLinks) ? data.customLinks : []),
    ...(Array.isArray(company?.customLinks) ? company.customLinks : []),
  ];
  legacyCustom.forEach((item) => {
    if (item?.url) addUrl(item.label || "Link", item.url);
  });

  if (data.creatorHandle) {
    const plat = data.creatorPlatform || "Instagram";
    const href = getActionHref({
      type: plat.toLowerCase().includes("you") ? "youtube" : plat.toLowerCase().includes("link") ? "linkedin" : "instagram",
      value: data.creatorHandle,
    });
    if (href) addUrl(plat, href, plat.toLowerCase());
  }

  // Address / Location
  const rawLoc = company?.location || data.location;
  let adrLine = "";
  if (typeof rawLoc === "string" && rawLoc.trim()) {
    adrLine = `ADR;TYPE=WORK:;;${esc(rawLoc.trim())};;;;`;
  } else if (rawLoc && typeof rawLoc === "object") {
    const street = rawLoc.address || "";
    const city = rawLoc.city || "";
    const state = rawLoc.state || "";
    const postal = rawLoc.postalCode || rawLoc.pincode || rawLoc.zip || "";
    const country = rawLoc.country || "";
    if ([street, city, state, postal, country].some(Boolean)) {
      adrLine = `ADR;TYPE=WORK:;;${esc(street)};${esc(city)};${esc(state)};${esc(postal)};${esc(country)}`;
    }
  }

  // Rich Notes section (Bio, Audience, Languages, About)
  const noteParts = [];
  const bio = String(data.bio || data.about || company?.about || company?.description || "").trim();
  if (bio) noteParts.push(bio);
  if (data.niche) noteParts.push(`Niche: ${data.niche}`);
  if (data.audience) noteParts.push(`Audience: ${data.audience}`);

  const rawLangs = Array.isArray(data.languages) ? data.languages : [];
  const langs = rawLangs
    .map((item) => (typeof item === "string" ? item : item?.language || ""))
    .filter(Boolean);
  if (langs.length) noteParts.push(`Languages: ${langs.join(", ")}`);

  const services = Array.isArray(company?.services) ? company.services : [];
  if (services.length) {
    const names = services.map((s) => s?.name || s?.title).filter(Boolean).slice(0, 6);
    if (names.length) noteParts.push(`Services: ${names.join(", ")}`);
  }

  if (profileUrl) noteParts.push(`Digital Card: ${profileUrl}`);
  const noteText = noteParts.join("\n\n");

  // Optional embedded photo (base64 JPEG)
  const photoBase64 = await loadPhotoBase64(data.profilePhoto || company?.logo || "");

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN;CHARSET=UTF-8:${esc(fullName)}`,
    `N;CHARSET=UTF-8:${esc(last)};${esc(first)};;;`,
    ...(org ? [`ORG;CHARSET=UTF-8:${esc(org)}`] : []),
    ...(title ? [`TITLE;CHARSET=UTF-8:${esc(title)}`] : []),
    ...phones.map((p, idx) =>
      idx === 0
        ? `TEL;TYPE=${p.type},PREF:${p.num}`
        : `TEL;TYPE=${p.type}:${p.num}`
    ),
    ...emails.map((e, idx) =>
      idx === 0
        ? `EMAIL;TYPE=${e.type},PREF:${esc(e.addr)}`
        : `EMAIL;TYPE=${e.type}:${esc(e.addr)}`
    ),
    ...(adrLine ? [adrLine] : []),
    // iOS & Android both display itemN.URL + X-ABLabel cleanly with custom labels!
    ...urls.flatMap((u, idx) => [
      `item${idx + 1}.URL:${u.href}`,
      `item${idx + 1}.X-ABLabel:${esc(u.label)}`,
    ]),
    ...socialProfiles.map((sp) => `X-SOCIALPROFILE;TYPE=${sp.type}:${sp.href}`),
    ...(noteText ? [`NOTE;CHARSET=UTF-8:${esc(noteText)}`] : []),
    ...(photoBase64 ? [`PHOTO;ENCODING=b;TYPE=JPEG:${photoBase64}`] : []),
    `REV:${new Date().toISOString()}`,
    "END:VCARD",
  ];

  const vcfContent = lines.map(foldLine).join("\r\n") + "\r\n";
  const fileName = `${fullName.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "blinq-contact"}.vcf`;

  const blob = new Blob([vcfContent], { type: "text/vcard;charset=utf-8" });
  const blobUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fileName;
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Critical fix for iOS Safari & Android Chrome:
  // Delay revokeObjectURL so the OS Contacts importer finishes reading the blob!
  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 5000);

  return true;
}
