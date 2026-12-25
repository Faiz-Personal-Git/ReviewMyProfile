import { useCallback, useEffect, useState } from "react";
import { Check, Plus, Trash2, X } from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import Loader from "../common/Loader.jsx";

const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const PRESET_SLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
  "07:00 PM",
];

export function UpiPaymentEditor({ data = {}, onChange }) {
  const update = (patch) => onChange({ ...data, ...patch });
  return (
    <div className="dbp-field-grid">
      <label className="dbp-field">
        <span>UPI ID *</span>
        <input
          type="text"
          className="dbp-input"
          placeholder="yourname@okaxis"
          value={data.upiId || ""}
          onChange={(e) => update({ upiId: e.target.value })}
        />
      </label>
      <label className="dbp-field">
        <span>Payee Name</span>
        <input
          type="text"
          className="dbp-input"
          placeholder="Shown inside UPI apps"
          value={data.payeeName || ""}
          onChange={(e) => update({ payeeName: e.target.value })}
        />
      </label>
      <label className="dbp-field">
        <span>Fixed Amount (optional, ₹)</span>
        <input
          type="number"
          min="0"
          className="dbp-input"
          placeholder="Leave blank for open amount"
          value={data.amount || ""}
          onChange={(e) => update({ amount: e.target.value })}
        />
      </label>
      <label className="dbp-field">
        <span>Payment Note (optional)</span>
        <input
          type="text"
          className="dbp-input"
          placeholder="e.g. Consultation Fee"
          value={data.note || ""}
          onChange={(e) => update({ note: e.target.value })}
        />
      </label>
    </div>
  );
}

export function WifiShareEditor({ data = {}, onChange }) {
  const update = (patch) => onChange({ ...data, ...patch });
  return (
    <div className="dbp-field-grid">
      <label className="dbp-field">
        <span>Wi-Fi Network Name (SSID) *</span>
        <input
          type="text"
          className="dbp-input"
          placeholder="Cafe_Guest_5G"
          value={data.networkName || ""}
          onChange={(e) => update({ networkName: e.target.value })}
        />
      </label>
      <label className="dbp-field">
        <span>Security</span>
        <select
          className="dbp-input"
          value={data.security || "WPA"}
          onChange={(e) => update({ security: e.target.value })}
        >
          <option value="WPA">WPA / WPA2 / WPA3</option>
          <option value="WEP">WEP</option>
          <option value="nopass">Open (No Password)</option>
        </select>
      </label>
      {(data.security || "WPA") !== "nopass" && (
        <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
          <span>Wi-Fi Password</span>
          <input
            type="text"
            className="dbp-input"
            placeholder="Enter guest Wi-Fi password"
            value={data.password || ""}
            onChange={(e) => update({ password: e.target.value })}
          />
        </label>
      )}
    </div>
  );
}

