import { memo, useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bookmark,
  Check,
  Download,
  ExternalLink,
  Eye,
  Globe,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Inbox,
  Camera,
  LayoutDashboard,
  Link2,
  Mail,
  MessageSquareQuote,
  MousePointerClick,
  Plus,
  QrCode,
  Receipt,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2,
  User,
  Users,
} from "lucide-react";

import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import MediaPicker from "../../../components/MediaPicker.jsx";
import Loader from "../../../components/common/Loader.jsx";
import SEO from "../../../components/common/SEO.jsx";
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
import {
  getAccentTextColor,
  getReadableAccent,
  profileColors,
  templateOptions,
} from "./profileDesign.js";
import {
  DynamicBuilderPanel,
  DynamicProfileView,
  QuickTourOverlay,
  normalizeBuilderConfig,
  syncBuilderIntoProfile,
} from "../../../components/profile-builder/index.js";
import DigitalProfileLeads from "../DigitalProfileLeads.jsx";
import DashboardHome from "../DashboardHome.jsx";
import EmailSignaturePanel from "../../../components/email-signature/EmailSignaturePanel.jsx";
import ProfileAnalyticsPanel from "../../../components/analytics/ProfileAnalyticsPanel.jsx";
import InstagramLiveStatsPanel from "../../../components/creator/InstagramLiveStatsPanel.jsx";

const productSlug = "creator-profile";
const kind = "creator";
const packageTemplates = templateOptions[kind];

const creatorPlatforms = [
  "Instagram",
  "YouTube",
  "TikTok",
  "X",
  "Threads",
  "Snapchat",
  "Twitch",
  "Facebook",
  "LinkedIn",
  "Pinterest",
  "Discord",
  "Spotify",
  "SoundCloud",
  "GitHub",
];

const creatorScalarFields = [
  ["Display name", "displayName", "text", "e.g. Faiz Khan"],
  ["Niche", "niche", "text", "Tech, travel, lifestyle…"],
  ["Audience", "audience", "text", "120K+ creators & founders"],
  ["Collaboration email", "collaborationEmail", "email", "collab@creator.com"],
  ["Website", "website", "url", "https://yourwebsite.com"],
];

const sectionMeta = {
  socialLinks: {
    title: "Social media links",
    subtitle: "Add your active social platforms shown in Connect.",
    icon: Share2,
    iconBg: "bg-[#dff5e8] text-[#059669]",
    fields: ["platform", "url"],
  },
  socialPosts: {
    title: "Social posts feed",
    subtitle: "Highlight recent posts, reels, or videos.",
    icon: Sparkles,
    iconBg: "bg-[#fef0b8] text-[#92400e]",
    fields: ["platform", "title", "url"],
  },
  customLinks: {
    title: "Custom links",
    subtitle: "Add merch drops, newsletters, affiliate links, or booking pages.",
    icon: Link2,
    iconBg: "bg-[#dbeafe] text-[#1d4ed8]",
    fields: ["label", "url"],
  },
  faqs: {
    title: "FAQs",
    subtitle: "Answer common brand collaboration or audience questions.",
    icon: HelpCircle,
    iconBg: "bg-[#f2edfe] text-[#7c3aed]",
    fields: ["question", "answer"],
  },
  testimonials: {
    title: "Testimonials",
    subtitle: "Showcase quotes from brand partners or collaborators.",
    icon: MessageSquareQuote,
    iconBg: "bg-[#fcebe6] text-[#dc2626]",
    fields: ["name", "role", "quote", "image"],
  },
  languages: {
    title: "Profile languages",
    subtitle: "Languages you create content in.",
    icon: Globe,
    iconBg: "bg-[#e8f3fe] text-[#2563eb]",
    fields: ["language"],
  },
};

function platformSymbol(platform) {
  return (
    {
      Instagram: "◎",
      YouTube: "▶",
      TikTok: "♪",
      X: "𝕏",
      Threads: "@",
      Snapchat: "◉",
      Twitch: "▣",
      Facebook: "f",
      LinkedIn: "in",
      Pinterest: "P",
      Discord: "◉",
      Spotify: "●",
      SoundCloud: "☁",
      GitHub: "⌘",
      "Apple Music": "♫",
    }[platform] || "↗"
  );
}

