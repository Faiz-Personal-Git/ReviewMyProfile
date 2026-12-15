import { useNotificationMessage } from '../../../../common/notifications.js';
import PetPublicPreview from "./PetPublicPreview.jsx";


import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { apiAssetUrl, apiRequest } from "../../../../api/client.js";
import { useAuth } from "../../../../auth/AuthContext.jsx";
import Loader from "../../../../components/common/Loader.jsx";
import SEO from "../../../../components/common/SEO.jsx";
import MediaPicker from "../../../../components/MediaPicker.jsx";
import PhoneNumberInput from "../../../../components/common/PhoneNumberInput.jsx";
import PackageCardMarketplace from "../../../../components/PackageCardMarketplace.jsx";
import { SafetyIcon } from "../../../public-profiles/safety-tags/pet/PetSafetyPublicProfile.jsx";

import "./PetSafetyDashboard.css";
import DashboardHome from "../../DashboardHome.jsx";

const productConfig = {
  pet: {
    title: "Pet Safety Tag",
    icon: "🐾",
    description: "Help a finder identify your pet and contact you quickly.",
    photoLabel: "Pet photo",
    nameField: "petName",
    groups: [
      {
        title: "Pet details",
        fields: [
          ["Pet name", "petName", "text", true],
          ["Pet type", "petType", "select", true, ["Dog", "Cat", "Bird", "Rabbit", "Other"]],
          ["Breed", "breed"],
          ["Age or date of birth", "ageOrDateOfBirth"],
          ["Gender", "gender", "select", false, ["Female", "Male", "Unknown"]],
        ],
      },
      {
        title: "Owner and contacts",
        fields: [
          ["Owner name", "ownerName", "text", true],
          ["Owner contact number", "ownerContactNumber", "tel", true],
          ["Secondary contact number", "secondaryContactNumber", "tel"],
        ],
      },
      {
        title: "Health and care",
        fields: [
          ["Medical conditions", "medicalConditions", "textarea"],
          ["Allergies", "allergies", "textarea"],
          ["Vaccination information", "vaccinationInformation", "textarea"],
          ["Additional notes", "additionalNotes", "textarea"],
        ],
      },
    ],
  },

};

function Field({ descriptor, value, countryCode, onChange }) {
  const [label, name, type = "text", required = false, options] = descriptor;

  return (
    <label
      className={`gr-field ${
        type === "textarea" ? "safety-tag-field--wide" : ""
      }`}
    >
      <span>
        {label}
        {required && <b> *</b>}
      </span>

      {type === "textarea" ? (
        <textarea
          value={value || ""}
          onChange={(event) => onChange(name, event.target.value)}
          maxLength={1500}
          rows={3}
          placeholder={`Add ${label.toLowerCase()}`}
        />
      ) : type === "select" ? (
        <select
          value={value || ""}
          onChange={(event) => onChange(name, event.target.value)}
        >
          <option value="">Select {label.toLowerCase()}</option>
          {(options || []).map((option) => (
            <option
              value={
                ["call", "sms", "whatsapp", "email"].includes(
                  option.toLowerCase()
                )
                  ? option.toLowerCase()
                  : option
              }
              key={option}
            >
              {option}
            </option>
          ))}
        </select>
      ) : type === "tel" ? (
        <PhoneNumberInput value={value} countryCode={countryCode} onValueChange={(next) => onChange(name, next)} onCountryCodeChange={(next) => onChange(`${name}CountryCode`, next)} required={required} />
      ) : (
        <input
          type={type}
          value={value || ""}
          onChange={(event) => onChange(name, event.target.value)}
          required={required}
          placeholder={type === "tel" ? "+91 98765 43210" : ""}
        />
      )}
    </label>
  );
}

