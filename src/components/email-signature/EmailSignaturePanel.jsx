import { useMemo, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  HelpCircle,
  Mail,
  Palette,
  RotateCcw,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import { PageHeader, SecondaryButton } from "../dashboard-shell/index.js";
import {
  DEFAULT_SIGNATURE_CONFIG,
  SIGNATURE_FONTS,
  SIGNATURE_TEMPLATES,
  SIGNATURE_THEMES,
  buildThemePalette,
  generateSignatureHtml,
  signatureToPlainText,
} from "./signatureTemplates.js";

function ToggleRow({ label, hint, checked, onChange, disabled = false }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0 leading-tight">
        <span className="block text-[12.5px] font-bold text-[#1e1d1a]">{label}</span>
        <span
          className={`mt-0.5 block truncate text-[11px] ${
            hint ? "text-[#7a7364]" : "italic text-[#a8a090]"
          }`}
        >
          {hint || "— not set on profile —"}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-[22px] w-10 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition disabled:opacity-45 ${
          checked ? "bg-[#eab308]" : "bg-[#d6ceb9]"
        }`}
      >
        <span
          className={`h-[18px] w-[18px] rounded-full bg-white shadow-xs transition-transform ${
            checked ? "translate-x-[18px]" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

const INSTALL_GUIDES = [
  {
    id: "gmail",
    label: "Gmail",
    steps: [
      "Click the Copy button on your favorite signature card.",
      "Open Gmail → Settings (gear icon) → See all settings.",
      "Scroll to Signature → click + Create new and name it.",
      "Press Ctrl + V (Cmd + V on Mac) inside the signature editor box.",
      "Select it under Signature defaults → click Save Changes.",
    ],
  },
  {
    id: "outlook",
    label: "Outlook",
    steps: [
      "Click Copy on your preferred template card.",
      "Open Outlook → Settings → Account → Signatures.",
      "Click + New signature and give it a name.",
      "Paste using Ctrl + V (Cmd + V on Mac) into the editor.",
      "Set as default for new emails & replies → Save.",
    ],
  },
  {
    id: "apple",
    label: "Apple Mail",
    steps: [
      "Click Copy on your chosen template.",
      "Open Mail → Settings → Signatures → click + to add one.",
      "Uncheck 'Always match my default message font'.",
      "Paste with Cmd + V and close Settings to save.",
    ],
  },
  {
    id: "zoho",
    label: "Zoho Mail",
    steps: [
      "Click HTML to copy raw markup (or Copy for visual paste).",
      "Open Zoho Mail → Settings → Signatures → + New Signature.",
      "Paste into the editor (switch to HTML mode if pasting raw code).",
      "Save and associate it with your sending address.",
    ],
  },
];

export default function EmailSignaturePanel({
  data = {},
  breadcrumbs = ["Workspace", "Email Signature"],
}) {
  const [config, setConfig] = useState(() => ({
    ...DEFAULT_SIGNATURE_CONFIG,
    showAddress: Boolean(data.address),
    showQr: Boolean(data.qrCodeImage),
    showCover: Boolean(data.coverUrl),
    showLogo: Boolean(data.logoUrl || data.company),
    taglineText: data.tagline || DEFAULT_SIGNATURE_CONFIG.taglineText,
  }));
  const [copiedState, setCopiedState] = useState({ id: "", type: "" });
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideClient, setGuideClient] = useState("gmail");

  const setField = (patch) => setConfig((prev) => ({ ...prev, ...patch }));

  const activeTheme = useMemo(
    () => buildThemePalette(config.themeId, config.customColor),
    [config.themeId, config.customColor]
  );

  const renderedTemplates = useMemo(
    () =>
      SIGNATURE_TEMPLATES.map((tpl, idx) => ({
        ...tpl,
        number: idx + 1,
        html: generateSignatureHtml(tpl.id, data, config),
      })),
    [data, config]
  );

  const plainText = useMemo(
    () => signatureToPlainText(data, config),
    [data, config]
  );

  const copyRichSignature = async (tpl) => {
    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        const htmlBlob = new Blob([tpl.html], { type: "text/html" });
        const textBlob = new Blob([plainText], { type: "text/plain" });
        await navigator.clipboard.write([
          new ClipboardItem({ "text/html": htmlBlob, "text/plain": textBlob }),
        ]);
      } else {
        const temp = document.createElement("div");
        temp.innerHTML = tpl.html;
        temp.style.position = "fixed";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        const range = document.createRange();
        range.selectNodeContents(temp);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
        document.execCommand("copy");
        sel?.removeAllRanges();
        document.body.removeChild(temp);
      }
      setCopiedState({ id: tpl.id, type: "rich" });
      notifySuccess(`"${tpl.name}" copied — paste straight into Gmail or Outlook!`);
      window.setTimeout(() => setCopiedState({ id: "", type: "" }), 2400);
    } catch {
      notifyError("Could not copy signature. Try the HTML button instead.");
    }
  };

  const copyRawHtml = async (tpl) => {
    try {
      await navigator.clipboard.writeText(tpl.html);
      setCopiedState({ id: tpl.id, type: "html" });
      notifySuccess(`"${tpl.name}" HTML code copied.`);
      window.setTimeout(() => setCopiedState({ id: "", type: "" }), 2400);
    } catch {
      notifyError("Could not copy HTML.");
    }
  };

  const activeGuide =
    INSTALL_GUIDES.find((g) => g.id === guideClient) || INSTALL_GUIDES[0];

  const socialCount = Array.isArray(data.socials)
    ? data.socials.filter((s) => s?.url).length
    : 0;

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={breadcrumbs}
        title="Email Signature."
        subtitle="8 executive designs synced from your profile — switch full theme colors, toggle logo/cover/QR, and Copy into any mail app."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SecondaryButton
              onClick={() =>
                setConfig({
                  ...DEFAULT_SIGNATURE_CONFIG,
                  showAddress: Boolean(data.address),
                  showQr: Boolean(data.qrCodeImage),
                  showCover: Boolean(data.coverUrl),
                  showLogo: Boolean(data.logoUrl || data.company),
                  taglineText: data.tagline || DEFAULT_SIGNATURE_CONFIG.taglineText,
                })
              }
            >
              <RotateCcw size={14} /> Reset
            </SecondaryButton>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[13px] border-0 bg-gradient-to-b from-[#fde047] to-[#eab308] px-4 py-2 text-[13px] font-bold text-[#1e1d1a] shadow-[0_8px_18px_-8px_rgba(234,179,8,0.65)] transition hover:brightness-[1.03]"
            >
              <HelpCircle size={15} /> How to install
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        {/* LEFT RAIL: Full Theme & Toggles */}
        <aside className="flex flex-col gap-4 xl:sticky xl:top-[96px] xl:col-span-4">
          {/* Full Signature Theme Picker */}
          <article className="bq-bento flex flex-col gap-3.5 p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#dbeafe] text-[#1d4ed8]">
                <Palette size={16} />
              </span>
              <div>
                <h2 className="m-0 text-[14.5px] font-extrabold text-[#1e1d1a]">
                  Signature Theme
                </h2>
                <span className="text-[11px] text-[#7a7364]">
                  Updates bars, gradients, borders &amp; icons
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SIGNATURE_THEMES.map((theme) => {
                const selected = config.themeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setField({ themeId: theme.id, customColor: theme.primary })}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border border-solid px-2.5 py-2 text-left transition ${
                      selected
                        ? "border-[#1e1d1a] bg-white shadow-xs"
                        : "border-[#ebe3d0] bg-[#fbf8f1] hover:bg-white"
                    }`}
                  >
                    <span
                      style={{
                        background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.dark} 100%)`,
                      }}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                    >
                      {selected && <Check size={12} className="text-white" />}
                    </span>
                    <span className="truncate text-[11.5px] font-bold text-[#1e1d1a]">
                      {theme.label}
                    </span>
                  </button>
                );
              })}

              {/* Custom Full Theme Picker */}
              <label
                className={`flex cursor-pointer items-center gap-2 rounded-xl border border-solid px-2.5 py-2 transition ${
                  config.themeId === "custom"
                    ? "border-[#1e1d1a] bg-white shadow-xs"
                    : "border-[#ebe3d0] bg-[#fbf8f1] hover:bg-white"
                }`}
              >
                <input
                  type="color"
                  value={config.customColor}
                  onChange={(e) =>
                    setField({ themeId: "custom", customColor: e.target.value })
                  }
                  aria-label="Custom theme color"
                  className="h-6 w-6 shrink-0 cursor-pointer overflow-hidden rounded-lg border-0 bg-transparent p-0"
                />
                <span className="truncate text-[11.5px] font-bold text-[#1e1d1a]">
                  Custom
                </span>
              </label>
            </div>

            <div className="border-t border-[#f0e9d8] pt-3">
              <span className="mb-2 block text-[12px] font-bold text-[#3c382f]">
                Typography (Font)
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {SIGNATURE_FONTS.map((font) => {
                  const active = (config.fontId || "plus-jakarta") === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => setField({ fontId: font.id })}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? "border-[#eab308] bg-[#fef4d1]"
                          : "border-[#ebe2cf] bg-[#fffdf8] hover:border-[#d8ccb0]"
                      }`}
                    >
                      <span
                        className="text-[13px] font-bold text-[#1e1d1a]"
                        style={{ fontFamily: font.preview }}
                      >
                        {font.label}
                      </span>
                      <span className="text-[10.5px] font-medium text-[#7a7364]">
                        {font.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#f0e9d8] pt-3">
              <span className="mb-2 block text-[12px] font-bold text-[#3c382f]">
                Photo shape
              </span>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#f3ecdc] p-1">
                {[
                  { id: "rounded", label: "Rounded" },
                  { id: "circle", label: "Circle" },
                  { id: "square", label: "Square" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setField({ photoShape: opt.id })}
                    className={`cursor-pointer rounded-lg border-0 py-1.5 text-[12px] font-bold transition ${
                      config.photoShape === opt.id
                        ? "bg-white text-[#1e1d1a] shadow-2xs"
                        : "bg-transparent text-[#6f6a5f]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1 border-t border-[#f0e9d8] pt-3 text-[12px] font-bold text-[#3c382f]">
              Brand tagline
              <input
                type="text"
                maxLength={60}
                value={config.taglineText}
                onChange={(e) => setField({ taglineText: e.target.value })}
                placeholder="e.g. Technology • Innovation • Growth"
                className="rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3 py-2 text-[12.5px] font-medium text-[#1e1d1a] outline-none focus:border-[#eab308]"
              />
            </label>
          </article>

          {/* Details Toggles */}
          <article className="bq-bento p-5">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#fef3c7] text-[#92400e]">
                <UserRound size={16} />
              </span>
              <div>
                <h2 className="m-0 text-[14.5px] font-extrabold text-[#1e1d1a]">
                  What to show
                </h2>
                <span className="text-[11px] text-[#7a7364]">
                  Synced live from your profile
                </span>
              </div>
            </div>

            <div className="divide-y divide-[#f0e9d8]">
              <ToggleRow label="Name" hint={data.name} checked={config.showName} onChange={(v) => setField({ showName: v })} />
              <ToggleRow label="Job title" hint={data.title} checked={config.showTitle} onChange={(v) => setField({ showTitle: v })} />
              <ToggleRow label="Company name" hint={data.company} checked={config.showCompany} onChange={(v) => setField({ showCompany: v })} />
              <ToggleRow label="Company logo" hint={data.logoUrl ? "Loaded from company/brand" : "Using monogram badge"} checked={config.showLogo} onChange={(v) => setField({ showLogo: v })} />
              <ToggleRow label="Cover image" hint={data.coverUrl ? "Used in Cover Banner design" : "Gradient fallback active"} checked={config.showCover} onChange={(v) => setField({ showCover: v })} />
              <ToggleRow label="Tagline" hint={config.taglineText} checked={config.showTagline} onChange={(v) => setField({ showTagline: v })} />
              <ToggleRow label="Phone" hint={data.phone} checked={config.showPhone} onChange={(v) => setField({ showPhone: v })} />
              <ToggleRow label="Email" hint={data.email} checked={config.showEmail} onChange={(v) => setField({ showEmail: v })} />
              <ToggleRow label="Website / Profile URL" hint={data.website} checked={config.showWebsite} onChange={(v) => setField({ showWebsite: v })} />
              <ToggleRow label="Address" hint={data.address} checked={config.showAddress} onChange={(v) => setField({ showAddress: v })} />
              <ToggleRow label="Profile photo" hint={data.photoUrl ? "Loaded from profile" : "Using initials"} checked={config.showPhoto} onChange={(v) => setField({ showPhoto: v })} />
              <ToggleRow label="Social links" hint={socialCount ? `${socialCount} real brand icons` : ""} checked={config.showSocials} onChange={(v) => setField({ showSocials: v })} />
              <ToggleRow label="Scannable QR code" hint={data.qrCodeImage ? "Linked to your Blinq card" : ""} checked={config.showQr} disabled={!data.qrCodeImage} onChange={(v) => setField({ showQr: v })} />
              <ToggleRow label='"Powered by Blinq"' hint="Subtle footer attribution" checked={config.showBranding} onChange={(v) => setField({ showBranding: v })} />
            </div>
          </article>
        </aside>

        {/* RIGHT GALLERY: 8 Executive Signature Cards */}
        <div className="flex flex-col gap-4 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <Sparkles size={15} style={{ color: activeTheme.primary }} />
              <strong className="text-[14px] font-extrabold text-[#1e1d1a]">
                {renderedTemplates.length} Executive Designs · {activeTheme.label} Theme
              </strong>
            </div>
            <span className="text-[11.5px] font-medium text-[#7a7364]">
              Real brand icons · Logo · Cover · QR
            </span>
          </div>

          {renderedTemplates.map((tpl) => {
            const isRichCopied =
              copiedState.id === tpl.id && copiedState.type === "rich";
            const isHtmlCopied =
              copiedState.id === tpl.id && copiedState.type === "html";

            return (
              <article
                key={tpl.id}
                className="bq-bento overflow-hidden rounded-[22px] p-0"
              >
                {/* Numbered Card Header (inspired by reference showcase) */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-0 border-b border-solid border-[#ede5d4] bg-[#fbf7ec] px-5 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      style={{
                        background: `linear-gradient(135deg, ${activeTheme.primary}, ${activeTheme.dark})`,
                      }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold text-white shadow-2xs"
                    >
                      {tpl.number}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="m-0 truncate text-[14.5px] font-extrabold text-[#1e1d1a]">
                          {tpl.name}
                        </h3>
                        <span className="shrink-0 rounded-full bg-[#fef0b8] px-2 py-0.5 text-[10px] font-bold text-[#92400e]">
                          {tpl.badge}
                        </span>
                      </div>
                      <p className="m-0 mt-0.5 truncate text-[11.5px] text-[#7a7364]">
                        {tpl.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void copyRichSignature(tpl)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-gradient-to-b from-[#fde047] to-[#eab308] px-3.5 py-2 text-[12px] font-bold text-[#1e1d1a] shadow-[0_6px_14px_-6px_rgba(234,179,8,0.6)] transition hover:brightness-[1.03]"
                    >
                      {isRichCopied ? <Check size={14} /> : <Copy size={14} />}
                      {isRichCopied ? "Copied!" : "Copy"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void copyRawHtml(tpl)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-solid border-[#e3dac6] bg-[#fffdf8] px-3 py-2 text-[12px] font-bold text-[#3c382f] transition hover:bg-white"
                    >
                      {isHtmlCopied ? <Check size={14} /> : <Code2 size={14} />}
                      {isHtmlCopied ? "Copied" : "HTML"}
                    </button>
                  </div>
                </div>

                {/* Inbox Surface */}
                <div className="bg-[#f8fafc] px-4 py-5 sm:px-6">
                  <div className="mb-3 flex items-center gap-1.5 text-[11px] font-medium text-[#94a3b8]">
                    <Mail size={12} />
                    <span>Best regards,</span>
                  </div>
                  <div
                    className="overflow-x-auto pb-1"
                    dangerouslySetInnerHTML={{ __html: tpl.html }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* How to Install Modal */}
      {guideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/45 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setGuideOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="flex max-h-[85vh] w-full max-w-[540px] flex-col overflow-hidden rounded-[24px] border border-solid border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
          >
            <header className="flex items-center justify-between border-0 border-b border-solid border-[#ede5d4] px-6 py-4">
              <div>
                <h2 className="m-0 text-[18px] font-extrabold text-[#1e1d1a]">
                  How to install your signature
                </h2>
                <p className="m-0 text-[12px] text-[#6f6a5f]">
                  Takes less than 30 seconds in any email app
                </p>
              </div>
              <button
                type="button"
                aria-label="Close guide"
                onClick={() => setGuideOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] hover:bg-[#efe7d4]"
              >
                <X size={17} />
              </button>
            </header>

            <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
              <div className="flex flex-wrap gap-1.5">
                {INSTALL_GUIDES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGuideClient(g.id)}
                    className={`cursor-pointer rounded-full border-0 px-3.5 py-1.5 text-[12px] font-bold transition ${
                      guideClient === g.id
                        ? "bg-[#1e1d1a] text-[#fffdf8]"
                        : "bg-[#efe8d7] text-[#5e5645] hover:bg-[#e7ddc5]"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <ol className="m-0 flex flex-col gap-2.5 pl-0">
                {activeGuide.steps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-xl border border-solid border-[#ece4d3] bg-[#fffdf8] px-3.5 py-2.5 text-[13px] font-medium text-[#2c2a24]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fef08a] text-[11.5px] font-extrabold text-[#713f12]">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>

              <div className="rounded-xl border border-solid border-[#f2d079] bg-[#fef9e7] px-3.5 py-2.5 text-[12px] font-medium text-[#78350f]">
                <strong>Tip:</strong> Switch the <strong>Signature Theme</strong> on the left to match your exact company colors before copying!
              </div>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
