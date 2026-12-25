import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  Clock,
  ExternalLink,
  Eye,
  Home,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  QrCode,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";

import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../../common/notifications.js";
import MediaPicker from "../../../components/MediaPicker.jsx";
import Loader from "../../../components/common/Loader.jsx";
import SEO from "../../../components/common/SEO.jsx";
import PhoneNumberInput from "../../../components/common/PhoneNumberInput.jsx";
import restaurantCoverImage from "../../../assets/images/Cozy Golden-Hour Restaurant Interior.png";
import blinqSymbolLogo from "../../../assets/Blinq_Logo_Pack/02_Symbol_Only/Transparent/blinq-symbol-512px.png";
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
import DashboardHome from "../DashboardHome.jsx";
import ReviewsRatingsPanel from "./ReviewsRatingsPanel.jsx";

const productSlug = "google-review-card";

const reviewNavGroups = [
  {
    label: "Workspace",
    items: [
      { id: "home", label: "Home", icon: Home },
      { id: "overview", label: "Review Studio", icon: LayoutDashboard },
      { id: "reviews", label: "Reviews & ratings", icon: Star },
      { id: "insights", label: "Insights", icon: BarChart3 },
      { id: "plan", label: "Plan details", icon: Receipt },
    ],
  },
];

const emptyBusiness = {
  businessName: "",
  businessCategory: "",
  businessEmail: "",
  businessPhone: "",
  businessPhoneCountryCode: "+91",
  website: "",
  googleReviewUrl: "",
  googlePlaceId: "",
  address: {
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    country: "India",
    postalCode: "",
  },
};

const deviceColors = ["#10b981", "#eab308", "#7c3aed", "#2563eb", "#dc2626"];

