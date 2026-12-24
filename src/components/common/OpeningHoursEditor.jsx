import { Check, Clock, Copy, RotateCcw, Trash2 } from "lucide-react";
import { confirmAction } from "../../common/notifications.js";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_FULL = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

const MODES = [
  { id: "same", title: "Same every day", subtitle: "One set of hours" },
  { id: "different", title: "Different by day", subtitle: "Set each day" },
  { id: "24h", title: "Open 24 hours", subtitle: "Every day, all day" },
  { id: "online", title: "Online · anytime", subtitle: "No fixed hours" },
];

export function formatTime12h(value = "") {
  if (!value || !/^\d{1,2}:\d{2}$/.test(value)) return value || "";
  const [hStr, mStr] = value.split(":");
  const h = Number(hStr);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${suffix}`;
}

export function parseOpeningHours(raw) {
  const list = Array.isArray(raw) ? raw : [];
  const defaultRows = DAYS.map((day) => ({
    day,
    open: "09:00",
    close: "18:00",
    closed: false,
    is24h: false,
  }));

  if (!list.length) {
    return {
      mode: "same",
      sameOpen: "09:00",
      sameClose: "18:00",
      sameDays: [...DAYS],
      rows: defaultRows,
    };
  }

  const first = list[0] || {};
  const explicitMode = first.mode;

  if (explicitMode === "24h") {
    return { mode: "24h", sameOpen: "00:00", sameClose: "23:59", sameDays: [...DAYS], rows: defaultRows };
  }
  if (explicitMode === "online") {
    return { mode: "online", sameOpen: "09:00", sameClose: "18:00", sameDays: [...DAYS], rows: defaultRows };
  }

  const mappedRows = DAYS.map((day) => {
    const match = list.find(
      (item) =>
        String(item?.day || "").toLowerCase().startsWith(day.toLowerCase())
    );
    if (!match) {
      return { day, open: "09:00", close: "18:00", closed: true, is24h: false };
    }
    return {
      day,
      open: match.open || match.opens || "09:00",
      close: match.close || match.closes || "18:00",
      closed: Boolean(match.closed),
      is24h: Boolean(match.is24h),
    };
  });

  if (explicitMode === "same") {
    const openRow = mappedRows.find((r) => !r.closed) || mappedRows[0];
    return {
      mode: "same",
      sameOpen: openRow.open || "09:00",
      sameClose: openRow.close || "18:00",
      sameDays: mappedRows.filter((r) => !r.closed).map((r) => r.day),
      rows: mappedRows,
    };
  }

  return {
    mode: "different",
    sameOpen: mappedRows[0].open || "09:00",
    sameClose: mappedRows[0].close || "18:00",
    sameDays: mappedRows.filter((r) => !r.closed).map((r) => r.day),
    rows: mappedRows,
  };
}

function serializeSchedule(state) {
  if (state.mode === "24h") {
    return [
      {
        mode: "24h",
        day: "Every day",
        open: "00:00",
        close: "23:59",
        opens: "00:00",
        closes: "23:59",
        closed: false,
        is24h: true,
        label: "Open 24 hours",
      },
    ];
  }
  if (state.mode === "online") {
    return [
      {
        mode: "online",
        day: "Online",
        open: "",
        close: "",
        opens: "",
        closes: "",
        closed: false,
        is24h: false,
        label: "Online · anytime",
      },
    ];
  }
  if (state.mode === "same") {
    const openSet = new Set(state.sameDays || []);
    return DAYS.map((day) => {
      const closed = !openSet.has(day);
      return {
        mode: "same",
        day,
        open: closed ? "" : state.sameOpen || "",
        close: closed ? "" : state.sameClose || "",
        opens: closed ? "" : state.sameOpen || "",
        closes: closed ? "" : state.sameClose || "",
        closed,
        is24h: false,
      };
    });
  }
  return (state.rows || []).map((row) => ({
    mode: "different",
    day: row.day,
    open: row.closed ? "" : row.is24h ? "00:00" : row.open || "",
    close: row.closed ? "" : row.is24h ? "23:59" : row.close || "",
    opens: row.closed ? "" : row.is24h ? "00:00" : row.open || "",
    closes: row.closed ? "" : row.is24h ? "23:59" : row.close || "",
    closed: Boolean(row.closed),
    is24h: Boolean(row.is24h),
  }));
}

export function getLiveOpenStatus(raw) {
  const list = Array.isArray(raw) ? raw : [];
  if (!list.length) return null;
  const first = list[0];
  if (first?.mode === "24h") return { open: true, label: "Open 24 hours" };
  if (first?.mode === "online") return { open: true, label: "Available anytime online" };

  const now = new Date();
  const jsDay = now.getDay(); // 0=Sun..6=Sat
  const dayKey = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][jsDay];
  const entry = list.find((item) =>
    String(item?.day || "").toLowerCase().startsWith(dayKey.toLowerCase())
  );
  if (!entry || entry.closed) return { open: false, label: "Closed today" };
  if (entry.is24h) return { open: true, label: "Open 24 hours today" };

  const openStr = entry.open || entry.opens || "";
  const closeStr = entry.close || entry.closes || "";
  if (!openStr || !closeStr) return { open: true, label: "Open today" };

  const toMins = (t) => {
    const [h, m] = t.split(":").map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  };
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const openMins = toMins(openStr);
  const closeMins = toMins(closeStr);
  const isOpen =
    closeMins >= openMins
      ? nowMins >= openMins && nowMins <= closeMins
      : nowMins >= openMins || nowMins <= closeMins;

  return {
    open: isOpen,
    label: isOpen
      ? `Open now · until ${formatTime12h(closeStr)}`
      : `Closed · opens ${formatTime12h(openStr)}`,
  };
}

/**
 * Shared Blinq-themed Opening Hours (weekly) Editor
 * Matches all 4 modes: Same every day, Different by day, Open 24 hours, Online · anytime.
 */
export default function OpeningHoursEditor({ value = [], onChange }) {
  const state = parseOpeningHours(value);
  const hasSaved = Array.isArray(value) && value.length > 0;

  const commit = (nextState) => onChange(serializeSchedule(nextState));

  const setMode = (mode) => commit({ ...state, mode });

  const toggleSameDay = (day) => {
    const exists = state.sameDays.includes(day);
    const nextDays = exists
      ? state.sameDays.filter((d) => d !== day)
      : DAYS.filter((d) => d === day || state.sameDays.includes(d));
    commit({ ...state, sameDays: nextDays });
  };

  const updateRow = (day, patch) => {
    const nextRows = state.rows.map((r) => (r.day === day ? { ...r, ...patch } : r));
    commit({ ...state, rows: nextRows });
  };

  const copyFirstOpenToAll = () => {
    const source = state.rows.find((r) => !r.closed) || state.rows[0];
    const nextRows = state.rows.map((r) =>
      r.closed ? r : { ...r, open: source.open, close: source.close, is24h: source.is24h }
    );
    commit({ ...state, rows: nextRows });
  };

  const handleReset = () =>
    commit({
      mode: "same",
      sameOpen: "09:00",
      sameClose: "18:00",
      sameDays: [...DAYS],
      rows: DAYS.map((day) => ({
        day,
        open: "09:00",
        close: "18:00",
        closed: false,
        is24h: false,
      })),
    });

  const handleClear = async () => {
    const ok = await confirmAction({
      title: "Clear opening hours?",
      message: "Your weekly opening hours will be removed from the draft.",
      confirmLabel: "Clear hours",
      tone: "danger",
    });
    if (ok) onChange([]);
  };

  return (
    <article className="bq-bento flex flex-col gap-4 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
            <Clock size={18} />
          </span>
          <div>
            <h2 className="text-[17px] font-bold text-[#1e1d1a]">
              Opening hours (weekly)
            </h2>
            <p className="text-[12.5px] text-[#6f6a5f]">
              Choose how your business hours appear on your public profile.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            title="Reset to default Mon–Sun 9:00–18:00"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#e3dac6] bg-[#fffdf8] text-[#46423a] transition hover:bg-[#fef4d1] hover:border-[#eab308]"
          >
            <RotateCcw size={15} />
          </button>
          {hasSaved && (
            <button
              type="button"
              onClick={handleClear}
              title="Clear opening hours"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] text-[#b91c1c] transition hover:bg-[#fbe1e1]"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      {/* 4 Mode Selector Cards (Blinq Cream + Gold Theme) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {MODES.map((m) => {
          const active = state.mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`relative flex flex-col items-start gap-0.5 rounded-2xl border-2 px-4 py-3.5 text-left transition ${
                active
                  ? "border-[#eab308] bg-[#fef9e7] shadow-[0_0_0_3px_rgba(234,179,8,0.16)]"
                  : "border-[#ece4d2] bg-[#fffdf8] hover:border-[#d6c8a8]"
              }`}
            >
              <strong
                className={`text-[14px] font-bold ${
                  active ? "text-[#78350f]" : "text-[#1e1d1a]"
                }`}
              >
                {m.title}
              </strong>
              <span className="text-[12px] text-[#6f6a5f]">{m.subtitle}</span>
              {active && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#d99b06] bg-gradient-to-b from-[#fde047] to-[#eab308] text-[#1e1d1a] shadow-xs">
                  <Check size={11} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Mode 1: Same every day */}
      {state.mode === "same" && (
        <div className="flex flex-col gap-4 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="min-w-[54px] text-[13px] font-bold text-[#1e1d1a]">
              Hours
            </span>
            <input
              type="time"
              aria-label="Opening time"
              value={state.sameOpen}
              onChange={(e) => commit({ ...state, sameOpen: e.target.value })}
              className="rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2 text-[13.5px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
            />
            <span className="font-bold text-[#7a7364]">–</span>
            <input
              type="time"
              aria-label="Closing time"
              value={state.sameClose}
              onChange={(e) => commit({ ...state, sameClose: e.target.value })}
              className="rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2 text-[13.5px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
            />
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="text-[12px] font-medium text-[#6f6a5f]">
              Open on — tap a day to mark it closed
            </span>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day) => {
                const isOpen = state.sameDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleSameDay(day)}
                    title={DAY_FULL[day]}
                    className={`rounded-full border px-4 py-1.5 text-[12.5px] font-bold transition ${
                      isOpen
                        ? "border-[#d99b06] bg-gradient-to-b from-[#fde047] to-[#eab308] text-[#1e1d1a] shadow-xs"
                        : "border-[#dfd6c1] bg-[#fffdf8] text-[#8a8272] line-through"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Different by day */}
      {state.mode === "different" && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-[#6f6a5f]">
              Set one day&apos;s hours, then copy them to the week.
            </span>
            <button
              type="button"
              onClick={copyFirstOpenToAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3 py-1.5 text-[12px] font-bold text-[#1e1d1a] transition hover:border-[#eab308] hover:bg-[#fef4d1]"
            >
              <Copy size={13} /> Copy to all
            </button>
          </div>

          <div className="divide-y divide-[#ece4d2] overflow-hidden rounded-2xl border border-[#ece4d2] bg-[#fffdf8]">
            {state.rows.map((row) => (
              <div
                key={row.day}
                className="flex flex-wrap items-center gap-3 px-4 py-2.5"
              >
                <span className="w-10 text-[13px] font-bold text-[#1e1d1a]">
                  {row.day}
                </span>

                <button
                  type="button"
                  role="switch"
                  aria-checked={!row.closed}
                  aria-label={`${DAY_FULL[row.day]} open`}
                  onClick={() => updateRow(row.day, { closed: !row.closed })}
                  className={`flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition ${
                    !row.closed
                      ? "justify-end border-[#d99b06] bg-gradient-to-b from-[#fde047] to-[#eab308]"
                      : "justify-start border-[#d5cebd] bg-[#e9e3d5]"
                  }`}
                >
                  <span className="h-4.5 w-4.5 rounded-full bg-white shadow-xs" />
                </button>

                {row.closed ? (
                  <span className="flex-1 text-[12.5px] font-semibold text-[#938c7e]">
                    Closed
                  </span>
                ) : row.is24h ? (
                  <span className="flex-1 text-[12.5px] font-bold text-[#92400e]">
                    Open 24 hours
                  </span>
                ) : (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    <input
                      type="time"
                      value={row.open}
                      onChange={(e) => updateRow(row.day, { open: e.target.value })}
                      className="rounded-xl border border-[#e3dac6] bg-[#f8f3e6]/70 px-3 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308] focus:bg-white"
                    />
                    <span className="text-[#8c8474]">–</span>
                    <input
                      type="time"
                      value={row.close}
                      onChange={(e) => updateRow(row.day, { close: e.target.value })}
                      className="rounded-xl border border-[#e3dac6] bg-[#f8f3e6]/70 px-3 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308] focus:bg-white"
                    />
                  </div>
                )}

                {!row.closed && (
                  <button
                    type="button"
                    onClick={() => updateRow(row.day, { is24h: !row.is24h })}
                    className={`rounded-full border px-3 py-1 text-[11.5px] font-bold transition ${
                      row.is24h
                        ? "border-[#d99b06] bg-gradient-to-b from-[#fde047] to-[#eab308] text-[#1e1d1a]"
                        : "border-[#dfd6c1] bg-[#fffdf8] text-[#6f6a5f] hover:border-[#eab308]"
                    }`}
                  >
                    24h
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mode 3: Open 24 hours */}
      {state.mode === "24h" && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#f2d079] bg-[#fef9e7] px-4 py-3.5">
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#eab308]/25">
            <span className="h-2.5 w-2.5 rounded-full bg-[#eab308]" />
          </span>
          <div>
            <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">
              Open 24 hours, every day
            </strong>
            <span className="text-[12px] text-[#6f6a5f]">
              Visitors see &ldquo;Open 24 hours&rdquo; — always shown as open now.
            </span>
          </div>
        </div>
      )}

      {/* Mode 4: Online · anytime */}
      {state.mode === "online" && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#f2d079] bg-[#fef9e7] px-4 py-3.5">
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#eab308]/25">
            <span className="h-2.5 w-2.5 rounded-full bg-[#eab308]" />
          </span>
          <div>
            <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">
              Online · anytime
            </strong>
            <span className="text-[12px] text-[#6f6a5f]">
              Visitors see &ldquo;Available anytime online&rdquo; — no fixed schedule.
            </span>
          </div>
        </div>
      )}
    </article>
  );
}

/**
 * Clean public-profile weekly Opening Hours card (used on BusinessPublicProfile)
 */
export function OpeningHoursDisplay({ hours = [] }) {
  if (!Array.isArray(hours) || !hours.length) return null;
  const first = hours[0] || {};
  const liveStatus = getLiveOpenStatus(hours);
  const mode = first.mode;

  return (
    <div className="pdp-hours-card">
      <div className="pdp-hours-head">
        <div className="pdp-hours-title">
          <Clock size={16} />
          <h3>Opening hours</h3>
        </div>
        {liveStatus && (
          <span className={`pdp-hours-badge ${liveStatus.open ? "is-open" : "is-closed"}`}>
            <i />
            {liveStatus.label}
          </span>
        )}
      </div>

      {mode === "24h" ? (
        <p className="pdp-hours-note">Open 24 hours, every day.</p>
      ) : mode === "online" ? (
        <p className="pdp-hours-note">Available anytime online — no fixed hours.</p>
      ) : (
        <ul className="pdp-hours-list">
          {hours.map((item, idx) => {
            const openVal = item.open || item.opens || "";
            const closeVal = item.close || item.closes || "";
            const isClosed = Boolean(item.closed);
            const is24 = Boolean(item.is24h);
            return (
              <li key={`${item.day}-${idx}`} className={isClosed ? "is-closed" : ""}>
                <span className="pdp-hours-day">{item.day}</span>
                <span className="pdp-hours-time">
                  {isClosed
                    ? "Closed"
                    : is24
                      ? "Open 24 hours"
                      : openVal && closeVal
                        ? `${formatTime12h(openVal)} – ${formatTime12h(closeVal)}`
                        : "Open"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
