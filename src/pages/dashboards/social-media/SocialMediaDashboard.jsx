import { useCallback, useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Check,
  CreditCard,
  ExternalLink,
  Eye,
  HelpCircle,
  Home,
  LayoutDashboard,
  Link2,
  MousePointerClick,
  Palette,
  Plus,
  QrCode,
  Receipt,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";

import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import Loader from "../../../components/common/Loader.jsx";
import SEO from "../../../components/common/SEO.jsx";
import MediaPicker from "../../../components/MediaPicker.jsx";
import SocialMediaPublicPreview from "./SocialMediaPublicPreview.jsx";
import {
  DynamicBuilderPanel,
  DynamicProfileView,
  QuickTourOverlay,
  socialProfileToBuilder,
  syncBuilderToSocialProfile,
} from "../../../components/profile-builder/index.js";
import {
  DashboardShell,
  MobilePreviewFrame,
  PageHeader,
  PlanDetailsPanel,
  PrimaryButton,
  ProgressListCard,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
  TrendAreaCard,
} from "../../../components/dashboard-shell/index.js";


import "./SocialMediaDashboard.css";
import DashboardHome from "../DashboardHome.jsx";


const platforms = [
  "Instagram",
  "TikTok",
  "YouTube",
  "Facebook",
  "LinkedIn",
  "X",
  "WhatsApp",
  "Website",
  "Other",
];

const themes = [
  { id: "terracotta", name: "Burnt Sienna", color: "#B86645" },
  { id: "champagne", name: "Champagne Gold", color: "#B99A62" },
  { id: "emerald", name: "Deep Emerald", color: "#3F7565" },
  { id: "navy", name: "Midnight Navy", color: "#4D647D" },
  { id: "plum", name: "Royal Plum", color: "#806078" },
  { id: "espresso", name: "Espresso", color: "#795D4D" },
  { id: "charcoal", name: "Graphite", color: "#59615E" },
  { id: "rose", name: "Dusty Rose", color: "#A66F73" },
  { id: "white", name: "Pure White", color: "#FFFFFF" },
  { id: "black", name: "Midnight Black", color: "#111311" }
];

const socialNavGroups = [
  {
    label: "Workspace",
    items: [
      { id: "home", label: "Home", icon: Home },
      { id: "overview", label: "Profile Studio", icon: LayoutDashboard },
      { id: "insights", label: "Insights", icon: BarChart3 },
      { id: "plan", label: "Plan details", icon: Receipt },
    ],
  },
];

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

function platformClass(platform = "") {
  const key = platform.toLowerCase();

  if (key.includes("instagram")) return "instagram";
  if (key.includes("youtube")) return "youtube";
  if (key.includes("whatsapp")) return "whatsapp";
  if (key.includes("linkedin")) return "linkedin";
  if (key.includes("twitter") || key === "x") return "x";
  if (key.includes("tiktok")) return "tiktok";
  if (key.includes("facebook")) return "facebook";
  if (key.includes("telegram")) return "telegram";
  if (key.includes("email") || key.includes("mail")) return "email";

  return "default";
}

function SocialIcon({ platform, size = 20 }) {
  const key = (platform || "").toLowerCase();

  const brandColors = {
    instagram: "#E1306C",
    youtube: "#FF0000",
    facebook: "#1877F2",
    x: "#000000",
    twitter: "#000000",
    whatsapp: "#25D366",
    linkedin: "#0A66C2",
    tiktok: "#000000",
    telegram: "#229ED9",
    email: "#64748B",
  };

  const brandColor =
    Object.entries(brandColors).find(([name]) => key.includes(name))?.[1] ||
    "#64748B";

  const common = {
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    fill: "none",
    stroke: brandColor,
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    style: {
      color: brandColor,
      flexShrink: 0,
    },
  };

  if (key.includes("instagram")) {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle
          cx="17.5"
          cy="6.5"
          r="1"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    );
  }

  if (key.includes("youtube")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 28 28 0 0 0 .5 12a28 28 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1A28 28 0 0 0 23.5 12a28 28 0 0 0-.5-4.8Z" />
        <path d="m10 8.8 6 3.2-6 3.2Z" fill="#fff" />
      </svg>
    );
  }

  if (key.includes("facebook")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M13.7 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5H17V4c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5V10H7.3v3h2.8v8h3.6Z" />
      </svg>
    );
  }

  if (key === "x" || key.includes("twitter")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.2l-4.8-6.2L6.8 22H3.7l7.2-8.3L3.1 2h6.3l4.3 5.7L18.9 2Zm-1.1 17.9h1.7L8.6 4H6.8l11 15.9Z" />
      </svg>
    );
  }

  if (key.includes("whatsapp")) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12.04 2a9.82 9.82 0 0 0-8.4 15.02L2.4 21.6l4.72-1.24A9.83 9.83 0 1 0 12.04 2Zm0 17.85a8 8 0 0 1-4.08-1.12l-.29-.17-2.8.74.75-2.73-.19-.3a8.03 8.03 0 1 1 6.61 3.58Zm4.4-6.02c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.48-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.68 2.56 4.06 3.58.57.24 1.02.4 1.37.51.58.18 1.1.16 1.52.1.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
      </svg>
    );
  }

  if (key.includes("linkedin")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M5.2 8.7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.3 10h3.8v11H3.3zM9.3 10h3.6v1.5h.1a4 4 0 0 1 3.6-1.9c3.9 0 4.6 2.4 4.6 5.5V21h-3.8v-5.2c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V21H9.3z" />
      </svg>
    );
  }

  if (key.includes("tiktok")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M19.2 8.1a6.3 6.3 0 0 1-4-1.4v7.1a5.5 5.5 0 1 1-5.5-5.5c.4 0 .8 0 1.2.1v3a2.5 2.5 0 1 0 1.3 2.2V2h3a6.3 6.3 0 0 0 4 4v2.1Z" />
      </svg>
    );
  }

  if (key.includes("telegram")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="m21.7 3.5-3.3 17c-.2 1.2-.9 1.5-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.3L5.8 14.2l-4.7-1.5c-1-.3-1-1 .2-1.5L20.4 2.6c1-.4 1.6.2 1.3.9Z" />
      </svg>
    );
  }

  if (key.includes("email") || key.includes("mail")) {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m5 7 7 6 7-6" />
      </svg>
    );
  }

  /* Website / Other / generic link */
  return (
    <svg {...common}>
      <path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1" />
      <path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20" />
    </svg>
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder = "",
  disabled = false,
}) {
  return (
    <label className={labelClass}>
      <span>
        {label}
        {required && <span className="text-[#b45309]"> *</span>}
      </span>

      <input
        type={type}
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        placeholder={placeholder}
        disabled={disabled}
        className={inputClass}
      />
    </label>
  );
}

