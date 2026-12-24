import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Award,
  BarChart3,
  Bookmark,
  Briefcase,
  Building2,
  Check,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  GraduationCap,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Inbox,
  Mail,
  MessageSquareQuote,
  MousePointerClick,
  Newspaper,
  Plus,
  QrCode,
  Receipt,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  User,
  UserPlus,
  Users,
  Video,
} from "lucide-react";

import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import MediaPicker from "../../../components/MediaPicker.jsx";
import OpeningHoursEditor from "../../../components/common/OpeningHoursEditor.jsx";
import {
  DynamicBuilderPanel,
  DynamicProfileView,
  QuickTourOverlay,
  normalizeBuilderConfig,
  syncBuilderIntoProfile,
} from "../../../components/profile-builder/index.js";
import {
  CompanyServicesEditor,
  MapsAndDirectionsEditor,
  ServiceAreasEditor,
} from "../../../components/common/LocationExtrasEditor.jsx";
import Loader from "../../../components/common/Loader.jsx";
import SEO from "../../../components/common/SEO.jsx";
import PhoneNumberInput from "../../../components/common/PhoneNumberInput.jsx";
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
import DigitalProfileLeads from "../DigitalProfileLeads.jsx";
import DashboardHome from "../DashboardHome.jsx";

const productSlug = "business-profile";
const kind = "business";
const packageTemplates = templateOptions[kind];

const companySocialPlatforms = [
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
  "Apple Music",
];

const companyDocumentTypes = [
  "Company Profile / Brochure",
  "Pitch Deck / Investor Deck",
  "Product Catalog",
  "Portfolio",
  "Resume / CV (PDF)",
  "Client Testimonials",
  "Service Menu / Rate Card",
  "Awards & Recognition",
  "Work Samples / Case Studies",
  "Training Certificates",
  "Recommendation Letters",
  "GST Certificate",
  "ISO / Compliance Certificates",
  "User Manuals",
  "Others",
];

const collectionConfig = {
  experience: [
    "role",
    "company",
    "from",
    "to",
    "city",
    "state",
    "country",
    "zip",
    "phone",
    "website",
    "description",
  ],
  education: [
    "qualification",
    "school",
    "from",
    "to",
    "specialization",
    "marks",
    "description",
  ],
  certifications: [
    "name",
    "issuer",
    "issuedDate",
    "expirationDate",
    "certificateNumber",
    "certificateUrl",
    "organizationUrl",
    "description",
    "certificateImage",
  ],
};

const sectionMeta = {
  experience: {
    title: "Work experience",
    subtitle: "Roles and career milestones shown on your public profile.",
    icon: Briefcase,
    iconBg: "bg-[#fef0b8] text-[#92400e]",
  },
  education: {
    title: "Education & qualifications",
    subtitle: "Degrees, diplomas, and academic credentials.",
    icon: GraduationCap,
    iconBg: "bg-[#dbeafe] text-[#1d4ed8]",
  },
  certifications: {
    title: "Certifications & documents",
    subtitle: "Verified certificates, licenses, and supporting images.",
    icon: Award,
    iconBg: "bg-[#dff5e8] text-[#059669]",
  },
};

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

