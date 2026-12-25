// Full theme palettes (transform gradients, bars, borders, tints, icons & buttons — not just text)
export const SIGNATURE_THEMES = [
  {
    id: "royal-blue",
    label: "Corporate Blue",
    primary: "#0066d6",
    dark: "#002d6b",
    mid: "#0050b3",
    light: "#eaf3ff",
    tint: "#f3f8ff",
    border: "#cfe2fb",
    onDark: "#ffffff",
  },
  {
    id: "blinq-gold",
    label: "Blinq Gold",
    primary: "#d97706",
    dark: "#3b2304",
    mid: "#b45309",
    light: "#fef3c7",
    tint: "#fffbeb",
    border: "#f5dea0",
    onDark: "#ffffff",
  },
  {
    id: "obsidian",
    label: "Executive Dark",
    primary: "#334155",
    dark: "#0f172a",
    mid: "#1e293b",
    light: "#e2e8f0",
    tint: "#f8fafc",
    border: "#cbd5e1",
    onDark: "#ffffff",
  },
  {
    id: "emerald",
    label: "Emerald",
    primary: "#059669",
    dark: "#064e3b",
    mid: "#047857",
    light: "#d1fae5",
    tint: "#ecfdf5",
    border: "#a7f3d0",
    onDark: "#ffffff",
  },
  {
    id: "crimson",
    label: "Crimson",
    primary: "#dc2626",
    dark: "#7f1d1d",
    mid: "#b91c1c",
    light: "#fee2e2",
    tint: "#fef2f2",
    border: "#fecaca",
    onDark: "#ffffff",
  },
  {
    id: "royal-purple",
    label: "Royal Violet",
    primary: "#7c3aed",
    dark: "#3b0764",
    mid: "#6d28d9",
    light: "#ede9fe",
    tint: "#f5f3ff",
    border: "#ddd6fe",
    onDark: "#ffffff",
  },
  {
    id: "teal",
    label: "Ocean Teal",
    primary: "#0d9488",
    dark: "#134e4a",
    mid: "#0f766e",
    light: "#ccfbf1",
    tint: "#f0fdfa",
    border: "#99f6e4",
    onDark: "#ffffff",
  },
];

function hexToRgb(hex) {
  const clean = String(hex || "").replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(clean)) return { r: 0, g: 102, b: 214 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r, g, b) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("")}`;
}

function mix(hex, targetHex, ratio) {
  const a = hexToRgb(hex);
  const b = hexToRgb(targetHex);
  return rgbToHex(
    a.r + (b.r - a.r) * ratio,
    a.g + (b.g - a.g) * ratio,
    a.b + (b.b - a.b) * ratio
  );
}

export function buildThemePalette(themeId, customHex = "") {
  if (themeId === "custom" && /^#[0-9a-f]{6}$/i.test(customHex)) {
    return {
      id: "custom",
      label: "Custom",
      primary: customHex,
      dark: mix(customHex, "#070b14", 0.58),
      mid: mix(customHex, "#070b14", 0.25),
      light: mix(customHex, "#ffffff", 0.84),
      tint: mix(customHex, "#ffffff", 0.92),
      border: mix(customHex, "#ffffff", 0.72),
      onDark: "#ffffff",
    };
  }
  return SIGNATURE_THEMES.find((t) => t.id === themeId) || SIGNATURE_THEMES[0];
}

export const SIGNATURE_TEMPLATES = [
  {
    id: "classic_corporate",
    name: "Classic Corporate",
    subtitle: "Clean, formal and easy to read",
    badge: "Popular",
  },
  {
    id: "vertical_brand_bar",
    name: "Vertical Brand Bar",
    subtitle: "Modern look with a branded gradient side bar",
    badge: "Branded",
  },
  {
    id: "executive",
    name: "Executive Signature",
    subtitle: "Minimal and premium with full-width contact bar",
    badge: "Executive",
  },
  {
    id: "corporate_card",
    name: "Corporate Card Style",
    subtitle: "Looks like a sleek digital business card",
    badge: "Teams",
  },
  {
    id: "profile_company",
    name: "Profile + Company Details",
    subtitle: "Profile photo with corner logo badge & brand panel",
    badge: "Identity",
  },
  {
    id: "modern_tech",
    name: "Modern Tech Signature",
    subtitle: "Ring avatar, geometric accents & diagonal stripe",
    badge: "Modern",
  },
  {
    id: "digital_card_qr",
    name: "Signature + Digital Business Card",
    subtitle: "Connect beyond the email with scannable QR code",
    badge: "NFC + QR",
  },
  {
    id: "cover_banner",
    name: "Cover Banner Showcase",
    subtitle: "Features your cover image & overlapping avatar",
    badge: "Cover",
  },
];

export const SIGNATURE_FONTS = [
  {
    id: "plus-jakarta",
    label: "Plus Jakarta Sans",
    hint: "Modern Executive",
    stack: "'Plus Jakarta Sans','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif",
    preview: "'Plus Jakarta Sans', sans-serif",
  },
  {
    id: "poppins",
    label: "Poppins",
    hint: "Bold & Geometric",
    stack: "'Poppins',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif",
    preview: "'Poppins', sans-serif",
  },
  {
    id: "dm-sans",
    label: "DM Sans",
    hint: "Clean & Minimal",
    stack: "'DM Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif",
    preview: "'DM Sans', sans-serif",
  },
  {
    id: "montserrat",
    label: "Montserrat",
    hint: "Corporate Sharp",
    stack: "'Montserrat',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif",
    preview: "'Montserrat', sans-serif",
  },
  {
    id: "playfair",
    label: "Playfair Display",
    hint: "Luxury Editorial",
    stack: "'Playfair Display',Georgia,'Times New Roman',serif",
    preview: "'Playfair Display', Georgia, serif",
  },
];

export function getSignatureFontStack(fontId = "plus-jakarta") {
  return (
    SIGNATURE_FONTS.find((font) => font.id === fontId)?.stack ||
    SIGNATURE_FONTS[0].stack
  );
}

export const DEFAULT_SIGNATURE_CONFIG = {
  themeId: "royal-blue",
  customColor: "#0066d6",
  fontId: "plus-jakarta",
  showName: true,
  showTitle: true,
  showCompany: true,
  showTagline: true,
  showPhone: true,
  showEmail: true,
  showWebsite: true,
  showAddress: false,
  showPhoto: true,
  showLogo: true,
  showCover: true,
  showSocials: true,
  showQr: true,
  showBranding: true,
  photoShape: "rounded", // rounded | circle | square
  taglineText: "Technology • Innovation • Digital Identity",
};

function esc(value = "") {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeHref(url = "", type = "url") {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (type === "email") return `mailto:${raw.replace(/^mailto:/i, "")}`;
  if (type === "tel") {
    const clean = raw.replace(/[^\d+]/g, "");
    return clean ? `tel:${clean}` : "";
  }
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw.replace(/^\/+/, "")}`;
}

