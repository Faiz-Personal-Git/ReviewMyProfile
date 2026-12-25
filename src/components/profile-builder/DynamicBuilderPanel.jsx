import { useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Lock,
  Moon,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  Type,
  X,
} from "lucide-react";
import { apiAssetUrl } from "../../api/client.js";
import { confirmAction } from "../../common/notifications.js";
import MediaPicker from "../MediaPicker.jsx";
import Loader from "../common/Loader.jsx";
import {
  BookingEditor,
  CatalogueEditor,
  RateCardEditor,
  UpiPaymentEditor,
  VideosEditor,
  WifiShareEditor,
} from "./InteractiveBlockEditors.jsx";
import { PROFILE_UI_LANGUAGES } from "./profileTranslations.js";
import AiBioWriter from "./AiBioWriter.jsx";
import {
  ACTION_TYPES,
  ACTION_TYPE_OPTIONS,
  AVATAR_RINGS,
  AVATAR_SHAPES,
  BLOCK_REGISTRY,
  BUILDER_TEMPLATES,
  BUTTON_STYLES,
  CARD_SURFACES,
  COLOR_PALETTES,
  CORNER_STYLES,
  COVER_HEIGHTS,
  COVER_PATTERNS,
  CTA_POSITIONS,
  FONT_PAIRINGS,
  HEADER_STYLES,
  MAIN_LINKS_LAYOUTS,
  PAGE_LAYOUT_MODES,
  PALETTE_GROUPS,
  SOCIAL_ICON_STYLES,
  SOCIAL_LAYOUTS,
  VIBE_PRESETS,
  WALLPAPER_MODES,
  createBlock,
  getBlockVariants,
  getCategoriesForType,
  getPaletteById,
  getPickableBlocksForType,
  makeBuilderId,
} from "./builderSchema.js";
import { BrandGlyph, BlockTypeIcon } from "./ActionIcon.jsx";
import "./DynamicBuilderPanel.css";

