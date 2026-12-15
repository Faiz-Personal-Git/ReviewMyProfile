import { useCallback, useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";

import { confirmAction, useNotificationMessage } from '../../../common/notifications.js';
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import Loader from "../../../components/common/Loader.jsx";
import SEO from "../../../components/common/SEO.jsx";
import MediaPicker from "../../../components/MediaPicker.jsx";
import SocialMediaPublicPreview from "./SocialMediaPublicPreview.jsx";
import PackageCardMarketplace from "../../../components/PackageCardMarketplace.jsx";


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

const dashboardTabs = [
  ["home", "⌂", "Home"], ["overview", "▦", "Overview"],
  ["insights", "▤", "Insights"],
  ["plan", "₹", "Plan details"],
];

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
    <label className="gr-field">
      <span>
        {label}
        {required && <b> *</b>}
      </span>

      <input
        type={type}
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        placeholder={placeholder}
        disabled={disabled}
      />
    </label>
  );
}

function getProfileState(data) {
  const profile = data?.profile || {};

  return {
    displayName: profile.displayName || profile.name || "",
    profilePhoto: profile.profilePhoto || "",
    contactEmail: profile.contactEmail || profile.email || "",
    bio: profile.bio || "",
    slug: profile.slug || "",
    theme: profile.theme || "classic",
    themeColor: profile.themeColor || "#28724e",
    themeId: profile.themeId || "emerald",
    links: Array.isArray(profile.links) ? profile.links : [],
  };
}


const bounds = {
  left: 44,
  right: 982,
  top: 24,
  bottom: 260,
};

const chartX = (index, count) =>
  count < 2
    ? 513
    : bounds.left +
    (index / (count - 1)) * (bounds.right - bounds.left);

const chartY = (value, max) =>
  bounds.bottom -
  (Math.max(0, Number(value) || 0) / Math.max(1, max)) *
  (bounds.bottom - bounds.top);