function prettyUrl(url = "") {
  return String(url || "")
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

function photoRadius(shape, fallback = "12px") {
  if (shape === "circle") return "50%";
  if (shape === "square") return "6px";
  return fallback;
}

// ===== Real crisp SVG Contact Icons (NO "P / E / W / A" letters!) =====
function contactSvg(kind, color = "#0066d6") {
  if (kind === "phone") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="${color}" style="display:block;vertical-align:middle;"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2Z"/></svg>`;
  }
  if (kind === "email") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="${color}" style="display:block;vertical-align:middle;"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z"/></svg>`;
  }
  if (kind === "web") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;vertical-align:middle;"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5a14.5 14.5 0 0 1 0 19"/><path d="M12 2.5a14.5 14.5 0 0 0 0 19"/></svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="${color}" style="display:block;vertical-align:middle;"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>`;
}

// ===== Real Authentic Social Media Icons (Exact Brand Marks!) =====
function socialIconSvg(platform = "", size = 24) {
  const key = String(platform || "").toLowerCase();
  if (key.includes("linkedin")) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><rect width="24" height="24" rx="5" fill="#0A66C2"/><path fill="#fff" d="M7.6 9.5H5V19h2.6V9.5ZM6.3 5a1.55 1.55 0 1 0 0 3.1A1.55 1.55 0 0 0 6.3 5ZM19 13.5c0-2.6-1.4-4.1-3.6-4.1-1.6 0-2.4.9-2.8 1.6V9.5H10V19h2.6v-4.9c0-1.3.5-2.1 1.7-2.1 1 0 1.6.7 1.6 2.1V19H19v-5.5Z"/></svg>`;
  }
  if (key.includes("instagram")) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><defs><linearGradient id="igG" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#feda75"/><stop offset="28%" stop-color="#fa7e1e"/><stop offset="55%" stop-color="#d62976"/><stop offset="82%" stop-color="#962fbf"/><stop offset="100%" stop-color="#4f5bd5"/></linearGradient></defs><rect width="24" height="24" rx="6" fill="url(#igG)"/><rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.2" cy="7.8" r="1" fill="#fff"/></svg>`;
  }
  if (key.includes("facebook")) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><rect width="24" height="24" rx="5" fill="#1877F2"/><path fill="#fff" d="M15.4 13.1 15.9 10h-2.9V8c0-.85.42-1.68 1.76-1.68H16V3.68s-1.23-.21-2.4-.21c-2.46 0-4.06 1.49-4.06 4.18V10H6.8v3.1h2.74V20.6a10.9 10.9 0 0 0 3.46 0V13.1h2.4Z"/></svg>`;
  }
  if (key === "x" || key.includes("twitter")) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><rect width="24" height="24" rx="5" fill="#111111"/><path fill="#fff" d="M16.95 5.5h2.3l-5.02 5.74L20.1 19h-4.63l-3.63-4.74L7.7 19H5.4l5.36-6.13L5.1 5.5h4.75l3.28 4.33 3.82-4.33Zm-.81 12.14h1.27L9.14 6.79H7.78l8.36 10.85Z"/></svg>`;
  }
  if (key.includes("youtube")) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><rect width="24" height="24" rx="5" fill="#FF0000"/><path fill="#fff" d="M10 8.5v7l6-3.5-6-3.5Z"/></svg>`;
  }
  if (key.includes("whatsapp")) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><rect width="24" height="24" rx="5" fill="#25D366"/><path fill="#fff" d="M12 4.6a7.4 7.4 0 0 0-6.36 11.17L4.5 19.5l3.84-1.1A7.4 7.4 0 1 0 12 4.6Zm4.26 10.45c-.18.5-1.05.97-1.45 1.02-.37.05-.83.07-1.34-.09-.31-.1-.7-.23-1.2-.45-2.12-.91-3.5-3.05-3.61-3.2-.1-.14-.86-1.14-.86-2.18 0-1.04.54-1.55.73-1.76.2-.21.42-.26.56-.26h.4c.13 0 .3-.05.47.36.18.43.6 1.48.66 1.59.05.1.09.23.02.37-.07.14-.1.23-.21.35l-.32.37c-.1.1-.22.22-.1.44.13.21.56.93 1.21 1.51.83.74 1.54.97 1.75 1.08.21.1.34.09.46-.05.12-.14.52-.6.66-.81.14-.21.28-.17.47-.1.19.07 1.21.57 1.42.67.21.1.35.16.4.25.05.09.05.5-.13 1Z"/></svg>`;
  }
  if (key.includes("github")) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><rect width="24" height="24" rx="5" fill="#1F2328"/><path fill="#fff" d="M12 5a7 7 0 0 0-2.21 13.64c.35.06.48-.15.48-.34v-1.2c-1.95.42-2.36-.94-2.36-.94-.32-.81-.78-1.03-.78-1.03-.64-.43.05-.42.05-.42.7.05 1.07.72 1.07.72.63 1.07 1.64.76 2.04.58.06-.45.24-.76.44-.94-1.56-.18-3.2-.78-3.2-3.47 0-.77.27-1.4.72-1.89-.07-.18-.31-.89.07-1.86 0 0 .59-.19 1.93.72a6.7 6.7 0 0 1 3.52 0c1.34-.91 1.93-.72 1.93-.72.38.97.14 1.68.07 1.86.45.49.72 1.12.72 1.89 0 2.7-1.64 3.29-3.21 3.46.25.22.48.64.48 1.3v1.92c0 .19.13.41.48.34A7 7 0 0 0 12 5Z"/></svg>`;
  }
  if (key.includes("pinterest")) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><rect width="24" height="24" rx="5" fill="#E60023"/><path fill="#fff" d="M12.2 5.5C8.5 5.5 6.6 8 6.6 10.6c0 1.3.7 2.8 1.8 3.3.2.1.3 0 .3-.2l.3-1.2c0-.1 0-.2-.1-.3-.4-.4-.7-1.1-.7-1.8 0-1.8 1.4-3.5 3.7-3.5 2 0 3.3 1.3 3.3 3.2 0 2.1-1.1 3.6-2.5 3.6-.8 0-1.4-.6-1.2-1.4.2-1 .7-2 .7-2.7 0-.6-.3-1.1-1-1.1-.8 0-1.5.8-1.5 1.9 0 .7.2 1.2.2 1.2l-.9 3.8c-.2 1-.1 2.2 0 2.4 0 .1.2.1.2 0 .1-.1 1.2-1.5 1.5-2.7.1-.4.6-2.2.6-2.2.3.6 1.2 1.1 2.1 1.1 2.7 0 4.6-2.4 4.6-5.5 0-2.9-2.4-5.1-5.8-5.1Z"/></svg>`;
  }
  if (key.includes("spotify")) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><rect width="24" height="24" rx="5" fill="#1DB954"/><path fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" d="M6.8 9.2c3.5-1 7.3-.7 10.4.9M7.6 12.6c2.9-.8 6-.5 8.5.8M8.5 15.8c2.2-.6 4.5-.4 6.5.6"/></svg>`;
  }
  if (key.includes("threads")) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><rect width="24" height="24" rx="5" fill="#111111"/><text x="12" y="16.5" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="14" font-weight="700">@</text></svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;"><rect width="24" height="24" rx="5" fill="#334155"/><circle cx="12" cy="12" r="6" fill="none" stroke="#fff" stroke-width="1.6"/><path stroke="#fff" stroke-width="1.4" fill="none" d="M6 12h12M12 6a9 9 0 0 1 0 12M12 6a9 9 0 0 0 0 12"/></svg>`;
}

