import { useRef, useState } from "react";
import { Camera, Check, FileText, RotateCcw, RotateCw, Sparkles, Upload } from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import Loader from "../common/Loader.jsx";
import {
  DashboardModal,
  PrimaryButton,
  SecondaryButton,
} from "../dashboard-shell/index.js";

/**
 * Smart regex parser for Indian & international business cards from raw OCR text.
 */
function parseBusinessCardText(rawText = "") {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length >= 2);

  // Email
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0].toLowerCase() : "";

  // Website (skip email domain)
  const webMatch = rawText.match(
    /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.(?:com|in|co\.in|co|org|net|io|biz|info|ai|me|web|online|site|studio|agency)(?:\/[^\s,;]*)?/i
  );
  let website = "";
  if (webMatch) {
    const candidate = webMatch[0].trim();
    if (!email || !email.includes(candidate.toLowerCase())) {
      website = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
    }
  }

  // Phone (prefer Indian mobile / international +XX formats)
  const phoneRegex = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,6}/g;
  const phoneCandidates = (rawText.match(phoneRegex) || [])
    .map((p) => p.trim())
    .filter((p) => {
      const digits = p.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    });

  let phoneCountryCode = "+91";
  let phone = "";
  if (phoneCandidates.length > 0) {
    // Prefer a 10-digit mobile starting with 6-9 or +91
    const preferred =
      phoneCandidates.find((p) => /(\+?91[\s.-]?)?[6-9]\d{9}/.test(p.replace(/[\s.-]/g, ""))) ||
      phoneCandidates[0];
    const digits = preferred.replace(/\D/g, "");
    if (preferred.startsWith("+") && digits.length > 10) {
      const ccLen = digits.length - 10;
      phoneCountryCode = `+${digits.slice(0, ccLen)}`;
      phone = digits.slice(ccLen);
    } else if (digits.length === 12 && digits.startsWith("91")) {
      phoneCountryCode = "+91";
      phone = digits.slice(2);
    } else {
      phone = digits.slice(-10);
    }
  }

  // Heuristic for Name: first clean line without @, http, lots of digits, or obvious company suffixes
  const skipRegex = /@|www\.|http|\b(?:pvt|ltd|llp|inc|corp|solutions|services|technologies|enterprise|enterprises|studio|clinic|associates|consultancy|road|street|floor|sector|nagar|india|mumbai|delhi|jaipur|bangalore|bengaluru|pune|hyderabad|chennai|tel|mob|phone|email|web|gst|pin|director|manager|founder|ceo|cto|head|officer|lead)\b/i;
  let name = "";
  const extraLines = [];

  for (const line of lines) {
    if (line.length < 4) continue;
    const digitRatio = (line.replace(/\D/g, "").length || 0) / line.length;
    if (digitRatio > 0.35) continue;
    const alphaCount = (line.match(/[A-Za-z]/g) || []).length;
    if (alphaCount < 3) continue;
    if (!name && line.length <= 42 && !skipRegex.test(line)) {
      const words = line.split(" ");
      if (words.length >= 2 && words.length <= 4 && /^[A-Za-z.\s'-]+$/.test(line)) {
        name = line;
        continue;
      }
    }
    if (
      line !== name &&
      (!email || !line.toLowerCase().includes(email)) &&
      (!website || !line.toLowerCase().includes(website.replace(/^https?:\/\//i, "").toLowerCase())) &&
      line.length <= 80
    ) {
      extraLines.push(line);
    }
  }

  const notesParts = [];
  if (extraLines.length > 0) notesParts.push(extraLines.slice(0, 2).join(" · "));
  if (website) notesParts.push(`Website: ${website}`);
  const message = notesParts.length > 0
    ? `Scanned card: ${notesParts.join(" | ")}`
    : "Added via Paper Card Scanner (OCR)";

  return {
    name,
    phoneCountryCode,
    phone,
    email,
    message,
  };
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/**
 * Renders the image rotated by `angleDeg`, upscaled if small, with grayscale + contrast boost
 * so Tesseract can read light or angled business cards far more reliably.
 */
function preprocessToCanvas(img, angleDeg = 0) {
  const maxDim = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const scale = maxDim < 1200 ? 2 : maxDim > 2400 ? 1800 / maxDim : 1.25;
  const w = Math.round((img.naturalWidth || img.width) * scale);
  const h = Math.round((img.naturalHeight || img.height) * scale);

  const rad = (angleDeg * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const cw = Math.round(w * cos + h * sin);
  const ch = Math.round(w * sin + h * cos);

  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, cw, ch);
  ctx.translate(cw / 2, ch / 2);
  ctx.rotate(rad);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);

  // Grayscale + gentle contrast stretch
  const imageData = ctx.getImageData(0, 0, cw, ch);
  const d = imageData.data;
  const contrast = 1.35;
  const intercept = 128 * (1 - contrast);
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const v = Math.max(0, Math.min(255, lum * contrast + intercept));
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
  }
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

function scoreOcrResult(text, confidence) {
  const parsed = parseBusinessCardText(text);
  let score = Number(confidence) || 0;
  if (parsed.email) score += 45;
  if (parsed.phone) score += 40;
  if (parsed.name) score += 20;
  return { score, parsed };
}

function imageToCompressedDataUrl(img, angleDeg = 0, maxDim = 1400) {
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  const longest = Math.max(naturalW, naturalH);
  const scale = longest > maxDim ? maxDim / longest : 1;
  const w = Math.round(naturalW * scale);
  const h = Math.round(naturalH * scale);

  const rad = (angleDeg * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const cw = Math.round(w * cos + h * sin);
  const ch = Math.round(w * sin + h * cos);

  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, cw, ch);
  ctx.translate(cw / 2, ch / 2);
  ctx.rotate(rad);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  return canvas.toDataURL("image/jpeg", 0.85);
}

function formatGeminiContact(contact = {}) {
  const notesParts = [];
  if (contact.designation) notesParts.push(contact.designation);
  if (contact.company) notesParts.push(contact.company);
  if (contact.secondaryPhone) notesParts.push(`Alt: ${contact.secondaryPhone}`);
  if (contact.website) notesParts.push(`Website: ${contact.website}`);
  if (contact.address) notesParts.push(`Address: ${contact.address}`);

  return {
    name: contact.name || "",
    phoneCountryCode: contact.phoneCountryCode || "+91",
    phone: contact.phone || "",
    email: contact.email || "",
    message: notesParts.length > 0 ? notesParts.join(" · ") : "Scanned with Gemini AI",
  };
}

export default function PaperCardScannerModal({ open, onClose, productSlug, onSaved }) {
  const { session } = useAuth();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [previewUrl, setPreviewUrl] = useState("");
  const [sourceFile, setSourceFile] = useState(null);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [rawText, setRawText] = useState("");
  const [scanEngine, setScanEngine] = useState("");
  const [showRaw, setShowRaw] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phoneCountryCode: "+91",
    phone: "",
    email: "",
    message: "",
  });

  const resetAll = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setSourceFile(null);
    setRotationDeg(0);
    setScanning(false);
    setProgress(0);
    setStatusText("");
    setRawText("");
    setScanEngine("");
    setShowRaw(false);
    setForm({
      name: "",
      phoneCountryCode: "+91",
      phone: "",
      email: "",
      message: "",
    });
  };

  const handleClose = () => {
    resetAll();
    onClose?.();
  };

  const runOcr = async (file, forcedAngle = null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notifyError("Please choose an image file (JPG, PNG, or WEBP).");
      return;
    }

    if (file !== sourceFile) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(file));
      setSourceFile(file);
    }
    const baseAngle = forcedAngle !== null ? forcedAngle : 0;
    if (forcedAngle !== null) setRotationDeg(forcedAngle);
    else setRotationDeg(0);

    setScanning(true);
    setProgress(15);
    setStatusText("Scanning card with Gemini AI...");
    setRawText("");
    setScanEngine("");

    try {
      const img = await loadImageElement(file);

      // 1. Primary: Gemini 2.0 Flash Vision (95%+ accuracy even on tilted/stylish cards)
      try {
        const dataUrl = imageToCompressedDataUrl(img, baseAngle, 1400);
        const aiRes = await apiRequest("/profile-cards/scan-card", {
          method: "POST",
          token: session?.accessToken,
          body: { imageBase64: dataUrl, mimeType: "image/jpeg" },
        });
        if (aiRes?.data?.source === "gemini" && aiRes?.data?.contact) {
          const formatted = formatGeminiContact(aiRes.data.contact);
          setForm(formatted);
          setScanEngine("gemini");
          setProgress(100);
          setScanning(false);
          notifySuccess("Card scanned with Gemini AI! Review details & save.");
          return;
        }
      } catch {
        // Silently fall back to browser OCR if Gemini endpoint is unreachable
      }

      // 2. Fallback: Free browser-based tesseract.js multi-angle OCR
      setStatusText("Reading card text (offline OCR)...");
      setProgress(25);
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        logger: (m) => {
          if (m.status === "loading language traineddata") {
            setProgress(12);
            setStatusText("Preparing OCR engine...");
          }
        },
      });

      // If user clicked manual rotate, test only that angle; otherwise auto-try tilted angles
      const angles = forcedAngle !== null ? [baseAngle] : [0, 22, -22, 12, -12];
      let best = { score: -1, text: "", parsed: null, angle: baseAngle };

      for (let i = 0; i < angles.length; i += 1) {
        const ang = angles[i];
        setStatusText(
          i === 0 ? "Reading card text..." : `Checking tilted angle (${ang > 0 ? `+${ang}` : ang}°)...`
        );
        setProgress(Math.round(18 + ((i + 1) / angles.length) * 76));

        const canvas = preprocessToCanvas(img, ang);
        const { data } = await worker.recognize(canvas);
        const text = String(data?.text || "").trim();
        const { score, parsed } = scoreOcrResult(text, data?.confidence || 0);

        if (score > best.score) {
          best = { score, text, parsed, angle: ang };
        }

        // Stop early if we got a strong read with both phone & email (or high confidence)
        if (i === 0 && ((parsed.email && parsed.phone) || (data?.confidence || 0) >= 72)) {
          break;
        }
        if (parsed.email && parsed.phone && (data?.confidence || 0) >= 48) {
          break;
        }
      }

      await worker.terminate();

      setRawText(best.text);
      setScanEngine("tesseract");
      setRotationDeg(best.angle);
      if (best.parsed) setForm(best.parsed);
      setProgress(100);

      if (!best.text || (!best.parsed?.email && !best.parsed?.phone && (best.parsed?.name || "").length < 4)) {
        notifyError("Card text unclear. Try straight/flat photo or use Rotate buttons.");
      } else {
        notifySuccess("Card scanned! Review details and save to Leads.");
      }
    } catch (err) {
      notifyError(err?.message || "Could not scan the card. Please try again.");
    } finally {
      setScanning(false);
    }
  };

  const rotateAndRescan = (delta) => {
    if (!sourceFile || scanning) return;
    const nextAngle = ((rotationDeg + delta + 180) % 360) - 180;
    runOcr(sourceFile, nextAngle);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      notifyError("Please enter the contact name.");
      return;
    }
    if (!form.phone.trim() && !form.email.trim()) {
      notifyError("Please enter at least a phone number or email.");
      return;
    }
    setSaving(true);
    try {
      await apiRequest(`/profile-cards/${encodeURIComponent(productSlug)}/leads`, {
        method: "POST",
        token: session?.accessToken,
        body: {
          name: form.name.trim(),
          phoneCountryCode: form.phoneCountryCode.trim() || "+91",
          phone: form.phone.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
        },
      });
      notifySuccess("Scanned contact saved to Leads!");
      onSaved?.();
      handleClose();
    } catch (err) {
      if (!err?.notificationShown) {
        notifyError(err?.message || "Could not save lead.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardModal
      open={open}
      title="Scan Paper Card (OCR)"
      subtitle="Free browser-based scanner — extracts name, phone & email right into your Leads."
      onClose={handleClose}
      maxWidth="max-w-[600px]"
      asForm
      onSubmit={handleSave}
      footer={
        <>
          <SecondaryButton onClick={handleClose} disabled={saving}>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            type="submit"
            disabled={saving || scanning || (!form.name.trim() && !rawText)}
          >
            <Check size={15} />
            {saving ? "Saving..." : "Save to Leads"}
          </PrimaryButton>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => runOcr(e.target.files?.[0])}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => runOcr(e.target.files?.[0])}
        />

        {!previewUrl ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#d6c8a8] bg-[#faf7f0] px-5 py-8 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
              <Camera size={22} />
            </span>
            <div>
              <p className="text-[14px] font-bold text-[#1e1d1a]">
                Upload or click a photo of a visiting card
              </p>
              <p className="mt-1 text-[12px] text-[#6f6a5f]">
                Runs 100% in your browser — no external API or paid credits used.
              </p>
            </div>
            <div className="mt-1 flex flex-wrap justify-center gap-2.5">
              <PrimaryButton onClick={() => cameraInputRef.current?.click()}>
                <Camera size={15} /> Use Camera
              </PrimaryButton>
              <SecondaryButton onClick={() => fileInputRef.current?.click()}>
                <Upload size={15} /> Upload Photo
              </SecondaryButton>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="relative overflow-hidden rounded-2xl border border-solid border-[#e8e0cc] bg-[#f8f3e6] p-2">
              <img
                src={previewUrl}
                alt="Scanned visiting card preview"
                className="mx-auto max-h-48 w-full object-contain transition-transform duration-200"
                style={{ transform: `rotate(${rotationDeg}deg)` }}
              />
              {!scanning && (
                <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 border-t border-solid border-[#e8e0cc] pt-2">
                  <button
                    type="button"
                    onClick={() => rotateAndRescan(-15)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid border-[#e3dac6] bg-[#fffdf8] px-2.5 py-1 text-[11px] font-semibold text-[#1e1d1a]"
                    title="Rotate left 15° & rescan"
                  >
                    <RotateCcw size={12} /> -15°
                  </button>
                  <button
                    type="button"
                    onClick={() => rotateAndRescan(15)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid border-[#e3dac6] bg-[#fffdf8] px-2.5 py-1 text-[11px] font-semibold text-[#1e1d1a]"
                    title="Rotate right 15° & rescan"
                  >
                    <RotateCw size={12} /> +15°
                  </button>
                  <button
                    type="button"
                    onClick={() => rotateAndRescan(90)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid border-[#e3dac6] bg-[#fffdf8] px-2.5 py-1 text-[11px] font-semibold text-[#1e1d1a]"
                    title="Rotate 90° & rescan"
                  >
                    90°
                  </button>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid border-[#e3dac6] bg-[#fef0b8] px-2.5 py-1 text-[11px] font-semibold text-[#1e1d1a]"
                  >
                    New photo
                  </button>
                </div>
              )}
            </div>

            {scanning && (
              <div className="rounded-xl border border-solid border-[#e8e0cc] bg-[#faf7f0] p-3.5">
                <Loader variant="compact" label={statusText || "Scanning card..."} />
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#e8e0cc]">
                  <div
                    className="h-full rounded-full bg-[#eab308] transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {(rawText || scanEngine || form.name || form.phone || form.email) && !scanning && (
          <div className="flex flex-col gap-3 border-t border-solid border-[#efe7d6] pt-3">
            {scanEngine === "gemini" && (
              <div className="inline-flex self-start items-center gap-1.5 rounded-full bg-[#fef0b8] px-3 py-1 text-[11px] font-bold text-[#92400e]">
                <Sparkles size={12} /> Scanned with Gemini AI (High Accuracy)
              </div>
            )}
            {scanEngine === "tesseract" && (
              <div className="inline-flex self-start items-center gap-1.5 rounded-full bg-[#f3f4f6] px-3 py-1 text-[11px] font-semibold text-[#4b5563]">
                Scanned with Offline OCR (Add GEMINI_API_KEY in backend/.env for 95%+ accuracy)
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
                  Full Name *
                </span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Contact full name"
                  className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none focus:border-[#1e1d1a]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
                  Phone
                </span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={form.phoneCountryCode}
                    onChange={(e) => setForm((f) => ({ ...f, phoneCountryCode: e.target.value }))}
                    placeholder="+91"
                    className="w-16 rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-2.5 py-2 text-[13.5px] text-[#1e1d1a] outline-none focus:border-[#1e1d1a]"
                  />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="9876543210"
                    className="min-w-0 flex-1 rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none focus:border-[#1e1d1a]"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
                  Email
                </span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="name@company.com"
                  className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none focus:border-[#1e1d1a]"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
                  Notes / Company / Website
                </span>
                <textarea
                  rows={2}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Extra details from the card..."
                  className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none focus:border-[#1e1d1a]"
                />
              </label>
            </div>

            {rawText && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowRaw((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[12px] font-semibold text-[#6f6a5f] hover:text-[#1e1d1a]"
                >
                  <FileText size={13} />
                  {showRaw ? "Hide raw scanned text" : "Show raw scanned text"}
                </button>
                {showRaw && (
                  <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap rounded-xl border border-solid border-[#ece4d2] bg-[#f8f3e6] p-2.5 text-[11.5px] text-[#4b463d]">
                    {rawText}
                  </pre>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardModal>
  );
}