function getProfileState(data) {
  const profile = data?.profile || {};

  return {
    displayName: profile.displayName || profile.name || "",
    profilePhoto: profile.profilePhoto || "",
    coverPhoto: profile.coverPhoto || "",
    contactEmail: profile.contactEmail || profile.email || "",
    bio: profile.bio || "",
    slug: profile.slug || "",
    theme: profile.theme || "classic",
    themeColor: profile.themeColor || "#28724e",
    themeId: profile.themeId || "emerald",
    builderConfig: profile.builderConfig || null,
    links: Array.isArray(profile.links) ? profile.links : [],
  };
}



function SocialMediaInsights() {
  const { session } = useAuth();

  const [period, setPeriod] = useState("week");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadInsights() {
      setLoading(true);
      try {
        const result = await apiRequest(
          `/social-media/insights?period=${period}`,
          { token: session?.accessToken }
        );
        if (!cancelled) setData(result?.data || null);
      } catch (requestError) {
        if (!cancelled && !requestError.notificationShown) {
          notifyError(
            requestError.message || "Could not load profile insights."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInsights();
    return () => {
      cancelled = true;
    };
  }, [period, session?.accessToken]);

  const chartPoints = Array.isArray(data?.chart) ? data.chart : [];
  const popularLinks = Array.isArray(data?.popularLinks) ? data.popularLinks : [];
  const devices = Array.isArray(data?.devices) ? data.devices : [];
  const browsers = Array.isArray(data?.browsers) ? data.browsers : [];

  const total = Number(data?.total) || 0;
  const unique = Number(data?.unique) || 0;
  const qr = Number(data?.qr) || 0;
  const nfc = Number(data?.nfc) || 0;
  const linkClicks = Number(data?.linkClicks) || 0;

  const periodLabel =
    period === "week"
      ? "Last 7 days"
      : period === "month"
        ? "Last 30 days"
        : "Last 12 months";

  const audienceItems = useMemo(
    () => [
      ...devices,
      ...browsers.slice(0, 3).map((item) => ({
        name: item.name,
        count: item.count,
      })),
    ],
    [devices, browsers]
  );

  const periodTabs = (
    <div
      role="tablist"
      aria-label="Insights date range"
      className="inline-flex items-center gap-1 rounded-2xl border border-[#e6decb] bg-[#fffdf8]/90 p-1"
    >
      {[
        ["week", "7 days"],
        ["month", "30 days"],
        ["year", "12 months"],
      ].map(([key, label]) => {
        const active = period === key;
        return (
          <button
            type="button"
            role="tab"
            key={key}
            aria-selected={active}
            onClick={() => setPeriod(key)}
            className={`rounded-xl border-0 px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
              active
                ? "bg-[#fef0b8] text-[#1e1d1a] shadow-xs"
                : "bg-transparent text-[#6f6a5f] hover:text-[#1e1d1a]"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );

  if (loading && !data) {
    return (
      <section className="flex flex-col gap-5">
        <PageHeader
          breadcrumbs={["Workspace", "Insights"]}
          title="Insights"
          actions={periodTabs}
        />
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Preparing your profile insights" />
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-5" aria-busy={loading}>
      <PageHeader
        breadcrumbs={["Workspace", "Insights"]}
        title="Insights"
        actions={periodTabs}
      />

      {loading && (
        <div className="bq-bento py-3">
          <Loader variant="compact" label="Refreshing insights" />
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryStatCard
              icon={Eye}
              label="Profile visits"
              value={total.toLocaleString("en-IN")}
              meta={`${unique.toLocaleString("en-IN")} unique sessions`}
              tone="mint"
            />
            <SummaryStatCard
              icon={MousePointerClick}
              label="Social link clicks"
              value={linkClicks.toLocaleString("en-IN")}
              meta={`${Number(data.clickThroughRate) || 0}% click rate`}
              tone="butter"
            />
            <SummaryStatCard
              icon={QrCode}
              label="QR scans"
              value={qr.toLocaleString("en-IN")}
              meta={`${total ? Math.round((qr / total) * 100) : 0}% of visits`}
              tone="sky"
            />
            <SummaryStatCard
              icon={Smartphone}
              label="NFC taps"
              value={nfc.toLocaleString("en-IN")}
              meta={`${total ? Math.round((nfc / total) * 100) : 0}% of visits`}
              tone="emerald"
            />
          </div>

          <TrendAreaCard
            title={`Visits & link clicks (${periodLabel})`}
            primaryLabel="Profile scans"
            secondaryLabel="Link clicks"
            data={chartPoints.map((item) => ({
              label: item.label || item.date || "",
              scans: Number(item.scans) || 0,
              clicks: Number(item.clicks) || 0,
            }))}
            primaryKey="scans"
            secondaryKey="clicks"
            formatValue={(v) => Number(v || 0).toLocaleString("en-IN")}
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <ProgressListCard
              title="Most opened social links"
              items={popularLinks.map((link, idx) => {
                const clicks = Number(link.clicks) || 0;
                const pct = linkClicks
                  ? Math.min(100, (clicks / linkClicks) * 100)
                  : 0;
                const tones = ["mint", "sky", "violet", "peach", "butter"];
                return {
                  key: `${link.platform}-${link.url || idx}`,
                  icon: Link2,
                  label: link.label || link.platform,
                  value: `${clicks} clicks`,
                  percent: pct,
                  tone: tones[idx % tones.length],
                };
              })}
              emptyText="Link click data will appear after visitors open a social link."
            />

            <ProgressListCard
              title="Devices and browsers"
              items={audienceItems.map((device, idx) => {
                const count = Number(device.count) || 0;
                const pct = total ? Math.min(100, (count / total) * 100) : 0;
                const tones = ["sky", "mint", "butter", "violet", "peach"];
                return {
                  key: `${device.name}-${idx}`,
                  icon: Smartphone,
                  label: device.name,
                  value: `${count} (${Math.round(pct)}%)`,
                  percent: pct,
                  tone: tones[idx % tones.length],
                };
              })}
              emptyText="Audience information will show after profile visits."
            />
          </div>
        </>
      )}
    </section>
  );
}

function SocialMobilePreview({ profile }) {
  const name = profile.displayName || "Your name";
  const photo = apiAssetUrl(profile.profilePhoto);
  const themeId = profile.themeId || "emerald";

  const themeMap = {
    terracotta: {
      accent: "#B86645",
      accentDark: "#8F452E",
      bg: "#E9D8CE",
      surface: "#F0E3DA",
      card: "#F8F2EC",
      text: "#3B302B",
      muted: "#8B7569",
      border: "rgba(143, 69, 46, 0.17)",
    },
    champagne: {
      accent: "#B99A62",
      accentDark: "#927443",
      bg: "#EAE2D1",
      surface: "#F1EBDD",
      card: "#F9F5EB",
      text: "#423A2D",
      muted: "#887B64",
      border: "rgba(146, 116, 67, 0.18)",
    },
    emerald: {
      accent: "#3F7565",
      accentDark: "#2D5B4D",
      bg: "#D7E3DE",
      surface: "#E3EBE7",
      card: "#F2F6F3",
      text: "#29352F",
      muted: "#6E7E76",
      border: "rgba(45, 91, 77, 0.15)",
    },
    navy: {
      accent: "#4D647D",
      accentDark: "#344B64",
      bg: "#D8E0E8",
      surface: "#E4EAF0",
      card: "#F3F6F9",
      text: "#293643",
      muted: "#718092",
      border: "rgba(52, 75, 100, 0.16)",
    },
    plum: {
      accent: "#806078",
      accentDark: "#62465D",
      bg: "#E2D9E2",
      surface: "#EAE3EA",
      card: "#F5F0F5",
      text: "#3D3340",
      muted: "#857586",
      border: "rgba(98, 70, 93, 0.16)",
    },
    espresso: {
      accent: "#795D4D",
      accentDark: "#594335",
      bg: "#DED5CB",
      surface: "#E8DED5",
      card: "#F4EEE8",
      text: "#3C3029",
      muted: "#827166",
      border: "rgba(89, 67, 53, 0.16)",
    },
    charcoal: {
      accent: "#59615E",
      accentDark: "#3C4441",
      bg: "#D9DEDC",
      surface: "#E5E9E7",
      card: "#F3F5F4",
      text: "#303735",
      muted: "#78817D",
      border: "rgba(60, 68, 65, 0.16)",
    },
    rose: {
      accent: "#A66F73",
      accentDark: "#805156",
      bg: "#E6D5D6",
      surface: "#EDE0E1",
      card: "#F7F0F1",
      text: "#413234",
      muted: "#8A7476",
      border: "rgba(128, 81, 86, 0.16)",
    },
    white: {
      accent: "#747C75",
      accentDark: "#4D554E",
      bg: "#E7E9E7",
      surface: "#F0F1F0",
      card: "#FFFFFF",
      text: "#303632",
      muted: "#7B837D",
      border: "#E0E3E0",
    },
    black: {
      accent: "#A6B0A8",
      accentDark: "#65716A",
      bg: "#202522",
      surface: "#282F2B",
      card: "#333B36",
      text: "#F1F4F1",
      muted: "#A4AEA7",
      border: "#414A44",
    },
  };

  const selectedTheme = themeMap[themeId] || themeMap.emerald;

  const themeVars = {
    "--sm-accent": selectedTheme.accent,
    "--sm-accent-dark": selectedTheme.accentDark,
    "--sm-bg": selectedTheme.bg,
    "--sm-surface": selectedTheme.surface,
    "--sm-card": selectedTheme.card,
    "--sm-text": selectedTheme.text,
    "--sm-muted": selectedTheme.muted,
    "--sm-border": selectedTheme.border,
  };

  const links = profile.links || [];
  const quickSocials = links.slice(0, 4);
  const hasEmail = Boolean(profile.contactEmail);
  const totalItems = links.length + (hasEmail ? 1 : 0);

  return (
    <div
      className={`sm-page sm-theme--${themeId} min-h-full`}
      style={themeVars}
    >
      <section className="sm-profile">
            {/* TOP BAR */}
            <header className="sm-topbar">
              <div className="sm-logo">
                B<span>.</span>
              </div>

              <div className="sm-top-actions">
                <button
                  type="button"
                  className="sm-top-action"
                  aria-label="Share profile"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2" />
                  </svg>
                </button>
              </div>
            </header>

            {/* HERO */}
            <section className="sm-hero">
              <div className="sm-cover">
                {photo ? (
                  <img
                    className="sm-cover-image"
                    src={photo}
                    alt={name}
                  />
                ) : (
                  <div className="sm-cover-placeholder">
                    {name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                )}

                <div className="sm-cover-overlay" />

                <div className="sm-cover-meta sm-cover-meta--left">
                  {name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .toUpperCase()}{" "}
                  / 01
                </div>

                <div className="sm-cover-meta sm-cover-meta--right">
                  @ BLINQ PROFILE
                </div>
              </div>

              <div className="sm-hero-content">
                <div className="sm-identity-label">
                  Social · PROFILE
                </div>

                <h1 className="sm-name">{name}</h1>

                <div className="sm-name-accent">
                  <span />
                  <span>
                    @{profile.slug?.replace(/^.*\/social\//, "") || "profile"}
                  </span>
                  <span />
                </div>

                {profile.bio && (
                  <p className="sm-bio">{profile.bio}</p>
                )}

                {quickSocials.length > 0 && (
                  <div className="sm-quick-socials">
                    {quickSocials.map((link, index) => (
                      <div
                        key={link._id || index}
                        className={`sm-quick-social sm-social--${platformClass(link.platform)}`}
                      >
                        <SocialIcon platform={link.platform} size={18} />
                        <span>{link.label || link.platform}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* LINKS */}
            <section className="sm-links-section">
              <div className="sm-section-heading">
                <span>ELSEWHERE</span>
                <span>{String(totalItems).padStart(2, "0")}</span>
              </div>

              <div className="sm-links">
                {links.map((link, index) => (
                  <div className="sm-link" key={link._id || index}>
                    <span className="sm-link-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span
                      className={`sm-link-icon sm-link-icon--${platformClass(link.platform)}`}
                    >
                      <SocialIcon platform={link.platform} size={18} />
                    </span>

                    <span className="sm-link-content">
                      <strong>{link.label || link.platform}</strong>
                      <small>{link.platform || "Connect with me"}</small>
                    </span>

                    <span className="sm-link-arrow">↗</span>
                  </div>
                ))}

                {hasEmail && (
                  <div className="sm-link sm-email-trigger">
                    <span className="sm-link-number">
                      {String(links.length + 1).padStart(2, "0")}
                    </span>

                    <span className="sm-link-icon sm-link-icon--email">
                      ✉
                    </span>

                    <span className="sm-link-content">
                      <strong>Email</strong>
                      <small>Let's talk directly</small>
                    </span>

                    <span className="sm-link-arrow">↗</span>
                  </div>
                )}
              </div>
            </section>

            {/* FOOTER */}
            <footer className="sm-footer">
              <span className="sm-footer-brand">
                {name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase()}
              </span>

              <span className="sm-footer-handle">
                @{profile.slug?.replace(/^.*\/social\//, "") || "profile"}
              </span>

              <span className="sm-footer-line" />

              <span className="sm-footer-year">
                {new Date().getFullYear()}
              </span>
            </footer>
          </section>
    </div>
  );
}

export default function SocialMediaDashboard() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  const token = session?.accessToken;
  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState({
    contactEmail: "",
    bio: "",
    links: [],
  });
  const [activeTab, setActiveTab] = useState("home");
  const [builderTab, setBuilderTab] = useState("content");
  const [tourOpen, setTourOpen] = useState(false);
  const [builderConfig, setBuilderConfig] = useState(
    () => socialProfileToBuilder({}).builderConfig
  );
  const [savedBuilderJson, setSavedBuilderJson] = useState("");
  const [savedProfileJson, setSavedProfileJson] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [slugAvailability, setSlugAvailability] = useState({
    status: "idle",
    suggestion: "",
  });

  const selectedTheme =
    themes.find((theme) => theme.id === profile.themeId) || themes[2];

  const applyDashboard = useCallback((data) => {
    setDashboard(data);
    const nextProfile = getProfileState(data);
    setProfile(nextProfile);
    const { builderConfig: nextBuilder } = socialProfileToBuilder(
      nextProfile,
      nextProfile.builderConfig
    );
    setBuilderConfig(nextBuilder);
    setSavedBuilderJson(JSON.stringify(nextBuilder));
    setSavedProfileJson(JSON.stringify(nextProfile));
  }, []);

  const refreshDashboard = useCallback(async () => {
    const result = await apiRequest("/social-media/dashboard", { token });
    applyDashboard(result.data);
    return result.data;
  }, [token, applyDashboard]);

  useEffect(() => {
    if (!token) {
      navigate("/signin", {
        replace: true,
        state: { from: { pathname: "/dashboard/social-media" } },
      });
      return undefined;
    }

    let cancelled = false;
    async function loadDashboard() {
      try {
        setLoading(true);
        const { data: dashboards } = await apiRequest("/users/dashboards", {
          token,
        });
        if (cancelled) return;

        const hasSocialMediaAccess = dashboards?.some(
          (item) => item.slug === "social-media-card"
        );
        if (!hasSocialMediaAccess) {
          navigate(dashboards?.length ? "/dashboard" : "/payment", {
            replace: true,
          });
          return;
        }

        const result = await apiRequest("/social-media/dashboard", { token });
        if (cancelled) return;
        applyDashboard(result.data);
      } catch (requestError) {
        if (!cancelled && !requestError.notificationShown) {
          notifyError(
            requestError.message ||
              "Could not load your Social Media Card dashboard."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [token, navigate, applyDashboard]);

  useEffect(() => {
    const slug = String(profile.slug || "").trim().toLowerCase();
    if (
      slug.length < 3 ||
      slug.length > 50 ||
      !/^[a-z0-9]+(?:[-.][a-z0-9]+)*$/.test(slug)
    ) {
      setSlugAvailability({ status: slug ? "invalid" : "empty", suggestion: "" });
      return undefined;
    }

    let cancelled = false;
    setSlugAvailability({ status: "checking", suggestion: "" });
    const timer = window.setTimeout(async () => {
      try {
        const result = await apiRequest(
          `/social-media/slug-availability?slug=${encodeURIComponent(slug)}`,
          { token }
        );
        if (!cancelled) {
          setSlugAvailability({
            status: result.data.available
              ? "available"
              : result.data.reason || "taken",
            suggestion: result.data.suggestion || "",
          });
        }
      } catch {
        if (!cancelled) setSlugAvailability({ status: "error", suggestion: "" });
      }
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [profile.slug, token]);

  const displayName = profile.displayName || session?.user?.name || "Your name";
  const displayEmail =
    session?.user?.email || dashboard?.user?.email || profile.contactEmail || "";
  const photo = apiAssetUrl(profile.profilePhoto);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshDashboard();
      notifySuccess("Dashboard refreshed.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(requestError.message || "Could not refresh dashboard.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const applyProfilePhoto = async ({ file, url }) => {
    if (!file) {
      setProfile((current) => ({ ...current, profilePhoto: url || "" }));
      return;
    }
    const body = new FormData();
    body.append("photo", file);
    setPhotoUploading(true);
    try {
      const result = await apiRequest("/social-media/photo", {
        method: "POST",
        token,
        body,
      });
      setProfile((current) => ({
        ...current,
        profilePhoto: result.data.profilePhoto,
      }));
      notifySuccess(result.message || "Profile image updated.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(
          requestError.message || "Could not upload your profile image."
        );
      }
    } finally {
      setPhotoUploading(false);
    }
  };

  const setLink = useCallback((index, key, value) => {
    setProfile((current) => ({
      ...current,
      links: current.links.map((link, linkIndex) =>
        linkIndex === index ? { ...link, [key]: value } : link
      ),
    }));
  }, []);

  const addLink = useCallback(() => {
    setProfile((current) => {
      if (current.links.length >= 20) return current;
      return {
        ...current,
        links: [
          ...current.links,
          { platform: "Instagram", label: "", url: "" },
        ],
      };
    });
  }, []);

  const removeLink = useCallback(async (index) => {
    const confirmed = await confirmAction({
      heading: "Remove link",
      title: "Remove this social link?",
      message: "This link will be removed from your profile draft.",
      confirmLabel: "Remove link",
      cancelLabel: "Keep link",
      tone: "danger",
    });
    if (!confirmed) return;
    setProfile((current) => ({
      ...current,
      links: current.links.filter((_, linkIndex) => linkIndex !== index),
    }));
  }, []);

  const saveSetup = async () => {
    if (slugAvailability.status !== "available") {
      notifyError("Enter an available profile slug before saving.");
      return;
    }
    setSaving(true);
    try {
      const payload = syncBuilderToSocialProfile(profile, builderConfig);
      const result = await apiRequest("/social-media/setup", {
        method: "PUT",
        token,
        body: payload,
      });
      await refreshDashboard();
      notifySuccess(result.message || "Your social profile has been saved.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(requestError.message || "Could not save your profile.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleStartTour = useCallback(() => {
    setActiveTab("overview");
    setBuilderTab("content");
    window.setTimeout(() => setTourOpen(true), 80);
  }, []);

  const handleTourBeforeStep = useCallback((step) => {
    if (step?.builderTab) setBuilderTab(step.builderTab);
  }, []);

  const handleResetBuilder = () => {
    try {
      if (savedBuilderJson) setBuilderConfig(JSON.parse(savedBuilderJson));
      if (savedProfileJson) setProfile(JSON.parse(savedProfileJson));
    } catch {
      // Ignore parse errors
    }
  };

  const handleBuilderMedia = async (target, selection, blockId = null) => {
    let imageUrl = selection?.url || "";
    try {
      if (selection?.file && token) {
        setPhotoUploading(true);
        const form = new FormData();
        form.append("photo", selection.file);
        const endpoint =
          target === "profilePhoto" ? "/social-media/photo" : "/social-media/cover";
        const result = await apiRequest(endpoint, {
          method: "POST",
          token,
          body: form,
        });
        imageUrl =
          result?.data?.coverPhoto ||
          result?.data?.profilePhoto ||
          imageUrl;
      }
      if (!imageUrl) return;
      if (target === "gallery-block" && blockId) {
        setBuilderConfig((current) => ({
          ...current,
          blocks: current.blocks.map((block) =>
            block.id === blockId
              ? {
                  ...block,
                  data: {
                    ...(block.data || {}),
                    items: [
                      ...(Array.isArray(block.data?.items) ? block.data.items : []),
                      { title: "Gallery image", image: imageUrl, caption: "" },
                    ],
                  },
                }
              : block
          ),
        }));
        notifySuccess("Gallery image added. Save profile to publish it.");
      } else if (target === "coverPhoto" || target === "profilePhoto") {
        setProfile((current) => ({ ...current, [target]: imageUrl }));
        notifySuccess(
          target === "coverPhoto"
            ? "Cover image uploaded. Save profile to publish."
            : "Profile photo updated."
        );
      }
    } catch (requestError) {
      if (!requestError?.notificationShown) {
        notifyError(requestError?.message || "Could not upload this image.");
      }
    } finally {
      setPhotoUploading(false);
    }
  };

  const dirtyCount =
    (savedBuilderJson && JSON.stringify(builderConfig) !== savedBuilderJson ? 1 : 0) +
    (savedProfileJson && JSON.stringify(profile) !== savedProfileJson ? 1 : 0);

  const navGroupsWithTour = [
    ...socialNavGroups,
    {
      label: "Help",
      items: [
        {
          id: "quick-tour",
          label: "Quick tour",
          icon: HelpCircle,
          hasChevron: false,
          onClick: handleStartTour,
        },
      ],
    },
  ];

  const savedSlug = dashboard?.profile?.slug || "";
  const publicProfileUrl = savedSlug
    ? `${window.location.origin}/social/${encodeURIComponent(savedSlug)}`
    : "";
  const subStatus = dashboard?.subscription?.status || "active";

  if (loading) {
    return (
      <>
        <SEO
          title="Social Media Card Dashboard"
          description="Manage your Blinq Social Media Card, profile links, card design and delivery details."
          path="/dashboard/social-media"
          robots="noindex, nofollow"
        />
        <div className="bq-shell flex min-h-screen items-center justify-center p-6">
          <div className="bq-bento px-8 py-10">
            <Loader label="Loading your Social Media Card dashboard" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Social Media Card Dashboard"
        description="Manage your Blinq Social Media Card, profile links, card design and delivery details."
        path="/dashboard/social-media"
        robots="noindex, nofollow"
      />

      <DashboardShell
        brandName="Blinq"
        brandTagline="Social Media Card"
        navGroups={navGroupsWithTour}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchPlaceholder="Search workspace sections…"
        topStats={[
          {
            label: "Links",
            value: String(profile.links.length),
            icon: Link2,
            tone: "mint",
          },
          {
            label: "Theme",
            value: selectedTheme.name.split(" ")[0],
            icon: Palette,
            tone: "butter",
          },
          {
            label: "Plan",
            value: subStatus,
            icon: Sparkles,
            tone: subStatus === "active" ? "sky" : "peach",
          },
        ]}
        user={{
          name: displayName,
          email: displayEmail,
          profilePhoto: profile.profilePhoto,
          role: "Social Media Card",
        }}
        profileMenuItems={[
          { label: "Home", icon: Home, onClick: () => setActiveTab("home") },
          {
            label: "Profile Studio",
            icon: LayoutDashboard,
            onClick: () => setActiveTab("overview"),
            arrow: true,
          },
          {
            label: "Insights",
            icon: BarChart3,
            onClick: () => setActiveTab("insights"),
          },
          {
            label: "Plan details",
            icon: Receipt,
            onClick: () => setActiveTab("plan"),
          },
          {
            label: "Master Dashboard",
            icon: ExternalLink,
            onClick: () => navigate("/dashboard"),
          },
        ]}
        backToStoreTo="/dashboard"
        backToStoreLabel="Master Dashboard"
        onSignOut={() => {
          void signOut({ redirectToHome: true });
          navigate("/", { replace: true });
        }}
      >
        {activeTab === "home" && (
          <DashboardHome dashboardName="Social Media Card" />
        )}

        {activeTab === "overview" && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Profile Studio"]}
              title="Profile Studio"
              actions={
                <>
                  <SecondaryButton
                    onClick={handleManualRefresh}
                    disabled={refreshing}
                  >
                    <RefreshCw
                      size={15}
                      className={refreshing ? "animate-spin" : ""}
                    />
                    {refreshing ? "Refreshing" : "Refresh"}
                  </SecondaryButton>
                  <span data-tour="save-btn" className="inline-flex">
                    <PrimaryButton
                      onClick={saveSetup}
                      disabled={
                        saving ||
                        photoUploading ||
                        slugAvailability.status !== "available"
                      }
                    >
                      {saving ? (
                        <Loader variant="button" label="Saving…" />
                      ) : (
                        <>
                          <Check size={16} /> Save profile
                        </>
                      )}
                    </PrimaryButton>
                  </span>
                </>
              }
            />

            {/* Top 3 KPI Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <SummaryStatCard
                icon={Sparkles}
                label="Product workspace"
                value="Social Card"
                meta="Active studio"
                tone="mint"
              />
              <SummaryStatCard
                icon={CreditCard}
                label="Current plan"
                value="₹149 / mo"
                meta="Billed monthly"
                tone="butter"
              />
              <SummaryStatCard
                icon={Link2}
                label="Social links"
                value={profile.links.length}
                meta={`Status: ${subStatus}`}
                tone="sky"
              />
            </div>

            {/* 2-Column Studio + Standardized Mobile Preview */}
            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
              {/* Left Editor Column */}
              <div className="flex flex-col gap-5 xl:col-span-8">
                {/* Identity & Bio Card */}
                <article className="bq-bento flex flex-col gap-5 p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                      <UserRound size={18} />
                    </span>
                    <div>
                      <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                        Social profile details
                      </h2>
                      <p className="text-[12.5px] text-[#6f6a5f]">
                        Customize your public card identity, link slug, and bio.
                      </p>
                    </div>
                  </div>

                  {/* Self identity strip */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white bq-avatar-gold text-[20px] font-extrabold text-[#1e1d1a] shadow-sm">
                        {photo ? (
                          <img
                            src={photo}
                            alt={displayName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          displayName.slice(0, 1)?.toUpperCase() || "U"
                        )}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <strong className="block truncate text-[15px] font-bold text-[#1e1d1a]">
                          {displayName}
                        </strong>
                        <span className="mt-0.5 block text-[12px] text-[#6f6a5f]">
                          Package profile photo & display name
                        </span>
                      </div>
                    </div>

                    <MediaPicker
                      value={profile.profilePhoto}
                      category="profile"
                      compact
                      onApply={applyProfilePhoto}
                      disabled={photoUploading}
                      label={photoUploading ? "Uploading…" : "Choose image"}
                      supportingText=""
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextField
                      label="Public display name"
                      value={profile.displayName}
                      onChange={(displayNameVal) =>
                        setProfile((current) => ({
                          ...current,
                          displayName: displayNameVal,
                        }))
                      }
                      placeholder="Name shown on your public profile"
                      required
                    />

                    <TextField
                      label="Public contact email"
                      value={profile.contactEmail}
                      onChange={(contactEmail) =>
                        setProfile((current) => ({ ...current, contactEmail }))
                      }
                      type="email"
                      placeholder="you@example.com"
                    />

                    <label className={`${labelClass} md:col-span-2`}>
                      <span>
                        Profile slug <span className="text-[#b45309]">*</span>
                      </span>
                      <div className="flex items-center overflow-hidden rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] transition focus-within:border-[#eab308] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#fde68a]/40">
                        <span className="border-r border-[#ece4d2] bg-[#f4ede0]/80 px-3 py-2.5 text-[13px] font-semibold text-[#6f6a5f]">
                          /social/
                        </span>
                        <input
                          type="text"
                          value={profile.slug || ""}
                          onChange={(event) =>
                            setProfile((current) => ({
                              ...current,
                              slug: event.target.value.toLowerCase(),
                            }))
                          }
                          minLength={3}
                          maxLength={50}
                          pattern="[a-z0-9]+([-.][a-z0-9]+)*"
                          autoCapitalize="none"
                          autoComplete="off"
                          spellCheck="false"
                          required
                          placeholder="your.name"
                          className="w-full border-0 bg-transparent px-3 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                        <span
                          className={
                            slugAvailability.status === "available"
                              ? "font-semibold text-[#047857]"
                              : ["taken", "reserved", "invalid", "format", "error"].includes(
                                    slugAvailability.status
                                  )
                                ? "font-semibold text-[#b91c1c]"
                                : "text-[#7a7364]"
                          }
                        >
                          {slugAvailability.status === "checking" &&
                            "Checking availability…"}
                          {slugAvailability.status === "available" &&
                            "✓ This slug is available."}
                          {slugAvailability.status === "taken" &&
                            `Already taken.${slugAvailability.suggestion ? ` Try ${slugAvailability.suggestion}.` : ""}`}
                          {slugAvailability.status === "reserved" &&
                            "This slug is reserved. Choose another."}
                          {(slugAvailability.status === "format" ||
                            slugAvailability.status === "invalid") &&
                            "Use 3–50 lowercase letters, numbers, dots, or hyphens."}
                          {slugAvailability.status === "error" &&
                            "Could not check availability. Try again."}
                          {["idle", "empty"].includes(slugAvailability.status) &&
                            "3–50 lowercase letters, numbers, dots, or hyphens."}
                        </span>
                        {slugAvailability.suggestion &&
                          slugAvailability.status === "taken" && (
                            <button
                              type="button"
                              onClick={() =>
                                setProfile((current) => ({
                                  ...current,
                                  slug: slugAvailability.suggestion,
                                }))
                              }
                              className="rounded-lg border border-[#f2d079] bg-[#fef4d1] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#92400e]"
                            >
                              Use {slugAvailability.suggestion}
                            </button>
                          )}
                      </div>
                    </label>
                  </div>
                </article>

                {/* Dynamic Profile Builder (Exact Creator Format: 31 Templates, Header, Links, Body Blocks & Sticky Save) */}
                <DynamicBuilderPanel
                  profile={{
                    ...profile,
                    displayName: profile.displayName || "Social Profile",
                  }}
                  config={builderConfig}
                  onConfigChange={setBuilderConfig}
                  onProfileChange={(key, val) =>
                    setProfile((current) => ({ ...current, [key]: val }))
                  }
                  onApplyMedia={handleBuilderMedia}
                  uploading={photoUploading}
                  dirtyCount={dirtyCount}
                  saving={saving}
                  canSave={slugAvailability.status === "available"}
                  onSave={saveSetup}
                  onReset={handleResetBuilder}
                  profileType="social"
                  activeTab={builderTab}
                  onTabChange={setBuilderTab}
                  addFieldHint="Add links, bio & profile sections"
                />
              </div>

              {/* Right Standardized Sticky Mobile Preview Column */}
              <aside className="flex flex-col items-center gap-5 xl:sticky xl:top-[96px] xl:col-span-4">
                <div data-tour="preview" className="flex justify-center">
                  <MobilePreviewFrame publicUrl={publicProfileUrl}>
                    <DynamicProfileView
                      profile={{
                        ...profile,
                        displayName: profile.displayName || "Social Profile",
                      }}
                      builderConfig={builderConfig}
                      preview
                    />
                  </MobilePreviewFrame>
                </div>
              </aside>
            </div>
          </section>
        )}

        {activeTab === "insights" && <SocialMediaInsights />}

        {activeTab === "plan" && (
          <PlanDetailsPanel
            productSlug="social-media-card"
            fallbackProductName="Social Media Card"
          />
        )}
      </DashboardShell>

      <QuickTourOverlay
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onBeforeStep={handleTourBeforeStep}
      />
    </>
  );
}