function buildSocialsHtml(socials = [], size = 24, gap = 7) {
  const valid = (Array.isArray(socials) ? socials : []).filter((s) => s?.url);
  if (!valid.length) return "";
  const cells = valid.slice(0, 6).map((item) => {
    const href = safeHref(item.url);
    const label = String(item.platform || item.type || "Social");
    return `<td style="padding-right:${gap}px;vertical-align:middle;">
      <a href="${esc(href)}" target="_blank" rel="noopener noreferrer" title="${esc(label)}" style="display:inline-block;text-decoration:none;line-height:0;">
        ${socialIconSvg(label, size)}
      </a>
    </td>`;
  });
  return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin-top:8px;"><tr>${cells.join("")}</tr></table>`;
}

function contactRowHtml(kind, text, href, accent, textColor = "#334155", fontSize = "12px") {
  return `<tr>
    <td style="padding:2.5px 7px 2.5px 0;vertical-align:middle;width:16px;">${contactSvg(kind, accent)}</td>
    <td style="padding:2.5px 0;vertical-align:middle;font-family:'Segoe UI',Arial,Helvetica,sans-serif;font-size:${fontSize};color:${textColor};line-height:1.35;">
      ${
        href
          ? `<a href="${esc(href)}" target="${kind === "web" ? "_blank" : "_self"}" rel="noopener noreferrer" style="color:${textColor};text-decoration:none;font-weight:${kind === "web" ? "600" : "500"};">${esc(text)}</a>`
          : `<span>${esc(text)}</span>`
      }
    </td>
  </tr>`;
}

