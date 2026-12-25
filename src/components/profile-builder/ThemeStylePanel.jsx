import { useState } from "react";
import {
  Check,
  ChevronDown,
  Layers,
  Moon,
  Palette,
  RotateCcw,
  Sun,
  Type,
} from "lucide-react";
import {
  BUILDER_TEMPLATES,
  COLOR_PALETTES,
  CORNER_STYLES,
  CTA_POSITIONS,
  FONT_PAIRINGS,
  HEADER_STYLES,
  PALETTE_GROUPS,
  getPaletteById,
} from "./builderSchema.js";
import "./DynamicBuilderPanel.css";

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

function MiniTplCard({ template, palette, cover, photo, active, onClick }) {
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
        <div className="dbp-tpl-banner">{cover && <img src={cover} alt="Template cover preview" />}</div>
        {template.id === "curtain-call" && (
          <>
            <span className="dbp-mini-curtain is-l" />
            <span className="dbp-mini-curtain is-r" />
          </>
        )}
        <div className="dbp-tpl-avatar">{photo ? <img src={photo} alt="Template avatar preview" /> : <span />}</div>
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

/**
 * Reusable Dynamic Template & Style Panel for Social Media & Safety Tag dashboards.
 * Shares ALL 31 templates, 29 palettes + custom colors, Light/Dark mode, 18 fonts,
 * corners, header styles, and 10 CTA positions in Blinq's Butter-Gold + Warm Cream theme.
 */
export default function ThemeStylePanel({
  config,
  onConfigChange,
  photoUrl = "",
  coverUrl = "",
  showCtaPositions = true,
  allowDefaultReset = false,
  defaultLabel = "Use default safety glass template",
  isUsingDefault = false,
  onUseDefault,
  title = "Templates & Design",
}) {
  const [tab, setTab] = useState("templates");
  const safeConfig = config || {
    template: "classic",
    headerStyle: "curtain",
    paletteId: "espresso",
    mode: "light",
    customColors: {},
    fontPairing: "jakarta",
    corners: "rounded",
    coverTint: 0.3,
    ctaPosition: "side-by-side",
  };
  const palette = getPaletteById(safeConfig.paletteId);
  const customColors = safeConfig.customColors || {};

  const setField = (patch) => {
    onConfigChange?.({
      ...safeConfig,
      ...patch,
    });
  };

  const setCustomColor = (key, val) => {
    setField({ customColors: { ...customColors, [key]: val } });
  };

  return (
    <div className="dbp-root">
      <div className="dbp-mode-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "templates"}
          className={tab === "templates" ? "is-active" : ""}
          onClick={() => setTab("templates")}
        >
          <Layers size={15} />
          Templates ({BUILDER_TEMPLATES.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "design"}
          className={tab === "design" ? "is-active" : ""}
          onClick={() => setTab("design")}
        >
          <Palette size={15} />
          Colors &amp; Fonts
        </button>
      </div>

      {tab === "templates" ? (
        <article className="bq-bento dbp-card">
          <div className="dbp-tpl-top">
            <span className="dbp-eyebrow">{title}</span>
            <div className="flex flex-wrap items-center gap-2">
              {allowDefaultReset && !isUsingDefault && (
                <button
                  type="button"
                  className="dbp-more-design"
                  onClick={onUseDefault}
                >
                  <RotateCcw size={12} style={{ display: "inline", marginRight: 4 }} />
                  {defaultLabel}
                </button>
              )}
              <button
                type="button"
                className="dbp-more-design"
                onClick={() => setTab("design")}
              >
                More colors →
              </button>
            </div>
          </div>

          <div className="dbp-tpl-strip">
            {BUILDER_TEMPLATES.map((tpl) => (
              <MiniTplCard
                key={tpl.id}
                template={tpl}
                palette={palette}
                cover={coverUrl}
                photo={photoUrl}
                active={!isUsingDefault && safeConfig.template === tpl.id}
                onClick={() => setField({ template: tpl.id })}
              />
            ))}
          </div>

          <div className="dbp-style-row">
            <span className="dbp-style-label">Header style</span>
            <div className="dbp-select-wrap">
              <select
                value={safeConfig.headerStyle || "curtain"}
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

          <div className="dbp-mode-switch" style={{ marginTop: 6 }}>
            <button
              type="button"
              className={safeConfig.mode !== "dark" ? "is-on" : ""}
              onClick={() => setField({ mode: "light" })}
            >
              <Sun size={15} /> Light
            </button>
            <button
              type="button"
              className={safeConfig.mode === "dark" ? "is-on" : ""}
              onClick={() => setField({ mode: "dark" })}
            >
              <Moon size={15} /> Dark
            </button>
          </div>
        </article>
      ) : (
        <>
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
                          className={`dbp-color-tile ${safeConfig.paletteId === p.id ? "is-active" : ""}`}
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
                  <button type="button" onClick={() => setField({ customColors: {} })}>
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
                  className={`dbp-font-card ${safeConfig.fontPairing === font.id ? "is-active" : ""}`}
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

          {showCtaPositions && (
            <article className="bq-bento dbp-card">
              <div className="dbp-section-head">
                <h3>CTA position (Save &amp; Share)</h3>
              </div>
              <div className="dbp-cta-grid">
                {CTA_POSITIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`dbp-cta-card ${safeConfig.ctaPosition === opt.id ? "is-active" : ""}`}
                    onClick={() => setField({ ctaPosition: opt.id })}
                  >
                    <CtaWireframe id={opt.id} />
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </article>
          )}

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
                    className={safeConfig.corners === opt.id ? "is-on" : ""}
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
                <b>{Number(safeConfig.coverTint ?? 0.3).toFixed(2)}</b>
              </div>
              <input
                type="range"
                min={0}
                max={0.75}
                step={0.05}
                value={safeConfig.coverTint ?? 0.3}
                onChange={(e) => setField({ coverTint: Number(e.target.value) })}
              />
            </label>
          </article>
        </>
      )}
    </div>
  );
}
