import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Check,
  ExternalLink,
  Eye,
  Heart,
  HeartPulse,
  HelpCircle,
  Home,
  LayoutDashboard,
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

const tagType = "family";
const productSlug = "family-safety-tag";

const familyNavGroups = [
  {
    label: "Workspace",
    items: [
      { id: "home", label: "Home", icon: Home },
      { id: "overview", label: "Family Studio", icon: LayoutDashboard },
      { id: "insights", label: "Analytics", icon: BarChart3 },
      { id: "plan", label: "Plan details", icon: Receipt },
    ],
  },
];

const familyGroups = [
  {
    id: "contacts",
    title: "Identity & emergency contacts",
    subtitle: "Keep name and numbers updated so a helper can reach family immediately.",
    icon: Phone,
    iconBg: "bg-[#dff5e8] text-[#059669]",
    // Elevated stacking context so PhoneNumberInput country dropdown floats above sibling cards
    zClass: "relative z-20 overflow-visible",
    fields: [
      ["Full name", "fullName", "text", true],
      ["Emergency contact name", "emergencyContactName"],
      ["Emergency contact number", "emergencyContactNumber", "tel", true],
      ["Secondary emergency contact name", "secondaryEmergencyContactName"],
      [
        "Secondary emergency contact number",
        "secondaryEmergencyContactNumber",
        "tel",
      ],
    ],
  },
];

const familyMedicalFields = [
  { label: "Medical Conditions", key: "medicalConditions", icon: "alert", tone: "alert" },
  { label: "Allergies", key: "allergies", icon: "alert", tone: "alert" },
  { label: "Current Medications", key: "currentMedications", icon: "pill" },
  {
    label: "Important Medical Information",
    key: "importantMedicalInformation",
    icon: "medical",
  },
  { label: "Additional Notes", key: "additionalNotes", icon: "info" },
];

const familyIconPaths = {
  family: (
    <path d="M12 20.5s-7.5-4.6-9.5-9.6A5.4 5.4 0 0 1 12 6.3a5.4 5.4 0 0 1 9.5 4.6c-2 5-9.5 9.6-9.5 9.6z" />
  ),
  call: (
    <path d="M5.2 4h3.6l1.9 4.7-2.3 1.4a10.8 10.8 0 0 0 5 5l1.4-2.3 4.7 1.9v3.6a1.9 1.9 0 0 1-2 1.9A15.9 15.9 0 0 1 3.3 6a1.9 1.9 0 0 1 1.9-2z" />
  ),
  whatsapp: (
    <>
      <path d="M20 11.5a8 8 0 0 1-11.6 7.2L4 20l1.3-4.2A8 8 0 1 1 20 11.5z" />
      <path d="M9 8.5c.5 2.1 2.3 3.9 4.5 4.8l1.2-1.1 2 .8-.1 1.7c-1.2 1-3.4.2-5.3-1.1-2-1.5-3-3.3-2.8-4.7z" />
    </>
  ),
  sms: (
    <>
      <path d="M4 5.5h16v11H9.5L4.5 20.5v-4H4z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </>
  ),
  chevron: <path d="m9.5 5.5 6 6.5-6 6.5" />,
  shield: (
    <>
      <path d="M12 3.2l7.5 2.8v5.6c0 4.6-3.2 7.6-7.5 9.2-4.3-1.6-7.5-4.6-7.5-9.2V6z" />
      <path d="m8.8 12 2.2 2.2 4.2-4.4" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4.5 21 20H3z" />
      <path d="M12 10v4M12 17v.3" />
    </>
  ),
  drop: (
    <path d="M12 3.5s6 6.4 6 10.6a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5z" />
  ),
  pill: (
    <>
      <path d="M4.9 19.1a4.6 4.6 0 0 1 0-6.5l7.7-7.7a4.6 4.6 0 1 1 6.5 6.5l-7.7 7.7a4.6 4.6 0 0 1-6.5 0z" />
      <path d="m8.2 9.3 6.5 6.5" />
    </>
  ),
  medical: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M9 6V4h6v2M12 9v7M8.5 12.5h7" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  signal: (
    <>
      <path d="M5 9a10 10 0 0 1 0 6" />
      <path d="M8 7a13 13 0 0 1 0 10" />
      <path d="M11 5a16 16 0 0 1 0 14" />
    </>
  ),
};

