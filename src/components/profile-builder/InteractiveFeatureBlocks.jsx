import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  MessageCircle,
  Smartphone,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import {
  buildUpiUri,
  buildWhatsappOrderUrl,
  buildWifiQrString,
  downloadBookingIcs,
  getNextAvailableDates,
} from "./featureUtils.js";
import { safeBuilderUrl } from "./builderSchema.js";
import "./InteractiveFeatureBlocks.css";

export function UpiPaymentBlock({ data = {}, preview, t, profileName, onTrack }) {
  const [copied, setCopied] = useState(false);
  const upiId = String(data.upiId || "").trim();
  const payeeName = String(data.payeeName || profileName || "").trim();
  const uri = buildUpiUri({
    upiId,
    payeeName,
    amount: data.amount,
    note: data.note,
  });

  if (!upiId && !preview) return null;
  if (!upiId) {
    return <p className="dpv-empty-hint">Add your UPI ID in the editor to show a live QR.</p>;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      notifySuccess(t("copied"));
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notifyError("Could not copy UPI ID.");
    }
  };

  return (
    <div className="ifb-card">
      <div className="ifb-qr-row">
        <div className="ifb-qr-box">
          <QRCodeSVG value={uri} size={88} level="M" includeMargin={false} />
        </div>
        <div className="ifb-meta">
          <strong>{payeeName || upiId}</strong>
          <small style={{ fontFamily: "monospace" }}>{upiId}</small>
          {Number(data.amount) > 0 && (
            <span className="ifb-pill-badge">
              {t("upiAmount")}: ₹{Number(data.amount).toLocaleString("en-IN")}
            </span>
          )}
          <small>{t("scanToPay")}</small>
        </div>
      </div>

      <div className="ifb-btn-row">
        <a
          className="ifb-btn is-primary"
          href={preview ? undefined : uri}
          onClick={(e) => {
            if (preview) e.preventDefault();
            else onTrack?.("cta_click", `upi:${upiId}`);
          }}
        >
          <Smartphone size={14} /> {t("payWithUpi")}
        </a>
        <button type="button" className="ifb-btn" onClick={handleCopy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? t("copied") : t("copyUpi")}
        </button>
      </div>
    </div>
  );
}

export function WifiShareBlock({ data = {}, preview, t }) {
  const [showPass, setShowPass] = useState(false);
  const [copied, setCopied] = useState(false);
  const ssid = String(data.networkName || "").trim();
  const password = String(data.password || "");
  const security = data.security || "WPA";
  const qrVal = buildWifiQrString({
    networkName: ssid,
    password,
    security,
    hidden: Boolean(data.hidden),
  });

  if (!ssid && !preview) return null;
  if (!ssid) {
    return <p className="dpv-empty-hint">Add your Wi-Fi network name to generate a connect QR.</p>;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      notifySuccess(t("copied"));
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notifyError("Could not copy password.");
    }
  };

  return (
    <div className="ifb-card">
      <div className="ifb-qr-row">
        <div className="ifb-qr-box">
          <QRCodeSVG value={qrVal} size={88} level="M" includeMargin={false} />
        </div>
        <div className="ifb-meta">
          <small>{t("wifiNetwork")}</small>
          <strong>{ssid}</strong>
          <small>{t("scanToWifi")}</small>
        </div>
      </div>

      {security !== "nopass" && password ? (
        <div className="ifb-pass-line">
          <span>
            <small style={{ color: "var(--dpv-muted)", marginRight: 6 }}>{t("wifiPassword")}:</small>
            <strong style={{ fontFamily: "monospace" }}>
              {showPass ? password : "•".repeat(Math.min(Math.max(password.length, 6), 14))}
            </strong>
          </span>
          <span style={{ display: "inline-flex", gap: 6 }}>
            <button type="button" className="ifb-icon-btn" onClick={() => setShowPass((v) => !v)}>
              {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
              {showPass ? t("hide") : t("show")}
            </button>
            <button type="button" className="ifb-icon-btn" onClick={handleCopy}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? t("copied") : t("copy")}
            </button>
          </span>
        </div>
      ) : (
        <small style={{ color: "var(--dpv-muted)" }}>{t("wifiOpen")}</small>
      )}
    </div>
  );
}

