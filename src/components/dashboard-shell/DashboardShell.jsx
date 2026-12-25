import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Calendar,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { useChat } from "../../context/ChatContext.jsx";
import ChatInboxPanel from "../chat/ChatInboxPanel.jsx";
import { notifyError } from "../../common/notifications.js";
import Loader from "../common/Loader.jsx";
import { DashboardNavContext } from "./DashboardNavContext.js";
import {
  DASHBOARD_LANG_STORAGE_KEY,
  DASHBOARD_LANGUAGES,
  DashboardI18nContext,
  getInitialDashboardLang,
  getLangDir,
  translateLabel,
} from "./dashboardI18n.js";
import NotificationsModal, {
  NotificationTypeIcon,
  formatRelativeTime,
  getNotificationTone,
} from "./NotificationsModal.jsx";
import "./dashboardTheme.css";

function UserAvatarBadge({
  name = "",
  photo = "",
  roundedClass = "rounded-full",
  sizeClass = "h-10 w-10",
  textClass = "text-[15px]",
  fallbackClass = "bq-avatar-gold text-[#1e1d1a]",
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const resolvedSrc = photo ? apiAssetUrl(photo) : "";
  const showImage = Boolean(resolvedSrc) && failedSrc !== resolvedSrc;
  const initial = (name || "U").trim().charAt(0).toUpperCase();

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden font-bold ${roundedClass} ${sizeClass} ${textClass} ${
        showImage ? "bg-[#efe7d3] ring-1 ring-white/80 shadow-[0_6px_14px_-5px_rgba(90,72,36,0.28)]" : fallbackClass
      }`}
    >
      {showImage ? (
        <img
          src={resolvedSrc}
          alt={name || "User avatar"}
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(resolvedSrc)}
        />
      ) : (
        <span aria-hidden="true">{initial}</span>
      )}
    </span>
  );
}

function FlagIcon({ code = "en" }) {
  if (code === "hi") {
    return (
      <svg width="20" height="14" viewBox="0 0 24 16" className="shrink-0 rounded-[3px] shadow-2xs" aria-hidden="true">
        <rect width="24" height="5.34" y="0" fill="#ff9933" />
        <rect width="24" height="5.34" y="5.33" fill="#ffffff" />
        <rect width="24" height="5.34" y="10.66" fill="#138808" />
        <circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" strokeWidth="0.65" />
        <circle cx="12" cy="8" r="0.45" fill="#000080" />
      </svg>
    );
  }
  if (code === "de") {
    return (
      <svg width="20" height="14" viewBox="0 0 24 16" className="shrink-0 rounded-[3px] shadow-2xs" aria-hidden="true">
        <rect width="24" height="5.34" y="0" fill="#1e1e1e" />
        <rect width="24" height="5.34" y="5.33" fill="#dd0000" />
        <rect width="24" height="5.34" y="10.66" fill="#ffce00" />
      </svg>
    );
  }
  if (code === "fr") {
    return (
      <svg width="20" height="14" viewBox="0 0 24 16" className="shrink-0 rounded-[3px] shadow-2xs" aria-hidden="true">
        <rect width="8" height="16" x="0" fill="#0055a4" />
        <rect width="8" height="16" x="8" fill="#ffffff" />
        <rect width="8" height="16" x="16" fill="#ef4135" />
      </svg>
    );
  }
  if (code === "sv") {
    return (
      <svg width="20" height="14" viewBox="0 0 24 16" className="shrink-0 rounded-[3px] shadow-2xs" aria-hidden="true">
        <rect width="24" height="16" fill="#006aa7" />
        <rect width="3.5" height="16" x="7" fill="#fecc00" />
        <rect width="24" height="3.5" y="6.25" fill="#fecc00" />
      </svg>
    );
  }
  if (code === "ar") {
    return (
      <svg width="20" height="14" viewBox="0 0 24 16" className="shrink-0 rounded-[3px] shadow-2xs" aria-hidden="true">
        <rect width="24" height="5.34" y="0" fill="#00732f" />
        <rect width="24" height="5.34" y="5.33" fill="#ffffff" />
        <rect width="24" height="5.34" y="10.66" fill="#1e1e1e" />
        <rect width="6" height="16" x="0" fill="#ff0000" />
      </svg>
    );
  }
  // Default: UK / English flag
  return (
    <svg width="20" height="14" viewBox="0 0 24 16" className="shrink-0 rounded-[3px] shadow-2xs" aria-hidden="true">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#ffffff" strokeWidth="3.2" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#c8102e" strokeWidth="1.4" />
      <path d="M12 0V16M0 8H24" stroke="#ffffff" strokeWidth="5" />
      <path d="M12 0V16M0 8H24" stroke="#c8102e" strokeWidth="2.8" />
    </svg>
  );
}

const STAT_TONE_CLASSES = {
  mint: {
    wrap: "bg-[#e7f8ef]/80 border-[#cdeeda]",
    iconBg: "bg-[#d4f2e2] text-[#0b8a55]",
    value: "text-[#1e1d1a]",
  },
  butter: {
    wrap: "bg-[#fef4d1]/85 border-[#f6e3a1]",
    iconBg: "bg-[#fce79f] text-[#b45309]",
    value: "text-[#1e1d1a]",
  },
  peach: {
    wrap: "bg-[#fcebe6]/85 border-[#f6d1c6]",
    iconBg: "bg-[#f9d7ce] text-[#c2410c]",
    value: "text-[#1e1d1a]",
  },
  sky: {
    wrap: "bg-[#e8f3fe]/85 border-[#c9e0fb]",
    iconBg: "bg-[#d2e7fd] text-[#1d4ed8]",
    value: "text-[#1e1d1a]",
  },
};

/**
 * Shared floating-glass DashboardShell template used across Blinq dashboards.
 * Matches the warm buttercream frosted glassmorphism aesthetic:
 * - Floating rounded left sidebar with collapse toggle on border edge
 * - Detached two-pill top command bar (Search + live stat pills | Date range + Flag + Bell + Avatar dropdown)
 */
export default function DashboardShell({
  brandName = "Blinq",
  brandTagline = "Smart cards, in harmony.",
  navGroups = [],
  activeTab,
  onSelectTab,
  topStats = [],
  rangeOptions = [
    { value: 7, label: "Last 7 days" },
    { value: 14, label: "Last 14 days" },
    { value: 30, label: "Last 30 days" },
  ],
  rangeValue = 14,
  onRangeChange,
  searchPlaceholder = "Search sections, orders, products…",
  user = {},
  profileMenuItems = [],
  onSignOut,
  backToStoreTo = "/",
  backToStoreLabel = "Back to store",
  children,
}) {
  const { session } = useAuth();
  const chat = useChat();
  const token = session?.accessToken;
  const chatUnread = Number(chat?.unreadTotal || 0);
  const isAdminSession = session?.user?.role === "superadmin";
  const isBusinessSession =
    session?.user?.accountType === "business_owner" ||
    session?.user?.accountType === "business_employee";

  const [collapsed, setCollapsed] = useState(false);
  const [expandedNavIds, setExpandedNavIds] = useState({});
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsModalOpen, setNotificationsModalOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(getInitialDashboardLang);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [sidebarTooltip, setSidebarTooltip] = useState(null);

  const rangeRef = useRef(null);
  const languageRef = useRef(null);
  const notificationsRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  const langDir = getLangDir(selectedLanguage);
  const t = useCallback(
    (text) => translateLabel(selectedLanguage, text),
    [selectedLanguage]
  );

  const setLanguage = useCallback((code) => {
    setSelectedLanguage(code);
    try {
      window.localStorage.setItem(DASHBOARD_LANG_STORAGE_KEY, code);
    } catch {
      // ignore storage errors
    }
  }, []);

  const i18nContextValue = useMemo(
    () => ({ lang: selectedLanguage, dir: langDir, setLang: setLanguage, t }),
    [selectedLanguage, langDir, setLanguage, t]
  );

  useEffect(() => {
    if (!activeTab) return;
    window.dispatchEvent(
      new CustomEvent("blinq:dashboard-tab", {
        detail: { tab: activeTab, brand: brandName || "" },
      })
    );
  }, [activeTab, brandName]);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    setNotificationsLoading(true);
    try {
      const result = await apiRequest("/notifications?limit=40", { token });
      const list = Array.isArray(result?.data?.items) ? result.data.items : [];
      setNotifications(list);
      setUnreadCount(
        Number.isFinite(result?.data?.unreadCount)
          ? result.data.unreadCount
          : list.filter((row) => !row.read).length
      );
    } catch {
      // Keep existing list silently on transient background fetch failures
    } finally {
      setNotificationsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  async function toggleNotificationRead(id, currentlyRead) {
    const nextRead = !currentlyRead;
    setNotifications((current) =>
      current.map((row) => (row.id === id ? { ...row, read: nextRead } : row))
    );
    setUnreadCount((count) => Math.max(0, count + (nextRead ? -1 : 1)));
    try {
      await apiRequest(`/notifications/${encodeURIComponent(id)}/read`, {
        method: "PATCH",
        token,
        body: { read: nextRead },
      });
    } catch (err) {
      setNotifications((current) =>
        current.map((row) =>
          row.id === id ? { ...row, read: currentlyRead } : row
        )
      );
      setUnreadCount((count) => Math.max(0, count + (nextRead ? 1 : -1)));
      notifyError(err?.message || "Could not update notification.");
    }
  }

  async function markAllNotificationsRead() {
    if (!unreadCount) return;
    const prev = notifications;
    const prevCount = unreadCount;
    setNotifications((current) => current.map((row) => ({ ...row, read: true })));
    setUnreadCount(0);
    try {
      await apiRequest("/notifications/read-all", {
        method: "POST",
        token,
      });
    } catch (err) {
      setNotifications(prev);
      setUnreadCount(prevCount);
      notifyError(err?.message || "Could not mark all notifications as read.");
    }
  }

  const hasUnreadNotifications = unreadCount > 0;

  const effectiveNavGroups = useMemo(() => {
    let hasChatItem = false;
    const mapped = navGroups.map((group) => ({
      ...group,
      items: (group.items || []).map((item) => {
        if (item.id === "chat") {
          hasChatItem = true;
          return {
            ...item,
            badge: chatUnread > 0 ? chatUnread : item.badge,
          };
        }
        return item;
      }),
    }));

    if (!hasChatItem && token) {
      const chatLabel = isAdminSession
        ? "Messages"
        : isBusinessSession
          ? "Messages"
          : "Support Chat";
      mapped.push({
        label: isAdminSession ? "Communication" : "Help & Chat",
        items: [
          {
            id: "chat",
            label: chatLabel,
            icon: MessageCircle,
            badge: chatUnread > 0 ? chatUnread : undefined,
            hasChevron: false,
          },
        ],
      });
    }
    return mapped;
  }, [navGroups, chatUnread, token, isAdminSession, isBusinessSession]);

  const allNavItems = useMemo(
    () => effectiveNavGroups.flatMap((group) => group.items || []),
    [effectiveNavGroups]
  );

  const filteredNavItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allNavItems.slice(0, 6);
    return allNavItems.filter((item) => item.label.toLowerCase().includes(q));
  }, [allNavItems, searchQuery]);

  const activeRangeLabel =
    rangeOptions.find((opt) => opt.value === rangeValue)?.label ||
    rangeOptions[0]?.label ||
    "Last 14 days";

  const userName = user?.name || "";
  const userEmail = user?.email || "";
  const userPhoto = user?.profilePhoto || user?.photo || "";

  useEffect(() => {
    function handleOutsideClick(event) {
      if (rangeRef.current && !rangeRef.current.contains(event.target)) {
        setRangeOpen(false);
      }
      if (languageRef.current && !languageRef.current.contains(event.target)) {
        setLanguageOpen(false);
      }
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === "Escape") {
        setRangeOpen(false);
        setLanguageOpen(false);
        setNotificationsOpen(false);
        setNotificationsModalOpen(false);
        setProfileOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!sidebarTooltip) return undefined;
    const clear = () => setSidebarTooltip(null);
    window.addEventListener("scroll", clear, true);
    window.addEventListener("resize", clear);
    return () => {
      window.removeEventListener("scroll", clear, true);
      window.removeEventListener("resize", clear);
    };
  }, [sidebarTooltip]);

  function showTooltip(event, label, badge = null, force = false) {
    if (!collapsed && !force) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setSidebarTooltip({
      label,
      badge,
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  }

  function hideTooltip() {
    setSidebarTooltip(null);
  }

  function pickTab(tabId) {
    onSelectTab?.(tabId);
    setMobileOpen(false);
    setSearchOpen(false);
    setSearchQuery("");
    setSidebarTooltip(null);
  }

  function renderSidebarBody(isMobile = false) {
    const isNarrow = !isMobile && collapsed;
    const quickTourItem = effectiveNavGroups
      .flatMap((group) => group.items || [])
      .find((item) => item.id === "quick-tour");
    const QuickTourIcon = quickTourItem?.icon;
    const sidebarNavGroups = effectiveNavGroups
      .map((group) => ({
        ...group,
        items: (group.items || []).filter((item) => item.id !== "quick-tour"),
      }))
      .filter((group) => group.items.length > 0);
    return (
      <div className="flex h-full flex-col px-3.5 py-5">
        {/* Brand */}
        <div
          className={`flex items-center gap-3 px-1.5 pb-5 ${
            isNarrow ? "justify-center" : ""
          }`}
        >
          <UserAvatarBadge
            name={userName || brandName}
            photo={userPhoto}
            roundedClass="rounded-[14px]"
            sizeClass="h-11 w-11"
            textClass="text-[18px]"
            fallbackClass="bq-logo-badge text-[#3a2500]"
          />
          {!isNarrow && (
            <div className="min-w-0 leading-tight">
              <strong className="block truncate text-[19px] font-bold tracking-[-0.02em] text-[#1e1d1a]">
                {brandName}
              </strong>
              <span className="block truncate text-[11.5px] font-medium text-[#6f6a5f]">
                {brandTagline}
              </span>
            </div>
          )}
        </div>

        {/* Nav Groups */}
        <nav
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-1 pb-4 pt-1"
          aria-label="Dashboard navigation"
        >
          {sidebarNavGroups.map((group) => {
            const isGroupCollapsed = !isNarrow && Boolean(collapsedGroups[group.label]);
            return (
            <div key={group.label} className="flex flex-col gap-1">
              {!isNarrow ? (
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedGroups((prev) => ({
                      ...prev,
                      [group.label]: !prev[group.label],
                    }))
                  }
                  aria-expanded={!isGroupCollapsed}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[10px] border-0 bg-transparent px-2.5 py-1.5 text-left text-[11px] font-bold uppercase tracking-[0.06em] text-[#5e5645] outline-none transition hover:bg-black/[0.04] hover:text-[#1e1d1a]"
                >
                  <span className="truncate">{t(group.label)}</span>
                  <ChevronDown
                    size={13}
                    className={`shrink-0 text-[#8a8272] transition-transform duration-150 ${
                      isGroupCollapsed ? "-rotate-90" : ""
                    }`}
                  />
                </button>
              ) : (
                <div className="mx-auto mb-1 h-px w-6 bg-[#d6ccb4]" />
              )}

              {!isGroupCollapsed && (group.items || []).map((item) => {
                const Icon = item.icon;
                const isAction = typeof item.onClick === "function";
                const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                const isChildActive =
                  hasChildren && item.children.some((child) => child.id === activeTab);
                const isExpanded =
                  hasChildren &&
                  (expandedNavIds[item.id] !== undefined
                    ? expandedNavIds[item.id]
                    : isChildActive);
                const isActive = !isAction && !hasChildren && activeTab === item.id;

                return (
                  <div key={item.id} className="flex flex-col gap-1">
                    <button
                      type="button"
                      aria-label={isNarrow ? t(item.label) : undefined}
                      aria-expanded={hasChildren ? isExpanded : undefined}
                      onMouseEnter={
                        isNarrow
                          ? (e) => showTooltip(e, t(item.label), item.badge)
                          : undefined
                      }
                      onMouseLeave={isNarrow ? hideTooltip : undefined}
                      onFocus={
                        isNarrow
                          ? (e) => showTooltip(e, t(item.label), item.badge)
                          : undefined
                      }
                      onBlur={isNarrow ? hideTooltip : undefined}
                      onClick={() => {
                        if (isAction) {
                          setMobileOpen(false);
                          setSidebarTooltip(null);
                          item.onClick();
                        } else if (hasChildren) {
                          if (isNarrow) {
                            pickTab(item.children[0].id);
                          } else {
                            const nextExpanded = !isExpanded;
                            setExpandedNavIds((prev) => ({
                              ...prev,
                              [item.id]: nextExpanded,
                            }));
                            if (nextExpanded && !isChildActive && item.children[0]?.id) {
                              pickTab(item.children[0].id);
                            }
                          }
                        } else {
                          pickTab(item.id);
                        }
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={`bq-nav-item relative flex w-full items-center gap-2.5 rounded-[13px] text-left transition-all duration-150 ${
                        isNarrow ? "justify-center px-2 py-2.5" : "px-3 py-2.5"
                      } ${
                        isActive
                          ? "bq-nav-active font-semibold text-[#1e1d1a]"
                          : isChildActive
                            ? "bg-[#ede5d4]/70 font-semibold text-[#1e1d1a]"
                            : "font-medium text-[#4f4b42]"
                      }`}
                    >
                      {Icon && (
                        <span className="relative shrink-0">
                          <Icon
                            size={17}
                            strokeWidth={isActive || isChildActive ? 2.1 : 1.75}
                            className={
                              isActive || isChildActive
                                ? "text-[#926100]"
                                : "text-[#6c665a]"
                            }
                          />
                          {isNarrow && item.id === "chat" && chatUnread > 0 && (
                            <span
                              aria-hidden="true"
                              className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#f3ebd8] bg-[#eab308]"
                            />
                          )}
                        </span>
                      )}
                      {!isNarrow && (
                        <>
                          <span className="flex-1 truncate text-[13.5px]">
                            {t(item.label)}
                          </span>
                          {item.badge !== undefined && item.badge !== null && (
                            <span className="rounded-full bg-[#efe7d3] px-2 py-0.5 text-[10.5px] font-semibold text-[#5e5645]">
                              {item.badge}
                            </span>
                          )}
                          {hasChildren && (
                            <ChevronDown
                              size={13}
                              className={`shrink-0 text-[#8a8272] transition-transform duration-150 ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          )}
                        </>
                      )}
                    </button>

                    {hasChildren && isExpanded && !isNarrow && (
                      <div className="ml-3 flex flex-col gap-1 border-0 border-l-2 border-solid border-[#e3dac6] pl-2.5 pt-0.5">
                        {item.children.map((child) => {
                          const childActive = activeTab === child.id;
                          return (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => pickTab(child.id)}
                              aria-current={childActive ? "page" : undefined}
                              className={`relative flex w-full cursor-pointer items-center rounded-[12px] border-0 px-3 py-2 text-left text-[13px] outline-none transition ${
                                childActive
                                  ? "bq-nav-active font-semibold text-[#1e1d1a] before:absolute before:-left-[12px] before:top-1.5 before:bottom-1.5 before:w-[2px] before:rounded-full before:bg-[#eab308]"
                                  : "bg-transparent font-medium text-[#4f4b42] hover:bg-white/55 hover:text-[#1e1d1a]"
                              }`}
                            >
                              <span className="truncate">{t(child.label)}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            );
          })}
        </nav>

        {quickTourItem && (
          <div className="border-t border-[#d8cfb9]/60 px-1 pb-2 pt-3">
            {!isNarrow && (
              <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-[0.01em] text-[#46433c]">
                {t("Help")}
              </p>
            )}
            <button
              type="button"
              aria-label={isNarrow ? t(quickTourItem.label) : undefined}
              onMouseEnter={
                isNarrow
                  ? (event) => showTooltip(event, t(quickTourItem.label))
                  : undefined
              }
              onMouseLeave={isNarrow ? hideTooltip : undefined}
              onFocus={
                isNarrow
                  ? (event) => showTooltip(event, t(quickTourItem.label))
                  : undefined
              }
              onBlur={isNarrow ? hideTooltip : undefined}
              onClick={() => {
                setMobileOpen(false);
                setSidebarTooltip(null);
                quickTourItem.onClick();
              }}
              className={`bq-nav-item relative flex w-full items-center gap-2.5 rounded-[13px] text-left font-medium text-[#4f4b42] transition-all duration-150 hover:bg-white/55 hover:text-[#1e1d1a] ${
                isNarrow ? "justify-center px-2 py-2.5" : "px-3 py-2.5"
              }`}
            >
              {QuickTourIcon && (
                <QuickTourIcon size={17} strokeWidth={1.75} className="shrink-0 text-[#6c665a]" />
              )}
              {!isNarrow && (
                <span className="flex-1 truncate text-[13.5px]">
                  {t(quickTourItem.label)}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Bottom Store Link */}
        <div className="mt-auto border-t border-[#d8cfb9]/60 pt-3">
          <Link
            to={backToStoreTo}
            aria-label={isNarrow ? t(backToStoreLabel) : undefined}
            onMouseEnter={
              isNarrow ? (e) => showTooltip(e, t(backToStoreLabel)) : undefined
            }
            onMouseLeave={isNarrow ? hideTooltip : undefined}
            onFocus={
              isNarrow ? (e) => showTooltip(e, t(backToStoreLabel)) : undefined
            }
            onBlur={isNarrow ? hideTooltip : undefined}
            className={`flex items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-[13px] font-medium text-[#4f4b42] transition hover:bg-white/55 hover:text-[#1e1d1a] ${
              isNarrow ? "justify-center px-2" : ""
            }`}
          >
            <ArrowLeft size={16} className="shrink-0 text-[#6c665a]" />
            {!isNarrow && <span className="truncate">{t(backToStoreLabel)}</span>}
          </Link>
        </div>
      </div>
    );
  }

  const firstTabId = navGroups?.[0]?.items?.[0]?.id || "";
  const navContextValue = useMemo(
    () => ({
      firstTabId,
      goHome: () => {
        if (firstTabId) {
          onSelectTab?.(firstTabId);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      },
      navigateTab: (tabId) => {
        if (tabId) {
          onSelectTab?.(tabId);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      },
    }),
    [firstTabId, onSelectTab]
  );

  return (
    <DashboardI18nContext.Provider value={i18nContextValue}>
    <DashboardNavContext.Provider value={navContextValue}>
    <div dir={langDir} className="bq-shell flex min-h-screen w-full gap-4 p-3 md:gap-5 md:p-4 lg:p-5">
      {/* Desktop Floating Rounded Sidebar */}
      <aside
        className={`relative hidden shrink-0 self-start lg:sticky lg:top-5 lg:block transition-[width] duration-200 ${
          collapsed ? "w-[82px]" : "w-[248px]"
        }`}
        style={{ height: "calc(100vh - 40px)" }}
      >
        <div className="bq-sidebar h-full w-full overflow-hidden rounded-[26px]">
          {renderSidebarBody(false)}
        </div>

        {/* Floating circular collapse chevron on border edge */}
        <button
          type="button"
          onClick={() => {
            hideTooltip();
            setCollapsed((prev) => !prev);
          }}
          onMouseEnter={(e) =>
            showTooltip(
              e,
              collapsed ? t("Expand sidebar") : t("Collapse sidebar"),
              null,
              true
            )
          }
          onMouseLeave={hideTooltip}
          onFocus={(e) =>
            showTooltip(
              e,
              collapsed ? t("Expand sidebar") : t("Collapse sidebar"),
              null,
              true
            )
          }
          onBlur={hideTooltip}
          aria-label={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
          className="bq-collapse-btn absolute -right-3.5 top-8 z-20 flex h-7 w-7 items-center justify-center rounded-full text-[#5b5549] transition hover:scale-105 hover:text-[#1e1d1a]"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1e1d1a]/38"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="bq-sidebar relative z-10 m-3 h-[calc(100vh-24px)] w-[272px] rounded-[26px]">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="bq-collapse-btn absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-[#4f4b42]"
            >
              <X size={16} />
            </button>
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        {/* Detached Two-Pill Top Command Bar */}
        <header className="sticky top-3 z-30 flex flex-col gap-3 md:top-5 xl:flex-row xl:items-center">
          {/* Pill 1: Mobile Menu + Search + Pastel Live Micro-Stats */}
          <div className="bq-glass-pill flex min-w-0 flex-1 flex-wrap items-center gap-2 rounded-[22px] p-2 sm:flex-nowrap md:rounded-full">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/75 text-[#1e1d1a] lg:hidden"
            >
              <Menu size={18} />
            </button>

            {/* Search Inset Pill */}
            <div ref={searchRef} className="relative min-w-[180px] flex-1">
              <div className="flex h-10 items-center gap-2 rounded-full border border-white/80 bg-[#fffff6]/92 px-3.5 focus-within:border-[#e6be53] focus-within:bg-[#fffffa]">
                <Search size={15} className="shrink-0 text-[#7d7668]" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder={t(searchPlaceholder)}
                  className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#8c8476] outline-none"
                />
              </div>
              {searchOpen && (
                <div
                  className="absolute left-0 right-0 top-[46px] z-50 overflow-hidden rounded-2xl border border-[#e3dac6] p-1.5"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255,253,247,0.99) 0%, rgba(246,240,224,0.98) 100%)",
                    boxShadow: "var(--bq-shadow-float)",
                  }}
                >
                  {filteredNavItems.length ? (
                    filteredNavItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (typeof item.onClick === "function") {
                              setSearchOpen(false);
                              setSearchQuery("");
                              item.onClick();
                            } else {
                              pickTab(item.id);
                            }
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-[13px] font-semibold text-[#1e1d1a] transition hover:bg-[#fef4d1]"
                        >
                          {Icon && <Icon size={15} className="text-[#926100]" />}
                          <span className="flex-1">{t(item.label)}</span>
                          <ArrowRight size={13} className="text-[#8f8675]" />
                        </button>
                      );
                    })
                  ) : (
                    <p className="px-3 py-2.5 text-[12.5px] font-medium text-[#7e7769]">
                      No matching pages
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Live Pastel Micro-Stat Pills */}
            {topStats.length > 0 && (
              <div className="hidden items-center gap-2 md:flex">
                {topStats.map((stat) => {
                  const Icon = stat.icon;
                  const tone = STAT_TONE_CLASSES[stat.tone] || STAT_TONE_CLASSES.mint;
                  return (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => stat.tabId && pickTab(stat.tabId)}
                      className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-left transition hover:brightness-[0.98] ${tone.wrap}`}
                    >
                      {Icon && (
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] ${tone.iconBg}`}
                        >
                          <Icon size={14} strokeWidth={2.1} />
                        </span>
                      )}
                      <span className="pr-1 leading-tight">
                        <span className="block text-[10.5px] font-medium text-[#6f6a5f]">
                          {t(stat.label)}
                        </span>
                        <strong className={`block text-[13px] font-bold ${tone.value}`}>
                          {t(stat.value)}
                        </strong>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pill 2: Date Range + Flag + Bell + Golden Avatar Dropdown */}
          <div className="bq-glass-pill flex shrink-0 items-center justify-between gap-2 rounded-full p-2 sm:justify-start">
            {/* Date Range Dropdown */}
            {onRangeChange && (
              <div ref={rangeRef} className="relative">
                <button
                  type="button"
                  onClick={() => setRangeOpen((prev) => !prev)}
                  className="flex h-10 items-center gap-2 rounded-full border border-white/80 bg-[#fffff6]/88 px-3.5 text-[13px] font-semibold text-[#1e1d1a] transition hover:bg-[#fffffa]"
                >
                  <Calendar size={15} className="text-[#6f6a5f]" />
                  <span>{activeRangeLabel}</span>
                  <ChevronDown size={14} className="text-[#7d7668]" />
                </button>
                {rangeOpen && (
                  <div
                    className="absolute left-0 top-[46px] z-50 min-w-[164px] rounded-2xl border border-[#e3dac6] p-1.5"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(255,253,247,0.99) 0%, rgba(246,240,224,0.98) 100%)",
                      boxShadow: "var(--bq-shadow-float)",
                    }}
                  >
                    {rangeOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          onRangeChange(opt.value);
                          setRangeOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl border-0 px-3 py-2 text-left text-[13px] font-medium transition ${
                          opt.value === rangeValue
                            ? "bg-[#fef4d1] font-semibold text-[#1e1d1a]"
                            : "bg-transparent text-[#4f4b42] hover:bg-white/70"
                        }`}
                      >
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-1.5">
              {/* Language Selector Dropdown */}
              <div ref={languageRef} className="relative">
                <button
                  type="button"
                  aria-label="Select language"
                  aria-expanded={languageOpen}
                  onClick={() => {
                    setLanguageOpen((prev) => !prev);
                    setNotificationsOpen(false);
                    setProfileOpen(false);
                    setRangeOpen(false);
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-[#fffff6]/92 transition hover:bg-[#fffffa]"
                >
                  <FlagIcon code={selectedLanguage} />
                </button>

                {languageOpen && (
                  <div
                    className="absolute right-0 top-[52px] z-50 w-[238px] max-w-[calc(100vw-2rem)] rounded-[22px] border border-[#e3dac6] p-3"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(255,253,247,0.99) 0%, rgba(246,240,224,0.98) 100%)",
                      boxShadow: "var(--bq-shadow-float)",
                    }}
                  >
                    <p className="px-2 pb-2.5 pt-0.5 text-[14px] font-bold text-[#1e1d1a]">
                      {t("Language")}
                    </p>
                    <div className="flex flex-col gap-1">
                      {DASHBOARD_LANGUAGES.map((lang) => {
                        const isActive = selectedLanguage === lang.code;
                        return (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => {
                              setLanguage(lang.code);
                              setLanguageOpen(false);
                            }}
                            className={`flex w-full items-center gap-3 rounded-2xl border-0 px-3 py-2.5 text-left text-[13.5px] transition ${
                              isActive
                                ? "bg-[#fef0c7] font-semibold text-[#5f4710]"
                                : "bg-transparent font-medium text-[#46433c] hover:bg-white/75"
                            }`}
                          >
                            <FlagIcon code={lang.code} />
                            <span className="flex-1">{lang.label}</span>
                            {isActive && (
                              <CheckCircle2
                                size={17}
                                strokeWidth={2}
                                className="shrink-0 text-[#5f4710]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Notifications Dropdown */}
              <div ref={notificationsRef} className="relative">
                <button
                  type="button"
                  aria-label="Notifications"
                  aria-expanded={notificationsOpen}
                  onClick={() => {
                    const nextOpen = !notificationsOpen;
                    setNotificationsOpen(nextOpen);
                    if (nextOpen) fetchNotifications();
                    setLanguageOpen(false);
                    setProfileOpen(false);
                    setRangeOpen(false);
                  }}
                  className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-[#fffff6]/92 text-[#3c382f] transition hover:bg-[#fffffa]"
                >
                  <Bell size={16} />
                  {hasUnreadNotifications && (
                    <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#ef4444] ring-2 ring-white" />
                  )}
                </button>

                {notificationsOpen && (
                  <div
                    className="absolute right-0 top-[52px] z-50 w-[346px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[22px] border border-[#e3dac6] p-2.5"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(255,253,247,0.99) 0%, rgba(246,240,224,0.98) 100%)",
                      boxShadow: "var(--bq-shadow-float)",
                    }}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2 px-2 pt-1">
                      <div className="flex items-center gap-2">
                        <strong className="text-[13.5px] font-extrabold text-[#1e1d1a]">
                          {t("Notifications")}
                        </strong>
                        {unreadCount > 0 && (
                          <span className="rounded-full bg-[#fef0b8] px-2 py-0.5 text-[10.5px] font-bold text-[#926100]">
                            {unreadCount}
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1 rounded-full border-0 bg-transparent px-2 py-1 text-[11.5px] font-semibold text-[#926100] transition hover:bg-[#fef4d1]"
                        >
                          <CheckCheck size={13} />
                          <span>{t("Mark all read")}</span>
                        </button>
                      )}
                    </div>

                    <div className="flex max-h-[360px] flex-col gap-2 overflow-y-auto pr-1">
                      {notificationsLoading && !notifications.length ? (
                        <div className="py-6">
                          <Loader variant="compact" label={t("Loading notifications...")} />
                        </div>
                      ) : notifications.length ? (
                        notifications.slice(0, 6).map((item) => {
                          const tone = getNotificationTone(item.tone);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                if (!item.read) toggleNotificationRead(item.id, false);
                              }}
                              className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition hover:brightness-[0.98] ${
                                item.read
                                  ? "border-[#ece4d2] bg-white/75 opacity-80"
                                  : tone.card
                              }`}
                            >
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone.icon}`}
                              >
                                <NotificationTypeIcon type={item.type} size={16} />
                              </span>
                              <div className="min-w-0 flex-1 leading-snug">
                                <div className="flex items-center justify-between gap-2">
                                  <strong className="truncate text-[13px] font-bold text-[#1e1d1a]">
                                    {item.title}
                                  </strong>
                                  {!item.read && (
                                    <span
                                      aria-label={t("Unread")}
                                      className="h-2 w-2 shrink-0 rounded-full bg-[#d4961a]"
                                    />
                                  )}
                                </div>
                                <p className="mt-0.5 line-clamp-2 text-[12px] text-[#5f5a4f]">
                                  {item.message}
                                </p>
                                <span className="mt-1.5 block text-[11px] font-medium text-[#8a8272]">
                                  {formatRelativeTime(item.createdAt)}
                                </span>
                              </div>
                            </button>
                          );
                        })
                      ) : (
                        <p className="px-3 py-8 text-center text-[12.5px] font-medium text-[#7a7364]">
                          {t("No notifications yet")}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setNotificationsOpen(false);
                        setNotificationsModalOpen(true);
                        fetchNotifications();
                      }}
                      className="mt-2 flex w-full items-center justify-between rounded-xl border-0 bg-transparent px-3 py-2 text-left text-[13px] font-semibold text-[#1e1d1a] transition hover:bg-[#fef4d1]/80"
                    >
                      <span>{t("View all notifications")}</span>
                      <ArrowRight size={15} className="text-[#46433c]" />
                    </button>
                  </div>
                )}
              </div>

              {/* Golden Avatar + Floating Frosted Profile Dropdown */}
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  aria-label="Open account menu"
                  aria-expanded={profileOpen}
                  onClick={() => {
                    setProfileOpen((prev) => !prev);
                    setLanguageOpen(false);
                    setNotificationsOpen(false);
                    setRangeOpen(false);
                  }}
                  className="flex items-center justify-center rounded-full border-0 bg-transparent p-0 transition hover:scale-[1.03]"
                >
                  <UserAvatarBadge
                    name={userName || brandName}
                    photo={userPhoto}
                    roundedClass="rounded-full"
                    sizeClass="h-10 w-10"
                    textClass="text-[15px]"
                  />
                </button>

                {profileOpen && (
                  <div
                    className="bq-glass-pill absolute right-0 top-[52px] z-40 w-[248px] rounded-[22px] p-3"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(255,253,247,0.97) 0%, rgba(246,240,224,0.95) 100%)",
                      boxShadow: "var(--bq-shadow-float)",
                    }}
                  >
                    <div className="flex items-center gap-3 border-b border-[#e5dcc6] px-1.5 pb-3 pt-1">
                      <UserAvatarBadge
                        name={userName || brandName}
                        photo={userPhoto}
                        roundedClass="rounded-full"
                        sizeClass="h-10 w-10"
                        textClass="text-[15px]"
                      />
                      <div className="min-w-0 leading-tight">
                        <strong className="block truncate text-[14px] font-bold text-[#1e1d1a]">
                          {userName || "Account"}
                        </strong>
                        {userEmail && (
                          <span className="block truncate text-[12px] text-[#7e7769]">
                            {userEmail}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 flex flex-col gap-0.5">
                      {(profileMenuItems.length > 0
                        ? profileMenuItems
                        : [
                            {
                              label: "Profile & Settings",
                              icon: UserRound,
                              onClick: () => pickTab("profile"),
                              arrow: true,
                            },
                            {
                              label: "Account settings",
                              icon: Settings,
                              onClick: () => pickTab("profile"),
                            },
                          ]
                      ).map((item) => {
                        const ItemIcon = item.icon;
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => {
                              setProfileOpen(false);
                              item.onClick?.();
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl border-0 bg-transparent px-2.5 py-2.5 text-left text-[13px] font-medium text-[#2c2a24] transition hover:bg-white/75"
                          >
                            {ItemIcon && (
                              <ItemIcon size={15} className="text-[#5f5a4f]" />
                            )}
                            <span className="flex-1">{t(item.label)}</span>
                            {item.arrow && (
                              <ArrowRight size={14} className="text-[#6f6a5f]" />
                            )}
                          </button>
                        );
                      })}

                      {onSignOut && (
                        <>
                          <div className="my-1 h-px bg-[#e5dcc6]" />
                          <button
                            type="button"
                            onClick={() => {
                              setProfileOpen(false);
                              onSignOut();
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl border-0 bg-transparent px-2.5 py-2 text-left text-[13px] font-medium text-[#b91c1c] transition hover:bg-[#fcebe6]"
                          >
                            <LogOut size={15} />
                            <span>{t("Sign out")}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex min-w-0 flex-1 flex-col gap-5 pb-8">
          {activeTab === "chat" ? (
            <ChatInboxPanel
              title={
                isAdminSession
                  ? "Messages."
                  : isBusinessSession
                    ? "Messages."
                    : "Support Chat."
              }
              breadcrumbs={[
                "Workspace",
                isAdminSession
                  ? "Messages"
                  : isBusinessSession
                    ? "Messages"
                    : "Support Chat",
              ]}
            />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
    {sidebarTooltip &&
      typeof document !== "undefined" &&
      createPortal(
        <div
          role="tooltip"
          style={{ top: sidebarTooltip.top, left: sidebarTooltip.left }}
          className="bq-sidebar-tooltip pointer-events-none fixed z-[9999] flex items-center gap-2 whitespace-nowrap rounded-[11px] border border-white/15 bg-[#1e1d1a]/95 px-3 py-1.5 text-[12px] font-semibold tracking-[0.01em] text-[#fdfbf4] shadow-[0_12px_28px_-8px_rgba(30,29,26,0.42)]"
        >
          <span
            aria-hidden="true"
            className="absolute -left-[5px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-b border-l border-white/15 bg-[#1e1d1a]/95"
          />
          <span className="relative z-10">{sidebarTooltip.label}</span>
          {sidebarTooltip.badge !== undefined &&
            sidebarTooltip.badge !== null && (
              <span className="relative z-10 rounded-full bg-[#f5be2e]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#ffe37a]">
                {sidebarTooltip.badge}
              </span>
            )}
        </div>,
        document.body
      )}
    <NotificationsModal
      open={notificationsModalOpen}
      onClose={() => setNotificationsModalOpen(false)}
      notifications={notifications}
      loading={notificationsLoading}
      unreadCount={unreadCount}
      onToggleRead={toggleNotificationRead}
      onMarkAllRead={markAllNotificationsRead}
    />
    </DashboardNavContext.Provider>
    </DashboardI18nContext.Provider>
  );
}
