import { useMemo, useState } from "react";
import {
  Bell,
  CheckCheck,
  CreditCard,
  Mail,
  MailOpen,
  Newspaper,
  QrCode,
  ShoppingBag,
  SmartphoneNfc,
  Star,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import Loader from "../common/Loader.jsx";
import { useDashboardI18n } from "./dashboardI18n.js";

const TONE_MAP = {
  butter: {
    card: "bg-[#fef6dc]/85 border-[#f2e2ac]",
    icon: "bg-[#fce69b] text-[#926100]",
  },
  mint: {
    card: "bg-[#edf9f2]/90 border-[#cdeeda]",
    icon: "bg-[#d5f3e2] text-[#0b8a55]",
  },
  sky: {
    card: "bg-[#eef6fe]/90 border-[#cfe3fb]",
    icon: "bg-[#d4e9fd] text-[#1d4ed8]",
  },
  violet: {
    card: "bg-[#f5f1fe]/90 border-[#e2d8fc]",
    icon: "bg-[#e5dbfd] text-[#6d28d9]",
  },
  peach: {
    card: "bg-[#fdf0ec]/90 border-[#f5d3c8]",
    icon: "bg-[#f9d8ce] text-[#c2410c]",
  },
};

export function NotificationTypeIcon({ type, size = 16 }) {
  switch (type) {
    case "review":
      return <Star size={size} strokeWidth={2} />;
    case "scan":
      return <QrCode size={size} strokeWidth={2} />;
    case "tap":
      return <SmartphoneNfc size={size} strokeWidth={2} />;
    case "signup":
      return <UserPlus size={size} strokeWidth={2} />;
    case "payment":
      return <CreditCard size={size} strokeWidth={2} />;
    case "order":
      return <ShoppingBag size={size} strokeWidth={2} />;
    case "lead":
      return <Users size={size} strokeWidth={2} />;
    case "newsletter":
      return <Newspaper size={size} strokeWidth={2} />;
    default:
      return <Bell size={size} strokeWidth={2} />;
  }
}

export function getNotificationTone(tone) {
  return TONE_MAP[tone] || TONE_MAP.butter;
}

export function formatRelativeTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NotificationsModal({
  open,
  onClose,
  notifications = [],
  loading = false,
  unreadCount = 0,
  onToggleRead,
  onMarkAllRead,
}) {
  const { t, dir } = useDashboardI18n();
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    if (filter === "unread") return notifications.filter((item) => !item.read);
    if (filter === "read") return notifications.filter((item) => item.read);
    return notifications;
  }, [notifications, filter]);

  if (!open) return null;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-[9990] flex items-center justify-center bg-[#3a3326]/45 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="bq-all-notifications-title"
        className="flex max-h-[88vh] w-full max-w-[660px] flex-col overflow-hidden rounded-[26px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.32)]"
      >
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e0cc] bg-[#fffdf8] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#926100]">
              <Bell size={18} />
            </span>
            <div>
              <h2
                id="bq-all-notifications-title"
                className="text-[18px] font-extrabold tracking-tight text-[#1e1d1a]"
              >
                {t("All notifications")}
              </h2>
              <p className="text-[12px] font-medium text-[#6f6a5f]">
                {unreadCount > 0
                  ? `${unreadCount} ${t("Unread")}`
                  : t("You're all caught up!")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e5bd4a] bg-[#fef4d1] px-3.5 py-1.5 text-[12px] font-bold text-[#7c5200] transition hover:bg-[#fde9a8]"
              >
                <CheckCheck size={14} />
                <span>{t("Mark all read")}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t("Close")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e3dac6] bg-white text-[#46433c] transition hover:bg-[#f5efe0]"
            >
              <X size={16} />
            </button>
          </div>
        </header>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 border-b border-[#efe7d3] bg-[#faf6eb] px-5 py-3 sm:px-6">
          {[
            { id: "all", label: `${t("All")} (${notifications.length})` },
            { id: "unread", label: `${t("Unread")} (${unreadCount})` },
            {
              id: "read",
              label: `${t("Read")} (${Math.max(0, notifications.length - unreadCount)})`,
            },
          ].map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                  active
                    ? "bg-gradient-to-r from-[#ffe88c] to-[#f8cf58] text-[#1e1d1a] shadow-2xs"
                    : "border border-[#e3dac6] bg-white/80 text-[#5f5a4f] hover:border-[#e5bd4a] hover:text-[#1e1d1a]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {loading && !notifications.length ? (
            <div className="py-10">
              <Loader variant="compact" label={t("Loading notifications...")} />
            </div>
          ) : filtered.length ? (
            <div className="flex flex-col gap-2.5">
              {filtered.map((item) => {
                const tone = getNotificationTone(item.tone);
                return (
                  <article
                    key={item.id}
                    className={`flex items-start gap-3 rounded-2xl border p-3.5 transition ${
                      item.read
                        ? "border-[#ece4d2] bg-white/75 opacity-85"
                        : tone.card
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone.icon}`}
                    >
                      <NotificationTypeIcon type={item.type} size={17} />
                    </span>

                    <div className="min-w-0 flex-1 leading-snug">
                      <div className="flex items-center gap-2">
                        <strong className="truncate text-[13.5px] font-bold text-[#1e1d1a]">
                          {item.title}
                        </strong>
                        {!item.read && (
                          <span
                            aria-label={t("Unread")}
                            className="h-2 w-2 shrink-0 rounded-full bg-[#d4961a]"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-[#595449]">
                        {item.message}
                      </p>
                      <span className="mt-1.5 block text-[11px] font-medium text-[#8a8272]">
                        {formatRelativeTime(item.createdAt)}
                        {item.createdAt
                          ? ` · ${new Date(item.createdAt).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}`
                          : ""}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleRead?.(item.id, item.read)}
                      title={item.read ? t("Mark unread") : t("Mark read")}
                      aria-label={item.read ? t("Mark unread") : t("Mark read")}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#e3dac6] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#46433c] transition hover:border-[#eab308] hover:bg-[#fef4d1]"
                    >
                      {item.read ? (
                        <>
                          <Mail size={13} />
                          <span className="hidden sm:inline">{t("Mark unread")}</span>
                        </>
                      ) : (
                        <>
                          <MailOpen size={13} />
                          <span className="hidden sm:inline">{t("Mark read")}</span>
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-6 py-12 text-center">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#926100]">
                <Bell size={22} />
              </span>
              <p className="text-[14px] font-bold text-[#1e1d1a]">
                {filter === "unread"
                  ? t("You're all caught up!")
                  : t("No notifications yet")}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