export function CatalogueBlock({ data = {}, preview, t, profileName, fallbackPhone, onTrack }) {
  const items = Array.isArray(data.items) ? data.items : [];
  const currency = data.currency || "₹";
  const pdfHref = safeBuilderUrl(data.pdfUrl);
  const waPhone = String(data.whatsappNumber || fallbackPhone || "").trim();

  const categories = useMemo(() => {
    const set = new Set();
    items.forEach((i) => {
      const c = String(i?.category || "").trim();
      if (c) set.add(c);
    });
    return Array.from(set);
  }, [items]);

  const [activeCat, setActiveCat] = useState("all");
  const [cart, setCart] = useState({});

  const visibleItems =
    activeCat === "all"
      ? items
      : items.filter((i) => String(i?.category || "").trim() === activeCat);

  const selectedEntries = useMemo(() => {
    return items
      .map((item, idx) => {
        const key = item.id || item._id || `${item.name}-${idx}`;
        const qty = cart[key] || 0;
        return qty > 0 ? { key, item, qty } : null;
      })
      .filter(Boolean);
  }, [items, cart]);

  const totalQty = selectedEntries.reduce((sum, e) => sum + e.qty, 0);
  const totalAmount = selectedEntries.reduce(
    (sum, e) => sum + (Number(e.item.price) || 0) * e.qty,
    0
  );

  const waUrl = buildWhatsappOrderUrl({
    phone: waPhone,
    items: selectedEntries,
    currency,
    storeName: profileName,
  });

  if (!items.length && !pdfHref && !preview) return null;
  if (!items.length && !pdfHref) {
    return <p className="dpv-empty-hint">Add products, menu items, or a PDF link in the editor.</p>;
  }

  const updateQty = (key, delta) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[key] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return { ...prev, [key]: next };
    });
  };

  return (
    <div className="ifb-card">
      {pdfHref && (
        <a
          className="ifb-btn"
          href={preview ? undefined : pdfHref}
          target={preview ? undefined : "_blank"}
          rel={preview ? undefined : "noreferrer"}
          onClick={(e) => {
            if (preview) e.preventDefault();
            else onTrack?.("link_click", "catalogue:pdf");
          }}
        >
          <FileText size={14} /> {t("viewPdfMenu")} <ExternalLink size={12} />
        </a>
      )}

      {categories.length > 0 && (
        <div className="ifb-cat-tabs">
          <button
            type="button"
            className={`ifb-cat-pill ${activeCat === "all" ? "is-active" : ""}`}
            onClick={() => setActiveCat("all")}
          >
            {t("all")}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`ifb-cat-pill ${activeCat === cat ? "is-active" : ""}`}
              onClick={() => setActiveCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="ifb-cat-list">
        {visibleItems.map((item, idx) => {
          const key = item.id || item._id || `${item.name}-${idx}`;
          const qty = cart[key] || 0;
          const imgUrl = item.image ? apiAssetUrl(item.image) : "";
          return (
            <div key={key} className="ifb-item">
              {imgUrl && <img src={imgUrl} alt={item.name || "Item"} className="ifb-item-thumb" />}
              <div className="ifb-item-body">
                <div className="ifb-item-head">
                  <strong>{item.name || "Item"}</strong>
                  {Number(item.price) > 0 && (
                    <span className="ifb-item-price">
                      {currency}
                      {Number(item.price).toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
                {item.description && <p className="ifb-item-desc">{item.description}</p>}
                {waPhone && (
                  qty > 0 ? (
                    <div className="ifb-qty">
                      <button type="button" className="ifb-qty-btn" onClick={() => updateQty(key, -1)}>
                        −
                      </button>
                      <strong style={{ fontSize: "0.82rem", minWidth: 16, textAlign: "center" }}>
                        {qty}
                      </strong>
                      <button type="button" className="ifb-qty-btn" onClick={() => updateQty(key, 1)}>
                        +
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="ifb-qty-add" onClick={() => updateQty(key, 1)}>
                      + {t("add")}
                    </button>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>

      {totalQty > 0 && waPhone && (
        <a
          className="ifb-btn is-wa"
          href={preview ? undefined : waUrl}
          target={preview ? undefined : "_blank"}
          rel={preview ? undefined : "noreferrer"}
          onClick={(e) => {
            if (preview) e.preventDefault();
            else onTrack?.("cta_click", `whatsapp_order:${totalQty}`);
          }}
        >
          <MessageCircle size={15} />
          {t("orderOnWhatsapp")} ({totalQty} {t("itemsSelected")}
          {totalAmount > 0 ? ` · ${currency}${totalAmount.toLocaleString("en-IN")}` : ""})
        </a>
      )}
    </div>
  );
}

export function BookingBlock({
  data = {},
  preview,
  t,
  profileSlug,
  profileName,
  fallbackPhone,
  onTrack,
}) {
  const dates = useMemo(() => getNextAvailableDates(data.availableDays, 12), [data.availableDays]);
  const slots = useMemo(
    () =>
      (Array.isArray(data.timeSlots) ? data.timeSlots : [])
        .map((s) => String(s || "").trim())
        .filter(Boolean),
    [data.timeSlots]
  );

  const [selectedDate, setSelectedDate] = useState(() => dates[0]?.iso || "");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [bookedSlots, setBookedSlots] = useState(new Set());
  const [form, setForm] = useState({ name: "", phone: "", email: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    if (!selectedDate && dates[0]?.iso) setSelectedDate(dates[0].iso);
  }, [dates, selectedDate]);

  useEffect(() => {
    if (preview || !profileSlug || !selectedDate) return undefined;
    let active = true;
    apiRequest(`/public/digital-profile/${encodeURIComponent(profileSlug)}/booking-availability?date=${encodeURIComponent(selectedDate)}`)
      .then((res) => {
        if (!active) return;
        const taken = new Set((res?.data?.booked || []).map((b) => b.slot));
        setBookedSlots(taken);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [preview, profileSlug, selectedDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (preview) {
      notifySuccess(t("previewOnlyBooking"));
      return;
    }
    if (!selectedDate || !selectedSlot) {
      notifyError("Please select a date and time slot.");
      return;
    }
    if (!form.name.trim() || !form.phone.trim()) {
      notifyError("Please enter your name and phone number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest(`/public/digital-profile/${encodeURIComponent(profileSlug)}/booking`, {
        method: "POST",
        body: {
          visitorName: form.name.trim(),
          visitorPhone: form.phone.trim(),
          visitorEmail: form.email.trim(),
          notes: form.notes.trim(),
          service: data.serviceLabel || "Appointment",
          date: selectedDate,
          slot: selectedSlot,
          durationMinutes: Number(data.durationMinutes) || 30,
        },
      });
      setConfirmed(
        res?.data?.booking || {
          visitorName: form.name.trim(),
          date: selectedDate,
          slot: selectedSlot,
          service: data.serviceLabel || "Appointment",
          durationMinutes: Number(data.durationMinutes) || 30,
        }
      );
      setBookedSlots((prev) => new Set([...prev, selectedSlot]));
      onTrack?.("cta_click", `booking:${selectedDate} ${selectedSlot}`);
      notifySuccess(t("bookingConfirmed"));
    } catch (err) {
      notifyError(err?.message || "Could not submit booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!slots.length && !preview) return null;

  if (confirmed) {
    const waDigits = String(data.whatsappNumber || fallbackPhone || "").replace(/\D/g, "");
    const waMsg = `Hi ${profileName || ""}, I just requested an appointment for ${confirmed.service || "a consultation"} on ${confirmed.date} at ${confirmed.slot}. Name: ${confirmed.visitorName}, Phone: ${form.phone}.`;
    const waHref = waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waMsg)}` : "";

    return (
      <div className="ifb-confirm-box">
        <CheckCircle2 size={26} color="#16a34a" style={{ margin: "0 auto" }} />
        <strong>{t("bookingConfirmed")}</strong>
        <p>
          {confirmed.date} · {confirmed.slot}
        </p>
        <p>{t("bookingSentNote")}</p>
        <div className="ifb-btn-row" style={{ marginTop: 6 }}>
          <button
            type="button"
            className="ifb-btn is-primary"
            onClick={() =>
              downloadBookingIcs({
                title: `${confirmed.service || "Appointment"} with ${profileName || "Blinq"}`,
                description: `Booked by ${confirmed.visitorName} (${form.phone})`,
                date: confirmed.date,
                slot: confirmed.slot,
                durationMinutes: confirmed.durationMinutes || 30,
              })
            }
          >
            <CalendarPlus size={14} /> {t("addToCalendar")}
          </button>
          {waHref && (
            <a href={waHref} target="_blank" rel="noreferrer" className="ifb-btn is-wa">
              <MessageCircle size={14} /> {t("confirmOnWhatsapp")}
            </a>
          )}
        </div>
        <button
          type="button"
          className="ifb-icon-btn"
          style={{ margin: "4px auto 0" }}
          onClick={() => {
            setConfirmed(null);
            setSelectedSlot("");
          }}
        >
          {t("bookAnother")}
        </button>
      </div>
    );
  }

  return (
    <form className="ifb-card" onSubmit={handleSubmit}>
      {data.serviceLabel && (
        <span className="ifb-pill-badge">
          {data.serviceLabel} · {Number(data.durationMinutes) || 30} min
        </span>
      )}

      <div>
        <span className="ifb-label">{t("selectDate")}</span>
        <div className="ifb-date-strip">
          {dates.map((d) => (
            <button
              key={d.iso}
              type="button"
              className={`ifb-date-chip ${selectedDate === d.iso ? "is-active" : ""}`}
              onClick={() => {
                setSelectedDate(d.iso);
                setSelectedSlot("");
              }}
            >
              <small>{d.weekday}</small>
              <strong>{d.dayNum}</strong>
              <small>{d.month}</small>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="ifb-label">{t("selectSlot")}</span>
        {slots.length === 0 ? (
          <p className="dpv-empty-hint">{t("noSlots")}</p>
        ) : (
          <div className="ifb-slots">
            {slots.map((slot) => {
              const isBooked = bookedSlots.has(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={isBooked}
                  className={`ifb-slot ${selectedSlot === slot ? "is-active" : ""}`}
                  onClick={() => setSelectedSlot(slot)}
                >
                  {isBooked ? t("booked") : slot}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="ifb-form-grid">
        <input
          type="text"
          className="ifb-input"
          placeholder={t("fullName")}
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          required
        />
        <input
          type="tel"
          className="ifb-input"
          placeholder={t("phone")}
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          required
        />
        <input
          type="email"
          className="ifb-input"
          placeholder={t("emailOptional")}
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        />
        <textarea
          rows={2}
          className="ifb-input"
          placeholder={t("notesOptional")}
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
        />
      </div>

      <button type="submit" className="ifb-btn is-primary" disabled={submitting}>
        {submitting ? "..." : t("confirmBooking")}
      </button>
    </form>
  );
}

export function RateCardBlock({ data = {}, preview, profileSlug, onTrack }) {
  const packages = Array.isArray(data.packages) ? data.packages : [];
  const currency = data.currency || "₹";
  const showForm = data.showForm !== false;

  const [selectedPkg, setSelectedPkg] = useState("");
  const [form, setForm] = useState({
    brandName: "",
    contactName: "",
    email: "",
    phone: "",
    budget: "",
    brief: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  if (!packages.length && !showForm && !preview) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (preview) {
      notifySuccess("Brands can submit collab enquiries here on your live profile.");
      return;
    }
    if (!form.brandName.trim() || (!form.email.trim() && !form.phone.trim())) {
      notifyError("Enter your brand name and either an email or phone number.");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest(`/public/digital-profile/${encodeURIComponent(profileSlug)}/collab`, {
        method: "POST",
        body: {
          brandName: form.brandName.trim(),
          contactName: form.contactName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          packageName: selectedPkg,
          budget: form.budget.trim(),
          brief: form.brief.trim(),
        },
      });
      setSent(true);
      onTrack?.("cta_click", `collab:${form.brandName.trim()}`);
      notifySuccess("Collab enquiry sent!");
    } catch (err) {
      notifyError(err?.message || "Could not send enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ifb-card">
      {data.intro && (
        <p className="ifb-item-desc" style={{ margin: 0, fontSize: "0.82rem" }}>
          {data.intro}
        </p>
      )}

      {packages.length > 0 && (
        <div className="ifb-cat-list">
          {packages.map((pkg, idx) => {
            const label = pkg.name || `Package ${idx + 1}`;
            const isSelected = selectedPkg === label;
            return (
              <div
                key={pkg.id || idx}
                className="ifb-item"
                style={{
                  borderColor: isSelected ? "var(--dpv-primary)" : undefined,
                  cursor: showForm ? "pointer" : "default",
                }}
                onClick={() => showForm && setSelectedPkg(isSelected ? "" : label)}
              >
                <div className="ifb-item-body">
                  <div className="ifb-item-head">
                    <strong>{label}</strong>
                    {Number(pkg.price) > 0 && (
                      <span className="ifb-item-price">
                        {currency}
                        {Number(pkg.price).toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                  {pkg.deliverables && <p className="ifb-item-desc">{pkg.deliverables}</p>}
                  {pkg.turnaround && (
                    <small style={{ display: "block", marginTop: 4, color: "var(--dpv-muted)", fontSize: "0.7rem" }}>
                      Delivery: {pkg.turnaround}
                    </small>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        sent ? (
          <div className="ifb-confirm-box">
            <CheckCircle2 size={24} color="#16a34a" style={{ margin: "0 auto" }} />
            <strong>Collab enquiry sent!</strong>
            <p>We&apos;ll review your brief and reach out soon.</p>
            <button
              type="button"
              className="ifb-icon-btn"
              style={{ margin: "0 auto" }}
              onClick={() => {
                setSent(false);
                setForm({ brandName: "", contactName: "", email: "", phone: "", budget: "", brief: "" });
              }}
            >
              Send another enquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="ifb-form-grid" style={{ paddingTop: 6, borderTop: "1px solid var(--dpv-card-border)" }}>
            <span className="ifb-label" style={{ marginBottom: 2 }}>
              Pitch a Collaboration {selectedPkg ? `· ${selectedPkg}` : ""}
            </span>
            <input
              type="text"
              className="ifb-input"
              placeholder="Brand / Company name *"
              value={form.brandName}
              onChange={(e) => setForm((f) => ({ ...f, brandName: e.target.value }))}
              required
            />
            <input
              type="text"
              className="ifb-input"
              placeholder="Your name"
              value={form.contactName}
              onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
            />
            <input
              type="email"
              className="ifb-input"
              placeholder="Work email *"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
            <input
              type="tel"
              className="ifb-input"
              placeholder="Phone / WhatsApp"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
            <input
              type="text"
              className="ifb-input"
              placeholder={`Estimated budget (e.g. ${currency}25,000)`}
              value={form.budget}
              onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
            />
            <textarea
              rows={2}
              className="ifb-input"
              placeholder="Campaign brief, timeline & deliverables..."
              value={form.brief}
              onChange={(e) => setForm((f) => ({ ...f, brief: e.target.value }))}
            />
            <button type="submit" className="ifb-btn is-primary" disabled={submitting}>
              {submitting ? "Sending..." : "Send Collab Enquiry"}
            </button>
          </form>
        )
      )}
    </div>
  );
}

function toVideoEmbedUrl(rawUrl = "") {
  const url = String(rawUrl || "").trim();
  if (!url) return "";
  try {
    const parsed = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();

    // YouTube
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}?rel=0` : "";
    }
    if (host.includes("youtube.com") || host.includes("youtube-nocookie.com")) {
      if (parsed.pathname.startsWith("/embed/")) {
        const id = parsed.pathname.split("/")[2];
        return id ? `https://www.youtube.com/embed/${id}?rel=0` : "";
      }
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.split("/")[2];
        return id ? `https://www.youtube.com/embed/${id}?rel=0` : "";
      }
      const v = parsed.searchParams.get("v");
      return v ? `https://www.youtube.com/embed/${v}?rel=0` : "";
    }

    // Vimeo
    if (host.includes("vimeo.com")) {
      const parts = parsed.pathname.split("/").filter(Boolean);
      const id = parts.find((p) => /^\d+$/.test(p));
      return id ? `https://player.vimeo.com/video/${id}` : "";
    }

    // Spotify (track, album, playlist, episode, show)
    if (host === "open.spotify.com") {
      const cleanPath = parsed.pathname.replace(/^\/intl-[a-z-]+/i, "");
      const match = cleanPath.match(/^\/(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/);
      if (match) {
        return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator`;
      }
    }
    return "";
  } catch {
    return "";
  }
}

export function VideosBlock({ data = {}, preview }) {
  const items = Array.isArray(data.items) ? data.items : [];
  const validItems = items
    .map((item, idx) => ({
      key: item.id || item._id || idx,
      title: item.title || "",
      url: item.url || "",
      embedUrl: toVideoEmbedUrl(item.url),
    }))
    .filter((v) => v.embedUrl);

  if (!validItems.length && !preview) return null;
  if (!validItems.length) {
    return (
      <p className="dpv-empty-hint">
        Paste a YouTube, Shorts, or Vimeo link inside the editor to embed it here.
      </p>
    );
  }

  return (
    <div className="ifb-cat-list">
      {validItems.map((vid) => {
        const isSpotify = vid.embedUrl.includes("open.spotify.com/embed");
        return (
          <div key={vid.key} className="ifb-video-card">
            <div className={`ifb-video-frame ${isSpotify ? "is-spotify" : ""}`}>
              <iframe
                src={vid.embedUrl}
                title={vid.title || (isSpotify ? "Spotify embed" : "Embedded video")}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            {vid.title && <strong className="ifb-video-title">{vid.title}</strong>}
          </div>
        );
      })}
    </div>
  );
}
