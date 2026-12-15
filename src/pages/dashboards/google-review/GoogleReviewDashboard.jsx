import { useNotificationMessage } from '../../../common/notifications.js';
import GoogleReviewPublicPreview from "./GoogleReviewPublicPreview.jsx";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";

import MediaPicker from "../../../components/MediaPicker.jsx";
import Loader from "../../../components/common/Loader.jsx";
import PhoneNumberInput from "../../../components/common/PhoneNumberInput.jsx";
import PackageCardMarketplace from "../../../components/PackageCardMarketplace.jsx";

import "./GoogleReviewDashboard.css";
import DashboardHome from "../DashboardHome.jsx";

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

function makeSlug(value = "") {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);
}

function TextField({
  label,
  value,
  onChange,
  required = false,
  type = "text",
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

export default function GoogleReviewDashboard() {
  const { session } = useAuth();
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
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const [error, setError] = useNotificationMessage('error');
  const [notice, setNotice] = useNotificationMessage('success');

  const token = session?.accessToken;

  const refreshDashboard = useCallback(async () => {
    const result = await apiRequest("/google-review/dashboard", {
      token,
    });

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
        state: {
          from: {
            pathname: "/dashboard/google-review",
          },
        },
      });

      return;
    }

    let cancelled = false;

    async function loadDashboard() {
      try {
        const { data: dashboards } = await apiRequest(
          "/users/dashboards",
          { token }
        );

        if (cancelled) return;

        if (
          !dashboards?.some(
            (item) => item.slug === "google-review-card"
          )
        ) {
          navigate(
            dashboards?.length ? "/dashboard" : "/payment",
            { replace: true }
          );

          return;
        }

        const result = await apiRequest(
          "/google-review/dashboard",
          { token }
        );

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
        if (cancelled) return;

        setError(
          requestError.message ||
          "Could not load your dashboard."
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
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
        const result = await apiRequest(`/google-review/slug-availability?slug=${encodeURIComponent(candidate)}`, { token });
        if (cancelled) return;
        setSlugAvailability(result.data.available ? "available" : result.data.reason || "taken");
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
      logoFile
        ? URL.createObjectURL(logoFile)
        : apiAssetUrl(business.logo),
    [logoFile, business.logo]
  );

  const updateBusiness = (key, value) =>
    setBusiness((current) => ({
      ...current,
      [key]: value,
    }));

  const updateBusinessAddress = (key, value) =>
    setBusiness((current) => ({
      ...current,
      address: {
        ...current.address,
        [key]: value,
      },
    }));

  function applyLogo(selection) {
    if (selection.file) {
      setLogoFile(selection.file);
    } else {
      setLogoFile(null);
      updateBusiness("logo", selection.url);
    }

    setNotice("");
    setError("");
  }

  useEffect(
    () => () => {
      if (logoFile && logoPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreviewUrl);
      }
    },
    [logoFile, logoPreviewUrl]
  );

  async function uploadLogo() {
    if (!logoFile) return true;

    if (!logoFile.type.startsWith("image/")) {
      setError("Choose a JPG, PNG, or WebP image.");
      return false;
    }

    if (logoFile.size > 5 * 1024 * 1024) {
      setError("Logo image must be 5 MB or smaller.");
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

      setBusiness((current) => ({
        ...current,
        logo: result.data.logo,
      }));

      setLogoFile(null);

      setNotice(`${result.message} Saved as optimized WebP.`);

      return true;
    } catch (requestError) {
      setError(
        requestError.message ||
        "Logo upload failed. Please try again."
      );

      return false;
    } finally {
      setIsUploadingLogo(false);
    }
  }

  async function saveSetup() {
    setError("");
    setNotice("");
    setIsSaving(true);

    try {
      const result = await apiRequest("/google-review/setup", {
        method: "PUT",
        token,
        body: { business, cardDesign, themeColor, slug },
      });

      if (logoFile && !(await uploadLogo())) return;

      await refreshDashboard();

      setNotice(result.message);
    } catch (requestError) {
      setError(
        requestError.message ||
        "We couldn’t save your details. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <main className="gr-dashboard">
        <Loader
          variant="page"
          label="Loading your Google Review dashboard..."
        />
      </main>
    );
  }

  return (
    <main className="gr-dashboard">
      <div className="gr-dashboard__wrap">
        <aside className="gr-sidebar">
          <p className="gr-sidebar__label">YOUR WORKSPACE</p>
          <nav
            className="gr-side-nav"
            aria-label="Dashboard sections"
          >
            {[
              ["home", "⌂", "Home"], ["overview", "▦", "Overview"],
              ["insights", "▤", "Insights"],
              ["plan", "₹", "Plan details"],
            ].map(([id, icon, label]) => (
              <button
                type="button"
                key={id}
                onClick={() => setActiveTab(id)}
                className={`gr-sidebar__item ${activeTab === id
                  ? "gr-sidebar__item--active"
                  : ""
                  }`}
              >
                <span>{icon}</span>
                {label}
              </button>
            ))}
          </nav>

          <div className="gr-sidebar__bottom">
            <span className="gr-avatar">
              {session?.user?.profilePhoto ? (
                <img
                  src={apiAssetUrl(session.user.profilePhoto)}
                  alt=""
                />
              ) : (
                session?.user?.name?.slice(0, 1)?.toUpperCase() ||
                "U"
              )}
            </span>

            <div>
              <b>{session?.user?.name || "Your account"}</b>
              <small>{dashboard?.user?.email || session?.user?.email}</small>
            </div>
          </div>
        </aside>

        <section className="gr-main">
          <header className="gr-topbar">
            <nav
              className="gr-breadcrumb"
              aria-label="Breadcrumb"
            >
              <Link to="/dashboard" className="gr-back-link">
                Master Dashboard
              </Link>

              <span aria-hidden="true">/</span>
              <span aria-current="page">Google Review Card</span>
            </nav>

            <span>Product workspace</span>
          </header>

          <div className="gr-content">
            <div className="gr-title-row">
              <div></div>

              <span className="gr-subscription-pill">
                <i />
                Subscription {dashboard?.subscription?.status || "active"}
              </span>
            </div>

            <nav
              className="gr-mobile-tabs"
              aria-label="Dashboard sections"
            >
              {[
                ["home", "Home"], ["overview", "Overview"],
                ["insights", "Insights"],
                ["plan", "Plan details"],
              ].map(([id, label]) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={activeTab === id ? "is-active" : ""}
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
              <p
                className="gr-alert gr-alert--success"
                role="status"
              >
                {notice}
              </p>
            )}

            {activeTab === "home" && <DashboardHome />}
            {activeTab === "overview" && (
              <>
                <div className="gr-workspace-grid">
                  <section className="gr-panel gr-setup-panel">
                    <div className="gr-panel-heading">
                      <div>
                        <p className="gr-eyebrow">BUSINESS DETAILS</p>
                        <h2>Set up your review profile</h2>
                      </div>
                    </div>

                    <div className="gr-step-content">
                      <h3>Business profile</h3>

                      <p className="gr-help">
                        These details appear on your digital profile
                        and help customers identify your business.
                      </p>

                      <div className="gr-form-grid">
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
                        />

                        <label className="gr-field"><span>Business phone</span><PhoneNumberInput value={business.businessPhone} countryCode={business.businessPhoneCountryCode} onValueChange={(value) => updateBusiness("businessPhone", value)} onCountryCodeChange={(value) => updateBusiness("businessPhoneCountryCode", value)} /></label>

                        <TextField
                          label="Website"
                          type="url"
                          value={business.website}
                          onChange={(value) =>
                            updateBusiness("website", value)
                          }
                          placeholder="https://yourwebsite.com"
                        />

                        <TextField
                          label="Google Place ID (optional)"
                          value={business.googlePlaceId}
                          onChange={(value) =>
                            updateBusiness("googlePlaceId", value)
                          }
                        />

                        <div className="gr-form-grid__full">
                          <TextField
                            label="Google review link"
                            type="url"
                            value={business.googleReviewUrl}
                            onChange={(value) =>
                              updateBusiness("googleReviewUrl", value)
                            }
                            required
                            placeholder="https://g.page/r/…/review"
                          />
                        </div>

                        <div className="gr-form-grid__full">
                          <TextField
                            label="Public profile slug"
                            value={slug}
                            onChange={(value) => setSlug(makeSlug(value))}
                            required
                            placeholder="your-business-name"
                          />
                          <small className={`gr-slug-status gr-slug-status--${slugAvailability || "idle"}`} aria-live="polite">
                            {slugAvailability === "checking" && "Checking URL availability…"}
                            {slugAvailability === "available" && "This profile URL is available."}
                            {slugAvailability === "taken" && "This profile URL is already in use."}
                            {slugAvailability === "reserved" && "This profile URL is reserved. Choose another."}
                            {slugAvailability === "format" && "Use 3–50 lowercase letters, numbers, dots, or hyphens."}
                            {slugAvailability === "invalid" && "Enter at least 3 characters."}
                            {slugAvailability === "error" && "Could not check availability. It will be validated when saved."}
                            {slugSuggestion && <button type="button" onClick={() => setSlug(slugSuggestion)}>Use {slugSuggestion}</button>}
                          </small>
                          <small className="gr-slug-url">{window.location.origin}/review/{slug || "your-slug"}</small>
                        </div>

                        <div className="gr-form-grid__full">
                          <div className="gr-field">
                            <span>
                              Business logo <small>(optional)</small>
                            </span>

                            <MediaPicker
                              value={logoPreviewUrl}
                              category="business"
                              label={
                                isUploadingLogo
                                  ? "Uploading…"
                                  : "Choose logo"
                              }
                              onApply={applyLogo}
                              disabled={isSaving || isUploadingLogo}
                              supportingText="Upload, paste an image URL, or choose a suggested logo."
                            />
                          </div>

                          {logoPreviewUrl && (
                            <div className="gr-logo-manage">
                              <img
                                src={logoPreviewUrl}
                                alt="Business logo preview"
                              />

                              <span>
                                {logoFile
                                  ? logoFile.name
                                  : "Saved compressed logo"}
                              </span>

                              {dashboard?.business && logoFile && (
                                <button
                                  type="button"
                                  className="gr-secondary-button"
                                  onClick={uploadLogo}
                                  disabled={isUploadingLogo}
                                >
                                  {isUploadingLogo
                                    ? "Uploading…"
                                    : "Upload logo"}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <h4 className="gr-subheading">
                        Business address <span>Optional</span>
                      </h4>

                      <div className="gr-form-grid">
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

                      <div className="gr-actions">
                        <button
                          type="button"
                          className="gr-primary-button"
                          disabled={isSaving}
                          onClick={saveSetup}
                        >
                          {isSaving
                            ? "Saving…"
                            : "Save business details"}
                        </button>
                      </div>
                    </div>
                  </section>

                  <aside className="gr-side-column">
                    {dashboard?.card && (
                      <a
                        className="gr-live-preview-compact"
                        href={`${window.location.origin}/review/${encodeURIComponent(
                          dashboard.card.slug || dashboard.card.publicCode
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <div className="gr-live-preview-compact-icon">↗</div>

                        <div className="gr-live-preview-compact-content">
                          <strong>Live Preview</strong>
                          <span>View your public review page</span>
                        </div>

                        <span className="gr-live-preview-compact-arrow">→</span>
                      </a>
                    )}
                    <GoogleReviewPublicPreview><GoogleReviewMobilePreview business={{ ...business, logo: logoPreviewUrl || business.logo }} cardDesign={cardDesign} themeColor={themeColor} /></GoogleReviewPublicPreview>
                  </aside>
                </div>
                <PackageCardMarketplace productSlugs={["custom-google-review-card"]} title="Google Review cards" />
              </>
            )}

            {activeTab === "insights" && <GoogleReviewInsights />}

            {activeTab === "plan" && <GoogleReviewPlanDetails />}
          </div>
        </section>
      </div>
    </main>
  );
}


const chartBounds = {
  left: 42,
  right: 982,
  top: 26,
  bottom: 260,
};

const deviceColors = [
  "#19834a",
  "#d59b32",
  "#6f69c8",
  "#4e90a7",
  "#d47262",
];

const PAGE_TITLE = "Google Review Insights | Blinq";
const PAGE_DESCRIPTION =
  "Track Google Review card scans, QR and NFC engagement, customer feedback, ratings and audience activity from your Blinq dashboard.";

function setMetaContent(attribute, key, content) {
  let element = document.head.querySelector(
    `meta[${attribute}="${key}"]`
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function usePageSEO() {
  useEffect(() => {
    const previousTitle = document.title;

    const descriptionMeta = document.querySelector(
      'meta[name="description"]'
    );
    const previousDescription = descriptionMeta?.content;

    document.title = PAGE_TITLE;

    setMetaContent("name", "description", PAGE_DESCRIPTION);
    setMetaContent("property", "og:title", PAGE_TITLE);
    setMetaContent("property", "og:description", PAGE_DESCRIPTION);
    setMetaContent("property", "og:type", "website");

    return () => {
      document.title = previousTitle;

      if (previousDescription !== undefined) {
        setMetaContent(
          "name",
          "description",
          previousDescription
        );
      }
    };
  }, []);
}

function xFor(index, count) {
  return count <= 1
    ? (chartBounds.left + chartBounds.right) / 2
    : chartBounds.left +
    (index / (count - 1)) *
    (chartBounds.right - chartBounds.left);
}

function yFor(value, max, useRatingScale = false) {
  const ratio = useRatingScale
    ? Math.max(0, Math.min(5, Number(value) || 0)) / 5
    : Math.max(0, Number(value) || 0) / Math.max(1, max);

  return (
    chartBounds.bottom -
    ratio * (chartBounds.bottom - chartBounds.top)
  );
}

function linePath(points, field, max, rating = false) {
  const plotted = points
    .map((point, index) => ({ point, index }))
    .filter(
      ({ point }) => !rating || Number(point[field]) > 0
    );

  return plotted
    .map(
      ({ point, index }, plottedIndex) =>
        `${plottedIndex ? "L" : "M"} ${xFor(
          index,
          points.length
        )} ${yFor(point[field], max, rating)}`
    )
    .join(" ");
}

function areaPath(points, field, max) {
  if (!points.length) return "";

  const line = linePath(points, field, max);

  return `${line} L ${xFor(
    points.length - 1,
    points.length
  )} ${chartBounds.bottom} L ${xFor(
    0,
    points.length
  )} ${chartBounds.bottom} Z`;
}

function formatChange(value) {
  if (value === null || value === undefined) {
    return "New this period";
  }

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

function SummaryCard({
  icon,
  label,
  value,
  detail,
  change,
  tint,
}) {
  return (
    <article className={`gr-pro-kpi ${tint || ""}`}>
      <span className="gr-pro-kpi__icon">{icon}</span>
      <small>{label}</small>
      <b>{value}</b>

      <span
        className={`gr-pro-kpi__change ${change > 0
          ? "is-up"
          : change < 0
            ? "is-down"
            : ""
          }`}
      >
        {change === undefined ? detail : formatChange(change)}
      </span>

      <em>{detail}</em>
    </article>
  );
}

function ActivityChart({ points }) {
  const [hoverIndex, setHoverIndex] = useState(null);

  const maxCount = useMemo(
    () =>
      Math.max(
        1,
        ...points.map((point) => Number(point.scans) || 0),
        ...points.map((point) => Number(point.feedback) || 0)
      ),
    [points]
  );

  const selected =
    hoverIndex === null ? null : points[hoverIndex];

  const markers = useMemo(() => {
    if (points.length <= 7) {
      return points.map((_, index) => index);
    }

    return [
      0,
      Math.round((points.length - 1) / 4),
      Math.round((points.length - 1) / 2),
      Math.round(((points.length - 1) * 3) / 4),
      points.length - 1,
    ];
  }, [points]);

  function handleMove(event) {
    if (points.length < 2) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const ratio = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width)
    );

    setHoverIndex(
      Math.round(ratio * (points.length - 1))
    );
  }

  return (
    <section className="gr-panel gr-pro-chart-panel">
      <header className="gr-pro-chart-header">
        <div>
          <p className="gr-eyebrow">ENGAGEMENT TIMELINE</p>
          <h3>Scans, feedback & rating</h3>
          <p>
            Move over the chart to inspect each date. Rating uses
            its own 5-star scale.
          </p>
        </div>

        <div className="gr-pro-legend">
          <span>
            <i className="legend-scans" /> Scans
          </span>
          <span>
            <i className="legend-feedback" /> Feedback
          </span>
          <span>
            <i className="legend-rating" /> Avg. rating
          </span>
        </div>
      </header>

      <div
        className="gr-pro-chart-area"
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIndex(null)}
      >
        <svg
          className="gr-pro-chart"
          viewBox="0 0 1000 310"
          preserveAspectRatio="none"
          role="img"
          aria-label="Interactive chart of scans, feedback submissions, and average rating"
        >
          <defs>
            <linearGradient
              id="scan-area-gradient"
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#19834a"
                stopOpacity=".23"
              />
              <stop
                offset="100%"
                stopColor="#19834a"
                stopOpacity=".01"
              />
            </linearGradient>
          </defs>

          {[0, 1, 2, 3, 4].map((line) => (
            <g key={line}>
              <line
                x1={chartBounds.left}
                x2={chartBounds.right}
                y1={
                  chartBounds.top +
                  line *
                  ((chartBounds.bottom - chartBounds.top) / 4)
                }
                y2={
                  chartBounds.top +
                  line *
                  ((chartBounds.bottom - chartBounds.top) / 4)
                }
                className="gr-pro-gridline"
              />

              <text
                x="3"
                y={
                  chartBounds.top +
                  line *
                  ((chartBounds.bottom - chartBounds.top) / 4) +
                  3
                }
                className="gr-pro-axis-label"
              >
                {Math.round((maxCount * (4 - line)) / 4)}
              </text>
            </g>
          ))}

          {points.length > 0 && (
            <>
              <path
                d={areaPath(points, "scans", maxCount)}
                className="gr-pro-area"
              />

              <path
                d={linePath(points, "scans", maxCount)}
                className="gr-pro-line gr-pro-line--scans"
              />

              <path
                d={linePath(points, "feedback", maxCount)}
                className="gr-pro-line gr-pro-line--feedback"
              />

              <path
                d={linePath(points, "averageRating", 5, true)}
                className="gr-pro-line gr-pro-line--rating"
              />

              {points.map((point, index) => (
                <g
                  key={point.key || index}
                  className="gr-pro-point"
                >
                  <circle
                    cx={xFor(index, points.length)}
                    cy={yFor(point.scans, maxCount)}
                    r={hoverIndex === index ? 6 : 3.5}
                    className="gr-pro-dot gr-pro-dot--scans"
                  />

                  <circle
                    cx={xFor(index, points.length)}
                    cy={yFor(point.feedback, maxCount)}
                    r={hoverIndex === index ? 5 : 3}
                    className="gr-pro-dot gr-pro-dot--feedback"
                  />

                  {point.averageRating > 0 && (
                    <circle
                      cx={xFor(index, points.length)}
                      cy={yFor(point.averageRating, 5, true)}
                      r={hoverIndex === index ? 5 : 3}
                      className="gr-pro-dot gr-pro-dot--rating"
                    />
                  )}
                </g>
              ))}

              {selected && (
                <line
                  x1={xFor(hoverIndex, points.length)}
                  x2={xFor(hoverIndex, points.length)}
                  y1={chartBounds.top}
                  y2={chartBounds.bottom}
                  className="gr-pro-crosshair"
                />
              )}
            </>
          )}
        </svg>

        {selected && (
          <div
            className="gr-pro-tooltip"
            style={{
              left: `${Math.max(
                7,
                Math.min(
                  82,
                  (hoverIndex /
                    Math.max(points.length - 1, 1)) *
                  100
                )
              )}%`,
            }}
          >
            <b>{selected.label}</b>

            <span>
              <i className="legend-scans" /> {selected.scans} scans
            </span>

            <span>
              <i className="legend-feedback" /> {selected.feedback} feedback
            </span>

            <span>
              <i className="legend-rating" />{" "}
              {selected.averageRating
                ? `${selected.averageRating.toFixed(1)} / 5`
                : "No ratings"}
            </span>
          </div>
        )}

        <div className="gr-pro-xlabels">
          {markers.map((index) => (
            <span key={points[index]?.key || index}>
              {points[index]?.label}
            </span>
          ))}
        </div>

        {!points.some(
          (point) => point.scans || point.feedback
        ) && (
            <div className="gr-pro-no-data">
              No activity in this date range yet
            </div>
          )}
      </div>
    </section>
  );
}

function DeviceBreakdown({ devices }) {
  const total = devices.reduce(
    (sum, item) => sum + (Number(item.count) || 0),
    0
  );

  let accumulated = 0;

  const stops = devices.map((item, index) => {
    const start = accumulated;

    accumulated += total
      ? ((Number(item.count) || 0) / total) * 100
      : 0;

    return `${deviceColors[index % deviceColors.length]} ${start}% ${accumulated}%`;
  });

  return (
    <section className="gr-panel gr-pro-panel">
      <header className="gr-pro-panel-heading">
        <div>
          <p className="gr-eyebrow">AUDIENCE</p>
          <h3>Devices used to scan</h3>
        </div>

        <span className="gr-pro-total">{total} scans</span>
      </header>

      {total ? (
        <div className="gr-device-layout">
          <div
            className="gr-device-donut"
            style={{
              background: `conic-gradient(${stops.join(",")})`,
            }}
          >
            <div>
              <b>{total}</b>
              <small>scans</small>
            </div>
          </div>

          <div className="gr-device-legend">
            {devices.map((item, index) => (
              <div key={item.name || index}>
                <i
                  style={{
                    background:
                      deviceColors[index % deviceColors.length],
                  }}
                />
                <span>{item.name}</span>
                <b>{item.percent}%</b>
                <small>{item.count}</small>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="gr-pro-empty">
          Scan data will appear here.
        </div>
      )}
    </section>
  );
}

function ActivityHeatmap({ hourly, weekdays, matrix }) {
  const max = Math.max(
    1,
    ...matrix.flatMap((day) =>
      Array.isArray(day.hours) ? day.hours : []
    )
  );

  const busiestDay = weekdays.reduce(
    (top, item) =>
      item.count > top.count ? item : top,
    { day: "—", count: 0 }
  );

  const busiestHour = hourly.reduce(
    (top, item) =>
      item.count > top.count ? item : top,
    { hour: 0, count: 0 }
  );

  return (
    <section className="gr-panel gr-pro-panel gr-heatmap-panel">
      <header className="gr-pro-panel-heading">
        <div>
          <p className="gr-eyebrow">WHEN CUSTOMERS SCAN</p>
          <h3>Activity by hour & weekday</h3>
        </div>

        <span className="gr-pro-total">India time</span>
      </header>

      <div className="gr-heatmap-scroll">
        <div className="gr-heatmap">
          <div className="gr-heatmap__hours">
            <span />

            {hourly.map((item) => (
              <span key={item.hour}>
                {item.hour % 3 === 0
                  ? String(item.hour).padStart(2, "0")
                  : ""}
              </span>
            ))}
          </div>

          {weekdays.map((day, index) => (
            <div
              className="gr-heatmap__row"
              key={day.day}
            >
              <span>{day.day.slice(0, 3)}</span>

              {hourly.map((hour) => {
                const count =
                  matrix[index]?.hours?.[hour.hour] || 0;

                return (
                  <i
                    key={hour.hour}
                    title={`${day.day}, ${String(
                      hour.hour
                    ).padStart(2, "0")}:00 · ${count} scans`}
                    style={{
                      "--heat": count
                        ? 0.16 + (count / max) * 0.72
                        : 0,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="gr-peak-cards">
        <div>
          <small>BUSIEST WEEKDAY</small>
          <b>
            {busiestDay.count
              ? busiestDay.day
              : "No data yet"}
          </b>
          <span>{busiestDay.count} scans</span>
        </div>

        <div>
          <small>BUSIEST HOUR</small>
          <b>
            {busiestHour.count
              ? `${String(busiestHour.hour).padStart(
                2,
                "0"
              )}:00–${String(
                (busiestHour.hour + 1) % 24
              ).padStart(2, "0")}:00`
              : "No data yet"}
          </b>
          <span>{busiestHour.count} scans</span>
        </div>
      </div>
    </section>
  );
}

function RatingBreakdown({ ratings, averageRating }) {
  const total = ratings.reduce(
    (sum, item) => sum + (Number(item.count) || 0),
    0
  );

  const max = Math.max(
    1,
    ...ratings.map((item) => Number(item.count) || 0)
  );

  return (
    <section className="gr-panel gr-pro-panel">
      <header className="gr-pro-panel-heading">
        <div>
          <p className="gr-eyebrow">CUSTOMER SENTIMENT</p>
          <h3>Rating breakdown</h3>
        </div>

        <div className="gr-rating-average">
          <b>★ {averageRating.toFixed(1)}</b>
          <small>{total} ratings</small>
        </div>
      </header>

      <div className="gr-pro-rating-list">
        {ratings
          .slice()
          .reverse()
          .map((item) => (
            <div
              className="gr-pro-rating-row"
              key={item.rating}
            >
              <span>
                {item.rating}
                <b>★</b>
              </span>

              <div>
                <i
                  style={{
                    width: `${(item.count / max) * 100}%`,
                  }}
                />
              </div>

              <small>{item.count}</small>
            </div>
          ))}
      </div>

      <p className="gr-pro-rating-note">
        Ratings are collected on this feedback form. They are not
        imported from Google Reviews.
      </p>
    </section>
  );
}

function RecentFeedback({ items }) {
  return (
    <section className="gr-panel gr-pro-panel gr-recent-feedback">
      <header className="gr-pro-panel-heading">
        <div>
          <p className="gr-eyebrow">VOICE OF CUSTOMER</p>
          <h3>Recent feedback</h3>
        </div>

        <span className="gr-pro-total">Latest 6</span>
      </header>

      {items.length ? (
        <div className="gr-feedback-list">
          {items.map((item) => (
            <article key={item.id}>
              <div className="gr-feedback-list__rating">
                {"★".repeat(item.rating)}
                <span>{"★".repeat(5 - item.rating)}</span>
              </div>

              <time>{formatDate(item.createdAt)}</time>
              <p>{item.feedback}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="gr-pro-empty">
          Customer feedback will appear here after a form is submitted.
        </div>
      )}
    </section>
  );
}

function GoogleReviewInsights() {
  usePageSEO();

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
          `/google-review/insights?period=${period}`,
          {
            token: session?.accessToken,
          }
        );

        if (!cancelled) {
          setData(result.data);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError.message || "Could not load insights."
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

  const chart = data?.chart || [];
  const ratings = data?.ratings || [];
  const devices = data?.devices || [];
  const hourlyActivity = data?.hourlyActivity || [];
  const weekdayActivity = data?.weekdayActivity || [];
  const activityMatrix = data?.activityMatrix || [];
  const recentFeedback = data?.recentFeedback || [];
  const scansByType = data?.scansByType || {};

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
      : `Rating ${comparison.averageRatingDelta > 0 ? "+" : ""
      }${comparison.averageRatingDelta.toFixed(1)} stars`;

  const periodLabel =
    period === "week"
      ? "7 days"
      : period === "month"
        ? "30 days"
        : "12 months";

  if (loading && !data) {
    return (
      <div className="gr-analytics-page">
        <Loader
          variant="inline"
          label="Preparing your Google Review insights..."
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="gr-analytics-page">
        {error && (
          <p className="gr-alert gr-alert--error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`gr-analytics-page ${loading ? "is-refreshing" : ""
        }`}
    >
      {loading && <Loader variant="compact" label="Refreshing insights..." />}
      <div className="gr-pro-overview">
        <div>
          <p className="gr-eyebrow">
            PERFORMANCE INTELLIGENCE
          </p>

          <h2>Google Review insights</h2>

          <p>
            Track how customers discover your card, share feedback,
            and rate their experience.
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

      <div className="gr-pro-kpis">
        <SummaryCard
          icon="↗"
          label="CARD SCANS"
          value={totalScans.toLocaleString("en-IN")}
          detail={`${(Number(totals.uniqueVisitors) || 0).toLocaleString(
            "en-IN"
          )} unique scan sessions`}
          change={comparison.scansPercent}
        />

        <SummaryCard
          icon="✎"
          label="FEEDBACK SUBMITTED"
          value={(Number(totals.feedback) || 0).toLocaleString(
            "en-IN"
          )}
          detail={`${Number(totals.completionRate) || 0}% scan-to-feedback rate`}
          change={comparison.feedbackPercent}
          tint="gold"
        />

        <SummaryCard
          icon="★"
          label="AVERAGE RATING"
          value={`${averageRating.toFixed(1)} / 5`}
          detail={`${(Number(totals.starsReceived) || 0).toLocaleString(
            "en-IN"
          )} total stars`}
          tint="violet"
        />

        <SummaryCard
          icon="✓"
          label="SCAN CONVERSION"
          value={`${Number(totals.completionRate) || 0}%`}
          detail={`${Number(totals.convertedScans) || 0} scans led to feedback`}
          tint="blue"
        />
      </div>

      <div className="gr-pro-comparison">
        <span>Compared with the previous {periodLabel}</span>

        <b
          className={
            comparison.averageRatingDelta > 0
              ? "is-up"
              : comparison.averageRatingDelta < 0
                ? "is-down"
                : ""
          }
        >
          {ratingComparison}
        </b>

        <i>·</i>
        <span>{qrScans} QR scans</span>
        <i>·</i>
        <span>{nfcScans} NFC taps</span>
      </div>

      <ActivityChart points={chart} />

      <div className="gr-pro-grid gr-pro-grid--two">
        <RatingBreakdown
          ratings={ratings}
          averageRating={averageRating}
        />

        <DeviceBreakdown devices={devices} />
      </div>

      <div className="gr-pro-grid gr-pro-grid--wide-left">
        <ActivityHeatmap
          hourly={hourlyActivity}
          weekdays={weekdayActivity}
          matrix={activityMatrix}
        />

        <section className="gr-panel gr-pro-panel gr-source-panel">
          <header className="gr-pro-panel-heading">
            <div>
              <p className="gr-eyebrow">SCAN CHANNELS</p>
              <h3>QR vs NFC</h3>
            </div>
          </header>

          <div className="gr-source-comparison">
            <article>
              <span className="gr-source-icon is-qr">▦</span>
              <small>QR CODE</small>
              <b>{qrScans.toLocaleString("en-IN")}</b>
              <em>
                {totalScans
                  ? Math.round((qrScans / totalScans) * 100)
                  : 0}
                % of scans
              </em>
            </article>

            <article>
              <span className="gr-source-icon is-nfc">⌁</span>
              <small>NFC TAP</small>
              <b>{nfcScans.toLocaleString("en-IN")}</b>
              <em>
                {totalScans
                  ? Math.round((nfcScans / totalScans) * 100)
                  : 0}
                % of scans
              </em>
            </article>
          </div>

          <div className="gr-browser-list">
            <b>Top browsers</b>

            {data.browsers?.length ? (
              data.browsers.map((browser) => (
                <div key={browser.name}>
                  <span>{browser.name}</span>

                  <i>
                    <em
                      style={{
                        width: `${browser.percent}%`,
                      }}
                    />
                  </i>

                  <small>{browser.percent}%</small>
                </div>
              ))
            ) : (
              <p>No browser data yet.</p>
            )}
          </div>
        </section>
      </div>

      <RecentFeedback items={recentFeedback} />

    </div>
  );
}


function getReadableAccent(color) {
  if (color === "#ffffff") return "#536c55";
  if (color === "#b18b4c") return "#80662f";
  return color;
}


function GoogleReviewMobilePreview({
  business,
  cardDesign,
  themeColor,
}) {
  const businessName = business.businessName || "Your business name";

  const logoUrl = business.logo?.startsWith("blob:")
    ? business.logo
    : business.logo
      ? apiAssetUrl(business.logo)
      : null;

 var coverImage = "/src/assets/images/Cozy Golden-Hour Restaurant Interior.png";
  const style = {
    "--review-accent": themeColor || "#b78a36",
    "--review-hero-image": coverImage
      ? `url("${coverImage}")`
      : "none",
  };

  return (
    <section
      className="gr-scan-preview-panel"
      aria-label="Live mobile preview"
    >
      <div className="gr-panel-heading">
        <div>
          <p className="gr-eyebrow">LIVE MOBILE PREVIEW</p>
          <h2>Customer experience</h2>
        </div>
        <span className="gr-preview-dot">●</span>
      </div>

      <div className="gr-review-phone">
        <div className="gr-review-phone__screen">
          <main className="gr-public-feedback-preview" style={style}>

            {/* HEADER */}
            <header className="gr-pfp-header">
              <div className="gr-pfp-brand">
                <img
                  src="/src/assets/Blinq_Logo_Pack/02_Symbol_Only/Transparent/blinq-symbol-512px.png"
                  alt="Blinq"
                />
                <span>Blinq</span>
              </div>

              <div className="gr-pfp-google-pill">
                <span className="gr-pfp-google-g">G</span>
                <span>Google Review</span>
              </div>
            </header>

            {/* HERO */}
            <section className="gr-pfp-hero">
              <div className="gr-pfp-hero-image">
                <div className="gr-pfp-hero-overlay" />
              </div>

              <div className="gr-pfp-business-logo">
                {logoUrl ? (
                  <img src={logoUrl} alt={businessName} />
                ) : (
                  <span className="gr-pfp-business-initial">
                    {businessName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
            </section>

            {/* BUSINESS NAME */}
            <section className="gr-pfp-business">
              <h1>{businessName}</h1>

              <div className="gr-pfp-thankyou">
                <span />
                <p>THANK YOU FOR VISITING</p>
                <span />
              </div>
            </section>

            {/* INTRO */}
            <section className="gr-pfp-intro">
              <h2>
                We'd love to hear
                <br />
                <em>from you.</em>
              </h2>

              <div className="gr-pfp-intro-underline" />
            </section>

            {/* RATING */}
            <section className="gr-pfp-rating">
              <h3>How was your experience?</h3>

              <div className="gr-pfp-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star}>☆</span>
                ))}
              </div>

              <p>Tap a star to rate your experience</p>
            </section>

            {/* FEEDBACK */}
            <section className="gr-pfp-feedback">
              <div className="gr-pfp-feedback-title">
                <span className="gr-pfp-message-icon">
                  <svg
                    viewBox="0 0 48 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M8 8H40V34H18L8 41V8Z"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M16 18H32M16 25H28"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>

                <h3>Share your experience</h3>
              </div>

              <div className="gr-pfp-textarea">
                <p>
                  Tell us what you liked, what we can improve,
                  or any other feedback...
                </p>
                <span>0 / 500</span>
              </div>
            </section>

            {/* SUBMIT */}
            <button
              type="button"
              className="gr-pfp-submit"
              disabled
            >
              <span className="gr-pfp-submit-google">G</span>
              <span>Send my feedback</span>
              <span className="gr-pfp-submit-arrow">⟶</span>
            </button>

            {/* PRIVACY */}
            <section className="gr-pfp-privacy">
              <div className="gr-pfp-shield">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M24 5L39 11V22C39 32 32 39 24 43C16 39 9 32 9 22V11L24 5Z"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M17 24L22 29L31 19"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <p>
                Your feedback helps others make better choices.
              </p>
            </section>

            {/* FOOTER */}
            <footer className="gr-pfp-footer">
              <div className="gr-pfp-footer-wave" />

              <div className="gr-pfp-footer-content">
                <p>Powered by</p>

                <div className="gr-pfp-footer-brand">
                  <span />
                  <h2>Blinq</h2>
                  <span />
                </div>
              </div>

              <div className="gr-pfp-back-top">
                ↑
              </div>
            </footer>

          </main>
        </div>
      </div>

      <p className="gr-preview-caption">
        Live preview of your public Google Review experience
      </p>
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