function moveItem(list, fromIndex, toIndex) {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return list;
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

function getBlockItemCount(block, extraByType = {}) {
  const extraDef = extraByType[block?.type];
  if (extraDef?.countItems) return extraDef.countItems(block);
  const data = block?.data || {};
  if (
    [
      "about",
      "petNotes",
      "familyNotes",
      "luggageIdentification",
      "luggageNotes",
      "vehicleNotes",
      "medicalInfo",
    ].includes(block.type)
  ) {
    return data.text ? "Added" : "Empty";
  }
  if (
    ["petDetails", "petHealth", "familyMedical", "luggageDetails", "vehicleDetails"].includes(
      block.type
    )
  ) {
    const filled = Object.values(data).filter((v) => String(v || "").trim()).length;
    return filled ? `${filled} filled` : "Empty";
  }
  if (block.type === "upiPayment") {
    return data.upiId ? data.upiId : "Empty";
  }
  if (block.type === "wifiShare") {
    return data.networkName ? data.networkName : "Empty";
  }
  if (block.type === "booking") {
    const slots = Array.isArray(data.timeSlots) ? data.timeSlots.length : 0;
    return slots ? `${slots} slots` : "No slots";
  }
  if (block.type === "rateCard") {
    const pkgs = Array.isArray(data.packages) ? data.packages.length : 0;
    return pkgs ? `${pkgs} ${pkgs === 1 ? "package" : "packages"}` : "Empty";
  }
  if (block.type === "locationMap") {
    const filled = [data.mapUrl, data.mapEmbed, data.directionsUrl].filter((v) =>
      String(v || "").trim()
    ).length;
    return filled ? `${filled} set` : "Empty";
  }
  const items = Array.isArray(data.items) ? data.items : [];
  if (!items.length) return "Empty";
  return `${items.length} ${items.length === 1 ? "item" : "items"}`;
}

function CtaWireframe({ id }) {
  return (
    <div className={`dbp-cta-wire dbp-cta-wire--${id}`} aria-hidden="true">
      <div className="dbp-cta-wire-top" />
      {id === "stacked" && <><i className="w-bar" /><i className="w-bar" /></>}
      {id === "side-by-side" && <div className="w-row"><i className="w-bar" /><i className="w-bar" /></div>}
      {id === "center" && <i className="w-bar w-center" />}
      {id === "bottom-tab" && <div className="w-bottom"><b /><b /><b /></div>}
      {id === "dock" && <div className="w-dock"><i /><i /></div>}
      {id === "top-right" && <span className="w-dot w-tr" />}
      {id === "top-left" && <span className="w-dot w-tl" />}
      {id === "float-right" && <div className="w-float w-fr"><b /><b /></div>}
      {id === "float-left" && <div className="w-float w-fl"><b /><b /></div>}
      {id === "bottom-fab" && <span className="w-dot w-fab" />}
    </div>
  );
}

function MiniTemplateCard({ template, palette, cover, photo, active, onClick }) {
  return (
    <button
      type="button"
      className={`dbp-tpl-card ${active ? "is-active" : ""}`}
      onClick={onClick}
    >
      <div
        className={`dbp-tpl-thumb dbp-tpl-thumb--${template.id}`}
        style={{
          "--tpl-primary": palette.primary,
          "--tpl-bg": palette.bg,
          "--tpl-tint": palette.tint,
          "--tpl-accent": palette.accent,
        }}
      >
        <div className="dbp-tpl-banner">{cover && <img src={cover} alt="Profile cover preview" />}</div>
        {template.id === "curtain-call" && (
          <>
            <span className="dbp-mini-curtain is-l" />
            <span className="dbp-mini-curtain is-r" />
          </>
        )}
        <div className="dbp-tpl-avatar">{photo ? <img src={photo} alt="Profile avatar preview" /> : <span />}</div>
        <div className="dbp-tpl-lines">
          <i className="is-title" />
          <i className="is-sub" />
          <div className="dbp-tpl-bars">
            <b />
            <b />
          </div>
        </div>
      </div>
      <span className="dbp-tpl-name">{template.name}</span>
      {active && (
        <span className="dbp-tpl-check" aria-hidden="true">
          <Check size={11} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

function BlockDataEditor({ block, onChange, onApplyMedia, uploading, extraDef = null, profileType = "creator", profileName = "", profileProfession = "" }) {
  if (extraDef?.renderEditor) {
    return extraDef.renderEditor(block, onChange);
  }
  const data = block.data || {};
  const setData = (patch) => onChange({ ...block, data: { ...data, ...patch } });
  const bookingProductSlug =
    {
      creator: "creator-profile",
      professional: "professional-profile",
      business: "business-profile",
    }[profileType] || "";

  if (block.type === "upiPayment") {
    return <UpiPaymentEditor data={data} onChange={(next) => onChange({ ...block, data: next })} />;
  }
  if (block.type === "wifiShare") {
    return <WifiShareEditor data={data} onChange={(next) => onChange({ ...block, data: next })} />;
  }
  if (block.type === "catalogue") {
    return (
      <CatalogueEditor
        data={data}
        onChange={(next) => onChange({ ...block, data: next })}
      />
    );
  }
  if (block.type === "booking") {
    return (
      <BookingEditor
        data={data}
        onChange={(next) => onChange({ ...block, data: next })}
        productSlug={bookingProductSlug}
      />
    );
  }
  if (block.type === "rateCard") {
    return (
      <RateCardEditor
        data={data}
        onChange={(next) => onChange({ ...block, data: next })}
      />
    );
  }
  if (block.type === "videos") {
    return (
      <VideosEditor
        data={data}
        onChange={(next) => onChange({ ...block, data: next })}
      />
    );
  }

  if (
    [
      "about",
      "petNotes",
      "familyNotes",
      "luggageIdentification",
      "luggageNotes",
      "vehicleNotes",
      "medicalInfo",
    ].includes(block.type)
  ) {
    const textLabels = {
      about: ["Bio / About text", "Tell visitors a little about yourself…"],
      petNotes: ["Care & additional notes", "Feeding, behavior, or handling instructions…"],
      familyNotes: ["Emergency notes", "Extra instructions for helpers or responders…"],
      luggageIdentification: ["Identification marks", "Stickers, ribbons, scratches, or unique marks…"],
      luggageNotes: ["Additional notes", "Return instructions, flight notes, or reward info…"],
      vehicleNotes: ["Parking & additional notes", "Parking, towing, or emergency message…"],
      medicalInfo: ["Medical information (public)", "Visible to anyone who opens your profile…"],
    };
    const [lbl, ph] = textLabels[block.type] || textLabels.about;
    return (
      <div>
        <label className="dbp-field">
          <span>{lbl}</span>
          <textarea
            rows={3}
            maxLength={1500}
            value={data.text || ""}
            onChange={(e) => setData({ text: e.target.value })}
            placeholder={ph}
          />
        </label>
        {block.type === "about" && (
          <AiBioWriter
            defaultName={profileName}
            defaultProfession={profileProfession}
            onApply={(bioText) => setData({ text: bioText })}
          />
        )}
      </div>
    );
  }

  const structuredSpecs = {
    petDetails: [
      ["petType", "Pet type", "select", ["Dog", "Cat", "Bird", "Rabbit", "Other"]],
      ["breed", "Breed", "text"],
      ["ageOrDateOfBirth", "Age or date of birth", "text"],
      ["gender", "Gender", "select", ["Female", "Male", "Unknown"]],
    ],
    petHealth: [
      ["medicalConditions", "Medical conditions", "textarea"],
      ["allergies", "Allergies", "textarea"],
      ["vaccinationInformation", "Vaccination information", "textarea"],
    ],
    familyMedical: [
      ["bloodGroup", "Blood group", "select", ["Unknown", "A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"]],
      ["medicalConditions", "Medical conditions", "textarea"],
      ["allergies", "Allergies", "textarea"],
      ["currentMedications", "Current medications", "textarea"],
      ["importantMedicalInformation", "Important medical information", "textarea"],
    ],
    luggageDetails: [
      ["luggageType", "Luggage type", "select", ["Suitcase", "Backpack", "Duffel bag", "Handbag", "Other"]],
      ["luggageColor", "Color", "text"],
      ["luggageBrand", "Brand", "text"],
    ],
    vehicleDetails: [
      ["vehicleType", "Vehicle type", "select", ["Car", "Motorcycle", "Scooter", "Commercial vehicle", "Other"]],
      ["vehicleBrand", "Brand", "text"],
      ["vehicleModel", "Model", "text"],
      ["vehicleColor", "Color", "text"],
    ],
  };

  if (structuredSpecs[block.type]) {
    return (
      <div className="dbp-field-grid">
        {structuredSpecs[block.type].map(([key, label, kind, options]) => (
          <label
            key={key}
            className="dbp-field"
            style={kind === "textarea" ? { gridColumn: "1 / -1" } : undefined}
          >
            <span>{label}</span>
            {kind === "textarea" ? (
              <textarea
                rows={2}
                maxLength={1500}
                value={data[key] || ""}
                placeholder={`Add ${label.toLowerCase()}`}
                onChange={(e) => setData({ [key]: e.target.value })}
              />
            ) : kind === "select" ? (
              <select
                value={data[key] || ""}
                onChange={(e) => setData({ [key]: e.target.value })}
              >
                <option value="">Select {label.toLowerCase()}</option>
                {(options || []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={data[key] || ""}
                placeholder={`Enter ${label.toLowerCase()}`}
                onChange={(e) => setData({ [key]: e.target.value })}
              />
            )}
          </label>
        ))}
      </div>
    );
  }

  if (block.type === "gallery") {
    const items = Array.isArray(data.items) ? data.items : [];
    return (
      <div className="dbp-gallery-editor">
        <MediaPicker
          category="gallery"
          compact
          label={uploading ? "Uploading…" : "Add gallery photo"}
          onApply={(selection) => onApplyMedia?.("gallery-block", selection, block.id)}
          disabled={uploading}
          supportingText=""
        />
        {items.length > 0 && (
          <div className="dbp-mini-gallery">
            {items.map((item, idx) => (
              <div className="dbp-mini-gallery-item" key={item._id || `${item.image}-${idx}`}>
                <img src={apiAssetUrl(item.image)} alt={item.title || ""} />
                <button
                  type="button"
                  aria-label="Remove gallery photo"
                  onClick={() => setData({ items: items.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (block.type === "languages") {
    const items = (Array.isArray(data.items) ? data.items : []).map((item) =>
      typeof item === "string" ? { language: item } : item
    );
    return (
      <div className="dbp-repeater">
        {items.map((item, idx) => (
          <div key={idx} className="dbp-repeater-row">
            <label className="dbp-field" style={{ flex: 1 }}>
              <span>Language {idx + 1}</span>
              <input
                type="text"
                value={item.language || ""}
                placeholder="e.g. English, Hindi"
                onChange={(e) =>
                  setData({
                    items: items.map((entry, i) =>
                      i === idx ? { ...entry, language: e.target.value } : entry
                    ),
                  })
                }
              />
            </label>
            <button
              type="button"
              className="dbp-icon-btn is-danger"
              aria-label="Remove language"
              onClick={() => setData({ items: items.filter((_, i) => i !== idx) })}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="dbp-add-sub"
          onClick={() => setData({ items: [...items, { language: "" }] })}
        >
          <Plus size={14} /> Add language
        </button>
      </div>
    );
  }

  const items = Array.isArray(data.items) ? data.items : [];
  if (block.type === "upiPayment") {
    return data.upiId ? data.upiId : "Empty";
  }
  if (block.type === "wifiShare") {
    return data.networkName ? data.networkName : "Empty";
  }
  if (block.type === "booking") {
    const slots = Array.isArray(data.timeSlots) ? data.timeSlots.length : 0;
    return slots ? `${slots} slots` : "No slots";
  }
  if (block.type === "rateCard") {
    const pkgs = Array.isArray(data.packages) ? data.packages.length : 0;
    return pkgs ? `${pkgs} ${pkgs === 1 ? "package" : "packages"}` : "Empty";
  }
  if (block.type === "locationMap") {
    return (
      <div className="dbp-field-grid">
        <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
          <span>Google Maps link</span>
          <input
            type="url"
            value={data.mapUrl || ""}
            placeholder="https://maps.google.com/?q=..."
            onChange={(e) => setData({ mapUrl: e.target.value })}
          />
        </label>
        <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
          <span>Embedded map URL or iframe src</span>
          <textarea
            rows={2}
            value={data.mapEmbed || ""}
            placeholder="Paste Google Maps embed iframe src or HTML"
            onChange={(e) => setData({ mapEmbed: e.target.value })}
          />
        </label>
        <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
          <span>Get directions URL</span>
          <input
            type="url"
            value={data.directionsUrl || ""}
            placeholder="https://www.google.com/maps/dir/?api=1&destination=..."
            onChange={(e) => setData({ directionsUrl: e.target.value })}
          />
        </label>
      </div>
    );
  }

  const repeaterSpecs = {
    socialPosts: [
      ["platform", "Platform"],
      ["title", "Post title"],
      ["url", "Post URL"],
    ],
    faq: [
      ["question", "Question"],
      ["answer", "Answer"],
    ],
    testimonials: [
      ["name", "Name"],
      ["role", "Role / brand"],
      ["quote", "Quote"],
    ],
    experience: [
      ["role", "Role"],
      ["company", "Company"],
      ["from", "From year"],
      ["to", "To year / Present"],
      ["city", "City"],
      ["country", "Country"],
      ["description", "Description"],
    ],
    education: [
      ["qualification", "Qualification"],
      ["school", "School / College"],
      ["from", "From year"],
      ["to", "To year"],
      ["specialization", "Specialization"],
      ["marks", "Marks / GPA"],
    ],
    certifications: [
      ["name", "Certificate name"],
      ["issuer", "Issuer"],
      ["issuedDate", "Issued date"],
      ["certificateNumber", "Certificate ID"],
      ["certificateUrl", "Certificate URL"],
    ],
    skills: [["name", "Skill / expertise"]],
    serviceAreas: [["name", "Area (e.g. City-wide, Remote, Mumbai)"]],
    portfolio: [
      ["title", "Project title"],
      ["url", "Project URL"],
      ["description", "Description"],
    ],
    services: [
      ["title", "Service title"],
      ["bookingUrl", "Booking URL"],
      ["description", "Description"],
    ],
    files: [
      ["title", "File title"],
      ["url", "File / Drive URL"],
      ["type", "File type (PDF, Deck…)"],
    ],
  };
  const spec = repeaterSpecs[block.type] || [["label", "Label"], ["url", "URL"]];

  return (
    <div className="dbp-repeater">
      {items.map((item, idx) => (
        <div key={idx} className="dbp-repeater-row">
          <div className="dbp-field-grid">
            {spec.map(([field, placeholder]) => (
              <label key={field} className="dbp-field">
                <span>{placeholder}</span>
                <input
                  type="text"
                  value={item[field] || ""}
                  placeholder={placeholder}
                  onChange={(e) =>
                    setData({
                      items: items.map((entry, i) =>
                        i === idx ? { ...entry, [field]: e.target.value } : entry
                      ),
                    })
                  }
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            className="dbp-icon-btn is-danger"
            aria-label="Remove item"
            onClick={() => setData({ items: items.filter((_, i) => i !== idx) })}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="dbp-add-sub"
        onClick={() =>
          setData({
            items: [
              ...items,
              Object.fromEntries(
                spec.map(([field]) => [field, field === "platform" ? "Instagram" : ""])
              ),
            ],
          })
        }
      >
        <Plus size={14} /> Add item
      </button>
    </div>
  );
}

function ActionGroup({
  title,
  subtitle,
  items,
  allActions,
  layoutValue,
  layoutOptions,
  onLayoutChange,
  editingActionId,
  setEditingActionId,
  onUpdateAction,
  onRemoveAction,
  onReorder,
  markFirstTour = false,
}) {
  const [dragIdx, setDragIdx] = useState(null);

  return (
    <div className="dbp-sub-panel">
      <div className="dbp-sub-head">
        <div>
          <span className="dbp-sub-title">{title}</span>
          <small className="dbp-sub-desc">{subtitle}</small>
          <span className="dbp-count-pill">{items.length}</span>
        </div>

        <div className="dbp-layout-pills">
          {layoutOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={layoutValue === opt.id ? "is-on" : ""}
              onClick={() => onLayoutChange(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {items.length ? (
        <div className="dbp-rows">
          {items.map((action, itemIdx) => {
            const globalIdx = allActions.findIndex((a) => a.id === action.id);
            const meta = ACTION_TYPES[action.type] || ACTION_TYPES.custom;
            const isOpen = editingActionId === action.id;

            return (
              <div
                key={action.id}
                data-tour={markFirstTour && itemIdx === 0 ? "first-link" : undefined}
                className={`dbp-item-wrap ${action.visible === false ? "is-muted" : ""}`}
                draggable
                onDragStart={() => setDragIdx(globalIdx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx !== null && dragIdx !== globalIdx) {
                    onReorder(dragIdx, globalIdx);
                  }
                  setDragIdx(null);
                }}
                onDragEnd={() => setDragIdx(null)}
              >
                <div className="dbp-action-row">
                  <span className="dbp-drag" title="Drag to reorder">
                    <GripVertical size={15} />
                  </span>
                  <span
                    className="dbp-action-icon"
                    style={{ background: `${meta.color}16`, color: meta.color }}
                  >
                    <BrandGlyph type={action.type} size={16} />
                  </span>
                  <div className="dbp-action-copy">
                    <strong>{action.label || meta.label}</strong>
                    <small>{action.value || "Not set"}</small>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={action.visible !== false}
                    className={`dbp-toggle ${action.visible !== false ? "is-on" : ""}`}
                    onClick={() =>
                      onUpdateAction(action.id, { visible: action.visible === false })
                    }
                    title={action.visible !== false ? "Hide" : "Show"}
                  >
                    {action.visible !== false ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>

                  <button
                    type="button"
                    className={`dbp-icon-btn ${isOpen ? "is-active" : ""}`}
                    onClick={() => setEditingActionId(isOpen ? null : action.id)}
                    aria-label="Edit link"
                  >
                    <Pencil size={14} />
                  </button>

                  <div className="dbp-placement">
                    <button
                      type="button"
                      className={(action.placement || "main") === "main" ? "is-on" : ""}
                      onClick={() => onUpdateAction(action.id, { placement: "main" })}
                    >
                      Main
                    </button>
                    <button
                      type="button"
                      className={action.placement === "social" ? "is-on" : ""}
                      onClick={() => onUpdateAction(action.id, { placement: "social" })}
                    >
                      Social
                    </button>
                  </div>

                  <button
                    type="button"
                    className="dbp-icon-btn is-danger"
                    onClick={() => onRemoveAction(action.id, action.label)}
                    aria-label="Delete link"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {isOpen && (
                  <div className="dbp-item-editor">
                    <div className="dbp-field-grid">
                      <label className="dbp-field">
                        <span>Platform</span>
                        <select
                          value={action.type}
                          onChange={(e) => {
                            const nextType = e.target.value;
                            onUpdateAction(action.id, {
                              type: nextType,
                              label: ACTION_TYPES[nextType]?.label || action.label,
                            });
                          }}
                        >
                          {ACTION_TYPE_OPTIONS.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="dbp-field">
                        <span>Display label</span>
                        <input
                          type="text"
                          value={action.label || ""}
                          onChange={(e) =>
                            onUpdateAction(action.id, { label: e.target.value })
                          }
                          placeholder={meta.label}
                        />
                      </label>
                      <label className="dbp-field dbp-field--full">
                        <span>Value / URL / handle</span>
                        <input
                          type="text"
                          value={action.value || ""}
                          onChange={(e) =>
                            onUpdateAction(action.id, { value: e.target.value })
                          }
                          placeholder={meta.placeholder}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="dbp-group-empty">No links in {title.toLowerCase()} yet.</p>
      )}
    </div>
  );
}

/**
 * Shared Dynamic Profile Builder Panel — 100% Blinq Butter-Gold & Warm Cream Theme.
 */
export default function DynamicBuilderPanel({
  profile,
  config,
  onConfigChange,
  onProfileChange,
  onApplyMedia,
  uploading = false,
  dirtyCount = 0,
  saving = false,
  canSave = true,
  onSave,
  onReset,
  activeTab: controlledTab,
  onTabChange,
  profileType = "creator",
  extraBlockDefs = [],
  addFieldHint = "Choose from your existing sections",
  designLocked = false,
}) {
  const [internalTab, setInternalTab] = useState("content");
  const builderTab = controlledTab ?? internalTab;
  const setBuilderTab = (next) => {
    setInternalTab(next);
    onTabChange?.(next);
  };
  const [editingActionId, setEditingActionId] = useState(null);
  const [editingBlockId, setEditingBlockId] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addCategory, setAddCategory] = useState("all");
  const [dragBlockIdx, setDragBlockIdx] = useState(null);

  const palette = getPaletteById(config.paletteId);
  const coverUrl = profile.coverPhoto ? apiAssetUrl(profile.coverPhoto) : "";
  const photoUrl = profile.profilePhoto ? apiAssetUrl(profile.profilePhoto) : "";
  const customColors = config.customColors || {};

  const setField = (patch) => onConfigChange({ ...config, ...patch });
  const setCustomColor = (key, val) =>
    setField({ customColors: { ...customColors, [key]: val } });

  function addAction(placement = "main") {
    const next = {
      id: makeBuilderId("act"),
      type: placement === "social" ? "instagram" : "website",
      label: placement === "social" ? "Instagram" : "Website",
      value: "",
      visible: true,
      placement,
    };
    setField({ actions: [...config.actions, next] });
    setEditingActionId(next.id);
  }

  function updateAction(id, patch) {
    setField({
      actions: config.actions.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  }

  async function removeAction(id, label) {
    const ok = await confirmAction({
      title: "Remove this link?",
      message: `"${label || "Action"}" will be removed from your profile draft.`,
      confirmLabel: "Remove",
      tone: "danger",
    });
    if (ok) {
      setField({ actions: config.actions.filter((item) => item.id !== id) });
    }
  }

  const extraByType = Object.fromEntries(
    (Array.isArray(extraBlockDefs) ? extraBlockDefs : []).map((def) => [def.type, def])
  );
  const getBlockDef = (type) => BLOCK_REGISTRY[type] || extraByType[type] || null;

  function addBlockFromPicker(type) {
    const extraDef = extraByType[type];
    const next = extraDef
      ? {
          id: makeBuilderId("blk"),
          type: extraDef.type,
          title: extraDef.title,
          variant: extraDef.variants?.[0]?.id || "card",
          visible: true,
          data: {},
        }
      : createBlock(type);
    setField({ blocks: [...config.blocks, next] });
    setAddModalOpen(false);
    setEditingBlockId(next.id);
  }

  function updateBlock(nextBlock) {
    setField({
      blocks: config.blocks.map((item) =>
        item.id === nextBlock.id ? nextBlock : item
      ),
    });
  }

  async function removeBlock(id, title) {
    const ok = await confirmAction({
      title: "Remove this section?",
      message: `"${title}" will be removed from your profile layout.`,
      confirmLabel: "Remove section",
      tone: "danger",
    });
    if (ok) {
      setField({ blocks: config.blocks.filter((item) => item.id !== id) });
    }
  }

  const mainActions = config.actions.filter((a) => (a.placement || "main") === "main");
  const socialActions = config.actions.filter((a) => a.placement === "social");
  const baseBlockTypes = getPickableBlocksForType(profileType);
  const extraBlockTypes = Object.keys(extraByType);
  const availableBlockTypes = [...extraBlockTypes, ...baseBlockTypes];

  const extraCategoriesMap = new Map();
  extraBlockDefs.forEach((def) => {
    if (def.category && !extraCategoriesMap.has(def.category)) {
      extraCategoriesMap.set(def.category, {
        id: def.category,
        label: def.categoryLabel || def.category,
      });
    }
  });
  const baseCategories = getCategoriesForType(profileType);
  const availableCategories = [
    baseCategories[0],
    ...Array.from(extraCategoriesMap.values()),
    ...baseCategories.slice(1),
  ];

  const pickableBlocks = availableBlockTypes
    .map((type) => getBlockDef(type))
    .filter((def) => def && (addCategory === "all" || def.category === addCategory));

  return (
    <div className="dbp-root">
      {/* Top Mode Switcher: 4 Focused Tabs */}
      <div className="dbp-mode-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={builderTab === "content"}
          className={builderTab === "content" ? "is-active" : ""}
          onClick={() => setBuilderTab("content")}
        >
          <Layers size={15} />
          Content &amp; Sections
        </button>
        <button
          type="button"
          role="tab"
          data-tour="design-tab"
          aria-selected={builderTab === "design"}
          className={builderTab === "design" ? "is-active" : ""}
          onClick={() => setBuilderTab("design")}
        >
          {designLocked ? <Lock size={14} /> : <Palette size={15} />}
          Design &amp; Look
          {designLocked && (
            <span
              style={{
                marginLeft: 4,
                fontSize: 10,
                fontWeight: 700,
                padding: "1px 6px",
                borderRadius: 999,
                background: "#fef3c7",
                color: "#92400e",
              }}
            >
              Locked
            </span>
          )}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={builderTab === "style"}
          className={builderTab === "style" ? "is-active" : ""}
          onClick={() => setBuilderTab("style")}
        >
          {designLocked ? <Lock size={14} /> : <SlidersHorizontal size={15} />}
          Style &amp; Polish
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={builderTab === "extras"}
          className={builderTab === "extras" ? "is-active" : ""}
          onClick={() => setBuilderTab("extras")}
        >
          {designLocked ? <Lock size={14} /> : <Sparkles size={15} />}
          Badges &amp; Extras
        </button>
      </div>

      {builderTab === "content" ? (
        <>
          {/* Quick Templates Strip (hidden when Company Theme Lock is ON) */}
          {!designLocked && (
          <article className="bq-bento dbp-card" data-tour="templates">
            <div className="dbp-tpl-top">
              <span className="dbp-eyebrow">TEMPLATES ({BUILDER_TEMPLATES.length})</span>
              <div className="dbp-swatches" role="radiogroup" aria-label="Color theme">
                {COLOR_PALETTES.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    title={item.name}
                    aria-label={item.name}
                    role="radio"
                    aria-checked={config.paletteId === item.id}
                    className={`dbp-swatch ${config.paletteId === item.id ? "is-active" : ""}`}
                    onClick={() => setField({ paletteId: item.id, customColors: {} })}
                  >
                    <span
                      style={{
                        background: `linear-gradient(135deg, ${item.primary} 50%, #ffffff 50%)`,
                      }}
                    />
                  </button>
                ))}
                <button
                  type="button"
                  className="dbp-more-design"
                  onClick={() => setBuilderTab("design")}
                >
                  More in Design →
                </button>
              </div>
            </div>

            <div className="dbp-tpl-strip">
              {BUILDER_TEMPLATES.map((tpl) => (
                <MiniTemplateCard
                  key={tpl.id}
                  template={tpl}
                  palette={palette}
                  cover={coverUrl}
                  photo={photoUrl}
                  active={config.template === tpl.id}
                  onClick={() => setField({ template: tpl.id })}
                />
              ))}
            </div>

            <div className="dbp-style-row">
              <span className="dbp-style-label">Header style</span>
              <div className="dbp-select-wrap">
                <select
                  value={config.headerStyle}
                  onChange={(e) => setField({ headerStyle: e.target.value })}
                  aria-label="Header style"
                >
                  {HEADER_STYLES.map((style) => (
                    <option key={style.id} value={style.id}>
                      {style.name} — {style.hint}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </div>
            </div>

            <div className="dbp-style-row" style={{ marginTop: 10 }}>
              <span className="dbp-style-label">Language switcher</span>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={config.uiLanguageToggle === true}
                  onChange={(e) => setField({ uiLanguageToggle: e.target.checked })}
                />
                Show EN / हि / म / गु / த toggle
              </label>
            </div>

            {config.uiLanguageToggle && (
              <div className="dbp-style-row" style={{ marginTop: 8 }}>
                <span className="dbp-style-label">Default language</span>
                <div className="dbp-select-wrap">
                  <select
                    value={config.defaultUiLanguage || "en"}
                    onChange={(e) => setField({ defaultUiLanguage: e.target.value })}
                    aria-label="Default profile language"
                  >
                    {PROFILE_UI_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </div>
              </div>
            )}
          </article>
          )}

          {/* Header Cover Toolbar */}
          <article className="bq-bento dbp-card" data-tour="header">
            <div className="dbp-section-head">
              <h3>
                Header cover
                <span className="dbp-count-pill">{profile.coverPhoto ? "Set" : "Theme"}</span>
              </h3>
            </div>
            <div className="dbp-cover-box">
              {coverUrl && config.showCover !== false ? (
                <img src={coverUrl} alt="Cover" className="dbp-cover-img" />
              ) : (
                <div
                  className="dbp-cover-empty"
                  style={{
                    background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.accent} 100%)`,
                  }}
                >
                  <ImageIcon size={22} />
                  <span>{config.showCover === false ? "Cover hidden" : "Using theme gradient"}</span>
                </div>
              )}

              <div className="dbp-cover-toolbar">
                <MediaPicker
                  value={profile.coverPhoto}
                  category="cover"
                  compact
                  label={uploading ? "Uploading…" : "Change"}
                  onApply={(selection) => onApplyMedia("coverPhoto", selection)}
                  disabled={uploading}
                  supportingText=""
                />
                <button
                  type="button"
                  className="dbp-cover-icon-btn"
                  title={config.showCover !== false ? "Hide cover" : "Show cover"}
                  onClick={() => setField({ showCover: config.showCover === false })}
                >
                  {config.showCover !== false ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
                {profile.coverPhoto && (
                  <button
                    type="button"
                    className="dbp-cover-icon-btn is-danger"
                    title="Remove cover"
                    onClick={async () => {
                      const ok = await confirmAction({
                        title: "Remove cover photo?",
                        message: "The cover banner will revert to your theme gradient.",
                        confirmLabel: "Remove cover",
                        tone: "danger",
                      });
                      if (ok) onProfileChange("coverPhoto", "");
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          </article>

          {/* Links & Socials */}
          <article className="bq-bento dbp-card" data-tour="links-card">
            <div className="dbp-section-head">
              <h3>
                Links &amp; Socials
                <span className="dbp-count-pill">{config.actions.length}</span>
              </h3>
              <button type="button" className="dbp-add-inline" onClick={() => addAction("main")}>
                <Plus size={14} /> Add link
              </button>
            </div>

            <ActionGroup
              title="MAIN LINKS"
              subtitle="shown big on your card"
              items={mainActions}
              allActions={config.actions}
              layoutValue={config.mainLinksLayout}
              layoutOptions={MAIN_LINKS_LAYOUTS}
              onLayoutChange={(next) => setField({ mainLinksLayout: next })}
              editingActionId={editingActionId}
              setEditingActionId={setEditingActionId}
              onUpdateAction={updateAction}
              onRemoveAction={removeAction}
              onReorder={(from, to) => setField({ actions: moveItem(config.actions, from, to) })}
              markFirstTour
            />

            <ActionGroup
              title="SOCIAL"
              subtitle="small icon row"
              items={socialActions}
              allActions={config.actions}
              layoutValue={config.socialLayout}
              layoutOptions={SOCIAL_LAYOUTS}
              onLayoutChange={(next) => setField({ socialLayout: next })}
              editingActionId={editingActionId}
              setEditingActionId={setEditingActionId}
              onUpdateAction={updateAction}
              onRemoveAction={removeAction}
              onReorder={(from, to) => setField({ actions: moveItem(config.actions, from, to) })}
              markFirstTour
            />

            <button type="button" className="dbp-dashed-add" data-tour="add-field" onClick={() => addAction("main")}>
              <span className="dbp-dashed-plus">
                <Plus size={17} strokeWidth={2.5} />
              </span>
              <div>
                <strong>Add a link</strong>
                <small>Links, socials or contact channels</small>
              </div>
            </button>
          </article>

          {/* Body Sections */}
          <article className="bq-bento dbp-card" data-tour="body-sections">
            <div className="dbp-section-head">
              <h3>
                Body Sections
                <span className="dbp-count-pill">{config.blocks.length}</span>
              </h3>
              <span className="dbp-head-hint">Drag to reorder · Button opens popup</span>
            </div>

            <div className="dbp-rows">
              {config.blocks.map((block, index) => {
                const def = getBlockDef(block.type);
                if (!def) return null;
                const isOpen = editingBlockId === block.id;
                return (
                  <div
                    key={block.id}
                    className={`dbp-item-wrap ${block.visible === false ? "is-muted" : ""}`}
                    draggable
                    onDragStart={() => setDragBlockIdx(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragBlockIdx !== null && dragBlockIdx !== index) {
                        setField({ blocks: moveItem(config.blocks, dragBlockIdx, index) });
                      }
                      setDragBlockIdx(null);
                    }}
                    onDragEnd={() => setDragBlockIdx(null)}
                  >
                    <div className="dbp-body-card-head">
                      <span className="dbp-drag" title="Drag to reorder">
                        <GripVertical size={15} />
                      </span>
                      <span
                        className="dbp-block-badge"
                        style={{ background: def.tint, color: def.color }}
                      >
                        <BlockTypeIcon type={block.type} size={16} />
                      </span>

                      <div className="dbp-body-meta">
                        <strong>{block.title || def.title}</strong>
                        <small>
                          {def.subtitle} · {getBlockItemCount(block, extraByType)}
                        </small>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={block.visible !== false}
                        className={`dbp-toggle ${block.visible !== false ? "is-on" : ""}`}
                        onClick={() => updateBlock({ ...block, visible: block.visible === false })}
                        title={block.visible !== false ? "Hide section" : "Show section"}
                      >
                        {block.visible !== false ? <Eye size={12} /> : <EyeOff size={12} />}
                      </button>

                      <button
                        type="button"
                        className={`dbp-icon-btn ${isOpen ? "is-active" : ""}`}
                        onClick={() => setEditingBlockId(isOpen ? null : block.id)}
                        aria-label="Edit section"
                      >
                        <Pencil size={14} />
                      </button>

                      <button
                        type="button"
                        className="dbp-icon-btn is-danger"
                        onClick={() => removeBlock(block.id, block.title || def.title)}
                        aria-label="Delete section"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="dbp-body-variants-bar">
                      <span className="dbp-variants-label">Display as:</span>
                      <div className="dbp-variants">
                        {getBlockVariants(def).map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            className={block.variant === v.id ? "is-on" : ""}
                            onClick={() => updateBlock({ ...block, variant: v.id })}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {isOpen && (
                      <div className="dbp-item-editor">
                        <label className="dbp-field">
                          <span>Section heading</span>
                          <input
                            type="text"
                            value={block.title || ""}
                            onChange={(e) => updateBlock({ ...block, title: e.target.value })}
                          />
                        </label>
                        <BlockDataEditor
                          block={block}
                          onChange={updateBlock}
                          onApplyMedia={onApplyMedia}
                          uploading={uploading}
                          extraDef={extraByType[block.type] || null}
                          profileType={profileType}
                          profileName={profile.displayName || ""}
                          profileProfession={profile.niche || profile.headline || ""}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="dbp-dashed-add"
              data-tour="add-body-field"
              onClick={() => {
                setAddCategory("all");
                setAddModalOpen(true);
              }}
            >
              <span className="dbp-dashed-plus">
                <Plus size={17} strokeWidth={2.5} />
              </span>
              <div>
                <strong>Add a field</strong>
                <small>{addFieldHint}</small>
              </div>
            </button>
          </article>
        </>
      ) : designLocked ? (
        <article className="bq-bento dbp-card" style={{ textAlign: "center", padding: "36px 24px" }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: "#fef3c7",
              color: "#92400e",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 12px",
            }}
          >
            <Lock size={24} />
          </div>
          <h3 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 800, color: "#1e1d1a" }}>
            Design locked by your company
          </h3>
          <p style={{ margin: "0 auto 16px", maxWidth: 380, fontSize: 13, color: "#6f6a5f", lineHeight: 1.5 }}>
            Your business owner enabled <strong>Theme Lock</strong> so every team card shares the same approved template, colors, fonts, and cover. You can update your personal name, designation, photo, phone, bio, and links inside <strong>Content &amp; Sections</strong>.
          </p>
          <button
            type="button"
            onClick={() => setBuilderTab("content")}
            style={{
              border: 0,
              cursor: "pointer",
              borderRadius: 12,
              padding: "9px 18px",
              fontSize: 13,
              fontWeight: 700,
              background: "linear-gradient(180deg, #fde047 0%, #eab308 100%)",
              color: "#1e1d1a",
            }}
          >
            Back to Content &amp; Sections
          </button>
        </article>
      ) : builderTab === "design" ? (
        /* ---------- TAB 2: DESIGN & LOOK ---------- */
        <>
          {/* All Templates */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>Templates ({BUILDER_TEMPLATES.length})</h3>
            </div>
            <div className="dbp-tpl-strip">
              {BUILDER_TEMPLATES.map((tpl) => (
                <MiniTemplateCard
                  key={tpl.id}
                  template={tpl}
                  palette={palette}
                  cover={coverUrl}
                  photo={photoUrl}
                  active={config.template === tpl.id}
                  onClick={() => setField({ template: tpl.id })}
                />
              ))}
            </div>
          </article>

          {/* One-Click Vibe Presets */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>One-click vibe presets</h3>
              <p>Transform template, colors, fonts, avatar &amp; wallpaper in one tap.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
              {VIBE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setField(preset.patch)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 6,
                    padding: 10,
                    borderRadius: 14,
                    border: "1px solid #e3dac6",
                    background: "#fffdf8",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span style={{ display: "inline-flex", gap: 4 }}>
                    {preset.swatch.map((hex) => (
                      <span
                        key={hex}
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 999,
                          background: hex,
                          border: "1px solid rgba(0,0,0,0.12)",
                        }}
                      />
                    ))}
                  </span>
                  <strong style={{ fontSize: 12.5, color: "#1e1d1a" }}>{preset.name}</strong>
                  <small style={{ fontSize: 11, color: "#6f6a5f" }}>{preset.hint}</small>
                </button>
              ))}
            </div>
          </article>

          {/* Light / Dark Mode */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>Mode</h3>
            </div>
            <div className="dbp-mode-switch">
              <button
                type="button"
                className={config.mode !== "dark" ? "is-on" : ""}
                onClick={() => setField({ mode: "light" })}
              >
                <Sun size={15} /> Light
              </button>
              <button
                type="button"
                className={config.mode === "dark" ? "is-on" : ""}
                onClick={() => setField({ mode: "dark" })}
              >
                <Moon size={15} /> Dark
              </button>
            </div>
            <p className="dbp-helper-text">
              Switches the whole palette — page, cards and text together.
            </p>
          </article>

          {/* Grouped Colors + Custom Colors */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>
                <Palette size={17} /> Colors ({COLOR_PALETTES.length})
              </h3>
            </div>
            <div className="dbp-palette-groups">
              {PALETTE_GROUPS.map((group) => {
                const items = COLOR_PALETTES.filter((p) => p.group === group.id);
                return (
                  <div key={group.id} className="dbp-palette-row">
                    <span className="dbp-group-badge">
                      {group.label} <b>{items.length}</b>
                    </span>
                    <div className="dbp-palette-grid">
                      {items.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className={`dbp-color-tile ${config.paletteId === p.id ? "is-active" : ""}`}
                          onClick={() => setField({ paletteId: p.id, customColors: {} })}
                        >
                          <span className="dbp-color-preview">
                            <i style={{ background: p.tint }} />
                            <i style={{ background: p.bg }} />
                            <i style={{ background: p.primary }} />
                            <i style={{ background: p.accent }} />
                          </span>
                          <small>{p.name}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="dbp-custom-colors">
              <div className="dbp-custom-colors-head">
                <strong>Custom colors</strong>
                {Object.keys(customColors).length > 0 && (
                  <button
                    type="button"
                    onClick={() => setField({ customColors: {} })}
                  >
                    Reset custom
                  </button>
                )}
              </div>
              <div className="dbp-picker-row">
                {[
                  ["primary", "Primary", palette.primary],
                  ["accent", "Accent", palette.accent],
                  ["background", "Background", palette.bg],
                  ["text", "Body text", "#1e1d1a"],
                ].map(([key, label, fallback]) => (
                  <label key={key} className="dbp-picker-tile">
                    <input
                      type="color"
                      value={customColors[key] || fallback}
                      onChange={(e) => setCustomColor(key, e.target.value)}
                    />
                    <small>{label}</small>
                  </label>
                ))}
              </div>
            </div>
          </article>

          {/* Font Pairings */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>
                <Type size={17} /> Fonts ({FONT_PAIRINGS.length})
              </h3>
            </div>
            <div className="dbp-font-grid">
              {FONT_PAIRINGS.map((font) => (
                <button
                  key={font.id}
                  type="button"
                  className={`dbp-font-card ${config.fontPairing === font.id ? "is-active" : ""}`}
                  onClick={() => setField({ fontPairing: font.id })}
                >
                  <strong>{font.name}</strong>
                  <div className="dbp-font-sample">
                    <span style={{ fontFamily: font.heading }}>Ag</span>
                    <small>{font.subtitle}</small>
                  </div>
                </button>
              ))}
            </div>
          </article>
        </>
      ) : builderTab === "style" ? (
        /* ---------- TAB 3: STYLE & POLISH ---------- */
        <>
          {/* CTA Positions (Save & Share/WhatsApp) */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>CTA position (Save &amp; Share)</h3>
            </div>
            <div className="dbp-cta-grid">
              {CTA_POSITIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`dbp-cta-card ${config.ctaPosition === opt.id ? "is-active" : ""}`}
                  onClick={() => setField({ ctaPosition: opt.id })}
                >
                  <CtaWireframe id={opt.id} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
            <p className="dbp-helper-text">
              Overlay positions (top / floating / FAB) pin Save &amp; Share directly over your profile.
            </p>
          </article>

          {/* Corners & Cover Tint */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>Corners &amp; Cover tint</h3>
            </div>

            <div className="dbp-design-block">
              <span className="dbp-style-label">Corners</span>
              <div className="dbp-seg-bar">
                {CORNER_STYLES.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={config.corners === opt.id ? "is-on" : ""}
                    onClick={() => setField({ corners: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="dbp-slider-block">
              <div className="dbp-slider-head">
                <span className="dbp-style-label">Cover photo tint</span>
                <b>{Number(config.coverTint ?? 0.3).toFixed(2)}</b>
              </div>
              <small>Darkens the cover photo so text stays readable.</small>
              <input
                type="range"
                min={0}
                max={0.75}
                step={0.05}
                value={config.coverTint ?? 0.3}
                onChange={(e) => setField({ coverTint: Number(e.target.value) })}
              />
            </label>
          </article>

          {/* Avatar & Cover Styling */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>Avatar &amp; Cover</h3>
              <p>Shape, ring, pattern and height for your hero frame.</p>
            </div>

            <div className="dbp-style-row">
              <span className="dbp-style-label">Avatar shape</span>
              <div className="dbp-seg-bar">
                {AVATAR_SHAPES.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={(config.avatarShape || "circle") === opt.id ? "is-on" : ""}
                    onClick={() => setField({ avatarShape: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dbp-style-row">
              <span className="dbp-style-label">Avatar ring</span>
              <div className="dbp-seg-bar">
                {AVATAR_RINGS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={(config.avatarRing || "solid") === opt.id ? "is-on" : ""}
                    onClick={() => setField({ avatarRing: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dbp-style-row">
              <span className="dbp-style-label">Cover pattern</span>
              <div className="dbp-seg-bar">
                {COVER_PATTERNS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={(config.coverPattern || "none") === opt.id ? "is-on" : ""}
                    onClick={() => setField({ coverPattern: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dbp-style-row">
              <span className="dbp-style-label">Cover height</span>
              <div className="dbp-seg-bar">
                {COVER_HEIGHTS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={(config.coverHeight || "balanced") === opt.id ? "is-on" : ""}
                    onClick={() => setField({ coverHeight: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </article>

          {/* Surfaces, Buttons & Layout */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>Surfaces &amp; Layout</h3>
              <p>Control card texture, button shape, wallpaper, layout &amp; social icons.</p>
            </div>

            <div className="dbp-style-row">
              <span className="dbp-style-label">Card surface</span>
              <div className="dbp-seg-bar" style={{ flexWrap: "wrap" }}>
                {CARD_SURFACES.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={(config.cardSurface || "default") === opt.id ? "is-on" : ""}
                    onClick={() => setField({ cardSurface: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dbp-style-row">
              <span className="dbp-style-label">Button style</span>
              <div className="dbp-seg-bar">
                {BUTTON_STYLES.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={(config.buttonStyle || "filled") === opt.id ? "is-on" : ""}
                    onClick={() => setField({ buttonStyle: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dbp-style-row">
              <span className="dbp-style-label">Wallpaper</span>
              <div className="dbp-seg-bar" style={{ flexWrap: "wrap" }}>
                {WALLPAPER_MODES.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={(config.wallpaperMode || "none") === opt.id ? "is-on" : ""}
                    onClick={() => setField({ wallpaperMode: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dbp-style-row">
              <span className="dbp-style-label">Page layout</span>
              <div className="dbp-seg-bar">
                {PAGE_LAYOUT_MODES.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={(config.layoutMode || "stack") === opt.id ? "is-on" : ""}
                    onClick={() => setField({ layoutMode: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dbp-style-row">
              <span className="dbp-style-label">Social icons</span>
              <div className="dbp-seg-bar" style={{ flexWrap: "wrap" }}>
                {SOCIAL_ICON_STYLES.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={(config.socialIconStyle || "brand") === opt.id ? "is-on" : ""}
                    onClick={() => setField({ socialIconStyle: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </article>
        </>
      ) : (
        /* ---------- TAB 4: BADGES & EXTRAS ---------- */
        <>
          {/* Identity Badges & Interactive Toggles */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>Badges &amp; Quick Controls</h3>
              <p>Add role pills, live status, verified tick &amp; handy visitor actions.</p>
            </div>

            <div className="dbp-field-grid">
              <label className="dbp-field">
                <span>Company / role pill (optional)</span>
                <input
                  type="text"
                  placeholder="e.g. Founder @ Blinq"
                  value={config.companyBadge || ""}
                  onChange={(e) => setField({ companyBadge: e.target.value })}
                />
              </label>
              <label className="dbp-field">
                <span>Live status dot (optional)</span>
                <input
                  type="text"
                  placeholder="e.g. Open now · Closes 8 PM"
                  value={config.statusBadgeText || ""}
                  onChange={(e) => setField({ statusBadgeText: e.target.value })}
                />
              </label>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 12 }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={config.showVerified === true}
                  onChange={(e) => setField({ showVerified: e.target.checked })}
                />
                Verified tick badge
              </label>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={config.stickyQuickBar === true}
                  onChange={(e) => setField({ stickyQuickBar: e.target.checked })}
                />
                Sticky quick-action bar
              </label>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={config.showDesktopQr !== false}
                  onChange={(e) => setField({ showDesktopQr: e.target.checked })}
                />
                Desktop QR side card
              </label>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={config.showExchangeButton !== false}
                  onChange={(e) => setField({ showExchangeButton: e.target.checked })}
                />
                Exchange Contact button
              </label>
            </div>
          </article>

          {/* Announcement Ribbon */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>Announcement Ribbon</h3>
              <p>Highlight a promo, launch or important notice at the top of your card.</p>
            </div>
            <div className="dbp-field-grid">
              <label className="dbp-field">
                <span>Top announcement ribbon</span>
                <input
                  type="text"
                  placeholder="e.g. Festive 20% OFF this week"
                  value={config.announcementText || ""}
                  onChange={(e) => setField({ announcementText: e.target.value })}
                />
              </label>
              <label className="dbp-field">
                <span>Ribbon link (optional)</span>
                <input
                  type="url"
                  placeholder="https://..."
                  value={config.announcementUrl || ""}
                  onChange={(e) => setField({ announcementUrl: e.target.value })}
                />
              </label>
            </div>
          </article>

          {/* Google Rating & Trust Stats */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>Trust &amp; Google Rating</h3>
              <p>Show social proof with your Google stars and up to 3 key counters.</p>
            </div>

            <div className="dbp-field-grid">
              <label className="dbp-field">
                <span>Google rating (e.g. 4.9)</span>
                <input
                  type="text"
                  placeholder="4.9"
                  value={config.googleRating || ""}
                  onChange={(e) => setField({ googleRating: e.target.value })}
                />
              </label>
              <label className="dbp-field">
                <span>Review count (e.g. 240)</span>
                <input
                  type="text"
                  placeholder="240"
                  value={config.googleReviewCount || ""}
                  onChange={(e) => setField({ googleReviewCount: e.target.value })}
                />
              </label>
              <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
                <span>Google review link (optional)</span>
                <input
                  type="url"
                  placeholder="https://g.page/r/..."
                  value={config.googleReviewUrl || ""}
                  onChange={(e) => setField({ googleReviewUrl: e.target.value })}
                />
              </label>
            </div>

            <div style={{ marginTop: 12 }}>
              <span className="dbp-style-label" style={{ display: "block", marginBottom: 6 }}>
                Trust stats row (up to 3)
              </span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                {[0, 1, 2].map((idx) => {
                  const current = Array.isArray(config.trustStats) ? config.trustStats : [];
                  const stat = current[idx] || { value: "", label: "" };
                  const updateStat = (patch) => {
                    const next = [0, 1, 2].map((i) =>
                      i === idx ? { ...(current[i] || { value: "", label: "" }), ...patch } : current[i] || { value: "", label: "" }
                    );
                    setField({ trustStats: next });
                  };
                  return (
                    <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <input
                        type="text"
                        placeholder={idx === 0 ? "10+" : idx === 1 ? "500+" : "4.9★"}
                        value={stat.value || ""}
                        onChange={(e) => updateStat({ value: e.target.value })}
                        style={{ padding: "6px 8px", borderRadius: 8, border: "1px solid #e3dac6", fontSize: 12 }}
                      />
                      <input
                        type="text"
                        placeholder={idx === 0 ? "Years" : idx === 1 ? "Clients" : "Rating"}
                        value={stat.label || ""}
                        onChange={(e) => updateStat({ label: e.target.value })}
                        style={{ padding: "5px 8px", borderRadius: 8, border: "1px solid #e3dac6", fontSize: 11 }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </article>

          {/* Voice Intro Greeting */}
          <article className="bq-bento dbp-card">
            <div className="dbp-section-head">
              <h3>Voice Intro Greeting</h3>
              <p>Let visitors tap a pill to hear a short audio welcome from you.</p>
            </div>
            <div className="dbp-field-grid">
              <label className="dbp-field">
                <span>Voice intro audio URL (MP3/M4A)</span>
                <input
                  type="url"
                  placeholder="https://.../intro.mp3"
                  value={config.voiceGreetingUrl || ""}
                  onChange={(e) => setField({ voiceGreetingUrl: e.target.value })}
                />
              </label>
              <label className="dbp-field">
                <span>Button label</span>
                <input
                  type="text"
                  placeholder="Play intro · 10s"
                  value={config.voiceGreetingLabel || ""}
                  onChange={(e) => setField({ voiceGreetingLabel: e.target.value })}
                />
              </label>
            </div>
          </article>
        </>
      )}

      {/* Sticky Blinq Gold Save Bar */}
      {dirtyCount > 0 && (
        <div className="dbp-savebar" data-tour="save-bar" role="status">
          <div className="dbp-savebar-left">
            <span className="dbp-savebar-dot" />
            <strong>Unsaved changes</strong>
            <small>{dirtyCount}</small>
          </div>
          <div className="dbp-savebar-actions">
            <button
              type="button"
              className="dbp-savebar-reset"
              onClick={onReset}
              disabled={saving}
            >
              <RotateCcw size={14} /> Reset
            </button>
            <button
              type="button"
              className="dbp-savebar-save"
              onClick={onSave}
              disabled={saving || uploading || !canSave}
            >
              {saving ? (
                <Loader variant="button" label="Saving…" />
              ) : (
                <>
                  <Check size={15} strokeWidth={2.5} /> Save changes
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* "Add section to Body" Modal — ONLY Existing Creator Sections */}
      {addModalOpen &&
        createPortal(
          <div
            className="dbp-modal-backdrop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setAddModalOpen(false);
            }}
          >
            <section
              className="dbp-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dbp-add-title"
            >
              <header className="dbp-modal-head">
                <div>
                  <h2 id="dbp-add-title">Add section to Body</h2>
                  <p>Choose a section to add to your profile</p>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setAddModalOpen(false)}
                >
                  <X size={20} />
                </button>
              </header>

              <div className="dbp-cat-tabs">
                {availableCategories.map((cat) => {
                  const count =
                    cat.id === "all"
                      ? availableBlockTypes.length
                      : availableBlockTypes.filter(
                          (type) => getBlockDef(type)?.category === cat.id
                        ).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={addCategory === cat.id ? "is-active" : ""}
                      onClick={() => setAddCategory(cat.id)}
                    >
                      {cat.label} <span>{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="dbp-tile-grid">
                {pickableBlocks.map((def) => (
                  <button
                    key={def.type}
                    type="button"
                    className="dbp-tile"
                    onClick={() => addBlockFromPicker(def.type)}
                  >
                    <span
                      className="dbp-tile-icon"
                      style={{ background: def.tint, color: def.color }}
                    >
                      <BlockTypeIcon type={def.type} size={22} />
                    </span>
                    <strong>{def.title}</strong>
                    <small>{def.subtitle}</small>
                  </button>
                ))}
              </div>
            </section>
          </div>,
          document.body
        )}
    </div>
  );
}