function safeExternalUrl(value) {
  try {
    const input = String(value || "").trim();
    if (!input) return "";
    const candidate = /^[a-z][a-z\d+.-]*:/i.test(input)
      ? input
      : `https://${input}`;
    const url = new URL(candidate);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function platformProfileUrl(platform, handle) {
  const value = String(handle || "").trim().replace(/^@/, "");
  if (!value) return "";
  const paths = {
    Instagram: `https://instagram.com/${value}`,
    YouTube: `https://youtube.com/@${value}`,
    TikTok: `https://tiktok.com/@${value}`,
    X: `https://x.com/${value}`,
    Threads: `https://threads.net/@${value}`,
    Snapchat: `https://www.snapchat.com/add/${value}`,
    Twitch: `https://twitch.tv/${value}`,
    Facebook: `https://facebook.com/${value}`,
    LinkedIn: `https://linkedin.com/in/${value}`,
    Pinterest: `https://pinterest.com/${value}`,
    Discord: `https://discord.com/users/${value}`,
    Spotify: `https://open.spotify.com/user/${value}`,
    SoundCloud: `https://soundcloud.com/${value}`,
    GitHub: `https://github.com/${value}`,
  };
  return paths[platform] || "";
}

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

const EMPTY_ITEMS = [];

const CollectionCard = memo(function CollectionCard({ name, items = EMPTY_ITEMS, onChange, applyMedia, uploading }) {
  const meta = sectionMeta[name];
  const Icon = meta.icon;
  const fields = meta.fields;

  const add = () =>
    onChange(name, [
      ...items,
      Object.fromEntries(
        fields.map((field) => [field, field === "platform" ? "Instagram" : ""])
      ),
    ]);

  const update = (index, field, value) =>
    onChange(
      name,
      items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    );

  return (
    <article className="bq-bento flex flex-col gap-4 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${meta.iconBg}`}
          >
            <Icon size={18} />
          </span>
          <div>
            <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">
              {meta.title}
            </h2>
            <p className="text-[12.5px] text-[#6f6a5f]">{meta.subtitle}</p>
          </div>
        </div>
        <SecondaryButton onClick={add}>
          <Plus size={15} /> Add item
        </SecondaryButton>
      </div>

      {items.length ? (
        <div className="flex flex-col gap-3">
          {items.map((item, index) => (
            <div
              key={item._id || index}
              className="flex flex-col gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="truncate text-[13.5px] font-bold text-[#1e1d1a]">
                  {item[fields[0]] || `${meta.title} ${index + 1}`}
                </strong>
                <button
                  type="button"
                  aria-label={`Remove ${meta.title} item ${index + 1}`}
                  onClick={async () => {
                    const ok = await confirmAction({
                      title: `Remove ${meta.title}?`,
                      message:
                        "This item will be removed from your profile draft.",
                      confirmLabel: "Remove item",
                      tone: "danger",
                    });
                    if (ok) {
                      onChange(
                        name,
                        items.filter((_, itemIndex) => itemIndex !== index)
                      );
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-2.5 py-1 text-[11.5px] font-semibold text-[#b91c1c] transition hover:bg-[#fbe1e1]"
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {fields
                  .filter(
                    (field) => !(name === "testimonials" && field === "image")
                  )
                  .map((field) => {
                    const label = field
                      .replace(/([A-Z])/g, " $1")
                      .replace(/^./, (l) => l.toUpperCase());
                    const isWide = [
                      "description",
                      "quote",
                      "answer",
                      "caption",
                    ].includes(field);
                    return (
                      <label
                        key={field}
                        className={`${labelClass} ${isWide ? "md:col-span-2" : ""}`}
                      >
                        <span>{label}</span>
                        {field === "platform" ? (
                          <div className="flex items-center overflow-hidden rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] focus-within:border-[#eab308]">
                            <span className="border-r border-[#ece4d2] bg-[#f4ede0]/80 px-3 py-2.5 text-[14px] font-bold text-[#1e1d1a]">
                              {platformSymbol(item[field] || "Instagram")}
                            </span>
                            <select
                              value={item[field] || "Instagram"}
                              onChange={(event) =>
                                update(index, field, event.target.value)
                              }
                              className="w-full border-0 bg-transparent px-3 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] outline-none"
                            >
                              {creatorPlatforms.map((platform) => (
                                <option key={platform}>{platform}</option>
                              ))}
                            </select>
                          </div>
                        ) : isWide ? (
                          <textarea
                            rows={2}
                            value={item[field] || ""}
                            onChange={(event) =>
                              update(index, field, event.target.value)
                            }
                            placeholder={`Enter ${label.toLowerCase()}`}
                            className={`${inputClass} resize-y`}
                          />
                        ) : (
                          <input
                            type={
                              field.toLowerCase().includes("url") ||
                              field === "thumbnail"
                                ? "url"
                                : "text"
                            }
                            value={item[field] || ""}
                            onChange={(event) =>
                              update(index, field, event.target.value)
                            }
                            placeholder={
                              field.toLowerCase().includes("url")
                                ? "https://…"
                                : `Enter ${label.toLowerCase()}`
                            }
                            className={inputClass}
                          />
                        )}
                      </label>
                    );
                  })}

                {name === "testimonials" && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3dac6] bg-[#fffdf8] p-3 md:col-span-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f4ede0] text-[13px] font-bold text-[#6f6a5f]">
                        {item.image ? (
                          <img
                            src={apiAssetUrl(item.image)}
                            alt={item.name || "Author"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <User size={18} />
                        )}
                      </span>
                      <span className="text-[12.5px] font-semibold text-[#595449]">
                        Testimonial author photo
                      </span>
                    </div>
                    <MediaPicker
                      value={item.image}
                      category="profile"
                      compact
                      disabled={uploading}
                      label={uploading ? "Uploading…" : "Choose photo"}
                      onApply={(selection) =>
                        applyMedia(`testimonial:${index}`, selection)
                      }
                      supportingText=""
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-4 py-6 text-center text-[13px] text-[#6f6a5f]">
          No items yet. Click &ldquo;Add item&rdquo; to display it on your creator profile.
        </div>
      )}
    </article>
  );
});

function CreatorMobilePreview({ profile = {}, theme = "clean", color = "#788879" }) {
  const cover = profile.coverPhoto;
  const photo = profile.profilePhoto;
  const name = profile.displayName || "Creator name";
  const subtitle = profile.niche || profile.headline || "Creator profile";
  const handle = profile.creatorHandle || "";
  const handleUrl = platformProfileUrl(
    profile.creatorPlatform || "Instagram",
    handle
  );
  const links = (profile.socialLinks || [])
    .filter((link) => safeExternalUrl(link?.url))
    .slice(0, 4);
  const isDark = theme === "midnight" || theme === "obsidian" || theme === "dark";
  const accent = getReadableAccent(color, theme) || color || "#788879";
  const accentFg = getAccentTextColor(color) || "#ffffff";

  return (
    <div
      className="flex min-h-[760px] w-full flex-col pb-8"
      style={{
        background: isDark ? "#17171a" : "#f7f4ee",
        color: isDark ? "#f4f3ef" : "#1e1d1a",
      }}
    >
      {/* Cover Banner */}
      <div className="relative h-[160px] w-full overflow-hidden bg-[#2b2924]">
        {cover ? (
          <img
            src={apiAssetUrl(cover)}
            alt="Creator profile cover banner"
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background: `linear-gradient(135deg, ${color} 0%, #1e1d1a 100%)`,
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />
      </div>

      {/* Avatar & Identity */}
      <div className="relative -mt-12 flex flex-col items-center px-5 text-center">
        <div className="flex h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-full border-4 border-[#f7f4ee] bg-[#fef0b8] shadow-lg">
          {photo ? (
            <img
              src={apiAssetUrl(photo)}
              alt={name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-[32px] font-extrabold text-[#1e1d1a]">
              {name.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>

        <span
          className="mt-2.5 text-[10px] font-bold tracking-[0.16em] uppercase"
          style={{ color: accent }}
        >
          Blinq Creator
        </span>
        <h1 className="mt-1 text-[23px] font-bold tracking-tight">{name}</h1>
        <p
          className={`text-[13px] font-medium ${
            isDark ? "text-[#b6b4ad]" : "text-[#6f6a5f]"
          }`}
        >
          {subtitle}
        </p>

        {profile.audience && (
          <span
            className="mt-2 inline-flex rounded-full px-3 py-1 text-[11px] font-semibold"
            style={{ backgroundColor: `${color}22`, color: accent }}
          >
            Audience: {profile.audience}
          </span>
        )}

        {profile.bio && (
          <p
            className={`mt-3 text-[12.5px] leading-relaxed ${
              isDark ? "text-[#cfcdc6]" : "text-[#4e4a41]"
            }`}
          >
            {profile.bio}
          </p>
        )}
      </div>

      {/* Connect Icons */}
      {(handleUrl || profile.appleMusicUrl || links.length > 0) && (
        <div className="mt-5 px-5">
          <p
            className={`mb-2.5 text-center text-[10px] font-bold tracking-[0.14em] uppercase ${
              isDark ? "text-[#a19e96]" : "text-[#7a7364]"
            }`}
          >
            Connect
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {handleUrl && (
              <span
                className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-[12px] font-bold shadow-xs"
                style={{ backgroundColor: color, color: accentFg }}
              >
                <span>{platformSymbol(profile.creatorPlatform || "Instagram")}</span>
                <span>@{handle.replace(/^@/, "")}</span>
              </span>
            )}
            {safeExternalUrl(profile.appleMusicUrl) && (
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#dfd6c1] bg-white text-[15px] font-bold text-[#1e1d1a]">
                ♫
              </span>
            )}
            {links.map((link, index) => (
              <span
                key={link.url || index}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#dfd6c1] bg-white text-[14px] font-bold text-[#1e1d1a]"
              >
                {platformSymbol(link.platform)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Custom Links */}
      {profile.customLinks?.length > 0 && (
        <div className="mt-5 flex flex-col gap-2 px-5">
          <p
            className={`text-[10px] font-bold tracking-[0.14em] uppercase ${
              isDark ? "text-[#a19e96]" : "text-[#7a7364]"
            }`}
          >
            Links
          </p>
          {profile.customLinks.map((item, idx) => (
            <div
              key={item._id || idx}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-[13px] font-semibold ${
                isDark
                  ? "border-white/10 bg-white/5 text-white"
                  : "border-[#e5dcc9] bg-white text-[#1e1d1a]"
              }`}
            >
              <span className="truncate">{item.label || "Open link"}</span>
              <ExternalLink size={14} className="shrink-0 opacity-60" />
            </div>
          ))}
        </div>
      )}

      {/* Social Posts */}
      {profile.socialPosts?.length > 0 && (
        <div className="mt-5 flex flex-col gap-2 px-5">
          <p
            className={`text-[10px] font-bold tracking-[0.14em] uppercase ${
              isDark ? "text-[#a19e96]" : "text-[#7a7364]"
            }`}
          >
            Social posts
          </p>
          {profile.socialPosts.slice(0, 3).map((item, idx) => (
            <div
              key={item._id || idx}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-[12.5px] ${
                isDark
                  ? "border-white/10 bg-white/5"
                  : "border-[#e5dcc9] bg-white"
              }`}
            >
              <strong className="truncate">
                {item.title || item.platform || "Post"}
              </strong>
              <span className="shrink-0 text-[11px] opacity-65">View ↗</span>
            </div>
          ))}
        </div>
      )}

      {/* Photo Gallery */}
      {profile.gallery?.length > 0 && (
        <div className="mt-5 px-5">
          <p
            className={`mb-2 text-[10px] font-bold tracking-[0.14em] uppercase ${
              isDark ? "text-[#a19e96]" : "text-[#7a7364]"
            }`}
          >
            Gallery
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {profile.gallery.slice(0, 6).map((item, idx) => (
              <img
                key={item._id || idx}
                src={apiAssetUrl(item.image)}
                alt={item.title || "Gallery"}
                className="aspect-square w-full rounded-xl object-cover"
              />
            ))}
          </div>
        </div>
      )}

      {/* Contact */}
      {(profile.collaborationEmail || profile.website) && (
        <div
          className={`mt-5 px-5 text-center text-[11.5px] ${
            isDark ? "text-[#b6b4ad]" : "text-[#6f6a5f]"
          }`}
        >
          {profile.collaborationEmail && <p>{profile.collaborationEmail}</p>}
          {profile.website && <p className="truncate">{profile.website}</p>}
        </div>
      )}

      <footer
        className={`mt-auto pt-8 text-center text-[10.5px] ${
          isDark ? "text-[#8e8c85]" : "text-[#938c7e]"
        }`}
      >
        Blinq · Tap or scan to connect
      </footer>
    </div>
  );
}

function CreatorInsights() {
  const { session } = useAuth();
  const [period, setPeriod] = useState("month");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiRequest(`/profile-cards/${productSlug}/insights?period=${period}`, {
      token: session?.accessToken,
    })
      .then((result) => {
        if (!cancelled) setData(result.data);
      })
      .catch((requestError) => {
        if (!cancelled && !requestError.notificationShown) {
          notifyError(
            requestError.message || "Could not load profile analytics."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period, session?.accessToken]);

  const chart = Array.isArray(data?.chart) ? data.chart : [];
  const countries = Array.isArray(data?.countries) ? data.countries : [];
  const totals = data?.totals || {};
  const maxCountry = Math.max(
    1,
    ...countries.map((item) => Number(item.count) || 0)
  );

  const periodLabel =
    period === "week"
      ? "Last 7 days"
      : period === "month"
        ? "Last 30 days"
        : "Last 12 months";

  const periodTabs = (
    <div
      role="tablist"
      aria-label="Analytics time range"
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
          breadcrumbs={["Workspace", "Analytics"]}
          title="Analytics"
          actions={periodTabs}
        />
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading analytics" />
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-5" aria-busy={loading}>
      <PageHeader
        breadcrumbs={["Workspace", "Analytics"]}
        title="Analytics"
        actions={periodTabs}
      />

      {loading && (
        <div className="bq-bento py-3">
          <Loader variant="compact" label="Refreshing analytics" />
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryStatCard
              icon={Eye}
              label="Profile views"
              value={Number(totals.views || 0).toLocaleString("en-IN")}
              meta={periodLabel}
              tone="mint"
            />
            <SummaryStatCard
              icon={Users}
              label="Unique visitors"
              value={Number(totals.uniqueVisitors || 0).toLocaleString("en-IN")}
              meta="Distinct sessions"
              tone="sky"
            />
            <SummaryStatCard
              icon={MousePointerClick}
              label="Link & CTA clicks"
              value={(
                (Number(totals.linkClicks) || 0) +
                (Number(totals.ctaClicks) || 0)
              ).toLocaleString("en-IN")}
              meta="Outgoing engagement"
              tone="butter"
            />
            <SummaryStatCard
              icon={Mail}
              label="Leads"
              value={Number(totals.leads || 0).toLocaleString("en-IN")}
              meta="Inquiries received"
              tone="violet"
            />
            <SummaryStatCard
              icon={Bookmark}
              label="Saves"
              value={Number(totals.saves || 0).toLocaleString("en-IN")}
              meta="Contact saves"
              tone="emerald"
            />
            <SummaryStatCard
              icon={Download}
              label="vCard downloads"
              value={Number(totals.vcardDownloads || 0).toLocaleString("en-IN")}
              meta="Saved to address book"
              tone="peach"
            />
          </div>

          <TrendAreaCard
            title={`Views & QR/NFC activity (${periodLabel})`}
            primaryLabel="Profile views"
            secondaryLabel="QR + NFC scans"
            data={chart.map((row) => ({
              label: row.label || "",
              views: Number(row.views) || 0,
              scans: (Number(row.qr) || 0) + (Number(row.nfc) || 0),
            }))}
            primaryKey="views"
            secondaryKey="scans"
            formatValue={(v) => Number(v || 0).toLocaleString("en-IN")}
          />

          <ProgressListCard
            title="Top visitor countries"
            items={countries.map((country, idx) => {
              const count = Number(country.count) || 0;
              const tones = ["mint", "sky", "butter", "violet", "peach"];
              return {
                key: `${country.name}-${idx}`,
                icon: Globe,
                label: country.name || "Unknown",
                value: count.toLocaleString("en-IN"),
                percent: Math.min(100, (count / maxCountry) * 100),
                tone: tones[idx % tones.length],
              };
            })}
            emptyText="Country breakdown appears when requests include location headers."
          />
        </>
      )}
    </section>
  );
}

export default function CreatorDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, signOut } = useAuth();
  const token = session?.accessToken;

  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState({});
  const [builderConfig, setBuilderConfig] = useState(() =>
    normalizeBuilderConfig({})
  );
  const [savedBuilderJson, setSavedBuilderJson] = useState("");
  const [savedProfileJson, setSavedProfileJson] = useState("");
  const [activeTab, setActiveTab] = useState("home");
  const [builderTab, setBuilderTab] = useState("content");
  const [tourOpen, setTourOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [slugAvailability, setSlugAvailability] = useState({
    status: "idle",
    suggestion: "",
  });

  const currentTheme = profile.theme || dashboard?.profile?.theme;
  const selectedTheme = packageTemplates.some((t) => t.id === currentTheme)
    ? currentTheme
    : packageTemplates[0].id;

  const refresh = useCallback(async () => {
    const result = await apiRequest(`/profile-cards/${productSlug}/dashboard`, {
      token,
    });
    const profileData = {
      ...(result.data.profile?.data || {}),
      slug: result.data.profile?.slug || result.data.profile?.data?.slug || "",
    };
    if (!profileData.creatorHandle && profileData.headline) {
      const legacyHandle = String(profileData.headline).match(
        /(?:^@|·\s*@)([a-z0-9._-]+)/i
      )?.[1];
      if (legacyHandle) {
        profileData.creatorHandle = legacyHandle;
        profileData.creatorPlatform = String(profileData.headline).includes("·")
          ? String(profileData.headline).split("·")[0].trim()
          : "Instagram";
      }
    }
    profileData.headline = profileData.niche || "";
    const hydrated = normalizeBuilderConfig(profileData);
    setDashboard(result.data);
    setProfile(profileData);
    setBuilderConfig(hydrated);
    setSavedBuilderJson(JSON.stringify(hydrated));
    setSavedProfileJson(JSON.stringify(profileData));
    return result.data;
  }, [token]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const igStatus = params.get("ig");
    if (!igStatus) return;
    setActiveTab("instagram");
    if (igStatus === "connected") {
      notifySuccess("Instagram connected! Live stats synced.");
    } else if (igStatus === "cancelled") {
      notifyError("Instagram connection was cancelled.");
    } else {
      notifyError("Could not connect Instagram. Please try again.");
    }
    params.delete("ig");
    const nextSearch = params.toString();
    navigate({ pathname: location.pathname, search: nextSearch ? `?${nextSearch}` : "" }, { replace: true });
  }, [location.pathname, location.search, navigate]);

  useEffect(() => {
    if (!token) {
      navigate("/signin", {
        replace: true,
        state: { from: { pathname: location.pathname } },
      });
      return undefined;
    }
    let cancelled = false;
    refresh()
      .catch((requestError) => {
        if (cancelled) return;
        if (requestError.message?.includes("active subscription")) {
          navigate("/dashboard", { replace: true });
        } else if (!requestError.notificationShown) {
          notifyError(
            requestError.message || "Could not load this profile workspace."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, navigate, location.pathname, refresh]);

  useEffect(() => {
    const slug = String(profile.slug || "").trim().toLowerCase();
    if (
      slug.length < 3 ||
      slug.length > 40 ||
      !/^[a-z0-9]+(?:[-.][a-z0-9]+)*$/.test(slug)
    ) {
      setSlugAvailability({
        status: slug ? "invalid" : "empty",
        suggestion: "",
      });
      return undefined;
    }
    let cancelled = false;
    setSlugAvailability({ status: "checking", suggestion: "" });
    const timer = window.setTimeout(async () => {
      try {
        const result = await apiRequest(
          `/profile-cards/${productSlug}/slug-availability?slug=${encodeURIComponent(slug)}`,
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
        if (!cancelled)
          setSlugAvailability({ status: "error", suggestion: "" });
      }
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [profile.slug, token]);

  const updateProfile = useCallback(
    (key, value) => setProfile((current) => ({ ...current, [key]: value })),
    []
  );

  async function applyMedia(target, selection, blockId = null) {
    setUploading(true);
    try {
      let imageUrl = selection.url;
      if (selection.file) {
        const form = new FormData();
        form.append("photo", selection.file);
        const result = await apiRequest(`/profile-cards/${productSlug}/media`, {
          method: "POST",
          token,
          body: form,
        });
        imageUrl = result.data.url;
      }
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
                      {
                        title:
                          selection.file?.name?.replace(/\.[^.]+$/, "") ||
                          "Gallery image",
                        image: imageUrl,
                        caption: "",
                      },
                    ],
                  },
                }
              : block
          ),
        }));
      } else if (target === "gallery") {
        updateProfile("gallery", [
          ...(profile.gallery || []),
          {
            title:
              selection.file?.name?.replace(/\.[^.]+$/, "") || "Gallery image",
            image: imageUrl,
            caption: "",
          },
        ]);
      } else if (target.startsWith("testimonial:")) {
        const index = Number(target.split(":")[1]);
        updateProfile(
          "testimonials",
          (profile.testimonials || []).map((item, itemIndex) =>
            itemIndex === index ? { ...item, image: imageUrl } : item
          )
        );
      } else {
        updateProfile(target, imageUrl);
      }
      notifySuccess("Image selected. Save changes to publish it.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(requestError.message || "Could not upload this image.");
      }
    } finally {
      setUploading(false);
    }
  }

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
      notifySuccess("Creator profile refreshed.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(requestError.message || "Could not refresh profile.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  async function saveProfile() {
    setSaving(true);
    try {
      if (!["available", "error"].includes(slugAvailability.status)) {
        throw new Error("Choose an available profile URL slug before saving.");
      }
      const synced = syncBuilderIntoProfile(profile, builderConfig);
      const profilePayload = {
        ...synced,
        headline: synced.niche || "",
        theme: selectedTheme,
      };
      const result = await apiRequest(`/profile-cards/${productSlug}/profile`, {
        method: "PUT",
        token,
        body: { profile: profilePayload },
      });
      await refresh();
      notifySuccess(result.message || "Profile saved.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(requestError.message || "Could not save profile changes.");
      }
    } finally {
      setSaving(false);
    }
  }

  const handleResetBuilder = () => {
    try {
      if (savedBuilderJson) setBuilderConfig(JSON.parse(savedBuilderJson));
      if (savedProfileJson) setProfile(JSON.parse(savedProfileJson));
    } catch {
      // Ignore parse errors
    }
  };

  const dirtyCount =
    (savedBuilderJson && JSON.stringify(builderConfig) !== savedBuilderJson ? 1 : 0) +
    (savedProfileJson && JSON.stringify(profile) !== savedProfileJson ? 1 : 0);

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "edit-content", label: "Creator Studio", icon: LayoutDashboard },
    { id: "leads", label: "Leads", icon: Inbox },
    { id: "email-signature", label: "Email Signature", icon: Mail },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    // Hidden until Meta Business Verification is approved:
    // { id: "instagram", label: "Instagram & Media Kit", icon: Camera },
    ...(dashboard?.canManageSubscription
      ? [{ id: "plan", label: "Plan details", icon: Receipt }]
      : []),
  ];

  const handleStartTour = useCallback(() => {
    setActiveTab("edit-content");
    setBuilderTab("content");
    window.setTimeout(() => setTourOpen(true), 80);
  }, []);

  const handleTourBeforeStep = useCallback((step) => {
    if (step?.builderTab) {
      setBuilderTab(step.builderTab);
    }
  }, []);

  const creatorNavGroups = [
    { label: "Workspace", items: navItems },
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
  const savedPublicUrl = dashboard?.profile?.slug
    ? `${window.location.origin}/${encodeURIComponent(dashboard.profile.slug)}`
    : "";
  const displayName =
    profile.displayName || session?.user?.name || "Creator Profile";
  const accountEmail = dashboard?.user?.email || session?.user?.email || "";
  const subStatus = dashboard?.subscription?.status || "active";

  if (loading) {
    return (
      <>
        <SEO
          title="Creator Profile Dashboard"
          description="Showcase your content, channels, and collaboration links."
          path="/dashboard/creator"
          robots="noindex, nofollow"
        />
        <div className="bq-shell flex min-h-screen items-center justify-center p-6">
          <div className="bq-bento px-8 py-10">
            <Loader label="Loading your Creator Profile" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Creator Profile Dashboard"
        description="Showcase your content, channels, and collaboration links."
        path="/dashboard/creator"
        robots="noindex, nofollow"
      />

      <DashboardShell
        brandName="Blinq"
        brandTagline="Creator Profile"
        navGroups={creatorNavGroups}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchPlaceholder="Search workspace sections…"
        topStats={[
          {
            label: "Links",
            value: String(
              (profile.socialLinks?.length || 0) +
                (profile.customLinks?.length || 0)
            ),
            icon: Link2,
            tone: "butter",
          },
          {
            label: "Profile",
            value: dashboard?.profile?.slug ? "Live" : "Draft",
            icon: QrCode,
            tone: dashboard?.profile?.slug ? "mint" : "peach",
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
          email: accountEmail,
          profilePhoto: profile.profilePhoto || session?.user?.profilePhoto,
          role: "Creator Profile",
        }}
        profileMenuItems={[
          ...navItems.map((item) => ({
            label: item.label,
            icon: item.icon,
            onClick: () => setActiveTab(item.id),
            arrow: item.id === "edit-content",
          })),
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
          <DashboardHome dashboardName="Creator Profile" />
        )}

        {activeTab === "edit-content" && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Creator Studio"]}
              title="Creator Studio"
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
                      onClick={saveProfile}
                      disabled={
                        saving ||
                        uploading ||
                        !["available", "error"].includes(slugAvailability.status)
                      }
                    >
                      {saving ? (
                        <Loader variant="button" label="Saving…" />
                      ) : (
                        <>
                          <Check size={16} /> Save changes
                        </>
                      )}
                    </PrimaryButton>
                  </span>
                </>
              }
            />

            {/* 3 KPI Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <SummaryStatCard
                icon={Sparkles}
                label="Product workspace"
                value="Creator"
                meta={profile.niche || "Content & collaborations"}
                tone="mint"
              />
              <SummaryStatCard
                icon={QrCode}
                label="Profile status"
                value={dashboard?.profile?.slug ? "Published" : "Draft"}
                meta={
                  dashboard?.profile?.slug
                    ? `/${dashboard.profile.slug}`
                    : "Choose slug to publish"
                }
                tone="butter"
              />
              <SummaryStatCard
                icon={Link2}
                label="Total links"
                value={String(
                  (profile.socialLinks?.length || 0) +
                    (profile.customLinks?.length || 0)
                )}
                meta="Social & custom links"
                tone="sky"
              />
            </div>

            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
              <div className="flex flex-col gap-5 xl:col-span-8">
                {/* Identity & Media Card */}
                <article className="bq-bento flex flex-col gap-5 p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                        <User size={18} />
                      </span>
                      <div>
                        <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                          Creator identity & contact
                        </h2>
                        <p className="text-[12.5px] text-[#6f6a5f]">
                          Showcase your content, handle, bio, and collaboration links.
                        </p>
                      </div>
                    </div>
                    <StatusPill
                      tone={dashboard?.profile?.slug ? "mint" : "neutral"}
                    >
                      {dashboard?.profile?.slug ? "Live" : "Draft"}
                    </StatusPill>
                  </div>

                  {/* Photo Row (Cover photo lives in the common Builder Header cover section below) */}
                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bq-avatar-gold text-[18px] font-bold text-[#1e1d1a]">
                          {profile.profilePhoto ? (
                            <img
                              src={apiAssetUrl(profile.profilePhoto)}
                              alt="Profile"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            displayName.charAt(0).toUpperCase()
                          )}
                        </span>
                        <div className="min-w-0 leading-tight">
                          <strong className="block truncate text-[13.5px] font-bold text-[#1e1d1a]">
                            Profile photo
                          </strong>
                          <span className="text-[11.5px] text-[#6f6a5f]">
                            Avatar image
                          </span>
                        </div>
                      </div>
                      <MediaPicker
                        value={profile.profilePhoto}
                        category="profile"
                        compact
                        label={uploading ? "Uploading…" : "Change"}
                        onApply={(selection) =>
                          applyMedia("profilePhoto", selection)
                        }
                        disabled={uploading}
                        supportingText=""
                      />
                    </div>
                  </div>

                  {/* Scalar Fields */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {creatorScalarFields.map(
                      ([label, key, type = "text", placeholder]) => (
                        <label
                          key={key}
                          className={`${labelClass} ${
                            type === "textarea" ? "md:col-span-2" : ""
                          }`}
                        >
                          <span>{label}</span>
                          {type === "textarea" ? (
                            <textarea
                              rows={3}
                              value={profile[key] || ""}
                              onChange={(event) =>
                                updateProfile(key, event.target.value)
                              }
                              placeholder={placeholder}
                              className={`${inputClass} resize-y`}
                            />
                          ) : (
                            <input
                              type={type}
                              value={profile[key] || ""}
                              onChange={(event) =>
                                updateProfile(key, event.target.value)
                              }
                              placeholder={placeholder}
                              className={inputClass}
                            />
                          )}
                        </label>
                      )
                    )}

                    {/* Creator Handle */}
                    <label className={`${labelClass} md:col-span-2`}>
                      <span>Creator handle</span>
                      <div className="flex items-center overflow-hidden rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] transition focus-within:border-[#eab308] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#fde68a]/40">
                        <div className="flex items-center gap-1.5 border-r border-[#ece4d2] bg-[#f4ede0]/80 px-2.5 py-2">
                          <span className="text-[14px] font-bold text-[#1e1d1a]">
                            {platformSymbol(
                              profile.creatorPlatform || "Instagram"
                            )}
                          </span>
                          <select
                            aria-label="Creator handle platform"
                            value={profile.creatorPlatform || "Instagram"}
                            onChange={(event) =>
                              updateProfile(
                                "creatorPlatform",
                                event.target.value
                              )
                            }
                            className="border-0 bg-transparent text-[13px] font-semibold text-[#1e1d1a] outline-none"
                          >
                            {creatorPlatforms.map((platform) => (
                              <option key={platform}>{platform}</option>
                            ))}
                          </select>
                        </div>
                        <span className="pl-3 text-[13.5px] font-bold text-[#7a7364]">
                          @
                        </span>
                        <input
                          aria-label="Creator handle"
                          maxLength={50}
                          pattern="[a-zA-Z0-9._-]*"
                          autoCapitalize="none"
                          autoComplete="off"
                          value={(profile.creatorHandle || "").replace(/^@/, "")}
                          onChange={(event) =>
                            updateProfile(
                              "creatorHandle",
                              event.target.value
                                .replace(/^@/, "")
                                .replace(/[^a-zA-Z0-9._-]/g, "")
                            )
                          }
                          placeholder="beingfaizee"
                          className="w-full border-0 bg-transparent px-1.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] outline-none"
                        />
                      </div>
                    </label>

                    <label className={`${labelClass} md:col-span-2`}>
                      <span>Apple Music</span>
                      <input
                        type="url"
                        value={profile.appleMusicUrl || ""}
                        onChange={(event) =>
                          updateProfile("appleMusicUrl", event.target.value)
                        }
                        placeholder="https://music.apple.com/…"
                        className={inputClass}
                      />
                    </label>

                    {/* Slug */}
                    <label className={`${labelClass} md:col-span-2`}>
                      <span>
                        Profile URL slug{" "}
                        <span className="text-[#b45309]">*</span>
                      </span>
                      <div className="flex items-center overflow-hidden rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] transition focus-within:border-[#eab308] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#fde68a]/40">
                        <span className="border-r border-[#ece4d2] bg-[#f4ede0]/80 px-3 py-2.5 text-[13px] font-semibold text-[#6f6a5f]">
                          {window.location.host}/
                        </span>
                        <input
                          required
                          minLength={3}
                          maxLength={40}
                          pattern="[a-z0-9]+([-.][a-z0-9]+)*"
                          autoCapitalize="none"
                          autoComplete="off"
                          spellCheck="false"
                          value={profile.slug || ""}
                          onChange={(event) =>
                            updateProfile(
                              "slug",
                              event.target.value.toLowerCase()
                            )
                          }
                          placeholder="your.name"
                          className="w-full border-0 bg-transparent px-3 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                        <span
                          className={
                            slugAvailability.status === "available"
                              ? "font-semibold text-[#047857]"
                              : ["taken", "reserved", "format", "invalid", "error"].includes(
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
                            "Use 3–40 lowercase letters, numbers, dots, or hyphens."}
                          {slugAvailability.status === "error" &&
                            "Could not check availability. Saving will validate it on the server."}
                          {["idle", "empty"].includes(slugAvailability.status) &&
                            "3–40 lowercase letters, numbers, dots, or hyphens."}
                        </span>
                        {slugAvailability.suggestion &&
                          slugAvailability.status === "taken" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateProfile(
                                  "slug",
                                  slugAvailability.suggestion
                                )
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

                {/* Dynamic Profile Builder (Templates, Colors, Style, Drag Actions & Body Blocks) */}
                <DynamicBuilderPanel
                  profile={profile}
                  config={builderConfig}
                  onConfigChange={setBuilderConfig}
                  onProfileChange={updateProfile}
                  onApplyMedia={applyMedia}
                  uploading={uploading}
                  dirtyCount={dirtyCount}
                  saving={saving}
                  canSave={["available", "error"].includes(slugAvailability.status)}
                  onSave={saveProfile}
                  onReset={handleResetBuilder}
                  activeTab={builderTab}
                  onTabChange={setBuilderTab}
                  profileType="creator"
                />
              </div>

              {/* Right Standardized Sticky Mobile Preview (exact parity with live URL) */}
              <aside className="flex flex-col items-center gap-5 xl:sticky xl:top-[96px] xl:col-span-4">
                <div data-tour="preview" className="flex justify-center">
                  <MobilePreviewFrame publicUrl={savedPublicUrl}>
                    <DynamicProfileView
                      profile={profile}
                      builderConfig={builderConfig}
                      preview
                    />
                  </MobilePreviewFrame>
                </div>
              </aside>
            </div>
          </section>
        )}

        {activeTab === "leads" && (
          <DigitalProfileLeads productSlug={productSlug} />
        )}

        {activeTab === "email-signature" && (
          <EmailSignaturePanel
            breadcrumbs={["Workspace", "Email Signature"]}
            data={{
              name: profile.displayName || dashboard?.user?.name || "",
              title: profile.niche || profile.headline || "Content Creator",
              company: profile.audience || "",
              phone: profile.contactPhone
                ? `${profile.contactPhoneCountryCode || "+91"} ${profile.contactPhone}`.trim()
                : "",
              email: profile.collaborationEmail || profile.contactEmail || dashboard?.user?.email || "",
              website: savedPublicUrl || profile.website || "",
              address: "",
              photoUrl: profile.profilePhoto ? apiAssetUrl(profile.profilePhoto) : "",
              logoUrl: profile.logo ? apiAssetUrl(profile.logo) : "",
              coverUrl: profile.coverPhoto ? apiAssetUrl(profile.coverPhoto) : "",
              tagline: profile.tagline || profile.bio?.slice(0, 56) || "",
              qrCodeImage: dashboard?.qrCodeImage || "",
              socials: [
                ...(builderConfig?.actions || [])
                  .filter((a) => a.visible !== false && a.value)
                  .map((a) => ({ platform: a.type || a.label, url: a.value })),
                ...((profile.socialLinks || []).filter((s) => s?.url)),
              ],
            }}
          />
        )}

        {activeTab === "analytics" && (
        <ProfileAnalyticsPanel productSlug={productSlug} profileUrl={savedPublicUrl} />
      )}

        {activeTab === "instagram" && (
          <InstagramLiveStatsPanel profileUrl={savedPublicUrl} />
        )}

        {activeTab === "plan" && dashboard?.canManageSubscription && (
          <PlanDetailsPanel
            productSlug={productSlug}
            fallbackProductName="Creator Profile"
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