function buildContactsTable(f, accent, textColor = "#334155", fontSize = "12px") {
  const rows = [];
  if (f.phone) rows.push(contactRowHtml("phone", f.phone, safeHref(f.phone, "tel"), accent, textColor, fontSize));
  if (f.email) rows.push(contactRowHtml("email", f.email, safeHref(f.email, "email"), accent, textColor, fontSize));
  if (f.website) rows.push(contactRowHtml("web", prettyUrl(f.website), safeHref(f.website), accent, textColor, fontSize));
  if (f.address) rows.push(contactRowHtml("address", f.address, "", accent, "#64748b", "11.5px"));
  return rows.length
    ? `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">${rows.join("")}</table>`
    : "";
}

function buildInlineContactsBar(f, accent) {
  const items = [];
  if (f.phone) {
    items.push(
      `<td style="vertical-align:middle;padding-right:5px;">${contactSvg("phone", accent)}</td><td style="vertical-align:middle;padding-right:14px;font-family:'Segoe UI',Arial,sans-serif;font-size:11.5px;color:#334155;white-space:nowrap;"><a href="${esc(safeHref(f.phone, "tel"))}" style="color:#334155;text-decoration:none;">${esc(f.phone)}</a></td>`
    );
  }
  if (f.email) {
    items.push(
      `<td style="vertical-align:middle;padding-right:5px;">${contactSvg("email", accent)}</td><td style="vertical-align:middle;padding-right:14px;font-family:'Segoe UI',Arial,sans-serif;font-size:11.5px;color:#334155;white-space:nowrap;"><a href="${esc(safeHref(f.email, "email"))}" style="color:#334155;text-decoration:none;">${esc(f.email)}</a></td>`
    );
  }
  if (f.website) {
    items.push(
      `<td style="vertical-align:middle;padding-right:5px;">${contactSvg("web", accent)}</td><td style="vertical-align:middle;font-family:'Segoe UI',Arial,sans-serif;font-size:11.5px;color:${accent};font-weight:600;white-space:nowrap;"><a href="${esc(safeHref(f.website))}" target="_blank" rel="noopener noreferrer" style="color:${accent};text-decoration:none;">${esc(prettyUrl(f.website))}</a></td>`
    );
  }
  return items.length
    ? `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr>${items.join("")}</tr></table>`
    : "";
}