function SafetyPreviewIcon({ name, size = 20, className = "" }) {
  return (
    <svg
      className={`safety-public__icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {familyIconPaths[name] || familyIconPaths.info}
    </svg>
  );
}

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

function FamilyMobilePreview({ profile, themeColor }) {
  const photo = profile?.profilePhoto ? apiAssetUrl(profile.profilePhoto) : "";
  const title = profile?.fullName || "Family Safety Tag";
  const primaryContact = profile?.emergencyContactNumber;
  const primaryContactName =
    profile?.emergencyContactName || "Emergency contact";
  const secondaryContact = profile?.secondaryEmergencyContactNumber;
  const secondaryLabel =
    profile?.secondaryEmergencyContactName || "Secondary Contact";

  const hasMedical =
    Boolean(profile?.bloodGroup) ||
    familyMedicalFields.some((field) => profile?.[field.key]);

  const validTheme = [
    "#16834a",
    "#a3423b",
    "#425f93",
    "#827b70",
  ].includes(themeColor);

  return (
    <div
      className="safety-public safety-public--family"
      style={validTheme ? { "--safety-accent": themeColor } : undefined}
    >
      <div className="safety-public__page">
        <div className="safety-public__art" aria-hidden="true" />

        <header className="safety-public__header">
          <Link to="/" className="safety-public__brand" aria-label="Blinq home">
            <img src={blinqFullLogo} alt="Blinq" />
          </Link>

          <div className="safety-public__scan">
            <SafetyPreviewIcon name="signal" size={18} />
            <span>
              <strong>NFC / QR</strong>
              <small>Scanned</small>
            </span>
          </div>
        </header>

        <section className="safety-public__hero">
          <div className="safety-public__portrait-wrap">
            <div className="safety-public__portrait-glow" />

            <div className="safety-public__portrait">
              {photo ? (
                <img src={photo} alt={title} />
              ) : (
                <SafetyPreviewIcon name="family" size={44} />
              )}
            </div>

            <span className="safety-public__verified">
              <SafetyPreviewIcon name="shield" size={24} />
            </span>
          </div>

          <h1 className="safety-public__name">{title}</h1>

          <p className="safety-public__hint">
            In an emergency, please call the contact below.
          </p>
        </section>

        {primaryContact && (
          <section className="safety-public__contact-section">
            <div className="safety-public__primary-contact">
              <span className="safety-public__contact-icon">
                <SafetyPreviewIcon name="call" size={21} />
              </span>

              <span className="safety-public__contact-info">
                <small>Emergency Contact</small>
                <strong>{primaryContactName}</strong>
              </span>

              <SafetyPreviewIcon name="chevron" size={20} />
            </div>

            <div className="safety-public__actions">
              <div className="safety-public__action safety-public__action--call">
                <SafetyPreviewIcon name="call" size={20} />
                <span>Call</span>
              </div>
              <div className="safety-public__action safety-public__action--whatsapp">
                <SafetyPreviewIcon name="whatsapp" size={20} />
                <span>WhatsApp</span>
              </div>
              <div className="safety-public__action safety-public__action--sms">
                <SafetyPreviewIcon name="sms" size={20} />
                <span>SMS</span>
              </div>
            </div>
          </section>
        )}

        {secondaryContact && (
          <div className="safety-public__secondary-contact">
            <span className="safety-public__secondary-icon">
              <SafetyPreviewIcon name="call" size={18} />
            </span>

            <span className="safety-public__secondary-text">
              <small>{secondaryLabel}</small>
              <strong>{secondaryContact}</strong>
            </span>

            <SafetyPreviewIcon name="chevron" size={18} />
          </div>
        )}

        {hasMedical && (
          <section className="safety-public__details">
            <h2>
              <span className="safety-public__section-icon">
                <SafetyPreviewIcon name="medical" size={20} />
              </span>
              Medical Information
            </h2>

            <div className="safety-public__detail-list">
              {profile?.bloodGroup && (
                <div className="safety-public__blood-row">
                  <span className="safety-public__detail-icon safety-public__detail-icon--blood">
                    <SafetyPreviewIcon name="drop" size={20} />
                  </span>

                  <strong>Blood Group</strong>

                  <span className="safety-public__blood-badge">
                    {profile.bloodGroup}
                  </span>
                </div>
              )}

              {familyMedicalFields
                .filter((field) => profile?.[field.key])
                .map((field) => (
                  <div
                    key={field.key}
                    className={`safety-public__detail ${
                      field.tone === "alert"
                        ? "safety-public__detail--alert"
                        : ""
                    }`}
                  >
                    <span
                      className={`safety-public__detail-icon safety-public__detail-icon--${field.icon}`}
                    >
                      <SafetyPreviewIcon name={field.icon} size={20} />
                    </span>

                    <div className="safety-public__detail-content">
                      <strong>{field.label}</strong>
                      <p>{profile[field.key]}</p>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function FamilyTagInsights() {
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
              emptyText="Device details appear after someone scans your family tag."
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

export default function FamilySafetyDashboard() {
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
      notifySuccess("Family safety tag refreshed.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(requestError.message || "Could not refresh family tag.");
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
  const memberDisplayName =
    profile.fullName || session?.user?.name || "Family Safety Tag";
  const accountEmail = data?.user?.email || session?.user?.email || "";
  const subStatus = data?.subscription?.status || "active";

  if (loading) {
    return (
      <>
        <SEO
          title="Family Safety Tag Dashboard"
          description="Manage your Family Safety Tag, emergency contacts and medical information."
          path="/dashboard/safety-tags/family"
          robots="noindex, nofollow"
        />
        <div className="bq-shell flex min-h-screen items-center justify-center p-6">
          <div className="bq-bento px-8 py-10">
            <Loader label="Loading your Family Safety Tag dashboard" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Family Safety Tag Dashboard"
        description="Manage your Family Safety Tag, emergency contacts and medical information."
        path="/dashboard/safety-tags/family"
        robots="noindex, nofollow"
      />

      <DashboardShell
        brandName="Blinq"
        brandTagline="Family Safety Tag"
        navGroups={[
          ...familyNavGroups,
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
            label: "Member",
            value: profile.fullName ? profile.fullName.split(" ")[0] : "Setup",
            icon: Heart,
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
          name: memberDisplayName,
          email: accountEmail,
          profilePhoto: profile.profilePhoto || session?.user?.profilePhoto,
          role: "Family Safety Tag",
        }}
        profileMenuItems={[
          { label: "Home", icon: Home, onClick: () => setActiveTab("home") },
          {
            label: "Family Studio",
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
          <DashboardHome dashboardName="Family Safety Tag" />
        )}

        {activeTab === "overview" && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Family Studio"]}
              title="Family Studio"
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
                icon={Heart}
                label="Product workspace"
                value="Family Tag"
                meta={profile.bloodGroup ? `Blood group ${profile.bloodGroup}` : "Emergency QR profile"}
                tone="mint"
              />
              <SummaryStatCard
                icon={QrCode}
                label="Tag status"
                value={data?.tag?.slug ? "Published" : "Draft"}
                meta={data?.tag?.slug ? `/family/${data.tag.slug}` : "Add slug to publish"}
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
                          Emergency and medical details shown when someone scans this tag.
                        </p>
                      </div>
                    </div>
                    <StatusPill tone={data?.tag?.slug ? "mint" : "neutral"}>
                      {data?.tag?.slug ? "Live" : "Draft"}
                    </StatusPill>
                  </div>

                  <div className="rounded-2xl border border-[#ccebd9] bg-[#eaf7f0]/80 px-4 py-3 text-[12.5px] font-medium text-[#047857]">
                    Only add information you want a finder or emergency contact to see. Your home delivery address is always kept private.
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
                          <Heart size={24} />
                        )}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <strong className="block truncate text-[15px] font-bold text-[#1e1d1a]">
                          {profile.fullName || "Profile photo"}
                        </strong>
                        <span className="mt-0.5 block text-[12px] text-[#6f6a5f]">
                          Use an upload, image link, or suggested profile image.
                        </span>
                      </div>
                    </div>

                    <MediaPicker
                      value={profile.profilePhoto}
                      category="profile"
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
                        /family/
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
                        placeholder="family.name"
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

                {/* Grouped Family Form Cards */}
                {familyGroups.map((group) => {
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
                  tagType="family"
                  profile={profile}
                  onChangeBuilderConfig={(next) =>
                    setProfile((current) => syncBuilderToSafetyTag("family", current, next))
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
                      type="family"
                      profile={profile}
                      preview
                    />
                  </MobilePreviewFrame>
                </div>
              </aside>
            </div>
          </section>
        )}

        {activeTab === "insights" && <FamilyTagInsights />}

        {activeTab === "plan" && (
          <PlanDetailsPanel
            productSlug={productSlug}
            fallbackProductName="Family Safety Tag"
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