function makeSlug(value = "") {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

function formatChange(value) {
  if (value === null || value === undefined) return "New this period";
  if (value === 0) return "No change";
  return `${value > 0 ? "↑" : "↓"} ${Math.abs(value)}% vs previous`;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

function TextField({
  label,
  value,
  onChange,
  required = false,
  type = "text",
  placeholder = "",
  disabled = false,
  fullWidth = false,
}) {
  return (
    <label className={`${labelClass} ${fullWidth ? "md:col-span-2" : ""}`}>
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

function GoogleReviewMobilePreview({ business, themeColor = "#16834a" }) {
  const businessName = business?.businessName || "Your business name";
  const logoUrl = business?.logo?.startsWith("blob:")
    ? business.logo
    : business?.logo
      ? apiAssetUrl(business.logo)
      : null;

  return (
    <div className="flex min-h-[760px] w-full flex-col bg-[#f8f2e8] text-[#14382c]">
      {/* Emerald Header */}
      <header className="flex h-[68px] items-center justify-between bg-[#061f19] px-5">
        <div className="flex items-center gap-2">
          <img
            src={blinqSymbolLogo}
            alt="Blinq"
            className="h-7 w-7 object-contain"
          />
          <span
            className="text-[22px] font-semibold tracking-tight text-[#f8f1e3]"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            Blinq
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e9dcbe]/50 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#f8f1e3]">
          <span className="font-bold text-[#f5be2e]">G</span>
          Google Review
        </span>
      </header>

      {/* Hero Banner + Overlapping Business Logo */}
      <div className="relative h-[150px] w-full overflow-hidden">
        <img
          src={restaurantCoverImage}
          alt="Business review cover banner"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061f19]/65 via-transparent to-[#061f19]/20" />
      </div>

      <div className="relative -mt-12 flex flex-col items-center px-5 text-center">
        <div className="flex h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-full border-4 border-[#f8f2e8] bg-[#092f25] shadow-lg">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={businessName}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-[34px] font-bold text-[#e6c77e]">
              {businessName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <h1
          className="mt-3 text-[23px] font-bold tracking-tight text-[#14382c]"
          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
        >
          {businessName}
        </h1>
        <div className="mt-1.5 flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-[#b48a3e] uppercase">
          <span className="h-px w-6 bg-[#d8c5a4]" />
          <span>Thank you for visiting</span>
          <span className="h-px w-6 bg-[#d8c5a4]" />
        </div>

        <p className="mt-4 text-[17px] font-semibold leading-snug text-[#14382c]">
          We&apos;d love to hear{" "}
          <span className="italic text-[#b48a3e]">from you.</span>
        </p>
      </div>

      {/* Star Rating */}
      <div className="mx-5 mt-5 rounded-[18px] border border-[#e3d4b8] bg-white/85 px-4 py-4 text-center shadow-xs">
        <p className="text-[12.5px] font-bold text-[#14382c]">
          How was your experience?
        </p>
        <div className="mt-2.5 flex items-center justify-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={24}
              className="text-[#c79a47]"
              strokeWidth={1.7}
            />
          ))}
        </div>
        <p className="mt-2 text-[11px] text-[#687168]">
          Tap a star to rate your experience
        </p>
      </div>

      {/* Feedback Box */}
      <div className="mx-5 mt-4 rounded-[18px] border border-[#e3d4b8] bg-white/85 p-4 shadow-xs">
        <div className="flex items-center gap-2 text-[12.5px] font-bold text-[#14382c]">
          <MessageSquare size={15} className="text-[#c79a47]" />
          Share your experience
        </div>
        <div className="mt-2.5 flex h-[86px] flex-col justify-between rounded-xl border border-[#e8dcc8] bg-[#faf7f1] p-3 text-left text-[11.5px] text-[#7a8279]">
          <span>
            Tell us what you liked, what we can improve, or any other feedback...
          </span>
          <span className="self-end text-[10px] font-semibold text-[#9aa097]">
            0 / 500
          </span>
        </div>
      </div>

      {/* Submit CTA */}
      <div className="mx-5 mt-4">
        <div
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-[13.5px] font-bold text-white shadow-sm"
          style={{
            background: `linear-gradient(135deg, ${themeColor || "#092f25"} 0%, #092f25 100%)`,
          }}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-[#092f25]">
            G
          </span>
          <span>Send my feedback</span>
          <ArrowRight size={15} />
        </div>
      </div>

      {/* Privacy & Footer */}
      <div className="mt-4 flex items-center justify-center gap-2 px-6 text-center text-[10.5px] text-[#687168]">
        <ShieldCheck size={14} className="shrink-0 text-[#c79a47]" />
        <span>Your feedback helps others make better choices.</span>
      </div>

      <footer className="mt-auto bg-[#061f19] py-4 text-center text-[#f8f1e3]">
        <p className="text-[9.5px] tracking-[0.14em] text-[#cbb686] uppercase">
          Powered by
        </p>
        <p
          className="mt-0.5 text-[18px] font-semibold"
          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
        >
          Blinq
        </p>
      </footer>
    </div>
  );
}

function DeviceDonutCard({ devices }) {
  const total = devices.reduce(
    (sum, item) => sum + (Number(item.count) || 0),
    0
  );

  let accumulated = 0;
  const stops = devices.map((item, index) => {
    const start = accumulated;
    accumulated += total ? ((Number(item.count) || 0) / total) * 100 : 0;
    return `${deviceColors[index % deviceColors.length]} ${start}% ${accumulated}%`;
  });

  return (
    <article className="bq-bento flex flex-col gap-4 p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
            Audience
          </span>
          <h3 className="mt-0.5 text-[17px] font-bold text-[#1e1d1a]">
            Devices used to scan
          </h3>
        </div>
        <StatusPill tone="neutral">{total} scans</StatusPill>
      </div>

      {total ? (
        <div className="flex flex-wrap items-center gap-6 py-2">
          <div
            className="relative flex h-[136px] w-[136px] shrink-0 items-center justify-center rounded-full"
            style={{ background: `conic-gradient(${stops.join(",")})` }}
          >
            <div className="flex h-[94px] w-[94px] flex-col items-center justify-center rounded-full bg-[#faf5e8] shadow-inner">
              <strong className="text-[22px] font-extrabold text-[#1e1d1a]">
                {total}
              </strong>
              <span className="text-[11px] font-semibold text-[#7a7364]">
                scans
              </span>
            </div>
          </div>

          <div className="flex min-w-[160px] flex-1 flex-col gap-2.5">
            {devices.map((item, index) => (
              <div
                key={item.name || index}
                className="flex items-center justify-between gap-3 rounded-xl bg-white/60 px-3 py-2"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      background: deviceColors[index % deviceColors.length],
                    }}
                  />
                  <span className="text-[13px] font-semibold text-[#1e1d1a]">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <strong className="text-[13px] font-bold text-[#1e1d1a]">
                    {item.percent}%
                  </strong>
                  <span className="text-[11.5px] text-[#7a7364]">
                    ({item.count})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-4 py-10 text-center text-[13px] text-[#6f6a5f]">
          Scan data will appear here once customers tap or scan your card.
        </div>
      )}
    </article>
  );
}

function RatingBreakdownCard({ ratings, averageRating }) {
  const total = ratings.reduce(
    (sum, item) => sum + (Number(item.count) || 0),
    0
  );
  const max = Math.max(
    1,
    ...ratings.map((item) => Number(item.count) || 0)
  );

  return (
    <article className="bq-bento flex flex-col gap-4 p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
            Customer sentiment
          </span>
          <h3 className="mt-0.5 text-[17px] font-bold text-[#1e1d1a]">
            Rating breakdown
          </h3>
        </div>
        <div className="rounded-2xl border border-[#f2d079] bg-[#fef4d1] px-3 py-1.5 text-right leading-tight">
          <strong className="block text-[16px] font-extrabold text-[#92400e]">
            ★ {averageRating.toFixed(1)}
          </strong>
          <span className="text-[10.5px] font-semibold text-[#92400e]/80">
            {total} ratings
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {ratings
          .slice()
          .reverse()
          .map((item) => {
            const pct = Math.min(100, ((Number(item.count) || 0) / max) * 100);
            return (
              <div key={item.rating} className="flex items-center gap-3">
                <span className="flex w-10 shrink-0 items-center gap-1 text-[13px] font-bold text-[#1e1d1a]">
                  {item.rating}
                  <Star size={12} className="fill-[#eab308] text-[#eab308]" />
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e9e0cc]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#f5be2e] to-[#d99b06] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 text-right text-[12.5px] font-semibold text-[#595449]">
                  {item.count}
                </span>
              </div>
            );
          })}
      </div>

      <p className="mt-auto text-[11.5px] text-[#7a7364]">
        Ratings are collected on this feedback form and are not imported from Google Reviews.
      </p>
    </article>
  );
}

function ActivityHeatmapCard({ hourly, weekdays, matrix }) {
  const max = Math.max(
    1,
    ...matrix.flatMap((day) => (Array.isArray(day.hours) ? day.hours : []))
  );

  const busiestDay = weekdays.reduce(
    (top, item) => (item.count > top.count ? item : top),
    { day: "—", count: 0 }
  );

  const busiestHour = hourly.reduce(
    (top, item) => (item.count > top.count ? item : top),
    { hour: 0, count: 0 }
  );

  return (
    <article className="bq-bento flex flex-col gap-4 p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
            When customers scan
          </span>
          <h3 className="mt-0.5 text-[17px] font-bold text-[#1e1d1a]">
            Activity by hour & weekday
          </h3>
        </div>
        <StatusPill tone="neutral">India time</StatusPill>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="min-w-[520px] flex flex-col gap-1.5">
          <div className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-1 text-[10px] font-semibold text-[#7a7364]">
            <span />
            {hourly.map((item) => (
              <span key={item.hour} className="text-center">
                {item.hour % 3 === 0 ? String(item.hour).padStart(2, "0") : ""}
              </span>
            ))}
          </div>

          {weekdays.map((day, index) => (
            <div
              key={day.day}
              className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] items-center gap-1"
            >
              <span className="text-[11px] font-semibold text-[#595449]">
                {day.day.slice(0, 3)}
              </span>
              {hourly.map((hour) => {
                const count = matrix[index]?.hours?.[hour.hour] || 0;
                const intensity = count ? 0.2 + (count / max) * 0.8 : 0;
                return (
                  <span
                    key={hour.hour}
                    title={`${day.day}, ${String(hour.hour).padStart(2, "0")}:00 · ${count} scans`}
                    className="aspect-square rounded-[4px] border border-white/50 transition"
                    style={{
                      background: count
                        ? `rgba(16, 185, 129, ${intensity})`
                        : "#ede5d2",
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/80 px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fef0b8] text-[#92400e]">
            <TrendingUp size={16} />
          </span>
          <div className="leading-tight">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7a7364]">
              Busiest weekday
            </span>
            <strong className="mt-0.5 block text-[14px] font-bold text-[#1e1d1a]">
              {busiestDay.count ? busiestDay.day : "No data yet"}
            </strong>
            <span className="text-[11.5px] text-[#6f6a5f]">
              {busiestDay.count} scans
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/80 px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dff5e8] text-[#059669]">
            <Clock size={16} />
          </span>
          <div className="leading-tight">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7a7364]">
              Busiest hour
            </span>
            <strong className="mt-0.5 block text-[14px] font-bold text-[#1e1d1a]">
              {busiestHour.count
                ? `${String(busiestHour.hour).padStart(2, "0")}:00–${String(
                    (busiestHour.hour + 1) % 24
                  ).padStart(2, "0")}:00`
                : "No data yet"}
            </strong>
            <span className="text-[11.5px] text-[#6f6a5f]">
              {busiestHour.count} scans
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

function RecentFeedbackCard({ items }) {
  return (
    <article className="bq-bento flex flex-col gap-4 p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
            Voice of customer
          </span>
          <h3 className="mt-0.5 text-[17px] font-bold text-[#1e1d1a]">
            Recent feedback
          </h3>
        </div>
        <StatusPill tone="butter">Latest 6</StatusPill>
      </div>

      {items.length ? (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-2 rounded-2xl border border-[#ece4d2] bg-[#fffdf8]/90 p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={13}
                      className={
                        star <= item.rating
                          ? "fill-[#eab308] text-[#eab308]"
                          : "text-[#dcd3be]"
                      }
                    />
                  ))}
                </div>
                <time className="text-[11px] font-medium text-[#7a7364]">
                  {formatDate(item.createdAt)}
                </time>
              </div>
              <p className="text-[13px] leading-relaxed text-[#3c382f]">
                {item.feedback}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-4 py-10 text-center text-[13px] text-[#6f6a5f]">
          Customer feedback will appear here after a form is submitted.
        </div>
      )}
    </article>
  );
}

function GoogleReviewInsights() {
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
          `/google-review/insights?period=${period}`,
          { token: session?.accessToken }
        );
        if (!cancelled) setData(result.data);
      } catch (requestError) {
        if (!cancelled && !requestError.notificationShown) {
          notifyError(requestError.message || "Could not load insights.");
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

  const chart = data?.chart || [];
  const ratings = data?.ratings || [];
  const devices = data?.devices || [];
  const hourlyActivity = data?.hourlyActivity || [];
  const weekdayActivity = data?.weekdayActivity || [];
  const activityMatrix = data?.activityMatrix || [];
  const recentFeedback = data?.recentFeedback || [];
  const scansByType = data?.scansByType || {};
  const browsers = Array.isArray(data?.browsers) ? data.browsers : [];

  const totals = data?.totals || {};
  const comparison = data?.comparison || {};

  const averageRating = Number(totals.averageRating) || 0;
  const totalScans = Number(totals.scans) || 0;
  const qrScans = Number(scansByType.qr) || 0;
  const nfcScans = Number(scansByType.nfc) || 0;

  const ratingComparison =
    comparison.averageRatingDelta === null ||
    comparison.averageRatingDelta === undefined
      ? "New rating data"
      : `Rating ${comparison.averageRatingDelta > 0 ? "+" : ""}${comparison.averageRatingDelta.toFixed(1)} stars`;

  const periodLabel =
    period === "week"
      ? "Last 7 days"
      : period === "month"
        ? "Last 30 days"
        : "Last 12 months";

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
          <Loader
            variant="compact"
            label="Preparing your Google Review insights"
          />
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
              label="Card scans"
              value={totalScans.toLocaleString("en-IN")}
              meta={formatChange(comparison.scansPercent)}
              tone="mint"
            />
            <SummaryStatCard
              icon={MessageSquare}
              label="Feedback submitted"
              value={(Number(totals.feedback) || 0).toLocaleString("en-IN")}
              meta={formatChange(comparison.feedbackPercent)}
              tone="butter"
            />
            <SummaryStatCard
              icon={Star}
              label="Average rating"
              value={`${averageRating.toFixed(1)} / 5`}
              meta={`${(Number(totals.starsReceived) || 0).toLocaleString("en-IN")} total stars`}
              tone="violet"
            />
            <SummaryStatCard
              icon={TrendingUp}
              label="Scan conversion"
              value={`${Number(totals.completionRate) || 0}%`}
              meta={`${Number(totals.convertedScans) || 0} converted scans`}
              tone="sky"
            />
          </div>

          {/* Comparison pill strip */}
          <div className="bq-bento flex flex-wrap items-center gap-3 px-5 py-3 text-[12.5px] font-medium text-[#595449]">
            <span>Compared with the previous {periodLabel.toLowerCase()}</span>
            <span className="text-[#c8bfaa]">•</span>
            <strong
              className={
                comparison.averageRatingDelta > 0
                  ? "text-[#047857]"
                  : comparison.averageRatingDelta < 0
                    ? "text-[#b91c1c]"
                    : "text-[#1e1d1a]"
              }
            >
              {ratingComparison}
            </strong>
            <span className="text-[#c8bfaa]">•</span>
            <span>{qrScans.toLocaleString("en-IN")} QR scans</span>
            <span className="text-[#c8bfaa]">•</span>
            <span>{nfcScans.toLocaleString("en-IN")} NFC taps</span>
          </div>

          <TrendAreaCard
            title={`Scans & feedback (${periodLabel})`}
            primaryLabel="Scans"
            secondaryLabel="Feedback"
            data={chart.map((point) => ({
              label: point.label || "",
              scans: Number(point.scans) || 0,
              feedback: Number(point.feedback) || 0,
            }))}
            primaryKey="scans"
            secondaryKey="feedback"
            formatValue={(v) => Number(v || 0).toLocaleString("en-IN")}
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <RatingBreakdownCard
              ratings={ratings}
              averageRating={averageRating}
            />
            <DeviceDonutCard devices={devices} />
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <ActivityHeatmapCard
                hourly={hourlyActivity}
                weekdays={weekdayActivity}
                matrix={activityMatrix}
              />
            </div>

            <div className="flex flex-col gap-5 xl:col-span-4">
              <article className="bq-bento flex flex-col gap-4 p-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
                    Scan channels
                  </span>
                  <h3 className="mt-0.5 text-[17px] font-bold text-[#1e1d1a]">
                    QR vs NFC
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[#ece4d2] bg-[#fef4d1]/60 p-4">
                    <QrCode size={18} className="text-[#92400e]" />
                    <span className="mt-2 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7a7364]">
                      QR code
                    </span>
                    <strong className="mt-0.5 block text-[22px] font-extrabold text-[#1e1d1a]">
                      {qrScans.toLocaleString("en-IN")}
                    </strong>
                    <span className="text-[11px] text-[#6f6a5f]">
                      {totalScans ? Math.round((qrScans / totalScans) * 100) : 0}% of scans
                    </span>
                  </div>

                  <div className="rounded-2xl border border-[#ece4d2] bg-[#dff5e8]/60 p-4">
                    <Smartphone size={18} className="text-[#059669]" />
                    <span className="mt-2 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7a7364]">
                      NFC tap
                    </span>
                    <strong className="mt-0.5 block text-[22px] font-extrabold text-[#1e1d1a]">
                      {nfcScans.toLocaleString("en-IN")}
                    </strong>
                    <span className="text-[11px] text-[#6f6a5f]">
                      {totalScans ? Math.round((nfcScans / totalScans) * 100) : 0}% of scans
                    </span>
                  </div>
                </div>
              </article>

              <ProgressListCard
                title="Top browsers"
                items={browsers.map((browser, idx) => {
                  const tones = ["sky", "mint", "butter", "violet", "peach"];
                  return {
                    key: `${browser.name}-${idx}`,
                    icon: Eye,
                    label: browser.name || "Unknown",
                    value: `${browser.percent || 0}%`,
                    percent: Number(browser.percent) || 0,
                    tone: tones[idx % tones.length],
                  };
                })}
                emptyText="Browser breakdown appears after card scans."
              />
            </div>
          </div>

          <RecentFeedbackCard items={recentFeedback} />
        </>
      )}
    </section>
  );
}

export default function GoogleReviewDashboard() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [activeTab, setActiveTab] = useState("home");

  const [business, setBusiness] = useState(emptyBusiness);
  const [slug, setSlug] = useState("");
  const [slugAvailability, setSlugAvailability] = useState(null);
  const [slugSuggestion, setSlugSuggestion] = useState("");

  const [cardDesign, setCardDesign] = useState("classic");
  const [themeColor, setThemeColor] = useState("#16834a");
  const [logoFile, setLogoFile] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const token = session?.accessToken;

  const refreshDashboard = useCallback(async () => {
    const result = await apiRequest("/google-review/dashboard", { token });
    const data = result.data;
    setDashboard(data);
    setBusiness({
      ...emptyBusiness,
      ...(data.business || {}),
      address: {
        ...emptyBusiness.address,
        ...(data.business?.address || {}),
      },
    });
    setCardDesign(data.card?.cardDesign || "classic");
    setThemeColor(data.card?.themeColor || "#16834a");
    setSlug(data.card?.slug || makeSlug(data.business?.businessName));
    return data;
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate("/signin", {
        replace: true,
        state: { from: { pathname: "/dashboard/google-review" } },
      });
      return undefined;
    }

    let cancelled = false;
    async function loadDashboard() {
      try {
        const { data: dashboards } = await apiRequest("/users/dashboards", {
          token,
        });
        if (cancelled) return;

        if (!dashboards?.some((item) => item.slug === productSlug)) {
          navigate(dashboards?.length ? "/dashboard" : "/payment", {
            replace: true,
          });
          return;
        }

        const result = await apiRequest("/google-review/dashboard", { token });
        if (cancelled) return;

        const data = result.data;
        setDashboard(data);
        setBusiness({
          ...emptyBusiness,
          ...(data.business || {}),
          address: {
            ...emptyBusiness.address,
            ...(data.business?.address || {}),
          },
        });
        setCardDesign(data.card?.cardDesign || "classic");
        setThemeColor(data.card?.themeColor || "#16834a");
        setSlug(data.card?.slug || makeSlug(data.business?.businessName));
      } catch (requestError) {
        if (!cancelled && !requestError.notificationShown) {
          notifyError(requestError.message || "Could not load your dashboard.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [token, navigate]);

  useEffect(() => {
    const candidate = slug.trim().toLowerCase();
    if (!token || candidate.length < 3) {
      setSlugAvailability(candidate ? "invalid" : null);
      setSlugSuggestion("");
      return undefined;
    }
    let cancelled = false;
    setSlugAvailability("checking");
    const timer = window.setTimeout(async () => {
      try {
        const result = await apiRequest(
          `/google-review/slug-availability?slug=${encodeURIComponent(candidate)}`,
          { token }
        );
        if (cancelled) return;
        setSlugAvailability(
          result.data.available ? "available" : result.data.reason || "taken"
        );
        setSlugSuggestion(result.data.suggestion || "");
      } catch {
        if (!cancelled) setSlugAvailability("error");
      }
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [slug, token]);

  const logoPreviewUrl = useMemo(
    () =>
      logoFile ? URL.createObjectURL(logoFile) : apiAssetUrl(business.logo),
    [logoFile, business.logo]
  );

  useEffect(
    () => () => {
      if (logoFile && logoPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreviewUrl);
      }
    },
    [logoFile, logoPreviewUrl]
  );

  const updateBusiness = (key, value) =>
    setBusiness((current) => ({ ...current, [key]: value }));

  const updateBusinessAddress = (key, value) =>
    setBusiness((current) => ({
      ...current,
      address: { ...current.address, [key]: value },
    }));

  function applyLogo(selection) {
    if (selection.file) {
      setLogoFile(selection.file);
    } else {
      setLogoFile(null);
      updateBusiness("logo", selection.url);
    }
  }

  async function uploadLogo() {
    if (!logoFile) return true;
    if (!logoFile.type.startsWith("image/")) {
      notifyError("Choose a JPG, PNG, or WebP image.");
      return false;
    }
    if (logoFile.size > 5 * 1024 * 1024) {
      notifyError("Logo image must be 5 MB or smaller.");
      return false;
    }

    const formData = new FormData();
    formData.append("logo", logoFile);
    setIsUploadingLogo(true);
    try {
      const result = await apiRequest("/google-review/logo", {
        method: "POST",
        token,
        body: formData,
      });
      setBusiness((current) => ({ ...current, logo: result.data.logo }));
      setLogoFile(null);
      notifySuccess(`${result.message} Saved as optimized WebP.`);
      return true;
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(
          requestError.message || "Logo upload failed. Please try again."
        );
      }
      return false;
    } finally {
      setIsUploadingLogo(false);
    }
  }

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshDashboard();
      notifySuccess("Google Review workspace refreshed.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(requestError.message || "Could not refresh dashboard.");
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  async function saveSetup() {
    setIsSaving(true);
    try {
      const result = await apiRequest("/google-review/setup", {
        method: "PUT",
        token,
        body: { business, cardDesign, themeColor, slug },
      });
      if (logoFile && !(await uploadLogo())) return;
      await refreshDashboard();
      notifySuccess(result.message || "Business details saved.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(
          requestError.message ||
            "We couldn't save your details. Please try again."
        );
      }
    } finally {
      setIsSaving(false);
    }
  }

  const publicUrl = dashboard?.card
    ? `${window.location.origin}/review/${encodeURIComponent(
        dashboard.card.slug || dashboard.card.publicCode
      )}`
    : "";
  const displayName =
    business.businessName || session?.user?.name || "Google Review Card";
  const accountEmail = dashboard?.user?.email || session?.user?.email || "";
  const subStatus = dashboard?.subscription?.status || "active";

  if (isLoading) {
    return (
      <>
        <SEO
          title="Google Review Dashboard"
          description="Manage your Google Review Card, customer feedback insights, and plan details."
          path="/dashboard/google-review"
          robots="noindex, nofollow"
        />
        <div className="bq-shell flex min-h-screen items-center justify-center p-6">
          <div className="bq-bento px-8 py-10">
            <Loader label="Loading your Google Review dashboard" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Google Review Dashboard"
        description="Manage your Google Review Card, customer feedback insights, and plan details."
        path="/dashboard/google-review"
        robots="noindex, nofollow"
      />

      <DashboardShell
        brandName="Blinq"
        brandTagline="Google Review Card"
        navGroups={reviewNavGroups}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchPlaceholder="Search workspace sections…"
        topStats={[
          {
            label: "Business",
            value: business.businessName
              ? business.businessName.split(" ")[0]
              : "Setup",
            icon: Star,
            tone: "butter",
          },
          {
            label: "Card",
            value: dashboard?.card?.slug ? "Live" : "Draft",
            icon: QrCode,
            tone: dashboard?.card?.slug ? "mint" : "peach",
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
          profilePhoto: business.logo || session?.user?.profilePhoto,
          role: "Google Review Card",
        }}
        profileMenuItems={[
          { label: "Home", icon: Home, onClick: () => setActiveTab("home") },
          {
            label: "Review Studio",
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
          <DashboardHome dashboardName="Google Review Card" />
        )}

        {activeTab === "overview" && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Review Studio"]}
              title="Review Studio"
              actions={
                <>
                  <SecondaryButton
                    onClick={handleManualRefresh}
                    disabled={isRefreshing}
                  >
                    <RefreshCw
                      size={15}
                      className={isRefreshing ? "animate-spin" : ""}
                    />
                    {isRefreshing ? "Refreshing" : "Refresh"}
                  </SecondaryButton>
                  <PrimaryButton onClick={saveSetup} disabled={isSaving}>
                    {isSaving ? (
                      <Loader variant="button" label="Saving…" />
                    ) : (
                      <>
                        <Check size={16} /> Save business details
                      </>
                    )}
                  </PrimaryButton>
                </>
              }
            />

            {/* 3 KPI Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <SummaryStatCard
                icon={Star}
                label="Product workspace"
                value="Review Card"
                meta={business.businessCategory || "Google Reviews & feedback"}
                tone="butter"
              />
              <SummaryStatCard
                icon={QrCode}
                label="Card status"
                value={dashboard?.card?.slug ? "Published" : "Draft"}
                meta={
                  dashboard?.card?.slug
                    ? `/review/${dashboard.card.slug}`
                    : "Save to publish URL"
                }
                tone="mint"
              />
              <SummaryStatCard
                icon={Sparkles}
                label="Subscription"
                value={subStatus}
                meta="Active review workspace"
                tone="sky"
              />
            </div>

            {/* 2-Column Editor + Standardized Compact Mobile Preview */}
            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
              <div className="flex flex-col gap-5 xl:col-span-8">
                {/* Business Profile Card (elevated z-20 so PhoneNumberInput dropdown floats above address card) */}
                <article className="bq-bento relative z-20 flex flex-col gap-5 overflow-visible p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                        <Building2 size={18} />
                      </span>
                      <div>
                        <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                          Business profile
                        </h2>
                        <p className="text-[12.5px] text-[#6f6a5f]">
                          These details appear on your digital review page and help customers recognize your business.
                        </p>
                      </div>
                    </div>
                    <StatusPill tone={dashboard?.card?.slug ? "mint" : "neutral"}>
                      {dashboard?.card?.slug ? "Live" : "Draft"}
                    </StatusPill>
                  </div>

                  {/* Logo Picker Row */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white bq-avatar-gold text-[22px] font-bold text-[#1e1d1a] shadow-sm">
                        {logoPreviewUrl ? (
                          <img
                            src={logoPreviewUrl}
                            alt="Business logo"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          (business.businessName || "B").charAt(0).toUpperCase()
                        )}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <strong className="block truncate text-[15px] font-bold text-[#1e1d1a]">
                          {business.businessName || "Business logo"}
                        </strong>
                        <span className="mt-0.5 block text-[12px] text-[#6f6a5f]">
                          {logoFile
                            ? logoFile.name
                            : "Upload, paste URL, or choose a suggested logo."}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {dashboard?.business && logoFile && (
                        <SecondaryButton
                          onClick={uploadLogo}
                          disabled={isUploadingLogo}
                        >
                          {isUploadingLogo ? "Uploading…" : "Upload logo"}
                        </SecondaryButton>
                      )}
                      <MediaPicker
                        value={logoPreviewUrl}
                        category="business"
                        compact
                        label={isUploadingLogo ? "Uploading…" : "Choose logo"}
                        onApply={applyLogo}
                        disabled={isSaving || isUploadingLogo}
                        supportingText=""
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextField
                      label="Business name"
                      value={business.businessName}
                      onChange={(value) =>
                        updateBusiness("businessName", value)
                      }
                      required
                      placeholder="e.g. The Green Table"
                    />

                    <TextField
                      label="Business category"
                      value={business.businessCategory}
                      onChange={(value) =>
                        updateBusiness("businessCategory", value)
                      }
                      placeholder="Restaurant, salon, studio…"
                    />

                    <TextField
                      label="Business email"
                      type="email"
                      value={business.businessEmail}
                      onChange={(value) =>
                        updateBusiness("businessEmail", value)
                      }
                      placeholder="hello@business.com"
                    />

                    <label className={labelClass}>
                      <span>Business phone</span>
                      <PhoneNumberInput
                        value={business.businessPhone}
                        countryCode={business.businessPhoneCountryCode}
                        onValueChange={(value) =>
                          updateBusiness("businessPhone", value)
                        }
                        onCountryCodeChange={(value) =>
                          updateBusiness("businessPhoneCountryCode", value)
                        }
                      />
                    </label>

                    <TextField
                      label="Website"
                      type="url"
                      value={business.website}
                      onChange={(value) => updateBusiness("website", value)}
                      placeholder="https://yourwebsite.com"
                    />

                    <TextField
                      label="Google Place ID (optional)"
                      value={business.googlePlaceId}
                      onChange={(value) =>
                        updateBusiness("googlePlaceId", value)
                      }
                      placeholder="ChIJ…"
                    />

                    <TextField
                      label="Google review link"
                      type="url"
                      value={business.googleReviewUrl}
                      onChange={(value) =>
                        updateBusiness("googleReviewUrl", value)
                      }
                      required
                      fullWidth
                      placeholder="https://g.page/r/…/review"
                    />

                    <label className={`${labelClass} md:col-span-2`}>
                      <span>
                        Public profile slug{" "}
                        <span className="text-[#b45309]">*</span>
                      </span>
                      <div className="flex items-center overflow-hidden rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] transition focus-within:border-[#eab308] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#fde68a]/40">
                        <span className="border-r border-[#ece4d2] bg-[#f4ede0]/80 px-3 py-2.5 text-[13px] font-semibold text-[#6f6a5f]">
                          /review/
                        </span>
                        <input
                          type="text"
                          value={slug}
                          onChange={(event) =>
                            setSlug(makeSlug(event.target.value))
                          }
                          required
                          placeholder="your-business-name"
                          className="w-full border-0 bg-transparent px-3 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                        <span
                          className={
                            slugAvailability === "available"
                              ? "font-semibold text-[#047857]"
                              : ["taken", "reserved", "format", "invalid", "error"].includes(
                                    slugAvailability
                                  )
                                ? "font-semibold text-[#b91c1c]"
                                : "text-[#7a7364]"
                          }
                        >
                          {slugAvailability === "checking" &&
                            "Checking URL availability…"}
                          {slugAvailability === "available" &&
                            "✓ This profile URL is available."}
                          {slugAvailability === "taken" &&
                            "This profile URL is already in use."}
                          {slugAvailability === "reserved" &&
                            "This profile URL is reserved. Choose another."}
                          {slugAvailability === "format" &&
                            "Use 3–50 lowercase letters, numbers, dots, or hyphens."}
                          {slugAvailability === "invalid" &&
                            "Enter at least 3 characters."}
                          {slugAvailability === "error" &&
                            "Could not check availability. It will be validated when saved."}
                          {!slugAvailability &&
                            `${window.location.origin}/review/${slug || "your-slug"}`}
                        </span>
                        {slugSuggestion && (
                          <button
                            type="button"
                            onClick={() => setSlug(slugSuggestion)}
                            className="rounded-lg border border-[#f2d079] bg-[#fef4d1] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#92400e]"
                          >
                            Use {slugSuggestion}
                          </button>
                        )}
                      </div>
                    </label>
                  </div>
                </article>

                {/* Business Address Card */}
                <article className="bq-bento relative z-10 flex flex-col gap-5 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dbeafe] text-[#1d4ed8]">
                        <MapPin size={18} />
                      </span>
                      <div>
                        <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                          Business address
                        </h2>
                        <p className="text-[12.5px] text-[#6f6a5f]">
                          Optional location details for your business card.
                        </p>
                      </div>
                    </div>
                    <StatusPill tone="neutral">Optional</StatusPill>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextField
                      label="Address line 1"
                      value={business.address.addressLine1}
                      onChange={(value) =>
                        updateBusinessAddress("addressLine1", value)
                      }
                    />
                    <TextField
                      label="Address line 2"
                      value={business.address.addressLine2}
                      onChange={(value) =>
                        updateBusinessAddress("addressLine2", value)
                      }
                    />
                    <TextField
                      label="City"
                      value={business.address.city}
                      onChange={(value) =>
                        updateBusinessAddress("city", value)
                      }
                    />
                    <TextField
                      label="State"
                      value={business.address.state}
                      onChange={(value) =>
                        updateBusinessAddress("state", value)
                      }
                    />
                    <TextField
                      label="Postal code"
                      value={business.address.postalCode}
                      onChange={(value) =>
                        updateBusinessAddress("postalCode", value)
                      }
                    />
                    <TextField
                      label="Country"
                      value={business.address.country}
                      onChange={(value) =>
                        updateBusinessAddress("country", value)
                      }
                    />
                  </div>

                  <div className="flex justify-end border-t border-[#ece4d2] pt-4">
                    <PrimaryButton onClick={saveSetup} disabled={isSaving}>
                      {isSaving ? (
                        <Loader variant="button" label="Saving…" />
                      ) : (
                        <>
                          <Check size={16} /> Save business details
                        </>
                      )}
                    </PrimaryButton>
                  </div>
                </article>
              </div>

              {/* Right Standardized Sticky Mobile Preview */}
              <aside className="flex flex-col items-center gap-5 xl:sticky xl:top-[96px] xl:col-span-4">
                <MobilePreviewFrame publicUrl={publicUrl}>
                  <GoogleReviewMobilePreview
                    business={{ ...business, logo: logoPreviewUrl || business.logo }}
                    themeColor={themeColor}
                  />
                </MobilePreviewFrame>
              </aside>
            </div>
          </section>
        )}

        {activeTab === "reviews" && (
          <ReviewsRatingsPanel
            businessName={business.businessName || "Your business"}
            onSwitchTab={setActiveTab}
          />
        )}

        {activeTab === "insights" && <GoogleReviewInsights />}

        {activeTab === "plan" && (
          <PlanDetailsPanel
            productSlug={productSlug}
            fallbackProductName="Google Review Card"
          />
        )}
      </DashboardShell>
    </>
  );
}