function SocialScanChart({ points = [] }) {
  const [hover, setHover] = useState(null);

  const chartData = useMemo(() => {
    const safePoints = Array.isArray(points) ? points : [];

    const max = Math.max(
      1,
      ...safePoints.flatMap((item) => [
        Number(item.scans) || 0,
        Number(item.clicks) || 0,
      ])
    );

    const scanLine = safePoints
      .map(
        (item, index) =>
          `${index ? "L" : "M"} ${chartX(
            index,
            safePoints.length
          )} ${chartY(item.scans, max)}`
      )
      .join(" ");

    const clickLine = safePoints
      .map(
        (item, index) =>
          `${index ? "L" : "M"} ${chartX(
            index,
            safePoints.length
          )} ${chartY(item.clicks, max)}`
      )
      .join(" ");

    const area = safePoints.length
      ? `${scanLine} L ${chartX(
        safePoints.length - 1,
        safePoints.length
      )} ${bounds.bottom} L ${chartX(
        0,
        safePoints.length
      )} ${bounds.bottom} Z`
      : "";

    const labels =
      safePoints.length <= 7
        ? safePoints.map((_, index) => index)
        : [
          0,
          Math.round((safePoints.length - 1) / 4),
          Math.round((safePoints.length - 1) / 2),
          Math.round((safePoints.length - 1) * 0.75),
          safePoints.length - 1,
        ];

    return {
      points: safePoints,
      max,
      scanLine,
      clickLine,
      area,
      labels,
    };
  }, [points]);

  const selected =
    hover === null ? null : chartData.points[hover] || null;

  function inspect(event) {
    if (chartData.points.length < 2) return;

    const rect = event.currentTarget.getBoundingClientRect();

    if (!rect.width) return;

    const position = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width)
    );

    setHover(
      Math.round(position * (chartData.points.length - 1))
    );
  }

  const tooltipPosition =
    hover === null || chartData.points.length < 2
      ? 50
      : Math.max(
        7,
        Math.min(
          82,
          (hover / (chartData.points.length - 1)) * 100
        )
      );

  return (
    <section className="gr-panel gr-pro-chart-panel">
      <header className="gr-pro-chart-header">
        <div>
          <p className="gr-eyebrow">PROFILE ENGAGEMENT</p>
          <h3>Visits and link clicks</h3>
          <p>
            Compare profile visits with taps on your social links.
          </p>
        </div>

        <div className="gr-pro-legend">
          <span>
            <i className="legend-scans" />
            Profile visits
          </span>

          <span>
            <i className="legend-clicks" />
            Link clicks
          </span>
        </div>
      </header>

      <div
        className="gr-pro-chart-area"
        onMouseMove={inspect}
        onMouseLeave={() => setHover(null)}
      >
        <svg
          className="gr-pro-chart"
          viewBox="0 0 1000 310"
          preserveAspectRatio="none"
          role="img"
          aria-label="Interactive chart of social profile scans"
        >
          <defs>
            <linearGradient
              id="social-scan-gradient"
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#798879"
                stopOpacity=".24"
              />
              <stop
                offset="100%"
                stopColor="#798879"
                stopOpacity=".01"
              />
            </linearGradient>
          </defs>

          {[0, 1, 2, 3, 4].map((index) => {
            const lineY =
              bounds.top +
              index * ((bounds.bottom - bounds.top) / 4);

            return (
              <g key={index}>
                <line
                  x1={bounds.left}
                  x2={bounds.right}
                  y1={lineY}
                  y2={lineY}
                  className="gr-pro-gridline"
                />

                <text
                  x="3"
                  y={lineY + 3}
                  className="gr-pro-axis-label"
                >
                  {Math.round(
                    (chartData.max * (4 - index)) / 4
                  )}
                </text>
              </g>
            );
          })}

          {chartData.points.length > 0 && (
            <>
              <path
                d={chartData.area}
                fill="url(#social-scan-gradient)"
              />

              <path
                d={chartData.scanLine}
                className="gr-pro-line gr-social-line"
              />

              <path
                d={chartData.clickLine}
                className="gr-pro-line gr-social-click-line"
              />

              {chartData.points.map((item, index) => (
                <circle
                  key={item.key || index}
                  cx={chartX(index, chartData.points.length)}
                  cy={chartY(item.scans, chartData.max)}
                  r={hover === index ? 6 : 3.5}
                  className="gr-social-dot"
                />
              ))}

              {selected && (
                <line
                  x1={chartX(hover, chartData.points.length)}
                  x2={chartX(hover, chartData.points.length)}
                  y1={bounds.top}
                  y2={bounds.bottom}
                  className="gr-pro-crosshair"
                />
              )}
            </>
          )}
        </svg>

        {selected && (
          <div
            className="gr-pro-tooltip"
            style={{ left: `${tooltipPosition}%` }}
          >
            <b>{selected.label}</b>

            <span>
              {Number(selected.scans) || 0} profile visits ·{" "}
              {Number(selected.clicks) || 0} link clicks
            </span>

            <span>
              {Number(selected.qr) || 0} QR ·{" "}
              {Number(selected.nfc) || 0} NFC
            </span>
          </div>
        )}

        <div className="gr-pro-xlabels">
          {chartData.labels.map((index) => (
            <span key={chartData.points[index]?.key || index}>
              {chartData.points[index]?.label}
            </span>
          ))}
        </div>

        {!chartData.points.some(
          (item) => Number(item.scans) > 0
        ) && (
            <div className="gr-pro-no-data">
              No profile scans in this date range yet
            </div>
          )}
      </div>
    </section>
  );
}

function Metric({ label, value, detail, tone }) {
  const numericValue = Number(value) || 0;

  return (
    <article className={`gr-pro-kpi ${tone || ""}`}>
      <span className="gr-pro-kpi__icon">↗</span>
      <small>{label}</small>
      <b>{numericValue.toLocaleString("en-IN")}</b>
      <em>{detail}</em>
    </article>
  );
}