export default function PetSafetyDashboard() {
  const tagType = "pet";
  const config = productConfig[tagType];

  const { session } = useAuth();
  const navigate = useNavigate();
  const token = session?.accessToken;

  const [data, setData] = useState(null);
  const [profile, setProfile] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useNotificationMessage('error');
  const [notice, setNotice] = useNotificationMessage('success');
  const [activeTab, setActiveTab] = useState("home");

  const productSlug = `${tagType}-safety-tag`;
  const [slugAvailability, setSlugAvailability] = useState({ status: "empty", suggestion: "" });

  const refresh = useCallback(async () => {
    const result = await apiRequest(
      `/safety-tags/${tagType}/dashboard`,
      { token }
    );

    setData(result.data);
    setProfile(result.data?.tag || {});

    return result.data;
  }, [tagType, token]);

  useEffect(() => {
    if (!config) {
      setError("This safety tag type is not available.");
      setLoading(false);
      return undefined;
    }

    if (!token) {
      navigate("/signin", {
        replace: true,
        state: {
          from: {
            pathname: `/dashboard/safety-tags/${tagType}`,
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

        const result = await apiRequest(
          `/safety-tags/${tagType}/dashboard`,
          { token }
        );

        if (cancelled) return;

        setData(result.data);
        setProfile(result.data?.tag || {});
      } catch (requestError) {
        if (cancelled) return;

        if (requestError.message?.includes("active ")) {
          navigate("/dashboard", { replace: true });
        } else {
          setError(
            requestError.message || "Could not load this safety tag."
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
  }, [config, tagType, token, navigate]);

  useEffect(() => {
    if (!["family", "pet", "vehicle", "luggage"].includes(tagType)) return undefined;
    const slug = String(profile.slug || "").trim().toLowerCase();
    if (slug.length < 3 || slug.length > 50 || !/^[a-z0-9]+(?:[-.][a-z0-9]+)*$/.test(slug)) {
      setSlugAvailability({ status: slug ? "invalid" : "empty", suggestion: "" });
      return undefined;
    }
    let cancelled = false;
    setSlugAvailability({ status: "checking", suggestion: "" });
    const timer = window.setTimeout(async () => {
      try {
        const result = await apiRequest(`/safety-tags/${tagType}/slug-availability?slug=${encodeURIComponent(slug)}`, { token });
        if (!cancelled) setSlugAvailability({ status: result.data.available ? "available" : result.data.reason || "taken", suggestion: result.data.suggestion || "" });
      } catch {
        if (!cancelled) setSlugAvailability({ status: "error", suggestion: "" });
      }
    }, 400);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [profile.slug, tagType, token]);

  const updateProfile = useCallback((field, value) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
  }, []);

  async function saveProfile() {
  if (["family", "pet", "vehicle", "luggage"].includes(tagType) && slugAvailability.status !== "available") {
      setError("Enter an available profile slug before saving.");
      return;
    }
    setError("");
    setNotice("");
    setSaving(true);

    try {
      const result = await apiRequest(
        `/safety-tags/${tagType}/profile`,
        {
          method: "PUT",
          token,
          body: { profile },
        }
      );

      await refresh();
      setNotice(result.message || "Safety tag information saved.");
    } catch (requestError) {
      setError(
        requestError.message || "Could not save safety tag information."
      );
    } finally {
      setSaving(false);
    }
  }

  async function uploadPhoto(file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Photo must be 5 MB or smaller.");
      return;
    }

    const body = new FormData();
    body.append("photo", file);

    setError("");
    setUploading(true);

    try {
      const result = await apiRequest(
        `/safety-tags/${tagType}/photo`,
        {
          method: "POST",
          token,
          body,
        }
      );

      updateProfile("profilePhoto", result.data.profilePhoto);
      setNotice(result.message);
    } catch (requestError) {
      setError(requestError.message || "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function applyPhoto(selection) {
    setError("");
    setNotice("");

    if (selection.file) {
      return uploadPhoto(selection.file);
    }

    updateProfile("profilePhoto", selection.url);
    setNotice("Photo selected. Save the tag profile to publish it.");
  }

  const savedPublicTagUrl = ["family", "pet", "vehicle", "luggage"].includes(tagType) && data?.tag?.slug
    ? `${window.location.origin}/${tagType}/${encodeURIComponent(data.tag.slug)}`
    : "";

  if (!config) {
    return (
      <>
        <SEO
          title="Safety Tag Dashboard"
          description="Manage your Blinq safety tag."
          path={`/dashboard/safety-tags/${tagType}`}
          robots="noindex, nofollow"
        />
        <main className="gr-dashboard safety-tag-dashboard">
          <p className="gr-alert gr-alert--error" role="alert">
            This safety tag type is not available.
          </p>
        </main>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <SEO
          title={`${config.title} Dashboard`}
          description={`Manage your ${config.title}, profile information and delivery details.`}
          path={`/dashboard/safety-tags/${tagType}`}
          robots="noindex, nofollow"
        />
        <main className="gr-dashboard safety-tag-dashboard">
          <Loader label={`Loading your ${config.title} dashboard...`} />
        </main>
      </>
    );
  }

  return (
    <>
      <SEO
        title={`${config.title} Dashboard`}
        description={`Manage your ${config.title}, profile information and delivery details.`}
        path={`/dashboard/safety-tags/${tagType}`}
        robots="noindex, nofollow"
      />

      <main className="gr-dashboard safety-tag-dashboard">
        <div className="gr-dashboard__wrap">
          <aside className="gr-sidebar safety-tag-sidebar">
            <p className="gr-sidebar__label">WORKSPACE</p>
            <nav className="gr-side-nav" aria-label="Dashboard sections">
              {[["home", "⌂", "Home"], ["overview", "▦", "Overview"], ["insights", "▤", "Analytics"], ["plan", "₹", "Plan details"]].map(([id, icon, label]) => (
                <button type="button" key={id} onClick={() => setActiveTab(id)} className={`gr-sidebar__item ${activeTab === id ? "gr-sidebar__item--active" : ""}`} aria-current={activeTab === id ? "page" : undefined}>
                  <span aria-hidden="true">{icon}</span>{label}
                </button>
              ))}
            </nav>
            <div className="gr-sidebar__bottom">
              <span className="gr-avatar">{session?.user?.profilePhoto ? <img src={apiAssetUrl(session.user.profilePhoto)} alt="" /> : session?.user?.name?.slice(0, 1)?.toUpperCase() || "U"}</span>
              <div><b>{session?.user?.name || "Your account"}</b><small>{data?.user?.email || session?.user?.email}</small></div>
            </div>
          </aside>
          <section className="gr-main safety-tag-main">
            <header className="gr-topbar">
              <nav className="gr-breadcrumb" aria-label="Breadcrumb">
                <Link to="/dashboard" className="gr-back-link">
                  Master Dashboard
                </Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{config.title}</span>
              </nav>
              <span>Safety tag workspace</span>
            </header>

            <div className="gr-content">
              <div className="gr-title-row">
                <div>
                  <p className="gr-eyebrow">SAFETY TAG</p>
                  <h1>{config.title}</h1>
                  <p>{config.description}</p>
                </div>

                <span className="gr-subscription-pill">
                  <i />
                  Subscription {data?.subscription?.status || "active"}
                </span>
              </div>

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

              <nav
                className="safety-tag-tabs"
                aria-label="Safety tag dashboard sections"
              >
                {[
                  ["home", "⌂", "Home"], ["overview", "▦", "Overview"],
                  ["insights", "▤", "Analytics"],
                  ["plan", "₹", "Plan details"],
                ].map(([id, icon, label]) => (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={activeTab === id ? "is-active" : ""}
                    aria-current={activeTab === id ? "page" : undefined}
                  >
                    <span>{icon}</span>
                    {label}
                  </button>
                ))}
              </nav>

              {activeTab === "home" && <DashboardHome />}
            {activeTab === "overview" && (
                <div className="safety-tag-layout">
                  <div className="safety-tag-forms">
                    <section className="gr-panel safety-tag-panel">
                      <div className="gr-panel-heading">
                        <div>
                          <p className="gr-eyebrow">SCAN PROFILE</p>
                          <h2>Your tag information</h2>
                          <p>
                            These details can be seen by someone who scans
                            this tag.
                          </p>
                        </div>
                      </div>

                      <div className="safety-tag-privacy">
                        Only add information you want a finder or emergency
                        contact to see. Your home delivery address is kept
                        private.
                      </div>

                      <div className="safety-tag-photo">
                        <div className="safety-tag-photo__preview">
                          {profile.profilePhoto ? (
                            <img
                              src={apiAssetUrl(profile.profilePhoto)}
                              alt={config.photoLabel}
                            />
                          ) : (
                            <span>{config.icon}</span>
                          )}
                        </div>

                        <div>
                          <b>{config.photoLabel}</b>
                          <p>
                            Use an upload, image link, or a suggested{" "}
                            {tagType === "pet"
                              ? "pet"
                              : tagType === "vehicle"
                                ? "vehicle"
                                : "profile"}{" "}
                            image.
                          </p>

                          <MediaPicker
                            value={profile.profilePhoto}
                            category={
                              tagType === "pet" || tagType === "vehicle"
                                ? tagType
                                : "profile"
                            }
                            label={uploading ? "Uploading…" : "Choose photo"}
                            onApply={applyPhoto}
                            disabled={uploading}
                            supportingText="Uploaded images are compressed before saving."
                          />
                        </div>
                      </div>

                      {config.groups.map((group) => (
                        <section
                          className="safety-tag-group"
                          key={group.title}
                        >
                          <div className="safety-tag-group__heading">
                            <h3>{group.title}</h3>
                          </div>

                          <div className="gr-form-grid">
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
                        </section>
                      ))}

                    {["family", "pet", "vehicle", "luggage"].includes(tagType) && (
                      <label className="gr-field safety-tag-slug-field">
                        <span>Profile slug <b>*</b></span>
                        <span className="safety-tag-slug-input">
                          <span>/{tagType}/</span>
                          <input
                            type="text"
                            value={profile.slug || ""}
                            onChange={(event) => updateProfile("slug", event.target.value.toLowerCase())}
                            minLength={3}
                            maxLength={50}
                            pattern="[a-z0-9]+([-.][a-z0-9]+)*"
                            autoCapitalize="none"
                            autoComplete="off"
                            spellCheck="false"
                            required
                            aria-describedby="safety-tag-slug-help safety-tag-slug-status"
                            placeholder={tagType === "pet" ? "pet.name" : "family.name"}
                          />
                        </span>
                        <small id="safety-tag-slug-help">Your public tag link. Use 3–50 lowercase letters, numbers, dots, or hyphens.</small>
                        <small id="safety-tag-slug-status" className={`safety-tag-slug-status is-${slugAvailability.status}`} aria-live="polite">
                          {slugAvailability.status === "checking" && "Checking availability…"}
                          {slugAvailability.status === "available" && "This slug is available."}
                          {slugAvailability.status === "taken" && `This slug is already taken.${slugAvailability.suggestion ? ` Try ${slugAvailability.suggestion}.` : ""}`}
                          {slugAvailability.status === "reserved" && "This slug is reserved. Choose another."}
                          {slugAvailability.status === "format" && "Use 3–50 characters with letters, numbers, dots, or hyphens."}
                          {slugAvailability.status === "invalid" && "Use 3–50 characters, starting and ending with a letter or number."}
                          {slugAvailability.status === "error" && "Could not check availability. Try again."}
                        </small>
                        {slugAvailability.status === "taken" && slugAvailability.suggestion && (
                          <button type="button" className="safety-tag-slug-suggestion" onClick={() => updateProfile("slug", slugAvailability.suggestion)}>
                            Use {slugAvailability.suggestion}
                          </button>
                        )}
                      </label>
                    )}

                    <div className="gr-actions">
                      <button type="button" className="gr-primary-button" onClick={saveProfile} disabled={saving || uploading || (["family", "pet", "vehicle", "luggage"].includes(tagType) && slugAvailability.status !== "available")}>
                        {saving ? "Saving…" : "Save tag profile"}
                      </button>
                    </div>
                    </section>
                  </div>

                  <aside className="safety-tag-side">
                    {["family", "pet", "vehicle", "luggage"].includes(tagType) && (
                      <section className="gr-panel safety-tag-link-panel">
                        <span className="gr-eyebrow">PUBLIC TAG URL</span>
                        <code>{savedPublicTagUrl || `Save your profile to publish its ${tagType} tag URL.`}</code>
                        <a href={savedPublicTagUrl || undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!savedPublicTagUrl} onClick={(event) => { if (!savedPublicTagUrl) event.preventDefault(); }}>
                          Live Preview ↗
                        </a>
                      </section>
                    )}
                    <PetPublicPreview><SafetyTagMobilePreview tagType={tagType} profile={profile} theme={profile.theme} themeColor={profile.themeColor} /></PetPublicPreview>
                    <PackageCardMarketplace productTypes={[`${tagType}_safety_tag`]} title={`${config.title} cards`} />
                  </aside>
                </div>
              )}

              {activeTab === "insights" && (
                <SafetyTagInsights tagType={tagType} />
              )}

              {activeTab === "plan" && (
                <GoogleReviewPlanDetails
                  productSlug={productSlug}
                  fallbackProductName={config.title}
                />
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}


const periods = [
  ["week", "7 days"],
  ["month", "30 days"],
  ["year", "12 months"],
];

function makeLine(rows, field, max) {
  if (!rows.length) return "";

  return rows
    .map((row, index) => {
      const x =
        rows.length === 1
          ? 500
          : 14 + (index / (rows.length - 1)) * 972;

      const value = Number(row[field]) || 0;
      const y = 160 - (value / Math.max(1, max)) * 136;

      return `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function Breakdown({ title, items = [], emptyLabel }) {
  const max = Math.max(
    1,
    ...items.map((item) => Number(item.count) || 0)
  );

  return (
    <section className="gr-panel safety-insight-breakdown">
      <h3>{title}</h3>

      {items.length ? (
        items.slice(0, 6).map((item, index) => {
          const count = Number(item.count) || 0;
          const percentage = Math.min(100, (count / max) * 100);

          return (
            <div
              className="safety-insight-breakdown__row"
              key={`${item.name || "unknown"}-${index}`}
            >
              <span>{item.name || "Unknown"}</span>

              <i>
                <b style={{ width: `${percentage}%` }} />
              </i>

              <strong>{count.toLocaleString("en-IN")}</strong>
            </div>
          );
        })
      ) : (
        <p>{emptyLabel}</p>
      )}
    </section>
  );
}

function SafetyTagInsights({ tagType }) {
  const { session } = useAuth();
  const token = session?.accessToken;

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
          `/safety-tags/${tagType}/insights?period=${period}`,
          { token }
        );

        if (!cancelled) {
          setData(result?.data || null);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError.message || "Could not load tag analytics."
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
  }, [tagType, period, token]);

  const chart = Array.isArray(data?.chart) ? data.chart : [];
  const devices = Array.isArray(data?.devices) ? data.devices : [];
  const browsers = Array.isArray(data?.browsers) ? data.browsers : [];

  const totals = data?.totals || {};

  const scans = Number(totals.scans) || 0;
  const uniqueVisitors = Number(totals.uniqueVisitors) || 0;
  const qr = Number(totals.qr) || 0;
  const nfc = Number(totals.nfc) || 0;

  const max = useMemo(
    () =>
      Math.max(
        1,
        ...chart.flatMap((point) => [
          Number(point.qr) || 0,
          Number(point.nfc) || 0,
        ])
      ),
    [chart]
  );

  const qrPath = useMemo(
    () => makeLine(chart, "qr", max),
    [chart, max]
  );

  const nfcPath = useMemo(
    () => makeLine(chart, "nfc", max),
    [chart, max]
  );

  const chartLabels = useMemo(() => {
    const lastIndex = chart.length - 1;

    return chart.filter((_, index) => {
      if (index === 0 || index === lastIndex) return true;

      if (chart.length > 20) return index % 5 === 0;
      if (chart.length > 8) return index % 4 === 0;

      return index % 2 === 0;
    });
  }, [chart]);

  const chartCoordinates = useMemo(
    () =>
      chart.map((point, index) => {
        const x =
          chart.length === 1
            ? 500
            : 14 + (index / (chart.length - 1)) * 972;

        const qrValue = Number(point.qr) || 0;
        const nfcValue = Number(point.nfc) || 0;

        return {
          key: point.key || `${point.label || "point"}-${index}`,
          label: point.label || "",
          qr: qrValue,
          nfc: nfcValue,
          x,
          yQr: 160 - (qrValue / max) * 136,
          yNfc: 160 - (nfcValue / max) * 136,
        };
      }),
    [chart, max]
  );

  if (loading && !data) {
    return (
      <Loader
        variant="inline"
        label="Preparing your safety tag analytics..."
      />
    );
  }

  return (
    <div
      className={`safety-insights ${
        loading ? "is-refreshing" : ""
      }`}
      aria-busy={loading}
    >
      {loading && <Loader variant="compact" label="Refreshing scan analytics..." />}
      <div className="safety-insights__heading">
        <div>
          <p className="gr-eyebrow">TAG PERFORMANCE</p>
          <h2>Scan analytics</h2>
          <p>
            Track when this safety profile is opened by QR scan or NFC tap.
          </p>
        </div>

        <div
          className="gr-period-tabs"
          role="tablist"
          aria-label="Analytics period"
        >
          {periods.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={period === key}
              className={period === key ? "is-active" : ""}
              onClick={() => setPeriod(key)}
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
          <div className="safety-insights__kpis">
            <article>
              <span aria-hidden="true">↗</span>
              <small>TOTAL SCANS</small>
              <b>{scans.toLocaleString("en-IN")}</b>
              <em>Profile opens</em>
            </article>

            <article>
              <span aria-hidden="true">◉</span>
              <small>UNIQUE VISITORS</small>
              <b>{uniqueVisitors.toLocaleString("en-IN")}</b>
              <em>Distinct scan sessions</em>
            </article>

            <article>
              <span aria-hidden="true">▦</span>
              <small>QR SCANS</small>
              <b>{qr.toLocaleString("en-IN")}</b>
              <em>Camera scans</em>
            </article>

            <article>
              <span aria-hidden="true">⌁</span>
              <small>NFC TAPS</small>
              <b>{nfc.toLocaleString("en-IN")}</b>
              <em>Contactless opens</em>
            </article>
          </div>

          <section className="gr-panel safety-insight-chart">
            <div className="gr-panel-heading">
              <div>
                <h3>Scan activity</h3>
                <p>Daily or monthly QR and NFC activity</p>
              </div>

              <span className="safety-insight-legend">
                <i /> QR
                <i className="is-nfc" /> NFC
              </span>
            </div>

            <div className="safety-insight-chart__plot">
              <svg
                viewBox="0 0 1000 190"
                preserveAspectRatio="none"
                role="img"
                aria-label="Line chart comparing QR scans and NFC taps"
              >
                <path
                  className="safety-insight-chart__grid"
                  d="M14 24H986 M14 68H986 M14 114H986 M14 160H986"
                />

                {qrPath && (
                  <path
                    className="safety-insight-chart__line"
                    d={qrPath}
                  />
                )}

                {nfcPath && (
                  <path
                    className="safety-insight-chart__line safety-insight-chart__line--nfc"
                    d={nfcPath}
                  />
                )}

                {chartCoordinates.map((point) => (
                  <g key={point.key}>
                    <circle
                      className="safety-insight-chart__dot"
                      cx={point.x}
                      cy={point.yQr}
                      r="4"
                    >
                      <title>
                        {point.label}: {point.qr} QR scans
                      </title>
                    </circle>

                    <circle
                      className="safety-insight-chart__dot safety-insight-chart__dot--nfc"
                      cx={point.x}
                      cy={point.yNfc}
                      r="4"
                    >
                      <title>
                        {point.label}: {point.nfc} NFC taps
                      </title>
                    </circle>
                  </g>
                ))}
              </svg>

              {!loading && scans === 0 && (
                <span className="safety-insight-chart__empty">
                  No scans in this period yet
                </span>
              )}
            </div>

            <div className="safety-insight-chart__labels">
              {chartLabels.map((point, index) => (
                <span key={point.key || `${point.label}-${index}`}>
                  {point.label}
                </span>
              ))}
            </div>
          </section>

          <div className="safety-insights__breakdowns">
            <Breakdown
              title="Device types"
              items={devices}
              emptyLabel="Device details will appear as people scan this tag."
            />

            <Breakdown
              title="Browsers"
              items={browsers}
              emptyLabel="Browser details will appear as people scan this tag."
            />
          </div>
        </>
      )}

      {loading && data && (
        <p className="safety-insights__refresh" role="status">
          Updating analytics…
        </p>
      )}
    </div>
  );
}


const petPreviewConfig = {
  title: "Pet Safety Tag",
  name: "petName",
  icon: "paw",
  accent: "#ff914b",
  fields: [
    ["Pet type", "petType", "pet"],
    ["Breed", "breed", "ribbon"],
    ["Age", "ageOrDateOfBirth", "calendar"],
    ["Gender", "gender", "gender"],
    ["Medical conditions", "medicalConditions", "heart"],
    ["Allergies", "allergies", "allergy"],
    ["Vaccination information", "vaccinationInformation", "shield"],
    ["Additional notes", "additionalNotes", "notes"],
  ],
};

function PetPreviewDetail({ label, value, icon, wide = false }) {
  if (!value) return null;

  return (
    <div
      className={`pet-public__detail ${
        wide ? "pet-public__detail--wide" : ""
      }`}
    >
      <span className={`pet-public__detail-icon pet-public__detail-icon--${icon}`}>
        <SafetyIcon name={icon} />
      </span>

      <div className="pet-public__detail-content">
        <span className="pet-public__detail-label">{label}</span>
        <p className="pet-public__detail-value">{value}</p>
      </div>
    </div>
  );
}

function SafetyTagMobilePreview({
  tagType,
  profile,
  theme = "essential",
  themeColor = "#16834a",
}) {
  const config = petPreviewConfig;
  const value = (key) => profile?.[key];

  const primaryContact = value("ownerContactNumber");
  const secondaryContact = value("secondaryContactNumber");
  const photo = profile?.profilePhoto
    ? apiAssetUrl(profile.profilePhoto)
    : "";

  const normalFields = config.fields.slice(0, 4);
  const wideFields = config.fields.slice(4);

  return (
    <section
      className="gr-panel safety-mobile-preview"
      aria-label="Live mobile safety profile preview"
    >
      <div className="gr-panel-heading">
        <div>
          <p className="gr-eyebrow">LIVE PROFILE PREVIEW</p>
          <h2>What a scan will show</h2>
          <p>Updates as you edit the safety tag.</p>
        </div>
      </div>

      <div className="safety-mobile-preview__frame">
        <div
          className={`safety-mobile-preview__screen pet-public pet-public--pet pet-public--${theme}`}
          style={{
            "--pet-accent": themeColor,
            "--pet-type-accent": config.accent,
          }}
        >
          <div className="pet-public__canvas">
            <header className="pet-public__header">
              <Link to="/" className="pet-public__brand">
                <img
                  src="/src/assets/Blinq_Logo_Pack/01_Full_Logo/Transparent/blinq-full-512px.png"
                  className="pet-public__brand-logo"
                  alt="Blinq"
                />
              </Link>

              <span className="pet-public__scan-badge">
                <SafetyIcon name="qr" />
                QR Scan
              </span>
            </header>

            <section className="pet-public__sheet">
              <div className="pet-public__hero">
                <div className="pet-public__hero-photo-wrap">
                  {photo ? (
                    <img
                      className="pet-public__photo"
                      src={photo}
                      alt={value("petName") || "Pet"}
                    />
                  ) : (
                    <div className="pet-public__photo-placeholder">
                      <SafetyIcon name="paw" />
                    </div>
                  )}

                  <span className="pet-public__photo-sticker">
                    <SafetyIcon name="paw" />
                  </span>
                </div>

                <div className="pet-public__hero-copy">
                  <span className="pet-public__type-pill">
                    <SafetyIcon name="paw" />
                    Pet Safety Tag
                  </span>

                  <h1>{value("petName") || "Pet Name"}</h1>

                  <p className="pet-public__tagline">
                    A friendly companion
                  </p>
                </div>

                <span className="pet-public__paw-decoration">
                  <SafetyIcon name="paw" />
                </span>
              </div>

              <section className="pet-public__contact-actions">
                {primaryContact && (
                  <div className="pet-public__action pet-public__action--call">
                    <span className="pet-public__action-icon">
                      <SafetyIcon name="call" />
                    </span>
                    <span className="pet-public__action-label">Call Owner</span>
                  </div>
                )}

                {primaryContact && (
                  <div className="pet-public__action pet-public__action--whatsapp">
                    <span className="pet-public__action-icon">
                      <SafetyIcon name="whatsapp" />
                    </span>
                    <span className="pet-public__action-label">WhatsApp</span>
                  </div>
                )}

                {primaryContact && (
                  <div className="pet-public__action pet-public__action--sms">
                    <span className="pet-public__action-icon">
                      <SafetyIcon name="sms" />
                    </span>
                    <span className="pet-public__action-label">Send SMS</span>
                  </div>
                )}
              </section>

              <section className="pet-public__people-strip">
                <div className="pet-public__person">
                  <span className="pet-public__person-avatar pet-public__person-avatar--owner">
                    <SafetyIcon name="person" />
                  </span>

                  <div>
                    <span className="pet-public__person-label">Owner</span>
                    <strong>{value("ownerName") || "Owner name"}</strong>
                  </div>
                </div>

                {secondaryContact && (
                  <>
                    <span className="pet-public__people-divider" />

                    <div className="pet-public__person pet-public__person--secondary">
                      <span className="pet-public__person-avatar pet-public__person-avatar--contact">
                        <SafetyIcon name="call" />
                      </span>

                      <div>
                        <span className="pet-public__person-label">
                          Secondary contact
                        </span>
                        <a>{secondaryContact}</a>
                      </div>
                    </div>
                  </>
                )}
              </section>

              <section className="pet-public__details">
                <div className="pet-public__section-heading">
                  <span className="pet-public__section-icon">
                    <SafetyIcon name="paw" />
                  </span>
                  <h2>Pet Details</h2>
                </div>

                <div className="pet-public__details-grid">
                  {normalFields.map(([label, key, icon]) => (
                    <PetPreviewDetail
                      key={key}
                      label={label}
                      value={value(key)}
                      icon={icon}
                    />
                  ))}

                  {wideFields.map(([label, key, icon]) => (
                    <PetPreviewDetail
                      key={key}
                      label={label}
                      value={value(key)}
                      icon={icon}
                      wide
                    />
                  ))}
                </div>
              </section>

              <footer className="pet-public__footer">
                <div className="pet-public__footer-wave">
                  <svg viewBox="0 0 520 105" preserveAspectRatio="none">
                    <path
                      d="M0 30 C80 0 125 70 220 42 S370 15 520 50 L520 105 L0 105Z"
                      fill="#bdeaff"
                      opacity=".6"
                    />
                    <path
                      d="M0 55 C75 5 140 85 255 40 S390 65 520 30 L520 105 L0 105Z"
                      fill="#ffd9df"
                      opacity=".5"
                    />
                    <path
                      d="M0 65 C90 30 160 92 285 57 S415 25 520 70"
                      fill="none"
                      stroke="rgba(255,255,255,.85)"
                      strokeWidth="3"
                    />
                  </svg>

                  <span className="pet-public__footer-paw pet-public__footer-paw--one">
                    <SafetyIcon name="paw" />
                  </span>

                  <span className="pet-public__footer-paw pet-public__footer-paw--two">
                    <SafetyIcon name="paw" />
                  </span>

                  <span className="pet-public__footer-heart">♡</span>
                </div>

                <p>
                  <span>♥</span>
                  Thank you for helping keep pets safe.
                </p>
              </footer>
            </section>
          </div>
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