function companyLogoHtml(f, theme, { onDark = false, height = 28, align = "left" } = {}) {
  if (!f.showLogo) return "";
  if (f.logoUrl) {
    return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${align === "center" ? "margin:0 auto;" : ""}">
      <tr>
        <td style="vertical-align:middle;padding-right:8px;">
          <img src="${esc(f.logoUrl)}" alt="${esc(f.company || "Logo")}" width="${height}" height="${height}" style="display:block;width:${height}px;height:${height}px;object-fit:contain;border-radius:7px;background:${onDark ? "rgba(255,255,255,0.95)" : "#ffffff"};padding:2px;" />
        </td>
        ${
          f.company
            ? `<td style="vertical-align:middle;text-align:left;font-family:'Segoe UI',Arial,sans-serif;">
                <div style="font-size:13px;font-weight:800;color:${onDark ? "#ffffff" : "#0f172a"};line-height:1.15;letter-spacing:-0.01em;">${esc(f.company)}</div>
                <div style="font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${onDark ? "rgba(255,255,255,0.78)" : theme.primary};padding-top:1px;">Digital Identity</div>
              </td>`
            : ""
        }
      </tr>
    </table>`;
  }
  if (!f.company) return "";
  const initial = esc(f.company.trim().slice(0, 1).toUpperCase() || "B");
  return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${align === "center" ? "margin:0 auto;" : ""}">
    <tr>
      <td style="vertical-align:middle;padding-right:8px;">
        <div style="width:${height}px;height:${height}px;line-height:${height}px;text-align:center;border-radius:8px;background:${onDark ? "rgba(255,255,255,0.18)" : `linear-gradient(135deg,${theme.primary},${theme.dark})`};border:${onDark ? "1px solid rgba(255,255,255,0.35)" : "0"};color:#ffffff;font-family:'Segoe UI',Arial,sans-serif;font-size:${Math.round(height * 0.54)}px;font-weight:900;">${initial}</div>
      </td>
      <td style="vertical-align:middle;text-align:left;font-family:'Segoe UI',Arial,sans-serif;">
        <div style="font-size:13.5px;font-weight:800;color:${onDark ? "#ffffff" : "#0f172a"};line-height:1.15;">${esc(f.company)}</div>
        <div style="font-size:8px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${onDark ? "rgba(255,255,255,0.78)" : theme.primary};padding-top:1px;">Digital Identity</div>
      </td>
    </tr>
  </table>`;
}

function stackedLogoHtml(f, theme, { onDark = false, size = 40 } = {}) {
  if (!f.showLogo) return "";
  const initial = esc((f.company || f.name || "B").trim().slice(0, 1).toUpperCase());
  return `<div style="text-align:center;font-family:'Segoe UI',Arial,sans-serif;">
    ${
      f.logoUrl
        ? `<img src="${esc(f.logoUrl)}" alt="${esc(f.company || "Logo")}" width="${size}" height="${size}" style="display:block;margin:0 auto 6px;width:${size}px;height:${size}px;object-fit:contain;border-radius:10px;background:${onDark ? "rgba(255,255,255,0.95)" : "#ffffff"};padding:4px;" />`
        : `<div style="width:${size}px;height:${size}px;line-height:${size}px;margin:0 auto 6px;text-align:center;border-radius:11px;background:${onDark ? "rgba(255,255,255,0.16)" : `linear-gradient(135deg,${theme.primary},${theme.dark})`};border:${onDark ? "1px solid rgba(255,255,255,0.3)" : "0"};color:#ffffff;font-size:${Math.round(size * 0.55)}px;font-weight:900;">${initial}</div>`
    }
    ${f.company ? `<div style="font-size:13px;font-weight:800;color:${onDark ? "#ffffff" : "#0f172a"};line-height:1.15;">${esc(f.company)}</div>` : ""}
    <div style="font-size:7.5px;font-weight:700;letter-spacing:0.13em;text-transform:uppercase;color:${onDark ? "rgba(255,255,255,0.75)" : theme.primary};padding-top:2px;">Digital Identity</div>
  </div>`;
}

function resolveFields(data, cfg) {
  const theme = buildThemePalette(cfg.themeId, cfg.customColor);
  const name = cfg.showName ? String(data.name || "").trim() : "";
  const title = cfg.showTitle ? String(data.title || "").trim() : "";
  const company = cfg.showCompany ? String(data.company || "").trim() : "";
  const tagline = cfg.showTagline ? String(cfg.taglineText || data.tagline || "").trim() : "";
  const phone = cfg.showPhone ? String(data.phone || "").trim() : "";
  const email = cfg.showEmail ? String(data.email || "").trim() : "";
  const website = cfg.showWebsite ? String(data.website || "").trim() : "";
  const address = cfg.showAddress ? String(data.address || "").trim() : "";
  const photoUrl = cfg.showPhoto ? String(data.photoUrl || "").trim() : "";
  const logoUrl = cfg.showLogo ? String(data.logoUrl || "").trim() : "";
  const coverUrl = cfg.showCover ? String(data.coverUrl || "").trim() : "";
  const qrUrl = cfg.showQr ? String(data.qrCodeImage || "").trim() : "";
  const socials = cfg.showSocials ? data.socials || [] : [];
  const showLogo = Boolean(cfg.showLogo);
  const showBranding = Boolean(cfg.showBranding);
  const radius = photoRadius(cfg.photoShape);
  return {
    theme,
    name,
    title,
    company,
    tagline,
    phone,
    email,
    website,
    address,
    photoUrl,
    logoUrl,
    coverUrl,
    qrUrl,
    socials,
    showLogo,
    showBranding,
    radius,
  };
}

function avatarHtml(f, size = 76, overrideRadius = "", borderCss = "") {
  const r = overrideRadius || f.radius;
  const fallbackInitial = esc((f.name || f.company || "U").trim().slice(0, 1).toUpperCase());
  if (f.photoUrl) {
    return `<img src="${esc(f.photoUrl)}" alt="${esc(f.name || "Profile")}" width="${size}" height="${size}" style="display:block;width:${size}px;height:${size}px;object-fit:cover;border-radius:${r};${borderCss}" />`;
  }
  return `<div style="width:${size}px;height:${size}px;line-height:${size}px;text-align:center;border-radius:${r};background:linear-gradient(135deg,${f.theme.light},${f.theme.border});color:${f.theme.dark};font-family:'Segoe UI',Arial,sans-serif;font-size:${Math.round(size * 0.36)}px;font-weight:800;${borderCss}">${fallbackInitial}</div>`;
}

function brandingFooter(f) {
  if (!f.showBranding) return "";
  return `<div style="padding-top:6px;text-align:right;font-family:'Segoe UI',Arial,sans-serif;font-size:9.5px;color:#94a3b8;">Powered by <a href="https://blinq.in" target="_blank" rel="noopener noreferrer" style="color:${f.theme.primary};font-weight:700;text-decoration:none;">Blinq</a></div>`;
}

export function generateSignatureHtml(templateId, data = {}, config = {}) {
  const cfg = { ...DEFAULT_SIGNATURE_CONFIG, ...config };
  const f = resolveFields(data, cfg);
  const t = f.theme;
  const fontStack = getSignatureFontStack(cfg.fontId);
  const socials = buildSocialsHtml(f.socials, 24, 6);
  const contacts = buildContactsTable(f, t.primary, "#334155", "12px");

  const rawHtml = (() => {
  // 1. Classic Corporate (matches reference #1)
  if (templateId === "classic_corporate") {
    return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:'Segoe UI',Arial,Helvetica,sans-serif;background:#ffffff;border:1px solid ${t.border};border-radius:14px;width:100%;max-width:580px;overflow:hidden;">
  <tr>
    <td style="padding:18px 20px;">
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
        <tr>
          <td valign="middle" style="width:98px;padding-right:16px;">
            ${avatarHtml(f, 88, photoRadius(cfg.photoShape, "50%"), `border:3px solid ${t.light};box-shadow:0 4px 12px rgba(15,23,42,0.08);`)}
          </td>
          <td valign="middle" style="padding-right:18px;border-right:1px solid ${t.border};">
            ${companyLogoHtml(f, t, { height: 28 })}
            ${f.name ? `<div style="font-size:18px;font-weight:800;color:#0f172a;padding-top:10px;line-height:1.2;">${esc(f.name)}</div>` : ""}
            ${f.title ? `<div style="font-size:12.5px;color:#475569;padding-top:2px;">${esc(f.title)}</div>` : ""}
          </td>
          <td valign="middle" style="padding-left:18px;">
            ${contacts}
            ${socials}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>${brandingFooter(f)}`;
  }

  // 2. Vertical Brand Bar (matches reference #2)
  if (templateId === "vertical_brand_bar") {
    return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:'Segoe UI',Arial,Helvetica,sans-serif;background:#ffffff;border:1px solid ${t.border};border-radius:14px;width:100%;max-width:580px;overflow:hidden;">
  <tr>
    <td valign="middle" align="center" style="width:132px;background:linear-gradient(160deg,${t.primary} 0%,${t.dark} 100%);padding:18px 12px;border-radius:13px 0 0 13px;">
      ${stackedLogoHtml(f, t, { onDark: true, size: 42 })}
    </td>
    <td valign="middle" style="padding:16px 20px;">
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
        <tr>
          <td valign="middle" style="width:76px;padding-right:14px;">
            ${avatarHtml(f, 70, photoRadius(cfg.photoShape, "10px"), `border:2px solid ${t.light};`)}
          </td>
          <td valign="middle">
            ${f.name ? `<div style="font-size:18px;font-weight:800;color:#0f172a;line-height:1.15;">${esc(f.name)}</div>` : ""}
            ${f.title ? `<div style="font-size:12.5px;color:#475569;padding-top:2px;">${esc(f.title)}</div>` : ""}
            ${f.company ? `<div style="font-size:12.5px;font-weight:700;color:${t.primary};padding-top:1px;">${esc(f.company)}</div>` : ""}
          </td>
        </tr>
        <tr>
          <td colspan="2" style="padding-top:12px;">
            <div style="border-top:1px solid ${t.border};padding-top:10px;">
              ${buildInlineContactsBar(f, t.primary)}
              <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;margin-top:6px;">
                <tr>
                  <td style="font-size:11px;color:#64748b;">${f.address ? esc(f.address) : ""}</td>
                  <td align="right">${socials}</td>
                </tr>
              </table>
            </div>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>${brandingFooter(f)}`;
  }

  // 3. Executive Signature (matches reference #3)
  if (templateId === "executive") {
    return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:'Segoe UI',Arial,Helvetica,sans-serif;background:#ffffff;border:1px solid ${t.border};border-radius:14px;width:100%;max-width:580px;overflow:hidden;">
  <tr>
    <td style="padding:16px 20px 12px;">
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
        <tr>
          <td valign="middle" style="width:90px;padding-right:16px;">
            ${avatarHtml(f, 80, photoRadius(cfg.photoShape, "12px"), `border:2px solid ${t.light};`)}
          </td>
          <td valign="middle" style="padding-right:14px;">
            ${f.name ? `<div style="font-size:18px;font-weight:800;color:#0f172a;line-height:1.2;">${esc(f.name)}</div>` : ""}
            ${f.title ? `<div style="font-size:12.5px;color:#475569;padding-top:2px;">${esc(f.title)}</div>` : ""}
            ${f.company ? `<div style="font-size:12.5px;font-weight:700;color:${t.primary};padding-top:1px;">${esc(f.company)}</div>` : ""}
            ${f.tagline ? `<div style="font-size:10.5px;color:#64748b;padding-top:8px;letter-spacing:0.01em;">${esc(f.tagline)}</div>` : ""}
          </td>
          <td valign="top" align="right" style="padding-left:10px;">
            ${companyLogoHtml(f, t, { height: 28 })}
            <div style="margin-top:12px;">${socials}</div>
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <tr>
    <td style="background:${t.tint};border-top:1px solid ${t.border};padding:10px 20px;">
      ${buildInlineContactsBar(f, t.primary)}
    </td>
  </tr>
</table>${brandingFooter(f)}`;
  }

  // 4. Corporate Card Style (matches reference #4)
  if (templateId === "corporate_card") {
    return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:'Segoe UI',Arial,Helvetica,sans-serif;background:linear-gradient(115deg,#ffffff 0%,#ffffff 86%,${t.light} 86%,${t.primary} 100%);border:1px solid ${t.border};border-radius:14px;width:100%;max-width:580px;overflow:hidden;">
  <tr>
    <td valign="middle" align="center" style="width:146px;background:linear-gradient(165deg,${t.dark} 0%,${t.mid} 100%);padding:20px 14px;border-radius:13px 0 0 13px;">
      ${stackedLogoHtml(f, t, { onDark: true, size: 46 })}
    </td>
    <td valign="middle" style="padding:18px 20px;">
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
        <tr>
          <td valign="top" style="width:82px;padding-right:16px;">
            ${avatarHtml(f, 72, photoRadius(cfg.photoShape, "12px"), `border:3px solid #ffffff;box-shadow:0 6px 16px rgba(15,23,42,0.12);`)}
          </td>
          <td valign="middle">
            ${f.name ? `<div style="font-size:17.5px;font-weight:800;color:#0f172a;line-height:1.15;">${esc(f.name)}</div>` : ""}
            ${f.title ? `<div style="font-size:12px;color:#475569;padding-top:2px;">${esc(f.title)}</div>` : ""}
            ${f.company ? `<div style="font-size:12px;font-weight:700;color:${t.primary};padding-bottom:8px;">${esc(f.company)}</div>` : ""}
            ${contacts}
            ${socials}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>${brandingFooter(f)}`;
  }

  // 5. Profile + Company Details (matches reference #5)
  if (templateId === "profile_company") {
    return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:'Segoe UI',Arial,Helvetica,sans-serif;background:#ffffff;border:1px solid ${t.border};border-radius:14px;width:100%;max-width:580px;overflow:hidden;">
  <tr>
    <td style="padding:18px 20px;">
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
        <tr>
          <td valign="middle" style="width:118px;padding-right:16px;">
            <div style="display:inline-block;padding:4px;border-radius:16px;background:linear-gradient(135deg,${t.primary},${t.light});">
              ${avatarHtml(f, 92, photoRadius(cfg.photoShape, "12px"), "border:2px solid #ffffff;")}
            </div>
          </td>
          <td valign="middle" style="padding-right:18px;border-right:1px solid ${t.border};">
            ${f.name ? `<div style="font-size:18px;font-weight:800;color:#0f172a;line-height:1.15;">${esc(f.name)}</div>` : ""}
            ${f.title ? `<div style="font-size:12px;color:#475569;padding-top:2px;">${esc(f.title)}</div>` : ""}
            ${f.company ? `<div style="font-size:12px;font-weight:700;color:${t.primary};padding-bottom:8px;">${esc(f.company)}</div>` : ""}
            <div style="border-top:1px solid ${t.border};padding-top:8px;">
              ${contacts}
            </div>
          </td>
          <td valign="middle" align="center" style="width:146px;padding-left:16px;">
            ${stackedLogoHtml(f, t, { onDark: false, size: 40 })}
            <div style="margin-top:8px;display:inline-block;">${socials}</div>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>${brandingFooter(f)}`;
  }

  // 6. Modern Tech Signature (matches reference #6)
  if (templateId === "modern_tech") {
    return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:'Segoe UI',Arial,Helvetica,sans-serif;background:linear-gradient(135deg,${t.tint} 0%,#ffffff 34%,#ffffff 88%,${t.light} 88%,${t.primary} 100%);border:1px solid ${t.border};border-radius:14px;width:100%;max-width:580px;overflow:hidden;">
  <tr>
    <td style="padding:18px 20px;">
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
        <tr>
          <td valign="middle" style="width:104px;padding-right:16px;">
            <div style="display:inline-block;padding:3px;border-radius:50%;background:linear-gradient(135deg,${t.primary},${t.dark});">
              ${avatarHtml(f, 84, "50%", "border:3px solid #ffffff;")}
            </div>
          </td>
          <td valign="middle" style="padding-right:18px;border-right:1px solid ${t.border};">
            ${f.name ? `<div style="font-size:17.5px;font-weight:800;color:#0f172a;line-height:1.15;">${esc(f.name)}</div>` : ""}
            ${f.title ? `<div style="font-size:12px;color:#475569;padding-top:2px;">${esc(f.title)}</div>` : ""}
            ${f.company ? `<div style="font-size:12px;font-weight:700;color:${t.primary};padding-top:1px;">${esc(f.company)}</div>` : ""}
            ${f.tagline ? `<div style="font-size:10.5px;font-style:italic;color:${t.primary};padding-top:8px;">${esc(f.tagline)}</div>` : ""}
          </td>
          <td valign="middle" style="padding-left:18px;">
            ${companyLogoHtml(f, t, { height: 26 })}
            <div style="padding-top:8px;">${contacts}</div>
            ${socials}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>${brandingFooter(f)}`;
  }

  // 7. Signature + Digital Business Card with QR (matches reference #7)
  if (templateId === "digital_card_qr") {
    return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:'Segoe UI',Arial,Helvetica,sans-serif;background:linear-gradient(115deg,${t.tint} 0%,#ffffff 20%,#ffffff 85%,${t.light} 85%,${t.primary} 100%);border:1px solid ${t.border};border-radius:14px;width:100%;max-width:640px;overflow:hidden;">
  <tr>
    <td valign="middle" style="padding:14px 16px;">
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
        <tr>
          <td valign="middle" style="width:76px;padding-right:12px;">
            ${avatarHtml(f, 68, photoRadius(cfg.photoShape, "10px"), `border:2px solid #ffffff;box-shadow:0 4px 12px rgba(15,23,42,0.1);`)}
          </td>
          <td valign="middle" style="padding-right:14px;border-right:1px solid ${t.border};">
            ${companyLogoHtml(f, t, { height: 22 })}
            ${f.name ? `<div style="font-size:15.5px;font-weight:800;color:#0f172a;padding-top:6px;line-height:1.15;">${esc(f.name)}</div>` : ""}
            ${f.title ? `<div style="font-size:11.5px;color:#475569;">${esc(f.title)}</div>` : ""}
          </td>
          <td valign="middle" style="padding:0 14px;border-right:1px solid ${t.border};">
            ${buildContactsTable(f, t.primary, "#334155", "11.5px")}
            ${socials}
          </td>
          <td valign="middle" align="center" style="padding-left:14px;width:100px;">
            ${
              f.qrUrl
                ? `<img src="${esc(f.qrUrl)}" alt="Scan QR" width="66" height="66" style="display:block;margin:0 auto;width:66px;height:66px;border-radius:8px;border:1px solid ${t.border};padding:3px;background:#ffffff;" />
                   <div style="font-size:9.5px;font-weight:700;color:${t.dark};padding-top:4px;line-height:1.2;">Scan to view<br/>my digital card</div>`
                : `<div style="font-size:10px;font-weight:700;color:${t.primary};line-height:1.4;text-align:center;">Digital<br/>Identity<br/>Card</div>`
            }
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>${brandingFooter(f)}`;
  }

  // 8. Cover Banner Showcase (real cover image + overlapping photo + company logo!)
  const coverBg = f.coverUrl
    ? `background-image:linear-gradient(120deg,${t.dark}cc 0%,${t.primary}88 100%),url('${esc(f.coverUrl)}');background-size:cover;background-position:center;`
    : `background:linear-gradient(120deg,${t.dark} 0%,${t.primary} 65%,${t.mid} 100%);`;

  return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:'Segoe UI',Arial,Helvetica,sans-serif;background:#ffffff;border:1px solid ${t.border};border-radius:14px;width:100%;max-width:580px;overflow:hidden;">
  <tr>
    <td style="${coverBg}padding:16px 20px;border-radius:13px 13px 0 0;">
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
        <tr>
          <td valign="middle" style="width:74px;padding-right:14px;">
            ${avatarHtml(f, 66, photoRadius(cfg.photoShape, "50%"), "border:3px solid #ffffff;box-shadow:0 6px 14px rgba(0,0,0,0.22);")}
          </td>
          <td valign="middle">
            ${f.name ? `<div style="font-size:18px;font-weight:800;color:#ffffff;line-height:1.15;text-shadow:0 1px 3px rgba(0,0,0,0.25);">${esc(f.name)}</div>` : ""}
            ${f.title || f.company ? `<div style="font-size:12px;color:rgba(255,255,255,0.92);padding-top:2px;font-weight:600;">${esc([f.title, f.company].filter(Boolean).join(" • "))}</div>` : ""}
          </td>
          <td valign="middle" align="right" style="padding-left:10px;">
            ${companyLogoHtml(f, t, { onDark: true, height: 28 })}
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <tr>
    <td style="padding:14px 20px;background:#ffffff;">
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
        <tr>
          <td valign="middle">
            ${buildInlineContactsBar(f, t.primary)}
            ${f.address ? `<div style="padding-top:5px;font-size:11px;color:#64748b;">${esc(f.address)}</div>` : ""}
          </td>
          <td valign="middle" align="right" style="padding-left:12px;">
            ${socials}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>${brandingFooter(f)}`;
  })();

  return rawHtml
    .replaceAll("'Segoe UI',Arial,Helvetica,sans-serif", fontStack)
    .replaceAll("'Segoe UI',Arial,sans-serif", fontStack);
}

export function signatureToPlainText(data = {}, config = {}) {
  const cfg = { ...DEFAULT_SIGNATURE_CONFIG, ...config };
  const f = resolveFields(data, cfg);
  const lines = [];
  if (f.name) lines.push(f.name);
  const roleLine = [f.title, f.company].filter(Boolean).join(" · ");
  if (roleLine) lines.push(roleLine);
  if (f.phone) lines.push(`Phone: ${f.phone}`);
  if (f.email) lines.push(`Email: ${f.email}`);
  if (f.website) lines.push(`Web: ${f.website}`);
  if (f.address) lines.push(f.address);
  return lines.join("\n");
}
