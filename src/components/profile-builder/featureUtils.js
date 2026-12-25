// Free client-side helpers for UPI deep links, Wi-Fi QR strings, WhatsApp orders, and .ics calendar invites.

export function buildUpiUri({ upiId, payeeName, amount, note } = {}) {
  const pa = String(upiId || "").trim();
  if (!pa) return "";
  const params = new URLSearchParams({ pa, cu: "INR" });
  const pn = String(payeeName || "").trim();
  if (pn) params.set("pn", pn);
  const numAmt = Number(amount);
  if (Number.isFinite(numAmt) && numAmt > 0) {
    params.set("am", numAmt.toFixed(2).replace(/\.00$/, ""));
  }
  const tn = String(note || "").trim();
  if (tn) params.set("tn", tn.slice(0, 80));
  return `upi://pay?${params.toString()}`;
}

function escapeWifiValue(str = "") {
  return String(str).replace(/([\\;,:"])/g, "\\$1");
}

export function buildWifiQrString({ networkName, password, security = "WPA", hidden = false } = {}) {
  const ssid = String(networkName || "").trim();
  if (!ssid) return "";
  const sec = ["WPA", "WEP", "nopass"].includes(security) ? security : "WPA";
  const pass = sec === "nopass" ? "" : String(password || "");
  return `WIFI:T:${sec};S:${escapeWifiValue(ssid)};P:${escapeWifiValue(pass)};H:${hidden ? "true" : "false"};;`;
}

export function buildWhatsappOrderUrl({ phone, items = [], currency = "₹", storeName = "" } = {}) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits || !items.length) return "";
  const lines = [
    storeName ? `Hi ${storeName}, I'd like to place an order:` : "Hi, I'd like to place an order:",
    "",
  ];
  let total = 0;
  items.forEach(({ item, qty }) => {
    const price = Number(item.price) || 0;
    const lineTotal = price * qty;
    total += lineTotal;
    lines.push(
      `• ${item.name} × ${qty}${price > 0 ? ` — ${currency}${lineTotal.toLocaleString("en-IN")}` : ""}`
    );
  });
  if (total > 0) {
    lines.push("", `Total: ${currency}${total.toLocaleString("en-IN")}`);
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function getNextAvailableDates(availableDays = [], count = 14) {
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const allowed =
    Array.isArray(availableDays) && availableDays.length > 0
      ? new Set(availableDays.map((d) => String(d).slice(0, 3).toLowerCase()))
      : new Set(["mon", "tue", "wed", "thu", "fri", "sat"]);

  const dates = [];
  const today = new Date();
  for (let i = 0; i < 45 && dates.length < count; i += 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const short = dayNames[d.getDay()];
    if (!allowed.has(short.toLowerCase())) continue;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    dates.push({
      iso: `${y}-${m}-${day}`,
      weekday: short,
      dayNum: d.getDate(),
      month: d.toLocaleString("en-US", { month: "short" }),
    });
  }
  return dates;
}

function parseSlotStart(dateIso, slotStr) {
  const [y, m, d] = String(dateIso || "").split("-").map(Number);
  const match = String(slotStr || "").trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  let hours = 10;
  let minutes = 0;
  if (match) {
    hours = parseInt(match[1], 10);
    minutes = parseInt(match[2], 10);
    const period = (match[3] || "").toUpperCase();
    if (period === "PM" && hours < 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
  }
  return new Date(y, (m || 1) - 1, d || 1, hours, minutes, 0);
}

function formatIcsDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00Z`
  );
}

export function downloadBookingIcs({ title, description, date, slot, durationMinutes = 30 }) {
  const start = parseSlotStart(date, slot);
  const end = new Date(start.getTime() + (Number(durationMinutes) || 30) * 60000);
  const escapeIcs = (s = "") =>
    String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Blinq//Profile Booking//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@blinq.in`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:${escapeIcs(title || "Appointment")}`,
    `DESCRIPTION:${escapeIcs(description || "Booked via Blinq profile")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `appointment-${date}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