export function CatalogueEditor({ data = {}, onChange, onUploadImage }) {
  const items = Array.isArray(data.items) ? data.items : [];
  const update = (patch) => onChange({ ...data, ...patch });

  const addItem = () => {
    update({
      items: [
        ...items,
        {
          id: `cat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          name: "",
          category: "",
          price: "",
          description: "",
          image: "",
        },
      ],
    });
  };

  const updateItem = (idx, patch) => {
    const next = items.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    update({ items: next });
  };

  const removeItem = (idx) => {
    update({ items: items.filter((_, i) => i !== idx) });
  };

  const handleImagePick = async (idx, file) => {
    if (!file || !onUploadImage) return;
    try {
      const uploadedUrl = await onUploadImage(file);
      if (uploadedUrl) {
        updateItem(idx, { image: uploadedUrl });
        notifySuccess("Item image uploaded.");
      }
    } catch (err) {
      notifyError(err?.message || "Image upload failed.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="dbp-field-grid">
        <label className="dbp-field">
          <span>WhatsApp Order Number</span>
          <input
            type="tel"
            className="dbp-input"
            placeholder="+91 98765 43210"
            value={data.whatsappNumber || ""}
            onChange={(e) => update({ whatsappNumber: e.target.value })}
          />
        </label>
        <label className="dbp-field">
          <span>Currency</span>
          <input
            type="text"
            className="dbp-input"
            placeholder="₹"
            value={data.currency || "₹"}
            onChange={(e) => update({ currency: e.target.value })}
          />
        </label>
        <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
          <span>PDF Menu / Catalogue Link (optional)</span>
          <input
            type="url"
            className="dbp-input"
            placeholder="https://drive.google.com/..."
            value={data.pdfUrl || ""}
            onChange={(e) => update({ pdfUrl: e.target.value })}
          />
        </label>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((item, idx) => (
          <div
            key={item.id || idx}
            style={{
              border: "1px solid rgba(25,22,16,0.1)",
              borderRadius: 12,
              padding: 10,
              background: "#faf7f0",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ fontSize: 12 }}>Item #{idx + 1}</strong>
              <button
                type="button"
                className="dbp-icon-btn is-danger"
                title="Remove item"
                onClick={() => removeItem(idx)}
              >
                <Trash2 size={14} />
              </button>
            </div>
            <div className="dbp-field-grid">
              <label className="dbp-field">
                <span>Name *</span>
                <input
                  type="text"
                  className="dbp-input"
                  placeholder="e.g. Cold Coffee"
                  value={item.name || ""}
                  onChange={(e) => updateItem(idx, { name: e.target.value })}
                />
              </label>
              <label className="dbp-field">
                <span>Price ({data.currency || "₹"})</span>
                <input
                  type="number"
                  min="0"
                  className="dbp-input"
                  placeholder="199"
                  value={item.price || ""}
                  onChange={(e) => updateItem(idx, { price: e.target.value })}
                />
              </label>
              <label className="dbp-field">
                <span>Category</span>
                <input
                  type="text"
                  className="dbp-input"
                  placeholder="Drinks / Services / Cakes"
                  value={item.category || ""}
                  onChange={(e) => updateItem(idx, { category: e.target.value })}
                />
              </label>
              {onUploadImage && (
                <label className="dbp-field">
                  <span>Photo (optional)</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="dbp-input"
                    onChange={(e) => handleImagePick(idx, e.target.files?.[0])}
                  />
                </label>
              )}
              <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
                <span>Description</span>
                <input
                  type="text"
                  className="dbp-input"
                  placeholder="Short description..."
                  value={item.description || ""}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      <button type="button" className="dbp-add-sub" onClick={addItem}>
        <Plus size={14} /> Add catalogue item
      </button>
    </div>
  );
}

export function BookingEditor({ data = {}, onChange, productSlug }) {
  const [slotInput, setSlotInput] = useState("");
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  const availableDays = Array.isArray(data.availableDays)
    ? data.availableDays
    : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const timeSlots = Array.isArray(data.timeSlots) ? data.timeSlots : [];

  const update = (patch) => onChange({ ...data, ...patch });

  const toggleDay = (day) => {
    const next = availableDays.includes(day)
      ? availableDays.filter((d) => d !== day)
      : [...availableDays, day];
    update({ availableDays: next });
  };

  const addSlot = (slot) => {
    const clean = String(slot || "").trim();
    if (!clean || timeSlots.includes(clean)) return;
    update({ timeSlots: [...timeSlots, clean] });
    setSlotInput("");
  };

  const removeSlot = (slot) => {
    update({ timeSlots: timeSlots.filter((s) => s !== slot) });
  };

  const loadBookings = useCallback(async () => {
    if (!productSlug) return;
    setLoadingBookings(true);
    try {
      const res = await apiRequest(`/profile-cards/${encodeURIComponent(productSlug)}/bookings`);
      setBookings(Array.isArray(res?.data?.bookings) ? res.data.bookings : []);
    } catch {
      // ignore if user has no active profile yet
    } finally {
      setLoadingBookings(false);
    }
  }, [productSlug]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const setStatus = async (bookingId, status) => {
    try {
      await apiRequest(
        `/profile-cards/${encodeURIComponent(productSlug)}/bookings/${bookingId}`,
        { method: "PATCH", body: { status } }
      );
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? { ...b, status } : b)));
      notifySuccess(`Booking marked ${status}.`);
    } catch (err) {
      notifyError(err?.message || "Failed to update booking.");
    }
  };

  const removeBooking = async (bookingId) => {
    try {
      await apiRequest(
        `/profile-cards/${encodeURIComponent(productSlug)}/bookings/${bookingId}`,
        { method: "DELETE" }
      );
      setBookings((prev) => prev.filter((b) => b._id !== bookingId));
      notifySuccess("Booking deleted.");
    } catch (err) {
      notifyError(err?.message || "Failed to delete booking.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="dbp-field-grid">
        <label className="dbp-field">
          <span>Service / Slot Label</span>
          <input
            type="text"
            className="dbp-input"
            placeholder="Consultation / Demo Call"
            value={data.serviceLabel || ""}
            onChange={(e) => update({ serviceLabel: e.target.value })}
          />
        </label>
        <label className="dbp-field">
          <span>Duration (minutes)</span>
          <input
            type="number"
            min="5"
            max="240"
            className="dbp-input"
            value={data.durationMinutes || 30}
            onChange={(e) => update({ durationMinutes: Number(e.target.value) || 30 })}
          />
        </label>
        <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
          <span>WhatsApp Number for Confirmation</span>
          <input
            type="tel"
            className="dbp-input"
            placeholder="+91 98765 43210"
            value={data.whatsappNumber || ""}
            onChange={(e) => update({ whatsappNumber: e.target.value })}
          />
        </label>
      </div>

      <div className="dbp-field">
        <span>Available Days</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
          {ALL_DAYS.map((day) => {
            const active = availableDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                style={{
                  border: active ? "1px solid #1e1d1a" : "1px solid rgba(25,22,16,0.14)",
                  background: active ? "#1e1d1a" : "#ffffff",
                  color: active ? "#fffdf8" : "#4b463d",
                  borderRadius: 999,
                  padding: "4px 10px",
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      <div className="dbp-field">
        <span>Time Slots</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
          {timeSlots.map((slot) => (
            <span
              key={slot}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                background: "#f2edfe",
                color: "#5b21b6",
                borderRadius: 999,
                padding: "4px 10px",
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              {slot}
              <button
                type="button"
                onClick={() => removeSlot(slot)}
                style={{ border: 0, background: "transparent", cursor: "pointer", padding: 0, display: "flex" }}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          <input
            type="text"
            className="dbp-input"
            placeholder="e.g. 05:30 PM"
            value={slotInput}
            onChange={(e) => setSlotInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSlot(slotInput);
              }
            }}
          />
          <button
            type="button"
            className="dbp-add-sub"
            style={{ width: "auto", whiteSpace: "nowrap", alignSelf: "stretch" }}
            onClick={() => addSlot(slotInput)}
          >
            + Add
          </button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
          {PRESET_SLOTS.filter((s) => !timeSlots.includes(s)).slice(0, 6).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addSlot(s)}
              style={{
                border: "1px dashed rgba(25,22,16,0.22)",
                background: "transparent",
                color: "#6b6559",
                borderRadius: 999,
                padding: "2px 8px",
                fontSize: 11,
                cursor: "pointer",
              }}
            >
              + {s}
            </button>
          ))}
        </div>
      </div>

      {/* Live Incoming Bookings Manager */}
      {productSlug && (
        <div
          style={{
            marginTop: 4,
            paddingTop: 12,
            borderTop: "1px solid rgba(25,22,16,0.1)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <strong style={{ fontSize: 12.5 }}>Incoming Appointments ({bookings.length})</strong>
            <button
              type="button"
              onClick={loadBookings}
              style={{ border: 0, background: "transparent", color: "#2563eb", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}
            >
              Refresh
            </button>
          </div>

          {loadingBookings ? (
            <Loader size="sm" label="Loading bookings..." />
          ) : bookings.length === 0 ? (
            <p style={{ margin: 0, fontSize: 12, color: "#6b6559" }}>
              No appointment requests yet.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {bookings.map((b) => (
                <div
                  key={b._id}
                  style={{
                    border: "1px solid rgba(25,22,16,0.1)",
                    borderRadius: 10,
                    padding: 10,
                    background: "#fffdf8",
                    fontSize: 12,
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>{b.visitorName}</strong>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        padding: "2px 7px",
                        borderRadius: 999,
                        background:
                          b.status === "confirmed"
                            ? "#dcfce7"
                            : b.status === "cancelled"
                              ? "#fee2e2"
                              : b.status === "completed"
                                ? "#e0e7ff"
                                : "#fef3c7",
                        color:
                          b.status === "confirmed"
                            ? "#15803d"
                            : b.status === "cancelled"
                              ? "#b91c1c"
                              : b.status === "completed"
                                ? "#3730a3"
                                : "#92400e",
                      }}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div style={{ color: "#6b6559" }}>
                    {b.date} · {b.slot} · {b.visitorPhone}
                  </div>
                  {b.notes && <div style={{ color: "#4b463d" }}>{b.notes}</div>}
                  <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                    {b.status !== "confirmed" && (
                      <button
                        type="button"
                        onClick={() => setStatus(b._id, "confirmed")}
                        style={{
                          border: "1px solid #16a34a",
                          background: "#f0fdf4",
                          color: "#15803d",
                          borderRadius: 8,
                          padding: "3px 8px",
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 3,
                        }}
                      >
                        <Check size={11} /> Confirm
                      </button>
                    )}
                    {b.status !== "completed" && (
                      <button
                        type="button"
                        onClick={() => setStatus(b._id, "completed")}
                        style={{
                          border: "1px solid rgba(25,22,16,0.16)",
                          background: "#fff",
                          color: "#1e1d1a",
                          borderRadius: 8,
                          padding: "3px 8px",
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Done
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeBooking(b._id)}
                      style={{
                        marginLeft: "auto",
                        border: 0,
                        background: "transparent",
                        color: "#b91c1c",
                        cursor: "pointer",
                        padding: "2px 4px",
                      }}
                      title="Delete booking"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function RateCardEditor({ data = {}, onChange }) {
  const packages = Array.isArray(data.packages) ? data.packages : [];
  const update = (patch) => onChange({ ...data, ...patch });

  const addPkg = () => {
    update({
      packages: [
        ...packages,
        {
          id: `rc-${Date.now().toString(36)}`,
          name: "",
          price: "",
          deliverables: "",
          turnaround: "5 days",
        },
      ],
    });
  };

  const updatePkg = (idx, patch) => {
    update({ packages: packages.map((p, i) => (i === idx ? { ...p, ...patch } : p)) });
  };

  const removePkg = (idx) => {
    update({ packages: packages.filter((_, i) => i !== idx) });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="dbp-field-grid">
        <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
          <span>Short Intro</span>
          <input
            type="text"
            className="dbp-input"
            placeholder="Open for sponsorships, UGC & brand reels."
            value={data.intro || ""}
            onChange={(e) => update({ intro: e.target.value })}
          />
        </label>
        <label className="dbp-field">
          <span>Currency</span>
          <input
            type="text"
            className="dbp-input"
            value={data.currency || "₹"}
            onChange={(e) => update({ currency: e.target.value })}
          />
        </label>
        <label className="dbp-field" style={{ justifyContent: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={data.showForm !== false}
              onChange={(e) => update({ showForm: e.target.checked })}
            />
            Show Brand Collab Form
          </span>
        </label>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {packages.map((pkg, idx) => (
          <div
            key={pkg.id || idx}
            style={{
              border: "1px solid rgba(25,22,16,0.1)",
              borderRadius: 12,
              padding: 10,
              background: "#faf7f0",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ fontSize: 12 }}>Package #{idx + 1}</strong>
              <button
                type="button"
                className="dbp-icon-btn is-danger"
                onClick={() => removePkg(idx)}
                title="Remove package"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <div className="dbp-field-grid">
              <label className="dbp-field">
                <span>Package Name</span>
                <input
                  type="text"
                  className="dbp-input"
                  placeholder="e.g. 1 Instagram Reel"
                  value={pkg.name || ""}
                  onChange={(e) => updatePkg(idx, { name: e.target.value })}
                />
              </label>
              <label className="dbp-field">
                <span>Rate ({data.currency || "₹"})</span>
                <input
                  type="number"
                  min="0"
                  className="dbp-input"
                  placeholder="15000"
                  value={pkg.price || ""}
                  onChange={(e) => updatePkg(idx, { price: e.target.value })}
                />
              </label>
              <label className="dbp-field">
                <span>Deliverables</span>
                <input
                  type="text"
                  className="dbp-input"
                  placeholder="1 Reel + Story link + usage rights"
                  value={pkg.deliverables || ""}
                  onChange={(e) => updatePkg(idx, { deliverables: e.target.value })}
                />
              </label>
              <label className="dbp-field">
                <span>Turnaround</span>
                <input
                  type="text"
                  className="dbp-input"
                  placeholder="5 days"
                  value={pkg.turnaround || ""}
                  onChange={(e) => updatePkg(idx, { turnaround: e.target.value })}
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      <button type="button" className="dbp-add-sub" onClick={addPkg}>
        <Plus size={14} /> Add rate card package
      </button>
    </div>
  );
}

export function VideosEditor({ data = {}, onChange }) {
  const items = Array.isArray(data.items) ? data.items : [];
  const update = (nextItems) => onChange({ ...data, items: nextItems });

  const addVideo = () => {
    update([
      ...items,
      {
        id: `vid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        title: "",
        url: "",
      },
    ]);
  };

  const updateItem = (idx, patch) => {
    update(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const removeItem = (idx) => {
    update(items.filter((_, i) => i !== idx));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {items.map((item, idx) => (
        <div
          key={item.id || idx}
          style={{
            border: "1px solid rgba(25,22,16,0.1)",
            borderRadius: 12,
            padding: 10,
            background: "#faf7f0",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong style={{ fontSize: 12 }}>Video #{idx + 1}</strong>
            <button
              type="button"
              className="dbp-icon-btn is-danger"
              title="Remove video"
              onClick={() => removeItem(idx)}
            >
              <Trash2 size={14} />
            </button>
          </div>
          <div className="dbp-field-grid">
            <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
              <span>YouTube / Shorts / Vimeo URL *</span>
              <input
                type="url"
                className="dbp-input"
                placeholder="https://youtube.com/watch?v=... or https://youtu.be/..."
                value={item.url || ""}
                onChange={(e) => updateItem(idx, { url: e.target.value })}
              />
            </label>
            <label className="dbp-field" style={{ gridColumn: "1 / -1" }}>
              <span>Title (optional)</span>
              <input
                type="text"
                className="dbp-input"
                placeholder="e.g. Company Introduction"
                value={item.title || ""}
                onChange={(e) => updateItem(idx, { title: e.target.value })}
              />
            </label>
          </div>
        </div>
      ))}

      <button type="button" className="dbp-add-sub" onClick={addVideo}>
        <Plus size={14} /> Add video
      </button>
    </div>
  );
}