function SocialMediaInsights() {
  const { session } = useAuth();

  const [period, setPeriod] = useState("week");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useNotificationMessage('error');

  useEffect(() => {
    let cancelled = false;

    async function loadInsights() {
      setLoading(true);
      setError("");

      try {
        const result = await apiRequest(
          `/social-media/insights?period=${period}`,
          { token: session?.accessToken }
        );

        if (!cancelled) {
          setData(result?.data || null);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError.message ||
            "Could not load profile insights."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadInsights();

    return () => {
      cancelled = true;
    };
  }, [period, session?.accessToken]);

  const chartPoints = Array.isArray(data?.chart)
    ? data.chart
    : [];

  const popularLinks = Array.isArray(data?.popularLinks)
    ? data.popularLinks
    : [];

  const devices = Array.isArray(data?.devices)
    ? data.devices
    : [];

  const browsers = Array.isArray(data?.browsers)
    ? data.browsers
    : [];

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

  if (loading && !data) {
    return (
      <Loader
        variant="inline"
        label="Preparing your profile insights..."
      />
    );
  }

  return (
    <div
      className={`gr-analytics-page ${loading ? "is-refreshing" : ""
        }`}
      aria-busy={loading}
    >
      {loading && <Loader variant="compact" label="Refreshing insights..." />}
      <div className="gr-pro-overview">
        <div>
          <p className="gr-eyebrow">PROFILE PERFORMANCE</p>
          <h2>Social Media insights</h2>
          <p>
            See how often people open your profile from a scan or NFC tap.
          </p>
        </div>

        <div
          className="gr-period-tabs"
          role="tablist"
          aria-label="Insights date range"
        >
          {[
            ["week", "7 days"],
            ["month", "30 days"],
            ["year", "12 months"],
          ].map(([key, label]) => (
            <button
              type="button"
              role="tab"
              aria-selected={period === key}
              className={period === key ? "is-active" : ""}
              onClick={() => setPeriod(key)}
              key={key}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="gr-alert gr-alert--error" role="alert">
          {error}
        </p>
      )}

      {data && (
        <>
          <div className="gr-pro-kpis">
            <Metric
              label="PROFILE VISITS"
              value={total}
              detail={`${unique.toLocaleString(
                "en-IN"
              )} unique scan sessions`}
            />

            <Metric
              label="SOCIAL LINK CLICKS"
              value={linkClicks}
              detail={`${Number(data.clickThroughRate) || 0}% visit-to-click rate`}
              tone="gold"
            />

            <Metric
              label="QR SCANS"
              value={qr}
              detail={`${total ? Math.round((qr / total) * 100) : 0}% of profile visits`}
              tone="violet"
            />

            <Metric
              label="NFC TAPS"
              value={nfc}
              detail={`${total ? Math.round((nfc / total) * 100) : 0}% of profile visits`}
              tone="blue"
            />
          </div>

          <div className="gr-pro-comparison">
            <span>
              Scans are recorded when a QR or NFC profile link is opened.
            </span>
            <b>{periodLabel}</b>
          </div>

          <SocialScanChart points={chartPoints} />

          <div className="gr-pro-grid gr-pro-grid--two">
            <section className="gr-panel gr-pro-panel">
              <header className="gr-pro-panel-heading">
                <div>
                  <p className="gr-eyebrow">CONTENT PERFORMANCE</p>
                  <h3>Most opened social links</h3>
                </div>
              </header>

              {popularLinks.length ? (
                <div className="gr-browser-list">
                  {popularLinks.map((link, index) => {
                    const clicks = Number(link.clicks) || 0;
                    const percentage = linkClicks
                      ? Math.min(100, (clicks / linkClicks) * 100)
                      : 0;

                    return (
                      <div
                        key={`${link.platform}-${link.url || index}`}
                      >
                        <span>{link.platform}</span>
                        <i>
                          <em style={{ width: `${percentage}%` }} />
                        </i>
                        <small>{clicks}</small>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="gr-pro-empty">
                  Link click data will appear after visitors open a social link.
                </div>
              )}
            </section>

            <section className="gr-panel gr-pro-panel">
              <header className="gr-pro-panel-heading">
                <div>
                  <p className="gr-eyebrow">AUDIENCE</p>
                  <h3>Devices and browsers</h3>
                </div>
              </header>

              {devices.length ? (
                <div className="gr-browser-list">
                  {audienceItems.map((device, index) => {
                    const count = Number(device.count) || 0;
                    const percentage = total
                      ? Math.min(100, (count / total) * 100)
                      : 0;

                    return (
                      <div key={`${device.name}-${index}`}>
                        <span>{device.name}</span>
                        <i>
                          <em style={{ width: `${percentage}%` }} />
                        </i>
                        <small>{count}</small>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="gr-pro-empty">
                  Audience information will show after profile visits.
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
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
    <section className="gr-panel social-mobile-preview">
      <div className="social-mobile-preview__frame">
        <div
          className={`social-mobile-preview__screen sm-page sm-theme--${themeId}`}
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
      </div>
    </section>
  );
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

export default function SocialMediaDashboard() {
  const { session } = useAuth();
  const navigate = useNavigate();

  const token = session?.accessToken;
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState({
    contactEmail: "",
    bio: "",
    links: [],
  });
  const [activeTab, setActiveTab] = useState("home");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);

  const [error, setError] = useNotificationMessage('error');
  const [notice, setNotice] = useNotificationMessage('success');
  const [slugAvailability, setSlugAvailability] = useState({ status: "idle", suggestion: "" });

  const selectedTheme =
    themes.find((theme) => theme.id === profile.themeId) || themes[2];

  const applyDashboard = useCallback((data) => {
    setDashboard(data);
    setProfile(getProfileState(data));
  }, []);

  const refreshDashboard = useCallback(async () => {
    const result = await apiRequest("/social-media/dashboard", {
      token,
    });

    applyDashboard(result.data);
    return result.data;
  }, [token, applyDashboard]);

  useEffect(() => {
    if (!token) {
      navigate("/signin", {
        replace: true,
        state: {
          from: {
            pathname: "/dashboard/social-media",
          },
        },
      });
      return undefined;
    }

    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const { data: dashboards } = await apiRequest(
          "/users/dashboards",
          { token }
        );

        if (cancelled) return;

        const hasSocialMediaAccess = dashboards?.some(
          (item) => item.slug === "social-media-card"
        );

        if (!hasSocialMediaAccess) {
          navigate(
            dashboards?.length ? "/dashboard" : "/payment",
            { replace: true }
          );
          return;
        }

        const result = await apiRequest("/social-media/dashboard", {
          token,
        });

        if (cancelled) return;

        applyDashboard(result.data);
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError.message ||
            "Could not load your Social Media Card dashboard."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [token, navigate, applyDashboard]);

  useEffect(() => {
    const slug = String(profile.slug || "").trim().toLowerCase();
    if (slug.length < 3 || slug.length > 50 || !/^[a-z0-9]+(?:[-.][a-z0-9]+)*$/.test(slug)) {
      setSlugAvailability({ status: slug ? "invalid" : "empty", suggestion: "" });
      return undefined;
    }

    let cancelled = false;
    setSlugAvailability({ status: "checking", suggestion: "" });
    const timer = window.setTimeout(async () => {
      try {
        const result = await apiRequest(`/social-media/slug-availability?slug=${encodeURIComponent(slug)}`, { token });
        if (!cancelled) setSlugAvailability({
          status: result.data.available ? "available" : result.data.reason || "taken",
          suggestion: result.data.suggestion || "",
        });
      } catch {
        if (!cancelled) setSlugAvailability({ status: "error", suggestion: "" });
      }
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [profile.slug, token]);

  const displayName = profile.displayName || "Your name";

  const displayEmail =
    session?.user?.email || dashboard?.user?.email || "";

  const photo = apiAssetUrl(profile.profilePhoto);

  const applyProfilePhoto = async ({ file, url }) => {
    if (!file) {
      setProfile((current) => ({ ...current, profilePhoto: url || "" }));
      return;
    }
    const body = new FormData();
    body.append("photo", file);
    setError("");
    setNotice("");
    setPhotoUploading(true);
    try {
      const result = await apiRequest("/social-media/photo", {
        method: "POST", token, body,
      });
      setProfile((current) => ({ ...current, profilePhoto: result.data.profilePhoto }));
      setNotice(result.message || "Profile image updated.");
    } catch (requestError) {
      setError(requestError.message || "Could not upload your profile image.");
    } finally {
      setPhotoUploading(false);
    }
  };

  const setLink = useCallback((index, key, value) => {
    setProfile((current) => ({
      ...current,
      links: current.links.map((link, linkIndex) =>
        linkIndex === index
          ? { ...link, [key]: value }
          : link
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
          {
            platform: "Instagram",
            label: "",
            url: "",
          },
        ],
      };
    });
  }, []);

  const removeLink = useCallback(async (index) => {
    if (!(await confirmAction({ title: "Remove this social link?", message: "This link will be removed from your profile draft.", confirmLabel: "Remove link", tone: "danger" }))) return;
    setProfile((current) => ({
      ...current,
      links: current.links.filter(
        (_, linkIndex) => linkIndex !== index
      ),
    }));
  }, []);

  const saveSetup = async () => {
    if (slugAvailability.status !== "available") {
      setError("Enter an available profile slug before saving.");
      return;
    }
    setError("");
    setNotice("");
    setSaving(true);

    try {
      const result = await apiRequest("/social-media/setup", {
        method: "PUT",
        token,
        body: {
          ...profile,
        },
      });

      await refreshDashboard();

      setNotice(
        result.message || "Your social profile has been saved."
      );
    } catch (requestError) {
      setError(
        requestError.message || "Could not save your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const savedSlug = dashboard?.profile?.slug || "";
  const publicProfileUrl = savedSlug
    ? `${window.location.origin}/social/${encodeURIComponent(savedSlug)}`
    : "";

  if (loading) {
    return (
      <>
        <SEO
          title="Social Media Card Dashboard"
          description="Manage your Blinq Social Media Card, profile links, card design and delivery details."
          path="/dashboard/social-media"
          robots="noindex, nofollow"
        />

        <main className="gr-dashboard">
          <Loader label="Loading your Social Media Card dashboard..." />
        </main>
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

      <main className="gr-dashboard gr-social-dashboard">
        <div className="gr-dashboard__wrap">
          <aside className="gr-sidebar">
            <nav
              className="gr-side-nav"
              aria-label="Dashboard sections"
            >
              {dashboardTabs.map(([id, icon, label]) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`gr-sidebar__item ${activeTab === id
                    ? "gr-sidebar__item--active"
                    : ""
                    }`}
                  aria-current={activeTab === id ? "page" : undefined}
                >
                  <span aria-hidden="true">{icon}</span>
                  {label}
                </button>
              ))}
            </nav>

            <div className="gr-sidebar__bottom">
              <span className="gr-avatar">
                {photo ? (
                  <img src={photo} alt="" />
                ) : (
                  displayName.slice(0, 1)?.toUpperCase() || "U"
                )}
              </span>

              <div>
                <b>{displayName}</b>
                <small>{displayEmail}</small>
              </div>
            </div>
          </aside>

          <section className="gr-main">
            <header className="gr-topbar">
              <nav className="gr-breadcrumb" aria-label="Breadcrumb">
                <Link to="/dashboard" className="gr-back-link">
                  Master Dashboard
                </Link>

                <span aria-hidden="true">/</span>
                <span aria-current="page">Social Media Card</span>
              </nav>

              <span>Product workspace</span>
            </header>

            <div className="gr-content">
              <nav
                className="gr-mobile-tabs"
                aria-label="Dashboard sections"
              >
                {dashboardTabs.map(([id, , label]) => (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={activeTab === id ? "is-active" : ""}
                    aria-current={activeTab === id ? "page" : undefined}
                  >
                    {label}
                  </button>
                ))}
              </nav>

              {error && (
                <p className="gr-alert gr-alert--error" role="alert">
                  {error}
                </p>
              )}

              {notice && (
                <p className="gr-alert gr-alert--success" role="status">
                  {notice}
                </p>
              )}

              {activeTab === "home" && <DashboardHome />}
            {activeTab === "overview" && (
                <>
                  <div className="gr-stats">
                    <article className="gr-stat">
                      <span className="gr-stat__icon">◎</span>
                      <small>PRODUCT</small>
                      <b>Social Media Card</b>
                    </article>

                    <article className="gr-stat">
                      <span className="gr-stat__icon">₹</span>
                      <small>PLAN</small>
                      <b>
                        ₹149 <em>/ month</em>
                      </b>
                    </article>

                    <article className="gr-stat">
                      <span className="gr-stat__icon">↗</span>
                      <small>Subscription</small>
                      <b>
                        {dashboard?.subscription?.status || "active"}
                      </b>
                    </article>
                  </div>

                  <div className="gr-social-grid">
                    <section className="gr-panel gr-social-form">
                      <div className="gr-panel-heading">
                        <div>
                          <p className="gr-eyebrow">YOUR DIGITAL PROFILE</p>
                          <h2>Social profile details</h2>
                          <p>
                            Add and update the links you want visitors to find.
                          </p>
                        </div>
                      </div>

                      <div className="gr-social-contact">
                        <div className="gr-social-self">
                          <span className="gr-social-avatar">
                            {photo ? (
                              <img src={photo} alt="" />
                            ) : (
                              displayName.slice(0, 1)?.toUpperCase() || "U"
                            )}
                          </span>

                          <div>
                            <b>{displayName}</b>
                            <small>This name and image belong to this package profile</small>
                          </div>
                        </div>

                        <TextField
                          label="Public display name"
                          value={profile.displayName}
                          onChange={(displayName) => setProfile((current) => ({ ...current, displayName }))}
                          placeholder="Name shown on your public profile"
                          required
                        />

                        <label className="gr-field gr-social-slug-field">
                          <span>Profile slug <b>*</b></span>
                          <span className="gr-social-slug-input">
                            <span>/social/</span>
                            <input
                              type="text"
                              value={profile.slug || ""}
                              onChange={(event) => setProfile((current) => ({ ...current, slug: event.target.value.toLowerCase() }))}
                              minLength={3}
                              maxLength={50}
                              pattern="[a-z0-9]+([-.][a-z0-9]+)*"
                              autoCapitalize="none"
                              autoComplete="off"
                              spellCheck="false"
                              required
                              aria-describedby="social-slug-help social-slug-status"
                              placeholder="your.name"
                            />
                          </span>
                          <small id="social-slug-help">Your public link. Use 3–50 lowercase letters, numbers, dots, or hyphens.</small>
                          <small id="social-slug-status" className={`gr-social-slug-status is-${slugAvailability.status}`} aria-live="polite">
                            {slugAvailability.status === "checking" && "Checking availability…"}
                            {slugAvailability.status === "available" && "This slug is available."}
                            {slugAvailability.status === "taken" && `This slug is already taken.${slugAvailability.suggestion ? ` Try ${slugAvailability.suggestion}.` : ""}`}
                            {slugAvailability.status === "reserved" && "This slug is reserved. Choose another."}
                            {slugAvailability.status === "format" && "Use 3–50 characters with letters, numbers, dots, or hyphens."}
                            {slugAvailability.status === "invalid" && "Use 3–50 characters, starting and ending with a letter or number."}
                            {slugAvailability.status === "error" && "Could not check availability. Try again."}
                          </small>
                          {slugAvailability.suggestion && slugAvailability.status === "taken" && (
                            <button type="button" className="gr-social-slug-suggestion" onClick={() => setProfile((current) => ({ ...current, slug: slugAvailability.suggestion }))}>
                              Use {slugAvailability.suggestion}
                            </button>
                          )}
                        </label>

                        <div className="gr-field gr-social-photo-field">
                          <span>Profile image</span>
                          <MediaPicker
                            value={profile.profilePhoto}
                            category="profile"
                            onApply={applyProfilePhoto}
                            disabled={photoUploading}
                            label={photoUploading ? "Uploading…" : "Choose profile image"}
                            supportingText={photoUploading ? "Uploading and optimizing…" : "Upload, paste a link, or choose a suggested image."}
                          />
                        </div>

                        <TextField
                          label="Public contact email"
                          value={profile.contactEmail}
                          onChange={(contactEmail) =>
                            setProfile((current) => ({
                              ...current,
                              contactEmail,
                            }))
                          }
                          type="email"
                          placeholder="you@example.com"
                        />

                        <label className="gr-social-bio">
                          <span>Short bio</span>
                          <textarea
                            value={profile.bio}
                            onChange={(event) =>
                              setProfile((current) => ({
                                ...current,
                                bio: event.target.value,
                              }))
                            }
                            maxLength={500}
                            rows={3}
                            placeholder="Tell people a little about yourself"
                          />
                        </label>
                      </div>

                      {/* TEMPLATE COLOR */}
                      <div className="gr-template-color">
                        <button
                          type="button"
                          className="gr-template-color__trigger"
                          onClick={() => setThemeDropdownOpen((open) => !open)}
                          aria-expanded={themeDropdownOpen}
                        >
                          <span className="gr-template-color__trigger-left">
                            <span
                              className="gr-template-color__dot"
                              style={{ background: selectedTheme.color }}
                            />
                            <span>
                              <small>TEMPLATE COLOR</small>
                              <strong>{selectedTheme.name}</strong>
                            </span>
                          </span>

                          <span
                            className={`gr-template-color__chevron ${themeDropdownOpen ? "is-open" : ""
                              }`}
                          >
                            ▾
                          </span>
                        </button>

                        {themeDropdownOpen && (
                          <div className="gr-template-color__dropdown">
                            <div className="gr-template-color__heading">
                              <span className="gr-template-color__heading-dot" />
                              TEMPLATE COLOR
                            </div>

                            <div className="gr-template-color__options">
                              {themes.map((theme) => {
                                const isSelected = profile.themeId === theme.id;

                                return (
                                  <button
                                    type="button"
                                    key={theme.id}
                                    className={`gr-template-color__option ${isSelected ? "is-selected" : ""
                                      }`}
                                    onClick={() => {
                                      setProfile((current) => ({
                                        ...current,
                                        themeId: theme.id,
                                        theme: theme.name,
                                        themeColor: theme.color,
                                      }));

                                      setThemeDropdownOpen(false);
                                    }}
                                  >
                                    <span
                                      className="gr-template-color__swatch"
                                      style={{ backgroundColor: theme.color }}
                                    >
                                      {theme.id === "white" && (
                                        <span className="gr-template-color__white-inner" />
                                      )}
                                    </span>

                                    <span className="gr-template-color__name">
                                      {theme.name}
                                    </span>

                                    {isSelected && (
                                      <span className="gr-template-color__check">
                                        ✓
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="gr-social-links-heading">
                        <div>
                          <h3>Your social links</h3>
                          <p>Paste a full public URL for each profile.</p>
                        </div>

                        <button
                          type="button"
                          className="gr-secondary-button"
                          onClick={addLink}
                          disabled={profile.links.length >= 20}
                        >
                          ＋ Add link
                        </button>
                      </div>

                      <div className="gr-social-link-list">
                        {profile.links.map((link, index) => (
                          <div
                            className="gr-social-link-row"
                            key={link._id || index}
                          >
                            <label>
                              <span>Platform</span>

                              <select
                                value={link.platform}
                                onChange={(event) =>
                                  setLink(
                                    index,
                                    "platform",
                                    event.target.value
                                  )
                                }
                              >
                                {platforms.map((platform) => (
                                  <option key={platform} value={platform}>
                                    {platform}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <TextField
                              label="Link label (optional)"
                              value={link.label}
                              onChange={(value) =>
                                setLink(index, "label", value)
                              }
                              placeholder="My portfolio"
                            />

                            <TextField
                              label="Profile URL"
                              value={link.url}
                              onChange={(value) =>
                                setLink(index, "url", value)
                              }
                              type="url"
                              placeholder="https://..."
                            />

                            <button
                              type="button"
                              className="gr-social-remove"
                              aria-label={`Remove ${link.platform} link`}
                              onClick={() => removeLink(index)}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>

                      {!profile.links.length && (
                        <p className="gr-social-empty-links">
                          Add your first social profile to get started.
                        </p>
                      )}
                      <div className="gr-actions">
                        <button
                          type="button"
                          className="gr-primary-button"
                          onClick={saveSetup}
                          disabled={saving || photoUploading || slugAvailability.status !== "available"}
                        >
                          {saving ? "Saving…" : "Save profile"}
                        </button>
                      </div>
                    </section>

                    <aside className="gr-side-column">
                      <section className="gr-panel gr-social-live-link">
                        <span className="gr-eyebrow">PUBLIC PROFILE URL</span>
                        <code>{publicProfileUrl || "Save your profile to create its unique URL."}</code>
                        <a
                          href={publicProfileUrl || undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-disabled={!publicProfileUrl}
                          onClick={(event) => { if (!publicProfileUrl) event.preventDefault(); }}
                        >
                          Live Preview ↗
                        </a>
                      </section>

                      <SocialMediaPublicPreview><SocialMobilePreview profile={profile} /></SocialMediaPublicPreview>
                      <PackageCardMarketplace productSlugs={["custom-nfc-business-card", "metal-nfc-business-card", "wooden-nfc-business-card"]} title="Social Media cards" />
                    </aside>
                  </div>
                </>
              )}

              {activeTab === "insights" && <SocialMediaInsights />}

              {activeTab === "plan" && (
                <GoogleReviewPlanDetails
                  productSlug="social-media-card"
                  fallbackProductName="Social Media Card"
                />
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
