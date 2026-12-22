import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { notifyError, notifySuccess } from "../../../common/notifications.js";
import blinqSymbol from "../../../assets/Blinq_Logo_Pack/02_Symbol_Only/Transparent/blinq-symbol-512px.png";
import {
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  ToggleSwitch,
} from "../../../components/dashboard-shell/index.js";

const SIZE_PRESETS = [
  { value: 220, label: "Small", meta: "220 px" },
  { value: 280, label: "Medium", meta: "280 px" },
  { value: 340, label: "Large", meta: "340 px" },
];

const COLOR_PRESETS = [
  { label: "Forest", value: "#173d31" },
  { label: "Ink", value: "#1e1d1a" },
  { label: "Espresso", value: "#5b3b09" },
  { label: "Navy", value: "#1e3a8a" },
];

export default function QRGeneratorPanel() {
  const [url, setUrl] = useState("");
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [size, setSize] = useState(280);
  const [fgColor, setFgColor] = useState("#173d31");
  const [includeLogo, setIncludeLogo] = useState(true);

  function generate(e) {
    e.preventDefault();
    let value = url.trim();

    if (!value) {
      notifyError("Enter a URL to generate QR.");
      return;
    }

    if (!/^https?:\/\//i.test(value)) {
      value = `https://${value}`;
    }

    try {
      const parsed = new URL(value);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new Error("Invalid protocol");
      }
      setGeneratedUrl(parsed.href);
      setCopied(false);
      notifySuccess("QR code generated.");
    } catch {
      notifyError("Please enter a valid website URL.");
    }
  }

  function resetAll() {
    setUrl("");
    setGeneratedUrl("");
    setCopied(false);
  }

  function download() {
    const svg = document.querySelector("#blinq-qr-svg");
    if (!svg) return;

    const xml = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const qrImage = new Image();

    qrImage.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1200;

      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 1200, 1200);
      ctx.drawImage(qrImage, 40, 40, 1120, 1120);

      const finishExport = () => {
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = "blinq-qr-code.png";
        a.click();
        URL.revokeObjectURL(objectUrl);
        notifySuccess("QR code downloaded as 1200×1200 PNG.");
      };

      if (!includeLogo) {
        finishExport();
        return;
      }

      const logo = new Image();
      logo.onload = () => {
        const logoSize = 220;
        const x = (canvas.width - logoSize) / 2;
        const y = (canvas.height - logoSize) / 2;
        const pad = 24;
        const radius = 28;

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(x - pad, y - pad, logoSize + pad * 2, logoSize + pad * 2, radius);
        ctx.fill();
        ctx.drawImage(logo, x, y, logoSize, logoSize);
        finishExport();
      };
      logo.onerror = () => {
        finishExport();
      };
      logo.src = blinqSymbol;
    };

    qrImage.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      notifyError("Could not export QR image.");
    };

    qrImage.src = objectUrl;
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      notifySuccess("Link copied to clipboard.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notifyError("Unable to copy URL.");
    }
  }

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "QR Generator"]}
        title="QR Generator"
        actions={
          generatedUrl && (
            <>
              <SecondaryButton onClick={resetAll}>
                <RotateCcw size={15} /> Clear
              </SecondaryButton>
              <PrimaryButton onClick={download}>
                <Download size={15} /> Download PNG
              </PrimaryButton>
            </>
          )
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        {/* Step 01: Configuration */}
        <article className="bq-bento flex flex-col gap-6 p-6 xl:col-span-7">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[13px] font-extrabold text-[#92400e]">
              01
            </span>
            <div>
              <h2 className="text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
                QR details & style
              </h2>
              <p className="text-[12.5px] text-[#6f6a5f]">
                Turn any website link into a high-resolution, print-ready QR code.
              </p>
            </div>
          </div>

          <form onSubmit={generate} className="flex flex-col gap-3">
            <label
              htmlFor="bq-qr-url"
              className="text-[12.5px] font-semibold text-[#3c382f]"
            >
              Website URL
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="flex h-12 flex-1 items-center gap-2.5 rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 transition focus-within:border-[#eab308] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#fde68a]/40">
                <Link2 size={17} className="shrink-0 text-[#8a8272]" />
                <input
                  id="bq-qr-url"
                  type="text"
                  inputMode="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://blinq.in/your-profile"
                  className="w-full border-0 bg-transparent text-[14px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
                />
              </div>
              <PrimaryButton type="submit" className="h-12 px-5 whitespace-nowrap">
                <QrCode size={16} /> Generate QR
              </PrimaryButton>
            </div>
            <span className="text-[12px] text-[#7a7364]">
              You can paste a link with or without <code className="rounded bg-[#f1ebdc] px-1 py-0.5 text-[11px] font-semibold text-[#4f4b42]">https://</code>
            </span>
          </form>

          {/* Controls */}
          <div className="grid grid-cols-1 gap-5 border-t border-[#ece4d2] pt-5 sm:grid-cols-2">
            {/* Preview size */}
            <div className="flex flex-col gap-2">
              <span className="text-[12.5px] font-semibold text-[#3c382f]">
                Preview size
              </span>
              <div className="grid grid-cols-3 gap-2">
                {SIZE_PRESETS.map((preset) => {
                  const active = size === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setSize(preset.value)}
                      className={`rounded-xl border px-2.5 py-2 text-center transition ${
                        active
                          ? "border-[#eab308] bg-[#fef4d1] text-[#1e1d1a] shadow-xs"
                          : "border-[#e3dac6] bg-[#fffdf8] text-[#5e584d] hover:bg-white"
                      }`}
                    >
                      <strong className="block text-[12.5px] font-bold">
                        {preset.label}
                      </strong>
                      <span className="block text-[10.5px] text-[#7a7364]">
                        {preset.meta}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color presets */}
            <div className="flex flex-col gap-2">
              <span className="text-[12.5px] font-semibold text-[#3c382f]">
                QR ink color
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {COLOR_PRESETS.map((preset) => {
                  const active = fgColor === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setFgColor(preset.value)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-[12px] font-semibold transition ${
                        active
                          ? "border-[#eab308] bg-[#fef4d1] text-[#1e1d1a]"
                          : "border-[#e3dac6] bg-[#fffdf8] text-[#5e584d] hover:bg-white"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.value }}
                        aria-hidden="true"
                      />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Center Logo Toggle */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#ece4d3] bg-[#f8f3e6]/75 px-4 py-3.5">
            <div className="min-w-0">
              <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">
                Embed Blinq logo badge
              </strong>
              <span className="text-[12px] text-[#6f6a5f]">
                Places the crisp transparent Blinq symbol in the center (safe Level H recovery).
              </span>
            </div>
            <ToggleSwitch
              checked={includeLogo}
              onChange={setIncludeLogo}
              label="Embed Blinq logo badge"
            />
          </div>

          {/* Destination readout */}
          {generatedUrl && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d6eee0] bg-[#eaf7f0]/90 px-4 py-3">
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold tracking-[0.14em] text-[#047857]">
                  ACTIVE DESTINATION
                </span>
                <a
                  href={generatedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-0.5 inline-flex max-w-full items-center gap-1.5 truncate text-[13px] font-semibold text-[#1e1d1a] hover:underline"
                >
                  <span className="truncate">{generatedUrl}</span>
                  <ExternalLink size={13} className="shrink-0 text-[#047857]" />
                </a>
              </div>
              <SecondaryButton onClick={copy} className="py-1.5 text-[12.5px]">
                {copied ? <Check size={14} className="text-[#047857]" /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </SecondaryButton>
            </div>
          )}

          {/* Export Specs */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 rounded-xl bg-[#f5efe0]/80 px-3.5 py-2.5 text-[12px] font-medium text-[#5e584d]">
              <Sparkles size={15} className="shrink-0 text-[#b45309]" />
              <span>Exports at sharp 1200 × 1200 px PNG</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-[#f5efe0]/80 px-3.5 py-2.5 text-[12px] font-medium text-[#5e584d]">
              <ShieldCheck size={15} className="shrink-0 text-[#059669]" />
              <span>Level H (30%) error correction</span>
            </div>
          </div>
        </article>

        {/* Step 02: Live Preview */}
        <article className="bq-bento flex flex-col gap-5 p-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dff5e8] text-[13px] font-extrabold text-[#047857]">
                02
              </span>
              <div>
                <h2 className="text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
                  QR preview
                </h2>
                <p className="text-[12.5px] text-[#6f6a5f]">
                  Scan directly or download for print.
                </p>
              </div>
            </div>
            <StatusPill tone={generatedUrl ? "mint" : "neutral"}>
              {generatedUrl ? "Generated" : "Ready"}
            </StatusPill>
          </div>

          <div className="flex min-h-[370px] items-center justify-center rounded-[22px] border border-[#ece4d2] bg-[#f4ede0]/70 p-6">
            {generatedUrl ? (
              <div className="flex flex-col items-center gap-3">
                <div className="relative flex items-center justify-center rounded-[24px] border border-white bg-white p-4 shadow-[0_18px_40px_-14px_rgba(42,34,18,0.18)]">
                  <QRCodeSVG
                    id="blinq-qr-svg"
                    value={generatedUrl}
                    size={size}
                    level="H"
                    includeMargin
                    fgColor={fgColor}
                    bgColor="#ffffff"
                  />
                  {includeLogo && (
                    <span
                      className="pointer-events-none absolute flex items-center justify-center rounded-2xl bg-white p-1.5 shadow-sm"
                      style={{
                        width: size * 0.23,
                        height: size * 0.23,
                      }}
                    >
                      <img
                        src={blinqSymbol}
                        alt="Blinq logo"
                        className="h-full w-full object-contain"
                      />
                    </span>
                  )}
                </div>
                <span className="text-[12.5px] font-semibold text-[#6f6a5f]">
                  Scan with any camera to open link
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2.5 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#e3dac6] bg-[#fffdf8] text-[#9a9282]">
                  <QrCode size={30} strokeWidth={1.5} />
                </span>
                <strong className="mt-1 text-[15px] font-bold text-[#1e1d1a]">
                  Your QR code will appear here
                </strong>
                <span className="max-w-[230px] text-[12.5px] text-[#7a7364]">
                  Enter a website link on the left and click Generate QR.
                </span>
              </div>
            )}
          </div>

          {generatedUrl && (
            <div className="flex flex-wrap items-center gap-2.5">
              <PrimaryButton onClick={download} className="flex-1">
                <Download size={16} /> Download PNG
              </PrimaryButton>
              <SecondaryButton onClick={copy}>
                {copied ? <Check size={15} className="text-[#047857]" /> : <Copy size={15} />}
                {copied ? "Copied" : "Copy link"}
              </SecondaryButton>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
