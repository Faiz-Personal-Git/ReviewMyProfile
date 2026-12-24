import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  ExternalLink,
  Eye,
  HelpCircle,
  Home,
  LayoutDashboard,
  Luggage,
  Mail,
  Phone,
  QrCode,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  Users,
} from "lucide-react";

import { apiAssetUrl, apiRequest } from "../../../../api/client.js";
import { useAuth } from "../../../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../../../common/notifications.js";
import Loader from "../../../../components/common/Loader.jsx";
import SEO from "../../../../components/common/SEO.jsx";
import MediaPicker from "../../../../components/MediaPicker.jsx";
import PhoneNumberInput from "../../../../components/common/PhoneNumberInput.jsx";
import blinqFullLogo from "../../../../assets/Blinq_Logo_Pack/01_Full_Logo/Transparent/blinq-full-512px.png";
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
} from "../../../../components/dashboard-shell/index.js";
import SafetyTagPublicView from "../../../public-profiles/safety-tags/SafetyTagPublicView.jsx";
import {
  QuickTourOverlay,
  SafetyBuilderSection,
  syncBuilderToSafetyTag,
} from "../../../../components/profile-builder/index.js";
import DashboardHome from "../../DashboardHome.jsx";

const tagType = "luggage";
const productSlug = "luggage-safety-tag";

const luggageNavGroups = [
  {
    label: "Workspace",
    items: [
      { id: "home", label: "Home", icon: Home },
      { id: "overview", label: "Luggage Studio", icon: LayoutDashboard },
      { id: "insights", label: "Analytics", icon: BarChart3 },
      { id: "plan", label: "Plan details", icon: Receipt },
    ],
  },
];

const luggageGroups = [
  {
    id: "contacts",
    title: "Owner contact",
    subtitle: "Keep your contact info current so a finder can return your bag fast.",
    icon: Phone,
    iconBg: "bg-[#dff5e8] text-[#059669]",
    // Elevated stacking context so PhoneNumberInput country dropdown floats above sibling cards
    zClass: "relative z-20 overflow-visible",
    fields: [
      ["Owner name", "ownerName", "text", true],
      ["Contact number", "contactNumber", "tel", true],
      ["Secondary contact number", "secondaryContactNumber", "tel"],
      ["Email address", "emailAddress", "email"],
    ],
  },
];

const luggagePreviewFields = [
  ["Email address", "emailAddress"],
  ["Luggage type", "luggageType"],
  ["Color", "luggageColor"],
  ["Brand", "luggageBrand"],
  ["Additional identification details", "identificationDetails"],
  ["Additional notes", "additionalNotes"],
];

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

function Field({ descriptor, value, countryCode, onChange }) {
  const [label, name, type = "text", required = false, options] = descriptor;

  return (
    <label
      className={`${labelClass} ${type === "textarea" ? "md:col-span-2" : ""}`}
    >
      <span>
        {label}
        {required && <span className="text-[#b45309]"> *</span>}
      </span>

      {type === "textarea" ? (
        <textarea
          value={value || ""}
          onChange={(event) => onChange(name, event.target.value)}
          maxLength={1500}
          rows={3}
          placeholder={`Add ${label.toLowerCase()}`}
          className={`${inputClass} resize-y`}
        />
      ) : type === "select" ? (
        <select
          value={value || ""}
          onChange={(event) => onChange(name, event.target.value)}
          className={inputClass}
        >
          <option value="">Select {label.toLowerCase()}</option>
          {(options || []).map((option) => (
            <option value={option} key={option}>
              {option}
            </option>
          ))}
        </select>
      ) : type === "tel" ? (
        <PhoneNumberInput
          value={value}
          countryCode={countryCode}
          onValueChange={(next) => onChange(name, next)}
          onCountryCodeChange={(next) => onChange(`${name}CountryCode`, next)}
          required={required}
        />
      ) : (
        <input
          type={type}
          value={value || ""}
          onChange={(event) => onChange(name, event.target.value)}
          required={required}
          placeholder={`Enter ${label.toLowerCase()}`}
          className={inputClass}
        />
      )}
    </label>
  );
}