function ListSectionCard({ name, items = [], onChange, applyMedia, uploading }) {
  const fields = collectionConfig[name] || ["title", "url"];
  const meta = sectionMeta[name];
  const Icon = meta.icon;
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from(
    { length: currentYear - 1949 },
    (_, index) => currentYear - index
  );

  const add = () =>
    onChange(name, [
      ...items,
      Object.fromEntries(fields.map((field) => [field, ""])),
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
                {fields.map((field) => {
                  const label = field
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (l) => l.toUpperCase());
                  const wide = [
                    "description",
                    "quote",
                    "answer",
                    "caption",
                    "certificateImage",
                  ].includes(field);
                  const dateValue = item[field]
                    ? String(item[field]).slice(0, 10)
                    : "";

                  if (name === "certifications" && field === "certificateImage") {
                    return (
                      <div
                        key={field}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3dac6] bg-[#fffdf8] p-3 md:col-span-2"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f4ede0] text-[#6f6a5f]">
                            {item[field] ? (
                              <img
                                src={apiAssetUrl(item[field])}
                                alt={item.name || "Certificate"}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Award size={18} />
                            )}
                          </span>
                          <span className="text-[12.5px] font-semibold text-[#595449]">
                            Certificate image
                          </span>
                        </div>
                        <MediaPicker
                          value={item[field]}
                          category="profile"
                          compact
                          disabled={uploading}
                          label={uploading ? "Uploading…" : "Choose image"}
                          onApply={(selection) =>
                            applyMedia(`certificate:${index}`, selection)
                          }
                          supportingText=""
                        />
                      </div>
                    );
                  }

                  return (
                    <label
                      key={field}
                      className={`${labelClass} ${wide ? "md:col-span-2" : ""}`}
                    >
                      <span>{label}</span>
                      {name === "certifications" &&
                      ["issuedDate", "expirationDate"].includes(field) ? (
                        <input
                          type="date"
                          value={dateValue}
                          onChange={(event) =>
                            update(index, field, event.target.value)
                          }
                          className={inputClass}
                        />
                      ) : ["experience", "education"].includes(name) &&
                        ["from", "to"].includes(field) ? (
                        <select
                          value={item[field] || ""}
                          onChange={(event) =>
                            update(index, field, event.target.value)
                          }
                          className={inputClass}
                        >
                          <option value="">Select year</option>
                          {field === "to" && (
                            <option value="Present">Present</option>
                          )}
                          {yearOptions.map((year) => (
                            <option key={year} value={year}>
                              {year}
                            </option>
                          ))}
                        </select>
                      ) : ["description", "quote", "answer", "caption"].includes(
                          field
                        ) ? (
                        <textarea
                          rows={2}
                          value={item[field] || ""}
                          onChange={(event) =>
                            update(index, field, event.target.value)
                          }
                          className={`${inputClass} resize-y`}
                        />
                      ) : field === "phone" ? (
                        <PhoneNumberInput
                          value={item.phone}
                          countryCode={item.phoneCountryCode}
                          onValueChange={(value) =>
                            update(index, "phone", value)
                          }
                          onCountryCodeChange={(value) =>
                            update(index, "phoneCountryCode", value)
                          }
                        />
                      ) : (
                        <input
                          type={
                            field.toLowerCase().includes("url") ||
                            field === "image" ||
                            field === "thumbnail"
                              ? "url"
                              : "text"
                          }
                          value={item[field] || ""}
                          onChange={(event) =>
                            update(index, field, event.target.value)
                          }
                          className={inputClass}
                        />
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-4 py-6 text-center text-[13px] text-[#6f6a5f]">
          No items yet. Click &ldquo;Add item&rdquo; to show it on your profile.
        </div>
      )}
    </article>
  );
}

function CompanyDetailsSection({
  company,
  updateCompany,
  members,
  applyMedia,
  uploadDocument,
  uploading,
  slugState,
}) {
  const [documentDraft, setDocumentDraft] = useState({
    documentType: "",
    label: "",
    file: null,
  });
  const [documentBusy, setDocumentBusy] = useState(false);

  const addItem = (key, seed) =>
    updateCompany(key, [...(company[key] || []), seed]);
  const updateItem = (key, index, field, value) =>
    updateCompany(
      key,
      (company[key] || []).map((row, i) =>
        i === index ? { ...row, [field]: value } : row
      )
    );
  const removeItem = async (key, index) => {
    const ok = await confirmAction({
      title: "Remove this company item?",
      message: "This content will be removed from the company profile draft.",
      confirmLabel: "Remove item",
      tone: "danger",
    });
    if (ok) {
      updateCompany(
        key,
        (company[key] || []).filter((_, i) => i !== index)
      );
    }
  };

  const renderSimpleList = (key, title, subtitle, Icon, iconBg, fields) => (
    <article className="bq-bento flex flex-col gap-4 p-6" key={key}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${iconBg}`}
          >
            <Icon size={18} />
          </span>
          <div>
            <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">{title}</h2>
            <p className="text-[12.5px] text-[#6f6a5f]">{subtitle}</p>
          </div>
        </div>
        <SecondaryButton
          onClick={() =>
            addItem(
              key,
              Object.fromEntries(fields.map((f) => [f, ""]))
            )
          }
        >
          <Plus size={15} /> Add item
        </SecondaryButton>
      </div>

      {(company[key] || []).length ? (
        <div className="flex flex-col gap-3">
          {(company[key] || []).map((item, index) => (
            <div
              key={item._id || index}
              className="flex flex-col gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="truncate text-[13.5px] font-bold text-[#1e1d1a]">
                  {item[fields[0]] || `${title} ${index + 1}`}
                </strong>
                <button
                  type="button"
                  onClick={() => removeItem(key, index)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-2.5 py-1 text-[11.5px] font-semibold text-[#b91c1c]"
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {fields.map((name) => {
                  const isWide = ["description", "quote"].includes(name);
                  return (
                    <label
                      key={name}
                      className={`${labelClass} ${isWide ? "md:col-span-2" : ""}`}
                    >
                      <span>{name[0].toUpperCase() + name.slice(1)}</span>
                      {isWide ? (
                        <textarea
                          rows={2}
                          value={item[name] || ""}
                          onChange={(e) =>
                            updateItem(key, index, name, e.target.value)
                          }
                          className={`${inputClass} resize-y`}
                        />
                      ) : (
                        <input
                          type={
                            name.toLowerCase().includes("url") ? "url" : "text"
                          }
                          value={item[name] || ""}
                          onChange={(e) =>
                            updateItem(key, index, name, e.target.value)
                          }
                          className={inputClass}
                        />
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-4 py-6 text-center text-[13px] text-[#6f6a5f]">
          No items yet.
        </div>
      )}
    </article>
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Core Company Profile (z-20 for PhoneNumberInput country dropdown) */}
      <article className="bq-bento relative z-20 flex flex-col gap-5 overflow-visible p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
            <Building2 size={18} />
          </span>
          <div>
            <h2 className="text-[17px] font-bold text-[#1e1d1a]">
              Company details
            </h2>
            <p className="text-[12.5px] text-[#6f6a5f]">
              Shared company information appears on every member&apos;s public profile.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className={labelClass}>
            <span>
              Company name <span className="text-[#b45309]">*</span>
            </span>
            <input
              value={company.companyName || ""}
              onChange={(e) => updateCompany("companyName", e.target.value)}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            <span>
              Company URL slug <span className="text-[#b45309]">*</span>
            </span>
            <input
              value={company.slug || ""}
              onChange={(e) =>
                updateCompany(
                  "slug",
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]+/g, "-")
                    .replace(/--+/g, "-")
                    .replace(/^-|-$/g, "")
                )
              }
              className={inputClass}
            />
            <span
              className={`text-[11.5px] ${
                slugState === "available"
                  ? "font-semibold text-[#047857]"
                  : slugState === "taken" || slugState === "invalid"
                    ? "font-semibold text-[#b91c1c]"
                    : "text-[#7a7364]"
              }`}
            >
              {window.location.host}/{company.slug || "company-slug"}/member ·{" "}
              {slugState === "checking"
                ? "Checking…"
                : slugState === "available"
                  ? "Available"
                  : slugState === "taken"
                    ? "Already in use"
                    : "3–40 lowercase letters, numbers & hyphens"}
            </span>
          </label>

          <label className={labelClass}>
            <span>Company email</span>
            <input
              type="email"
              value={company.contact?.email || ""}
              onChange={(e) =>
                updateCompany("contact", {
                  ...(company.contact || {}),
                  email: e.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            <span>Company phone</span>
            <PhoneNumberInput
              value={company.contact?.phone}
              countryCode={company.contact?.phoneCountryCode}
              onValueChange={(v) =>
                updateCompany("contact", {
                  ...(company.contact || {}),
                  phone: v,
                })
              }
              onCountryCodeChange={(v) =>
                updateCompany("contact", {
                  ...(company.contact || {}),
                  phoneCountryCode: v,
                })
              }
            />
          </label>

          <label className={`${labelClass} md:col-span-2`}>
            <span>Website</span>
            <input
              type="url"
              value={company.contact?.website || ""}
              onChange={(e) =>
                updateCompany("contact", {
                  ...(company.contact || {}),
                  website: e.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label className={`${labelClass} md:col-span-2`}>
            <span>Address</span>
            <input
              value={company.location?.address || ""}
              onChange={(e) =>
                updateCompany("location", {
                  ...(company.location || {}),
                  address: e.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            <span>City</span>
            <input
              value={company.location?.city || ""}
              onChange={(e) =>
                updateCompany("location", {
                  ...(company.location || {}),
                  city: e.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            <span>State</span>
            <input
              value={company.location?.state || ""}
              onChange={(e) =>
                updateCompany("location", {
                  ...(company.location || {}),
                  state: e.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            <span>Country</span>
            <input
              value={company.location?.country || ""}
              onChange={(e) =>
                updateCompany("location", {
                  ...(company.location || {}),
                  country: e.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            <span>Postal code</span>
            <input
              value={company.location?.postalCode || ""}
              onChange={(e) =>
                updateCompany("location", {
                  ...(company.location || {}),
                  postalCode: e.target.value,
                })
              }
              className={inputClass}
            />
          </label>
        </div>
      </article>

      {/* Brand Assets & About */}
      <article className="bq-bento relative z-10 flex flex-col gap-5 p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dff5e8] text-[#059669]">
            <ImageIcon size={18} />
          </span>
          <div>
            <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">
              Brand assets & about
            </h2>
            <p className="text-[12.5px] text-[#6f6a5f]">
              Logo, cover image, tagline, and company overview.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bq-avatar-gold text-[18px] font-bold text-[#1e1d1a]">
                {company.logo ? (
                  <img
                    src={apiAssetUrl(company.logo)}
                    alt="Logo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Building2 size={20} />
                )}
              </span>
              <span className="truncate text-[13.5px] font-bold text-[#1e1d1a]">
                Company logo
              </span>
            </div>
            <MediaPicker
              value={company.logo}
              category="business"
              compact
              label={uploading ? "Uploading…" : "Change"}
              onApply={(s) => applyMedia("companyLogo", s)}
              disabled={uploading}
              supportingText=""
            />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#e9e0cc] text-[#6f6a5f]">
                {company.coverImages?.[0] ? (
                  <img
                    src={apiAssetUrl(
                      company.coverImages[0]?.image || company.coverImages[0]
                    )}
                    alt="Cover"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon size={20} />
                )}
              </span>
              <span className="truncate text-[13.5px] font-bold text-[#1e1d1a]">
                Cover image
              </span>
            </div>
            <MediaPicker
              value={company.coverImages?.[0]?.image || company.coverImages?.[0]}
              category="cover"
              compact
              label={uploading ? "Uploading…" : "Change"}
              onApply={(s) => applyMedia("companyCover", s)}
              disabled={uploading}
              supportingText=""
            />
          </div>
        </div>

        <label className={labelClass}>
          <span>Tagline</span>
          <input
            value={company.tagline || ""}
            onChange={(e) => updateCompany("tagline", e.target.value)}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          <span>About us</span>
          <textarea
            rows={4}
            value={company.about || company.description || ""}
            onChange={(e) => {
              updateCompany("about", e.target.value);
              updateCompany("description", e.target.value);
            }}
            className={`${inputClass} resize-y`}
          />
        </label>
      </article>

      {/* Social Networks */}
      <article className="bq-bento flex flex-col gap-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dbeafe] text-[#1d4ed8]">
              <Share2 size={18} />
            </span>
            <div>
              <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">
                Social networks
              </h2>
              <p className="text-[12.5px] text-[#6f6a5f]">
                Official company channels shown across member profiles.
              </p>
            </div>
          </div>
          <SecondaryButton
            onClick={() =>
              addItem("socialLinks", { platform: "Instagram", url: "" })
            }
          >
            <Plus size={15} /> Add link
          </SecondaryButton>
        </div>

        {(company.socialLinks || []).length ? (
          <div className="flex flex-col gap-3">
            {(company.socialLinks || []).map((item, index) => (
              <div
                key={item._id || index}
                className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4"
              >
                <label className={`${labelClass} min-w-[160px] flex-1`}>
                  <span>Platform</span>
                  <select
                    value={item.platform || "Instagram"}
                    onChange={(e) =>
                      updateItem("socialLinks", index, "platform", e.target.value)
                    }
                    className={inputClass}
                  >
                    {companySocialPlatforms.map((platform) => (
                      <option key={platform}>{platform}</option>
                    ))}
                  </select>
                </label>
                <label className={`${labelClass} min-w-[200px] flex-[2]`}>
                  <span>Profile URL</span>
                  <input
                    type="url"
                    value={item.url || ""}
                    placeholder="https://"
                    onChange={(e) =>
                      updateItem("socialLinks", index, "url", e.target.value)
                    }
                    className={inputClass}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => removeItem("socialLinks", index)}
                  className="inline-flex h-[42px] items-center gap-1 rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-3 text-[12px] font-semibold text-[#b91c1c]"
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-4 py-6 text-center text-[13px] text-[#6f6a5f]">
            No social networks added yet.
          </div>
        )}
      </article>

      {/* Image Gallery */}
      <article className="bq-bento flex flex-col gap-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
              <ImageIcon size={18} />
            </span>
            <div>
              <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">
                Image gallery
              </h2>
              <p className="text-[12.5px] text-[#6f6a5f]">
                Upload images to show across company profiles.
              </p>
            </div>
          </div>
          <MediaPicker
            category="gallery"
            compact
            label={uploading ? "Uploading…" : "＋ Upload image"}
            onApply={(selection) => applyMedia("gallery", selection)}
            disabled={uploading}
            supportingText=""
          />
        </div>
        {(company.gallery || []).length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {(company.gallery || []).map((row, index) => {
              const src = typeof row === "string" ? row : row.image || row.url;
              return (
                <div
                  key={row._id || src || index}
                  className="relative overflow-hidden rounded-2xl border border-[#ece4d2] bg-white"
                >
                  {src && (
                    <img
                      src={apiAssetUrl(src)}
                      alt={row.title || "Gallery"}
                      className="aspect-square w-full object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => removeItem("gallery", index)}
                    className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/80 bg-[#fdf0f0]/95 text-[#b91c1c] shadow-sm"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-4 py-6 text-center text-[13px] text-[#6f6a5f]">
            No gallery images uploaded yet.
          </div>
        )}
      </article>

      {/* Document Vault */}
      <article className="bq-bento flex flex-col gap-4 p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f2edfe] text-[#7c3aed]">
            <FileText size={18} />
          </span>
          <div>
            <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">
              Document Vault
            </h2>
            <p className="text-[12.5px] text-[#6f6a5f]">
              Add brochures, catalogs, decks, or certificates visitors can open.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4 md:grid-cols-2">
          <label className={labelClass}>
            <span>Document type</span>
            <select
              value={documentDraft.documentType}
              onChange={(e) =>
                setDocumentDraft((c) => ({ ...c, documentType: e.target.value }))
              }
              className={inputClass}
            >
              <option value="">Select document type</option>
              {companyDocumentTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            <span>
              Document label <span className="text-[#b45309]">*</span>
            </span>
            <input
              value={documentDraft.label}
              onChange={(e) =>
                setDocumentDraft((c) => ({ ...c, label: e.target.value }))
              }
              placeholder="e.g. Company Brochure 2026"
              className={inputClass}
            />
          </label>
          <label className={`${labelClass} md:col-span-2`}>
            <span>
              Document file <span className="text-[#b45309]">*</span>
            </span>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png"
              onChange={(e) =>
                setDocumentDraft((c) => ({
                  ...c,
                  file: e.target.files?.[0] || null,
                }))
              }
              className="rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3 py-2 text-[13px]"
            />
            <span className="text-[11.5px] text-[#7a7364]">
              PDF, Word, PowerPoint, Excel, JPG, or PNG. Max 15 MB.
            </span>
          </label>
          <div className="md:col-span-2">
            <PrimaryButton
              disabled={
                documentBusy ||
                uploading ||
                !documentDraft.documentType ||
                !documentDraft.label.trim() ||
                !documentDraft.file
              }
              onClick={async () => {
                setDocumentBusy(true);
                try {
                  if (await uploadDocument(documentDraft)) {
                    setDocumentDraft({
                      documentType: "",
                      label: "",
                      file: null,
                    });
                  }
                } finally {
                  setDocumentBusy(false);
                }
              }}
            >
              <Upload size={15} />
              {documentBusy ? "Uploading…" : "Upload Document"}
            </PrimaryButton>
          </div>
        </div>

        {(company.documents || []).length > 0 && (
          <div className="flex flex-col gap-2.5">
            {company.documents.map((doc, index) => (
              <div
                key={doc.url || index}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ece4d2] bg-white/80 px-4 py-3"
              >
                <div className="min-w-0 leading-tight">
                  <strong className="block truncate text-[13.5px] font-bold text-[#1e1d1a]">
                    {doc.label || doc.title || doc.fileName || "Company document"}
                  </strong>
                  <span className="text-[11.5px] text-[#7a7364]">
                    {doc.documentType || doc.type || "Document"}
                    {doc.fileName ? ` · ${doc.fileName}` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={apiAssetUrl(doc.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3 py-1.5 text-[12px] font-semibold text-[#1e1d1a] no-underline"
                  >
                    Open <ExternalLink size={12} />
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await confirmAction({
                        title: "Remove this document?",
                        message:
                          "The document will be removed from your company profile draft.",
                        confirmLabel: "Remove document",
                        tone: "danger",
                      });
                      if (ok) {
                        updateCompany(
                          "documents",
                          company.documents.filter((_, i) => i !== index)
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-2.5 py-1.5 text-[12px] font-semibold text-[#b91c1c]"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </article>

      {renderSimpleList(
        "videos",
        "YouTube video gallery",
        "Showcase demos, intros, or brand films.",
        Video,
        "bg-[#fcebe6] text-[#dc2626]",
        ["title", "url"]
      )}

      {/* Company Members Snapshot */}
      <article className="bq-bento flex flex-col gap-4 p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dff5e8] text-[#059669]">
            <Users size={18} />
          </span>
          <div>
            <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">
              Company members
            </h2>
            <p className="text-[12.5px] text-[#6f6a5f]">
              Manage employee accounts and subscriptions from the Team tab.
            </p>
          </div>
        </div>
        {members.length ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {members.map((member) => (
              <div
                key={member._id}
                className="flex items-center gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-3.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bq-avatar-gold text-[14px] font-extrabold text-[#1e1d1a]">
                  {(member.employeeUserId?.name || "E").charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 leading-tight">
                  <strong className="block truncate text-[13.5px] font-bold text-[#1e1d1a]">
                    {member.employeeUserId?.name || "Employee"}
                  </strong>
                  <span className="block truncate text-[11.5px] text-[#6f6a5f]">
                    {member.designation || "Team member"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[13px] text-[#6f6a5f]">No team members added yet.</p>
        )}
      </article>

      {renderSimpleList(
        "articles",
        "My blogs",
        "Feature company articles, press releases, or guides.",
        Newspaper,
        "bg-[#dbeafe] text-[#1d4ed8]",
        ["title", "url", "excerpt", "description"]
      )}

      {/* Client Testimonials */}
      <article className="bq-bento flex flex-col gap-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
              <MessageSquareQuote size={18} />
            </span>
            <div>
              <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">
                Client testimonials
              </h2>
              <p className="text-[12.5px] text-[#6f6a5f]">
                Social proof displayed across your business profiles.
              </p>
            </div>
          </div>
          <SecondaryButton
            onClick={() =>
              addItem("testimonials", {
                name: "",
                role: "",
                quote: "",
                image: "",
              })
            }
          >
            <Plus size={15} /> Add item
          </SecondaryButton>
        </div>

        {(company.testimonials || []).length ? (
          <div className="flex flex-col gap-3">
            {(company.testimonials || []).map((item, index) => (
              <div
                key={item._id || index}
                className="flex flex-col gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4"
              >
                <div className="flex items-center justify-between">
                  <strong className="text-[13.5px] font-bold text-[#1e1d1a]">
                    {item.name || `Testimonial ${index + 1}`}
                  </strong>
                  <button
                    type="button"
                    onClick={() => removeItem("testimonials", index)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-2.5 py-1 text-[11.5px] font-semibold text-[#b91c1c]"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <label className={labelClass}>
                    <span>Name</span>
                    <input
                      value={item.name || ""}
                      onChange={(e) =>
                        updateItem("testimonials", index, "name", e.target.value)
                      }
                      className={inputClass}
                    />
                  </label>
                  <label className={labelClass}>
                    <span>Role</span>
                    <input
                      value={item.role || ""}
                      onChange={(e) =>
                        updateItem("testimonials", index, "role", e.target.value)
                      }
                      className={inputClass}
                    />
                  </label>
                  <label className={`${labelClass} md:col-span-2`}>
                    <span>Testimonial</span>
                    <textarea
                      rows={2}
                      value={item.quote || ""}
                      onChange={(e) =>
                        updateItem("testimonials", index, "quote", e.target.value)
                      }
                      className={`${inputClass} resize-y`}
                    />
                  </label>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e3dac6] bg-[#fffdf8] p-3 md:col-span-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f4ede0]">
                        {item.image ? (
                          <img
                            src={apiAssetUrl(item.image)}
                            alt={item.name || "Author"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <User size={16} />
                        )}
                      </span>
                      <span className="text-[12.5px] font-semibold text-[#595449]">
                        Testimonial image
                      </span>
                    </div>
                    <MediaPicker
                      value={item.image}
                      category="profile"
                      compact
                      disabled={uploading}
                      label={uploading ? "Uploading…" : "Choose image"}
                      onApply={(selection) =>
                        applyMedia(`companyTestimonial:${index}`, selection)
                      }
                      supportingText=""
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-4 py-6 text-center text-[13px] text-[#6f6a5f]">
            No testimonials added yet.
          </div>
        )}
      </article>

      {/* Services (multiple + quick-add suggestions) */}
      <CompanyServicesEditor
        items={company.services || []}
        onChange={(nextServices) => updateCompany("services", nextServices)}
      />

      {/* Service Areas (multi-tag + Quick Add) */}
      <ServiceAreasEditor
        value={company.serviceAreas || []}
        onChange={(nextAreas) => updateCompany("serviceAreas", nextAreas)}
      />

      {/* Embedded Map, Map Link & Get Directions */}
      <MapsAndDirectionsEditor
        mapUrl={company.mapUrl || ""}
        mapEmbed={company.mapEmbed || ""}
        directionsUrl={company.directionsUrl || ""}
        onChange={(patch) =>
          Object.entries(patch).forEach(([key, val]) => updateCompany(key, val))
        }
      />

      {/* Weekly Opening Hours Card */}
      <OpeningHoursEditor
        value={company.openingHours || []}
        onChange={(nextHours) => updateCompany("openingHours", nextHours)}
      />
    </div>
  );
}

function BusinessMobilePreview({
  profile = {},
  company = {},
  theme = "clean",
  color = "#788879",
}) {
  const cover =
    profile.coverPhoto ||
    company.coverImages?.[0]?.image ||
    company.coverImages?.[0];
  const photo = profile.profilePhoto || company.logo;
  const name = profile.displayName || company.companyName || "Your name";
  const subtitle = profile.designation || company.tagline || "Business profile";
  const links = [...(profile.socialLinks || []), ...(company.socialLinks || [])]
    .filter((link) => link?.url)
    .slice(0, 4);
  const isDark =
    theme === "midnight" || theme === "obsidian" || theme === "dark";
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
      <div className="relative h-[155px] w-full overflow-hidden bg-[#2b2924]">
        {cover ? (
          <img
            src={apiAssetUrl(cover)}
            alt=""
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
          {company.companyName || "Blinq Business"}
        </span>
        <h1 className="mt-1 text-[23px] font-bold tracking-tight">{name}</h1>
        <p
          className={`text-[13px] font-medium ${
            isDark ? "text-[#b6b4ad]" : "text-[#6f6a5f]"
          }`}
        >
          {subtitle}
        </p>
        {(profile.bio || company.about) && (
          <p
            className={`mt-3 text-[12.5px] leading-relaxed ${
              isDark ? "text-[#cfcdc6]" : "text-[#4e4a41]"
            }`}
          >
            {profile.bio || company.about}
          </p>
        )}
      </div>

      {/* Quick Connect */}
      {links.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 px-5">
          {links.map((link, idx) => (
            <span
              key={link.url || idx}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11.5px] font-bold"
              style={{ backgroundColor: color, color: accentFg }}
            >
              {link.platform || "Link"} ↗
            </span>
          ))}
        </div>
      )}

      {/* Key Sections */}
      {[
        ["Experience", profile.experience],
        ["Education", profile.education],
        ["Certifications", profile.certifications],
        ["Documents", company.documents],
        ["Videos", company.videos],
        ["Articles", company.articles],
      ].map(
        ([label, list]) =>
          Array.isArray(list) &&
          list.length > 0 && (
            <div key={label} className="mt-5 px-5">
              <p
                className={`mb-2 text-[10px] font-bold tracking-[0.14em] uppercase ${
                  isDark ? "text-[#a19e96]" : "text-[#7a7364]"
                }`}
              >
                {label}
              </p>
              <div className="flex flex-col gap-2">
                {list.slice(0, 2).map((item, idx) => (
                  <div
                    key={item._id || idx}
                    className={`rounded-2xl border px-3.5 py-2.5 text-left ${
                      isDark
                        ? "border-white/10 bg-white/5"
                        : "border-[#e5dcc9] bg-white"
                    }`}
                  >
                    <strong className="block truncate text-[12.5px] font-bold">
                      {item.role ||
                        item.qualification ||
                        item.name ||
                        item.label ||
                        item.title ||
                        label}
                    </strong>
                    <span className="block truncate text-[11px] opacity-70">
                      {item.company ||
                        item.school ||
                        item.issuer ||
                        item.documentType ||
                        item.excerpt ||
                        item.url ||
                        ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
      )}

      {(profile.contactEmail || company.contact?.email || company.contact?.phone) && (
        <div
          className={`mt-5 space-y-0.5 px-5 text-center text-[11.5px] ${
            isDark ? "text-[#b6b4ad]" : "text-[#6f6a5f]"
          }`}
        >
          {(profile.contactEmail || company.contact?.email) && (
            <p>{profile.contactEmail || company.contact?.email}</p>
          )}
          {company.contact?.phone && <p>{company.contact.phone}</p>}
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

function BusinessInsights() {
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

export default function BusinessDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, signOut } = useAuth();
  const token = session?.accessToken;

  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState({});
  const [company, setCompany] = useState({});
  const [builderConfig, setBuilderConfig] = useState(() =>
    normalizeBuilderConfig({})
  );
  const [savedBuilderJson, setSavedBuilderJson] = useState("");
  const [savedProfileJson, setSavedProfileJson] = useState("");
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState("home");
  const [builderTab, setBuilderTab] = useState("content");
  const [tourOpen, setTourOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [memberForm, setMemberForm] = useState({
    name: "",
    email: "",
    password: "",
    designation: "",
  });
  const [addingMember, setAddingMember] = useState(false);
  const [cancellingMemberId, setCancellingMemberId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [profileSlugState, setProfileSlugState] = useState("idle");
  const [companySlugState, setCompanySlugState] = useState("idle");

  const isBusinessOwner = dashboard?.canManageCompany;
  const currentTheme = profile.theme || dashboard?.profile?.theme;
  const selectedTheme = packageTemplates.some((t) => t.id === currentTheme)
    ? currentTheme
    : packageTemplates[0].id;
  const selectedColor = profileColors.some(
    (c) => c.value === profile.themeColor
  )
    ? profile.themeColor
    : "#788879";

  useEffect(() => {
    if (activeTab !== "profile" || !token || !profile.slug) {
      setProfileSlugState("idle");
      return;
    }
    setProfileSlugState("checking");
    const timer = window.setTimeout(
      () =>
        apiRequest(
          `/profile-cards/${productSlug}/slug-availability?slug=${encodeURIComponent(profile.slug)}`,
          { token }
        )
          .then((result) =>
            setProfileSlugState(
              result.data.available
                ? "available"
                : result.data.reason === "format"
                  ? "invalid"
                  : "taken"
            )
          )
          .catch(() => setProfileSlugState("idle")),
      300
    );
    return () => window.clearTimeout(timer);
  }, [activeTab, profile.slug, token]);

  useEffect(() => {
    if (activeTab !== "business" || !isBusinessOwner || !token || !company.slug) {
      setCompanySlugState("idle");
      return;
    }
    setCompanySlugState("checking");
    const timer = window.setTimeout(
      () =>
        apiRequest(
          `/profile-cards/business-profile/company-slug-availability?slug=${encodeURIComponent(company.slug)}`,
          { token }
        )
          .then((result) =>
            setCompanySlugState(
              result.data.available
                ? "available"
                : result.data.reason === "format"
                  ? "invalid"
                  : "taken"
            )
          )
          .catch(() => setCompanySlugState("idle")),
      300
    );
    return () => window.clearTimeout(timer);
  }, [activeTab, company.slug, isBusinessOwner, token]);

  useEffect(() => {
    if (activeTab === "team" && !isBusinessOwner) setActiveTab("home");
  }, [activeTab, isBusinessOwner]);

  const refresh = useCallback(async () => {
    const result = await apiRequest(`/profile-cards/${productSlug}/dashboard`, {
      token,
    });
    setDashboard(result.data);
    const nextProfile = {
      ...(result.data.profile?.data || {}),
      ...(result.data.user?.businessProfile || {}),
      slug: result.data.profile?.slug || result.data.profile?.data?.slug || "",
    };
    const nextCompany = result.data.company || {};
    setProfile(nextProfile);
    setCompany(nextCompany);
    const nextBuilder = normalizeBuilderConfig({
      ...nextProfile,
      bio: nextProfile.bio || nextCompany.about || "",
    });
    setBuilderConfig(nextBuilder);
    setSavedBuilderJson(JSON.stringify(nextBuilder));
    setSavedProfileJson(JSON.stringify(nextProfile));
    if (result.data.canManageCompany) {
      const teamResult = await apiRequest("/profile-cards/business/team", {
        token,
      });
      setMembers(teamResult.data.members || []);
      setCompany(teamResult.data.company || result.data.company || {});
    }
    return result.data;
  }, [token]);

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

  const updateProfile = (key, value) =>
    setProfile((current) => ({ ...current, [key]: value }));
  const updateCompany = (key, value) =>
    setCompany((current) => ({ ...current, [key]: value }));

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
      } else if (target === "companyLogo") updateCompany("logo", imageUrl);
      else if (target === "companyCover") {
        updateCompany("coverImages", [
          imageUrl,
          ...(company.coverImages || []).filter(
            (item) => (item?.image || item) !== imageUrl
          ),
        ]);
      } else if (target === "gallery") {
        updateCompany("gallery", [
          ...(company.gallery || []),
          {
            title:
              selection.file?.name?.replace(/\.[^.]+$/, "") || "Gallery image",
            image: imageUrl,
            caption: "",
          },
        ]);
      } else if (target.startsWith("companyTestimonial:")) {
        const index = Number(target.split(":")[1]);
        updateCompany(
          "testimonials",
          (company.testimonials || []).map((item, i) =>
            i === index ? { ...item, image: imageUrl } : item
          )
        );
      } else if (target.startsWith("certificate:")) {
        const index = Number(target.split(":")[1]);
        updateProfile(
          "certifications",
          (profile.certifications || []).map((item, i) =>
            i === index ? { ...item, certificateImage: imageUrl } : item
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

  async function uploadDocument(documentDraft) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("document", documentDraft.file);
      form.append("documentType", documentDraft.documentType);
      form.append("label", documentDraft.label.trim());
      const result = await apiRequest(
        `/profile-cards/${productSlug}/documents`,
        { method: "POST", token, body: form }
      );
      updateCompany("documents", [
        ...(company.documents || []),
        result.data.document,
      ]);
      notifySuccess("Document uploaded and saved to your company profile.");
      return true;
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(requestError.message || "Could not upload this document.");
      }
      return false;
    } finally {
      setUploading(false);
    }
  }

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
      notifySuccess("Business profile refreshed.");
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
      const synced = syncBuilderIntoProfile(profile, builderConfig);
      const result = await apiRequest(`/profile-cards/${productSlug}/profile`, {
        method: "PUT",
        token,
        body: {
          profile: {
            ...synced,
            theme: selectedTheme,
            themeColor: synced.themeColor || selectedColor,
          },
          ...(isBusinessOwner ? { company } : {}),
        },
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

  async function addMember(event) {
    event.preventDefault();
    setAddingMember(true);
    try {
      const result = await apiRequest("/profile-cards/business/team", {
        method: "POST",
        token,
        body: memberForm,
      });
      setMemberForm({ name: "", email: "", password: "", designation: "" });
      await refresh();
      notifySuccess(result.message || "Employee account created.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(
          requestError.message || "Could not create the employee account."
        );
      }
    } finally {
      setAddingMember(false);
    }
  }

  function purchaseEmployee(member) {
    navigate(
      `/payment?product=business-profile&beneficiaryUserId=${encodeURIComponent(
        member.employeeUserId._id
      )}`
    );
  }

  async function cancelEmployee(member) {
    if (!member.employeeUserId?._id) return;
    const ok = await confirmAction({
      title: "Cancel this subscription?",
      message: `${member.employeeUserId.name}'s ₹99/month subscription will be cancelled. Their dashboard remains available until the current billing period ends.`,
      confirmLabel: "Cancel subscription",
      tone: "danger",
    });
    if (!ok) return;
    setCancellingMemberId(member._id);
    try {
      await apiRequest(
        "/payments/razorpay/subscriptions/business-profile/cancel",
        {
          method: "POST",
          token,
          body: { beneficiaryUserId: member.employeeUserId._id },
        }
      );
      await refresh();
      notifySuccess("Employee subscription cancellation was scheduled.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(
          requestError.message || "Could not cancel this employee subscription."
        );
      }
    } finally {
      setCancellingMemberId("");
    }
  }

  async function toggleMember(member) {
    const nextStatus = member.status === "suspended" ? "active" : "suspended";
    const ok = await confirmAction({
      title: `${nextStatus === "suspended" ? "Suspend" : "Restore"} dashboard access?`,
      message: `${member.employeeUserId?.name || "This team member"} will ${
        nextStatus === "suspended" ? "lose access to" : "regain access to"
      } the dashboard.`,
      confirmLabel:
        nextStatus === "suspended" ? "Suspend access" : "Restore access",
      tone: nextStatus === "suspended" ? "danger" : "info",
    });
    if (!ok) return;
    try {
      await apiRequest(`/profile-cards/business/team/${member._id}/status`, {
        method: "PATCH",
        token,
        body: { status: nextStatus },
      });
      await refresh();
      notifySuccess(
        `Access ${nextStatus === "suspended" ? "suspended" : "restored"}.`
      );
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(
          requestError.message || "Could not update this team member."
        );
      }
    }
  }

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "profile", label: "My Business Profile", icon: User },
    ...(isBusinessOwner
      ? [{ id: "business", label: "Business Details", icon: Building2 }]
      : []),
    { id: "leads", label: "Leads", icon: Inbox },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    ...(dashboard?.canManageSubscription
      ? [{ id: "plan", label: "Plan details", icon: Receipt }]
      : []),
    ...(isBusinessOwner ? [{ id: "team", label: "Team", icon: Users }] : []),
  ];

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

  const handleStartTour = useCallback(() => {
    setActiveTab("profile");
    setBuilderTab("content");
    window.setTimeout(() => setTourOpen(true), 80);
  }, []);

  const handleTourBeforeStep = useCallback((step) => {
    if (step?.builderTab) setBuilderTab(step.builderTab);
  }, []);

  const businessNavGroups = [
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

  const builderProfile = {
    ...profile,
    displayName: profile.displayName || company.companyName || "Business Profile",
    headline: profile.designation || company.tagline || "",
    profilePhoto: profile.profilePhoto || company.logo || "",
    coverPhoto:
      profile.coverPhoto ||
      company.coverImages?.[0]?.image ||
      company.coverImages?.[0] ||
      "",
    bio: profile.bio || company.about || "",
  };
  const publicUrl =
    dashboard?.publicUrl?.replace("?source=qr", "") ||
    (company.slug && profile.slug
      ? `${window.location.origin}/${company.slug}/${profile.slug}`
      : "");
  const displayName =
    profile.displayName ||
    company.companyName ||
    session?.user?.name ||
    "Business Profile";
  const accountEmail = dashboard?.user?.email || session?.user?.email || "";
  const subStatus = dashboard?.subscription?.status || "active";
  const saveDisabled =
    saving ||
    uploading ||
    ["checking", "taken", "invalid"].includes(profileSlugState) ||
    ["checking", "taken", "invalid"].includes(companySlugState);

  if (loading) {
    return (
      <>
        <SEO
          title="Business Profile Dashboard"
          description="Manage your company profile and individual team member pages."
          path="/dashboard/business"
          robots="noindex, nofollow"
        />
        <div className="bq-shell flex min-h-screen items-center justify-center p-6">
          <div className="bq-bento px-8 py-10">
            <Loader label="Loading your Business Profile" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Business Profile Dashboard"
        description="Manage your company profile and individual team member pages."
        path="/dashboard/business"
        robots="noindex, nofollow"
      />

      <DashboardShell
        brandName="Blinq"
        brandTagline="Business Profile"
        navGroups={businessNavGroups}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchPlaceholder="Search workspace sections…"
        topStats={[
          {
            label: "Company",
            value: company.companyName
              ? company.companyName.split(" ")[0]
              : "Setup",
            icon: Building2,
            tone: "butter",
          },
          {
            label: "Team",
            value: String(members.length || 0),
            icon: Users,
            tone: "mint",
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
          profilePhoto:
            profile.profilePhoto || company.logo || session?.user?.profilePhoto,
          role: dashboard?.member
            ? `Team · ${dashboard.member.designation || "Employee"}`
            : "Business Profile",
        }}
        profileMenuItems={[
          ...navItems.map((item) => ({
            label: item.label,
            icon: item.icon,
            onClick: () => setActiveTab(item.id),
            arrow: item.id === "profile",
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
          <DashboardHome dashboardName="Business Profile" />
        )}

        {(activeTab === "profile" || activeTab === "business") && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={[
                "Workspace",
                activeTab === "business"
                  ? "Business Details"
                  : "My Business Profile",
              ]}
              title={
                activeTab === "business"
                  ? "Business Details"
                  : "My Business Profile"
              }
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
                    <PrimaryButton onClick={saveProfile} disabled={saveDisabled}>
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <SummaryStatCard
                icon={Building2}
                label="Company"
                value={company.companyName || "Setup"}
                meta={company.tagline || "Shared brand identity"}
                tone="butter"
              />
              <SummaryStatCard
                icon={Users}
                label="Team members"
                value={String(members.length || 0)}
                meta="Managed employee cards"
                tone="mint"
              />
              <SummaryStatCard
                icon={QrCode}
                label="Profile status"
                value={dashboard?.profile?.status || "draft"}
                meta={profile.slug ? `/${profile.slug}` : "Add slug to publish"}
                tone="sky"
              />
            </div>

            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
              <div className="flex flex-col gap-5 xl:col-span-8">
                {activeTab === "profile" && (
                  <>
                    <article className="bq-bento relative z-20 flex flex-col gap-5 overflow-visible p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                            <User size={18} />
                          </span>
                          <div>
                            <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                              Your public profile
                            </h2>
                            <p className="text-[12.5px] text-[#6f6a5f]">
                              Your personal information is stored separately from company details.
                            </p>
                          </div>
                        </div>
                        <StatusPill tone={profile.slug ? "mint" : "neutral"}>
                          {profile.slug ? "Live" : "Draft"}
                        </StatusPill>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4">
                        <div className="flex min-w-0 items-center gap-3.5">
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bq-avatar-gold text-[22px] font-bold text-[#1e1d1a]">
                            {profile.profilePhoto ? (
                              <img
                                src={apiAssetUrl(profile.profilePhoto)}
                                alt="Profile photo"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              displayName.charAt(0).toUpperCase()
                            )}
                          </span>
                          <div className="min-w-0 leading-tight">
                            <strong className="block truncate text-[15px] font-bold text-[#1e1d1a]">
                              {profile.displayName || "Profile photo"}
                            </strong>
                            <span className="text-[12px] text-[#6f6a5f]">
                              Upload or choose a profile photo.
                            </span>
                          </div>
                        </div>
                        <MediaPicker
                          value={profile.profilePhoto}
                          category="profile"
                          compact
                          label={uploading ? "Uploading…" : "Choose photo"}
                          onApply={(selection) =>
                            applyMedia("profilePhoto", selection)
                          }
                          disabled={uploading}
                          supportingText=""
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <label className={labelClass}>
                          <span>
                            Display name{" "}
                            <span className="text-[#b45309]">*</span>
                          </span>
                          <input
                            required
                            value={profile.displayName || ""}
                            onChange={(e) =>
                              updateProfile("displayName", e.target.value)
                            }
                            className={inputClass}
                          />
                        </label>
                        <label className={labelClass}>
                          <span>Designation</span>
                          <input
                            value={profile.designation || ""}
                            onChange={(e) =>
                              updateProfile("designation", e.target.value)
                            }
                            className={inputClass}
                          />
                        </label>
                        <label className={labelClass}>
                          <span>Date of birth</span>
                          <input
                            type="date"
                            value={
                              profile.dateOfBirth
                                ? String(profile.dateOfBirth).slice(0, 10)
                                : ""
                            }
                            onChange={(e) =>
                              updateProfile("dateOfBirth", e.target.value)
                            }
                            className={inputClass}
                          />
                        </label>
                        <label className={labelClass}>
                          <span>Gender</span>
                          <select
                            value={profile.gender || ""}
                            onChange={(e) =>
                              updateProfile("gender", e.target.value)
                            }
                            className={inputClass}
                          >
                            <option value="">Select</option>
                            <option>Female</option>
                            <option>Male</option>
                            <option>Non-binary</option>
                            <option>Prefer not to say</option>
                          </select>
                        </label>
                        <label className={labelClass}>
                          <span>Public contact email</span>
                          <input
                            type="email"
                            value={profile.contactEmail || ""}
                            onChange={(e) =>
                              updateProfile("contactEmail", e.target.value)
                            }
                            className={inputClass}
                          />
                        </label>
                        <label className={labelClass}>
                          <span>Public contact phone</span>
                          <PhoneNumberInput
                            value={profile.contactPhone}
                            countryCode={profile.contactPhoneCountryCode}
                            onValueChange={(value) =>
                              updateProfile("contactPhone", value)
                            }
                            onCountryCodeChange={(value) =>
                              updateProfile("contactPhoneCountryCode", value)
                            }
                          />
                        </label>
                        <label className={`${labelClass} md:col-span-2`}>
                          <span>
                            Profile URL slug{" "}
                            <span className="text-[#b45309]">*</span>
                          </span>
                          <input
                            required
                            value={profile.slug || ""}
                            onChange={(e) =>
                              updateProfile(
                                "slug",
                                e.target.value
                                  .toLowerCase()
                                  .replace(/[^a-z0-9.-]+/g, "")
                                  .replace(/\.{2,}/g, ".")
                                  .replace(/-{2,}/g, "-")
                              )
                            }
                            className={inputClass}
                          />
                          <span
                            className={`text-[11.5px] ${
                              profileSlugState === "available"
                                ? "font-semibold text-[#047857]"
                                : profileSlugState === "taken" ||
                                    profileSlugState === "invalid"
                                  ? "font-semibold text-[#b91c1c]"
                                  : "text-[#7a7364]"
                            }`}
                          >
                            {window.location.host}/
                            {company.slug || "company-slug"}/
                            {profile.slug || "your-slug"} ·{" "}
                            {profileSlugState === "checking"
                              ? "Checking…"
                              : profileSlugState === "available"
                                ? "Available"
                                : profileSlugState === "taken"
                                  ? "Already in use"
                                  : profileSlugState === "invalid"
                                    ? "Use 3–40 lowercase letters, numbers, dots, or hyphens"
                                    : "Ready"}
                          </span>
                        </label>
                      </div>
                    </article>

                    {/* Dynamic Profile Builder (31 Templates, Colors, Fonts, Career & Body Blocks) */}
                    <DynamicBuilderPanel
                      profile={builderProfile}
                      config={builderConfig}
                      onConfigChange={setBuilderConfig}
                      onProfileChange={updateProfile}
                      onApplyMedia={applyMedia}
                      uploading={uploading}
                      dirtyCount={dirtyCount}
                      saving={saving}
                      canSave={!saveDisabled}
                      onSave={saveProfile}
                      onReset={handleResetBuilder}
                      activeTab={builderTab}
                      onTabChange={setBuilderTab}
                      profileType="business"
                      addFieldHint="Add experience, education, certifications, FAQs & gallery"
                    />
                  </>
                )}

                {activeTab === "business" && isBusinessOwner && (
                  <CompanyDetailsSection
                    company={company}
                    updateCompany={updateCompany}
                    members={members}
                    applyMedia={applyMedia}
                    uploadDocument={uploadDocument}
                    uploading={uploading}
                    slugState={companySlugState}
                  />
                )}

                {/* Static footer only on Business Details tab (Profile tab uses the floating dock) */}
                {activeTab === "business" && (
                  <div className="bq-bento flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                    <span className="text-[12.5px] font-medium text-[#7a7364]">
                      Changes remain drafts until saved.
                    </span>
                    <PrimaryButton onClick={saveProfile} disabled={saveDisabled}>
                      {saving ? (
                        <Loader variant="button" label="Saving…" />
                      ) : (
                        <>
                          <Check size={16} /> Save changes
                        </>
                      )}
                    </PrimaryButton>
                  </div>
                )}
              </div>

              <aside className="flex flex-col items-center gap-5 xl:sticky xl:top-[96px] xl:col-span-4">
                <div data-tour="preview" className="flex justify-center">
                  <MobilePreviewFrame publicUrl={publicUrl}>
                    <DynamicProfileView
                      profile={builderProfile}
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

        {activeTab === "analytics" && <BusinessInsights />}

        {activeTab === "plan" && dashboard?.canManageSubscription && (
          <PlanDetailsPanel
            productSlug={productSlug}
            fallbackProductName="Business Profile"
          />
        )}

        {activeTab === "team" && isBusinessOwner && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Team"]}
              title="Team"
              actions={
                <StatusPill tone="mint">{members.length} members</StatusPill>
              }
            />

            <article className="bq-bento flex flex-col gap-5 p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                  <UserPlus size={18} />
                </span>
                <div>
                  <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                    Add employee profile
                  </h2>
                  <p className="text-[12.5px] text-[#6f6a5f]">
                    Each employee gets a separate login and their own ₹99/month profile subscription.
                  </p>
                </div>
              </div>

              <form
                onSubmit={addMember}
                className="grid grid-cols-1 gap-4 md:grid-cols-2"
              >
                <label className={labelClass}>
                  <span>Employee name</span>
                  <input
                    required
                    value={memberForm.name}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, name: e.target.value })
                    }
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  <span>Employee email</span>
                  <input
                    type="email"
                    required
                    value={memberForm.email}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, email: e.target.value })
                    }
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  <span>Designation</span>
                  <input
                    value={memberForm.designation}
                    onChange={(e) =>
                      setMemberForm({
                        ...memberForm,
                        designation: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  <span>Initial password (10+ characters)</span>
                  <input
                    type="password"
                    minLength={10}
                    required
                    value={memberForm.password}
                    onChange={(e) =>
                      setMemberForm({
                        ...memberForm,
                        password: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </label>
                <div className="rounded-2xl border border-[#ccebd9] bg-[#eaf7f0]/80 px-4 py-3 text-[12.5px] font-medium text-[#047857] md:col-span-2">
                  Share the login details directly with the employee. They can change their password in My Profile.
                </div>
                <div className="md:col-span-2">
                  <PrimaryButton type="submit" disabled={addingMember}>
                    <UserPlus size={15} />
                    {addingMember
                      ? "Creating account…"
                      : "Create employee account"}
                  </PrimaryButton>
                </div>
              </form>
            </article>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {members.map((member) => (
                <article
                  key={member._id}
                  className="bq-bento flex flex-col gap-3.5 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bq-avatar-gold text-[15px] font-extrabold text-[#1e1d1a]">
                        {(member.employeeUserId?.name || "E")
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <strong className="block truncate text-[15px] font-bold text-[#1e1d1a]">
                          {member.employeeUserId?.name || "Employee"}
                        </strong>
                        <span className="mt-0.5 block truncate text-[12px] text-[#6f6a5f]">
                          {member.employeeUserId?.email || "Email unavailable"} ·{" "}
                          {member.designation || "Team member"}
                        </span>
                      </div>
                    </div>
                    <StatusPill
                      tone={
                        member.status === "suspended"
                          ? "peach"
                          : member.subscription?.status === "active"
                            ? "mint"
                            : "butter"
                      }
                    >
                      {member.status === "suspended"
                        ? "Suspended"
                        : member.subscription?.status || "Pending"}
                    </StatusPill>
                  </div>

                  <p className="text-[12px] font-medium text-[#7a7364]">
                    Profile:{" "}
                    <strong className="text-[#1e1d1a]">
                      {member.profileId?.slug || "Set up after subscription"}
                    </strong>
                    {member.subscription?.cancelAtPeriodEnd
                      ? " · Cancels at period end"
                      : ""}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {member.status === "pending_payment" && (
                      <PrimaryButton onClick={() => purchaseEmployee(member)}>
                        Purchase profile · ₹99/mo
                      </PrimaryButton>
                    )}
                    {member.subscription &&
                      ["active", "authenticated"].includes(
                        member.subscription.status
                      ) &&
                      !member.subscription.cancelAtPeriodEnd && (
                        <button
                          type="button"
                          disabled={cancellingMemberId === member._id}
                          onClick={() => cancelEmployee(member)}
                          className="rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-3 py-2 text-[12.5px] font-semibold text-[#b91c1c] transition hover:bg-[#fbe1e1]"
                        >
                          {cancellingMemberId === member._id
                            ? "Cancelling…"
                            : "Cancel subscription"}
                        </button>
                      )}
                    <SecondaryButton onClick={() => toggleMember(member)}>
                      {member.status === "suspended"
                        ? "Restore access"
                        : "Suspend access"}
                    </SecondaryButton>
                  </div>
                </article>
              ))}
            </div>
          </section>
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