function LuggageMobilePreview({
  profile,
  theme = "essential",
  themeColor = "#16834a",
}) {
  const photo = profile?.profilePhoto ? apiAssetUrl(profile.profilePhoto) : "";
  const isMidnight = theme === "midnight";
  const isResponder = theme === "responder";
  const accent = [
    "#16834a",
    "#a3423b",
    "#425f93",
    "#827b70",
  ].includes(themeColor)
    ? themeColor
    : "#16834a";

  const filledFields = luggagePreviewFields.filter(([, key]) => profile?.[key]);
  const ownerTitle = profile?.ownerName || "Luggage Safety Tag";

  return (
    <div
      className="flex min-h-[760px] w-full flex-col px-6 pb-9 pt-6"
      style={{
        background: isMidnight
          ? "linear-gradient(180deg, #18231c 0%, #202d24 100%)"
          : "linear-gradient(180deg, #eef8f2 0%, #f6faf7 38%, #ffffff 100%)",
        borderTop: isResponder ? `5px solid ${accent}` : undefined,
        color: isMidnight ? "#edf3ed" : "#1e3024",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <img
          src={blinqFullLogo}
          alt="Blinq"
          className="h-7 w-auto object-contain"
        />
        <span
          className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.12em] uppercase ${
            isMidnight
              ? "bg-white/10 text-[#b7c7bc]"
              : "bg-white/90 text-[#6e7d73] shadow-xs"
          }`}
        >
          QR SCAN
        </span>
      </div>

      {/* Identity Hero */}
      <div className="mt-8 flex flex-col items-center text-center">
        <div className="relative">
          {photo ? (
            <img
              src={photo}
              alt={ownerTitle}
              className="h-[104px] w-[104px] rounded-full border-4 border-white object-cover shadow-lg"
            />
          ) : (
            <div className="flex h-[88px] w-[88px] items-center justify-center rounded-[28px] bg-[#22a179] text-white shadow-lg">
              <Luggage size={40} />
            </div>
          )}
          {photo && (
            <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-2xl border-2 border-white bg-[#22a179] text-white shadow-md">
              <Luggage size={17} />
            </span>
          )}
        </div>

        <p
          className="mt-5 text-[11px] font-extrabold tracking-[0.16em] uppercase"
          style={{ color: accent }}
        >
          LUGGAGE SAFETY TAG
        </p>
        <h1
          className={`mt-1.5 text-[28px] font-bold tracking-tight ${
            isMidnight ? "text-[#edf3ed]" : "text-[#1e3024]"
          }`}
        >
          {ownerTitle}
        </h1>
        <p
          className={`mt-1 text-[13px] ${
            isMidnight ? "text-[#aab8ad]" : "text-[#6c7c71]"
          }`}
        >
          Found this bag? Please reach out to the owner below.
        </p>
      </div>

      {/* Contact Actions */}
      <div className="mt-6 flex flex-col gap-2.5">
        {profile?.contactNumber && (
          <div
            className="flex min-h-[52px] items-center justify-between rounded-[14px] px-4 text-[14px] font-bold text-white shadow-sm"
            style={{ backgroundColor: accent }}
          >
            <span className="flex items-center gap-2.5">
              <Phone size={17} />
              Contact {profile.ownerName || "owner"}
            </span>
            <ArrowRight size={17} />
          </div>
        )}
        {profile?.secondaryContactNumber && (
          <div
            className={`flex min-h-[48px] items-center justify-between rounded-[14px] border px-4 text-[13.5px] font-semibold ${
              isMidnight
                ? "border-[#3b493f] bg-[#2a382e] text-[#edf3ed]"
                : "border-[#cfe3d6] bg-white text-[#1e3024]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Phone size={16} />
              Secondary contact
            </span>
            <ArrowRight size={16} />
          </div>
        )}
        {profile?.emailAddress && (
          <div
            className={`flex min-h-[48px] items-center justify-between rounded-[14px] border px-4 text-[13.5px] font-semibold ${
              isMidnight
                ? "border-[#3b493f] bg-[#2a382e] text-[#edf3ed]"
                : "border-[#cfe3d6] bg-white text-[#1e3024]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Mail size={16} />
              Email owner
            </span>
            <ArrowRight size={16} />
          </div>
        )}
      </div>

      {profile?.ownerName && (
        <p
          className={`mt-3 text-center text-[12px] ${
            isMidnight ? "text-[#aab8ad]" : "text-[#76837a]"
          }`}
        >
          Owner: {profile.ownerName}
        </p>
      )}

      {/* Luggage Info Card */}
      {filledFields.length > 0 && (
        <div
          className={`mt-6 rounded-[20px] border p-5 ${
            isMidnight
              ? "border-[#39483d] bg-[#243028]"
              : "border-[#dfe9e1] bg-white/95 shadow-xs"
          }`}
        >
          <h2
            className={`mb-3 flex items-center gap-2 text-[15px] font-bold ${
              isMidnight ? "text-[#edf3ed]" : "text-[#26382d]"
            }`}
          >
            <Briefcase size={16} style={{ color: accent }} />
            Important information
          </h2>
          <div className="flex flex-col divide-y divide-[#eef3ef]">
            {filledFields.map(([label, key]) => (
              <div key={key} className="py-3 first:pt-1 last:pb-0">
                <span
                  className={`block text-[10.5px] font-bold uppercase tracking-[0.06em] ${
                    isMidnight ? "text-[#aab8ad]" : "text-[#7e8a81]"
                  }`}
                >
                  {label}
                </span>
                <p
                  className={`mt-1 whitespace-pre-line break-words text-[13.5px] leading-relaxed ${
                    isMidnight ? "text-[#edf3ed]" : "text-[#2f3e34]"
                  }`}
                >
                  {profile[key]}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <footer
        className={`mt-auto pt-8 text-center text-[11px] leading-relaxed ${
          isMidnight ? "text-[#aab8ad]" : "text-[#8a968d]"
        }`}
      >
        Thank you for helping keep people, pets, vehicles and belongings safe.
      </footer>
    </div>
  );
}

function LuggageTagInsights() {
  const { session } = useAuth();
  const token = session?.accessToken;

  const [period, setPeriod] = useState("week");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadInsights() {
      setLoading(true);
      try {
        const result = await apiRequest(
          `/safety-tags/${tagType}/insights?period=${period}`,
          { token }
        );
        if (!cancelled) setData(result?.data || null);
      } catch (requestError) {
        if (!cancelled && !requestError.notificationShown) {
          notifyError(requestError.message || "Could not load tag analytics.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadInsights();
    return () => {
      cancelled = true;
    };
  }, [period, token]);

  const chart = Array.isArray(data?.chart) ? data.chart : [];
  const devices = Array.isArray(data?.devices) ? data.devices : [];
  const browsers = Array.isArray(data?.browsers) ? data.browsers : [];
  const totals = data?.totals || {};

  const scans = Number(totals.scans) || 0;
  const uniqueVisitors = Number(totals.uniqueVisitors) || 0;
  const qr = Number(totals.qr) || 0;
  const nfc = Number(totals.nfc) || 0;

  const periodLabel =
    period === "week"
      ? "Last 7 days"
      : period === "month"
        ? "Last 30 days"
        : "Last 12 months";

  const periodTabs = (
    <div
      role="tablist"
      aria-label="Analytics date range"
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
          <Loader variant="compact" label="Preparing tag analytics" />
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryStatCard
              icon={Eye}
              label="Total scans"
              value={scans.toLocaleString("en-IN")}
              meta={periodLabel}
              tone="mint"
            />
            <SummaryStatCard
              icon={Users}
              label="Unique visitors"
              value={uniqueVisitors.toLocaleString("en-IN")}
              meta="Distinct scan sessions"
              tone="sky"
            />
            <SummaryStatCard
              icon={QrCode}
              label="QR scans"
              value={qr.toLocaleString("en-IN")}
              meta={`${scans ? Math.round((qr / scans) * 100) : 0}% of total`}
              tone="butter"
            />
            <SummaryStatCard
              icon={Smartphone}
              label="NFC taps"
              value={nfc.toLocaleString("en-IN")}
              meta={`${scans ? Math.round((nfc / scans) * 100) : 0}% of total`}
              tone="emerald"
            />
          </div>

          <TrendAreaCard
            title={`Tag scan activity (${periodLabel})`}
            primaryLabel="QR scans"
            secondaryLabel="NFC taps"
            data={chart.map((point) => ({
              label: point.label || point.date || "",
              qr: Number(point.qr) || 0,
              nfc: Number(point.nfc) || 0,
            }))}
            primaryKey="qr"
            secondaryKey="nfc"
            formatValue={(v) => Number(v || 0).toLocaleString("en-IN")}
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <ProgressListCard
              title="Devices"
              items={devices.map((item, idx) => {
                const count = Number(item.count || item.value) || 0;
                const pct = scans ? Math.min(100, (count / scans) * 100) : 0;
                const tones = ["mint", "sky", "butter", "violet", "peach"];
                return {
                  key: `${item.name || item.label}-${idx}`,
                  icon: Smartphone,
                  label: item.name || item.label || "Unknown",
                  value: `${count} (${Math.round(pct)}%)`,
                  percent: pct,
                  tone: tones[idx % tones.length],
                };
              })}
              emptyText="Device details appear after someone scans your luggage tag."
            />

            <ProgressListCard
              title="Browsers"
              items={browsers.map((item, idx) => {
                const count = Number(item.count || item.value) || 0;
                const pct = scans ? Math.min(100, (count / scans) * 100) : 0;
                const tones = ["sky", "mint", "violet", "butter", "peach"];
                return {
                  key: `${item.name || item.label}-${idx}`,
                  icon: Eye,
                  label: item.name || item.label || "Unknown",
                  value: `${count} (${Math.round(pct)}%)`,
                  percent: pct,
                  tone: tones[idx % tones.length],
                };
              })}
              emptyText="Browser breakdown appears after tag scans."
            />
          </div>
        </>
      )}
    </section>
  );
}

export default function LuggageSafetyDashboard() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const token = session?.accessToken;

  const [data, setData] = useState(null);
  const [profile, setProfile] = useState({});
  const [savedProfileJson, setSavedProfileJson] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  const [builderTab, setBuilderTab] = useState("content");
  const [tourOpen, setTourOpen] = useState(false);
  const [slugAvailability, setSlugAvailability] = useState({
    status: "empty",
    suggestion: "",
  });

  const refresh = useCallback(async () => {
    const result = await apiRequest(`/safety-tags/${tagType}/dashboard`, {
      token,
    });
    const nextTag = result.data?.tag || {};
    setData(result.data);
    setProfile(nextTag);
    setSavedProfileJson(JSON.stringify(nextTag));
    return result.data;
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate("/signin", {
        replace: true,
        state: { from: { pathname: `/dashboard/safety-tags/${tagType}` } },
      });
      return undefined;
    }

    let cancelled = false;
    async function loadDashboard() {
      try {
        setLoading(true);
        const result = await apiRequest(`/safety-tags/${tagType}/dashboard`, {
          token,
        });
        if (cancelled) return;
        const nextTag = result.data?.tag || {};
        setData(result.data);
        setProfile(nextTag);
        setSavedProfileJson(JSON.stringify(nextTag));
      } catch (requestError) {
        if (cancelled) return;
        if (requestError.message?.includes("active ")) {
          navigate("/dashboard", { replace: true });
        } else if (!requestError.notificationShown) {
          notifyError(requestError.message || "Could not load this safety tag.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [token, navigate]);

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
          `/safety-tags/${tagType}/slug-availability?slug=${encodeURIComponent(slug)}`,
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

  const updateProfile = useCallback((field, value) => {
    setProfile((current) => ({ ...current, [field]: value }));
  }, []);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
      notifySuccess("Luggage safety tag refreshed.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(requestError.message || "Could not refresh luggage tag.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  async function saveProfile() {
    if (slugAvailability.status !== "available") {
      notifyError("Enter an available profile slug before saving.");
      return;
    }
    setSaving(true);
    try {
      const result = await apiRequest(`/safety-tags/${tagType}/profile`, {
        method: "PUT",
        token,
        body: { profile },
      });
      await refresh();
      notifySuccess(result.message || "Safety tag information saved.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(
          requestError.message || "Could not save safety tag information."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  async function uploadPhoto(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notifyError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notifyError("Photo must be 5 MB or smaller.");
      return;
    }

    const body = new FormData();
    body.append("photo", file);
    setUploading(true);
    try {
      const result = await apiRequest(`/safety-tags/${tagType}/photo`, {
        method: "POST",
        token,
        body,
      });
      updateProfile("profilePhoto", result.data.profilePhoto);
      notifySuccess(result.message || "Profile photo updated.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(requestError.message || "Photo upload failed.");
      }
    } finally {
      setUploading(false);
    }
  }

  async function applyPhoto(selection) {
    if (selection.file) return uploadPhoto(selection.file);
    updateProfile("profilePhoto", selection.url);
    notifySuccess("Photo selected. Save the tag profile to publish it.");
  }

  const savedPublicTagUrl = data?.tag?.slug
    ? `${window.location.origin}/${tagType}/${encodeURIComponent(data.tag.slug)}`
    : "";
  const ownerDisplayName =
    profile.ownerName || session?.user?.name || "Luggage Safety Tag";
  const accountEmail = data?.user?.email || session?.user?.email || "";
  const subStatus = data?.subscription?.status || "active";

  if (loading) {
    return (
      <>
        <SEO
          title="Luggage Safety Tag Dashboard"
          description="Manage your Luggage Safety Tag, contact details and bag identification information."
          path="/dashboard/safety-tags/luggage"
          robots="noindex, nofollow"
        />
        <div className="bq-shell flex min-h-screen items-center justify-center p-6">
          <div className="bq-bento px-8 py-10">
            <Loader label="Loading your Luggage Safety Tag dashboard" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Luggage Safety Tag Dashboard"
        description="Manage your Luggage Safety Tag, contact details and bag identification information."
        path="/dashboard/safety-tags/luggage"
        robots="noindex, nofollow"
      />

      <DashboardShell
        brandName="Blinq"
        brandTagline="Luggage Safety Tag"
        navGroups={[
          ...luggageNavGroups,
          {
            label: "Help",
            items: [
              {
                id: "quick-tour",
                label: "Quick tour",
                icon: HelpCircle,
                hasChevron: false,
                onClick: () => {
                  setActiveTab("overview");
                  setBuilderTab("content");
                  window.setTimeout(() => setTourOpen(true), 80);
                },
              },
            ],
          },
        ]}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchPlaceholder="Search workspace sections…"
        topStats={[
          {
            label: "Owner",
            value: profile.ownerName ? profile.ownerName.split(" ")[0] : "Setup",
            icon: User,
            tone: "butter",
          },
          {
            label: "Tag",
            value: data?.tag?.slug ? "Live" : "Draft",
            icon: QrCode,
            tone: data?.tag?.slug ? "mint" : "peach",
          },
          {
            label: "Plan",
            value: subStatus,
            icon: Sparkles,
            tone: subStatus === "active" ? "sky" : "peach",
          },
        ]}
        user={{
          name: ownerDisplayName,
          email: accountEmail,
          profilePhoto: profile.profilePhoto || session?.user?.profilePhoto,
          role: "Luggage Safety Tag",
        }}
        profileMenuItems={[
          { label: "Home", icon: Home, onClick: () => setActiveTab("home") },
          {
            label: "Luggage Studio",
            icon: LayoutDashboard,
            onClick: () => setActiveTab("overview"),
            arrow: true,
          },
          {
            label: "Analytics",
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
          <DashboardHome dashboardName="Luggage Safety Tag" />
        )}

        {activeTab === "overview" && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Luggage Studio"]}
              title="Luggage Studio"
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
                        slugAvailability.status !== "available"
                      }
                    >
                      {saving ? (
                        <Loader variant="button" label="Saving…" />
                      ) : (
                        <>
                          <Check size={16} /> Save tag profile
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
                icon={Luggage}
                label="Product workspace"
                value="Luggage Tag"
                meta={profile.luggageType || "Lost bag QR profile"}
                tone="mint"
              />
              <SummaryStatCard
                icon={QrCode}
                label="Tag status"
                value={data?.tag?.slug ? "Published" : "Draft"}
                meta={
                  data?.tag?.slug
                    ? `/luggage/${data.tag.slug}`
                    : "Add slug to publish"
                }
                tone="butter"
              />
              <SummaryStatCard
                icon={Sparkles}
                label="Subscription"
                value={subStatus}
                meta="Active protection"
                tone="sky"
              />
            </div>

            {/* 2-Column Editor + Standardized Compact Mobile Preview */}
            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
              <div className="flex flex-col gap-5 xl:col-span-8">
                {/* Identity, Privacy & Slug Card */}
                <article className="bq-bento flex flex-col gap-5 p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                        <ShieldCheck size={18} />
                      </span>
                      <div>
                        <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                          Profile photo & public link
                        </h2>
                        <p className="text-[12.5px] text-[#6f6a5f]">
                          Help lost luggage find its way back to you quickly.
                        </p>
                      </div>
                    </div>
                    <StatusPill tone={data?.tag?.slug ? "mint" : "neutral"}>
                      {data?.tag?.slug ? "Live" : "Draft"}
                    </StatusPill>
                  </div>

                  <div className="rounded-2xl border border-[#ccebd9] bg-[#eaf7f0]/80 px-4 py-3 text-[12.5px] font-medium text-[#047857]">
                    Only add information you want a finder to see. Your home delivery address is always kept private.
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white bq-avatar-gold text-[24px] font-bold text-[#1e1d1a] shadow-sm">
                        {profile.profilePhoto ? (
                          <img
                            src={apiAssetUrl(profile.profilePhoto)}
                            alt="Profile photo"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Luggage size={24} />
                        )}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <strong className="block truncate text-[15px] font-bold text-[#1e1d1a]">
                          {profile.ownerName || "Profile photo"}
                        </strong>
                        <span className="mt-0.5 block text-[12px] text-[#6f6a5f]">
                          Use an upload, image link, or suggested profile image.
                        </span>
                      </div>
                    </div>

                    <MediaPicker
                      value={profile.profilePhoto}
                      category="luggage"
                      compact
                      label={uploading ? "Uploading…" : "Choose photo"}
                      onApply={applyPhoto}
                      disabled={uploading}
                      supportingText=""
                    />
                  </div>

                  <label className={labelClass}>
                    <span>
                      Profile slug <span className="text-[#b45309]">*</span>
                    </span>
                    <div className="flex items-center overflow-hidden rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] transition focus-within:border-[#eab308] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#fde68a]/40">
                      <span className="border-r border-[#ece4d2] bg-[#f4ede0]/80 px-3 py-2.5 text-[13px] font-semibold text-[#6f6a5f]">
                        /luggage/
                      </span>
                      <input
                        type="text"
                        value={profile.slug || ""}
                        onChange={(event) =>
                          updateProfile("slug", event.target.value.toLowerCase())
                        }
                        minLength={3}
                        maxLength={50}
                        pattern="[a-z0-9]+([-.][a-z0-9]+)*"
                        autoCapitalize="none"
                        autoComplete="off"
                        spellCheck="false"
                        required
                        placeholder="luggage.name"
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
                      {slugAvailability.status === "taken" &&
                        slugAvailability.suggestion && (
                          <button
                            type="button"
                            onClick={() =>
                              updateProfile("slug", slugAvailability.suggestion)
                            }
                            className="rounded-lg border border-[#f2d079] bg-[#fef4d1] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#92400e]"
                          >
                            Use {slugAvailability.suggestion}
                          </button>
                        )}
                    </div>
                  </label>
                </article>

                {/* Grouped Luggage Form Cards */}
                {luggageGroups.map((group) => {
                  const GroupIcon = group.icon;
                  return (
                    <article
                      key={group.id}
                      className={`bq-bento flex flex-col gap-5 p-6 ${group.zClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${group.iconBg}`}
                        >
                          <GroupIcon size={18} />
                        </span>
                        <div>
                          <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                            {group.title}
                          </h2>
                          <p className="text-[12.5px] text-[#6f6a5f]">
                            {group.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {group.fields.map((descriptor) => (
                          <Field
                            key={descriptor[1]}
                            descriptor={descriptor}
                            value={profile[descriptor[1]]}
                            countryCode={profile[`${descriptor[1]}CountryCode`]}
                            onChange={updateProfile}
                          />
                        ))}
                      </div>
                    </article>
                  );
                })}

                {/* Shared Creator-style Dynamic Profile Builder (31 Templates, Links, Body Blocks & Design) */}
                <SafetyBuilderSection
                  tagType="luggage"
                  profile={profile}
                  onChangeBuilderConfig={(next) =>
                    setProfile((current) => syncBuilderToSafetyTag("luggage", current, next))
                  }
                  onProfileChange={updateProfile}
                  uploading={uploading}
                  saving={saving}
                  dirtyCount={
                    savedProfileJson && JSON.stringify(profile) !== savedProfileJson
                      ? 1
                      : 0
                  }
                  canSave={slugAvailability.status === "available"}
                  onSave={saveProfile}
                  onReset={() => {
                    try {
                      if (savedProfileJson) setProfile(JSON.parse(savedProfileJson));
                    } catch {
                      // ignore parse errors
                    }
                  }}
                  activeTab={builderTab}
                  onTabChange={setBuilderTab}
                />
              </div>

              {/* Right Standardized Sticky Mobile Preview */}
              <aside className="flex flex-col items-center gap-5 xl:sticky xl:top-[96px] xl:col-span-4">
                <div data-tour="preview" className="flex justify-center">
                  <MobilePreviewFrame publicUrl={savedPublicTagUrl}>
                    <SafetyTagPublicView
                      type="luggage"
                      profile={profile}
                      preview
                    />
                  </MobilePreviewFrame>
                </div>
              </aside>
            </div>
          </section>
        )}

        {activeTab === "insights" && <LuggageTagInsights />}

        {activeTab === "plan" && (
          <PlanDetailsPanel
            productSlug={productSlug}
            fallbackProductName="Luggage Safety Tag"
          />
        )}
      </DashboardShell>

      <QuickTourOverlay
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onBeforeStep={(step) => {
          if (step?.builderTab) setBuilderTab(step.builderTab);
        }}
      />
    </>
  );
}
