import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { apiAssetUrl } from "../../api/client.js";
import { DashboardNavContext } from "./DashboardNavContext.js";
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

function IndiaFlagIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" className="rounded-full shrink-0" aria-hidden="true">
      <clipPath id="bq-flag-in">
        <circle cx="12" cy="12" r="12" />
      </clipPath>
      <g clipPath="url(#bq-flag-in)">
        <rect width="24" height="8" y="0" fill="#FF9933" />
        <rect width="24" height="8" y="8" fill="#FFFFFF" />
        <rect width="24" height="8" y="16" fill="#138808" />
        <circle cx="12" cy="12" r="2.6" fill="none" stroke="#000080" strokeWidth="1" />
        <circle cx="12" cy="12" r="0.8" fill="#000080" />
      </g>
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
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const rangeRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  const allNavItems = useMemo(
    () => navGroups.flatMap((group) => group.items || []),
    [navGroups]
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
  const userPhoto = user?.profilePhoto || "";

  useEffect(() => {
    function handleOutsideClick(event) {
      if (rangeRef.current && !rangeRef.current.contains(event.target)) {
        setRangeOpen(false);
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

  function pickTab(tabId) {
    onSelectTab?.(tabId);
    setMobileOpen(false);
    setSearchOpen(false);
    setSearchQuery("");
  }

  function renderSidebarBody(isMobile = false) {
    const isNarrow = !isMobile && collapsed;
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
          {navGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              {!isNarrow ? (
                <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-[0.01em] text-[#46433c]">
                  {group.label}
                </p>
              ) : (
                <div className="mx-auto mb-1 h-px w-6 bg-[#d6ccb4]" />
              )}

              {(group.items || []).map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={isNarrow ? item.label : undefined}
                    onClick={() => pickTab(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`bq-nav-item relative flex w-full items-center gap-2.5 rounded-[13px] text-left transition-all duration-150 ${
                      isNarrow ? "justify-center px-2 py-2.5" : "px-3 py-2.5"
                    } ${
                      isActive
                        ? "bq-nav-active font-semibold text-[#1e1d1a]"
                        : "font-medium text-[#4f4b42]"
                    }`}
                  >
                    {Icon && (
                      <Icon
                        size={17}
                        strokeWidth={isActive ? 2.1 : 1.75}
                        className={
                          isActive
                            ? "shrink-0 text-[#926100]"
                            : "shrink-0 text-[#6c665a]"
                        }
                      />
                    )}
                    {!isNarrow && (
                      <>
                        <span className="flex-1 truncate text-[13.5px]">
                          {item.label}
                        </span>
                        {item.badge !== undefined && item.badge !== null && (
                          <span className="rounded-full bg-[#efe7d3] px-2 py-0.5 text-[10.5px] font-semibold text-[#5e5645]">
                            {item.badge}
                          </span>
                        )}
                        {!isActive && item.hasChevron !== false && (
                          <ChevronDown
                            size={13}
                            className="shrink-0 text-[#9a9282]"
                          />
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Store Link */}
        <div className="mt-auto border-t border-[#d8cfb9]/60 pt-3">
          <Link
            to={backToStoreTo}
            title={isNarrow ? backToStoreLabel : undefined}
            className={`flex items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-[13px] font-medium text-[#4f4b42] transition hover:bg-white/55 hover:text-[#1e1d1a] ${
              isNarrow ? "justify-center px-2" : ""
            }`}
          >
            <ArrowLeft size={16} className="shrink-0 text-[#6c665a]" />
            {!isNarrow && <span className="truncate">{backToStoreLabel}</span>}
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
    <DashboardNavContext.Provider value={navContextValue}>
    <div className="bq-shell flex min-h-screen w-full gap-4 p-3 md:gap-5 md:p-4 lg:p-5">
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
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="bq-collapse-btn absolute -right-3.5 top-8 z-20 flex h-7 w-7 items-center justify-center rounded-full text-[#5b5549] transition hover:scale-105 hover:text-[#1e1d1a]"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1e1d1a]/30 backdrop-blur-[2px]"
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
                  placeholder={searchPlaceholder}
                  className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#8c8476] outline-none"
                />
              </div>
              {searchOpen && (
                <div className="bq-glass-pill absolute left-0 right-0 top-[46px] z-40 overflow-hidden rounded-2xl p-1.5 shadow-[0_18px_42px_-12px_rgba(90,72,36,0.22)]">
                  {filteredNavItems.length ? (
                    filteredNavItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => pickTab(item.id)}
                          className="flex w-full items-center gap-2.5 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-[13px] font-medium text-[#2c2a24] transition hover:bg-[#fef4d1]/80"
                        >
                          {Icon && <Icon size={15} className="text-[#926100]" />}
                          <span className="flex-1">{item.label}</span>
                          <ArrowRight size={13} className="text-[#9a9282]" />
                        </button>
                      );
                    })
                  ) : (
                    <p className="px-3 py-2.5 text-[12.5px] text-[#7e7769]">
                      No matching section found.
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
                          {stat.label}
                        </span>
                        <strong className={`block text-[13px] font-bold ${tone.value}`}>
                          {stat.value}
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
                  <div className="bq-glass-pill absolute left-0 top-[46px] z-40 min-w-[164px] rounded-2xl p-1.5 shadow-[0_18px_42px_-12px_rgba(90,72,36,0.22)]">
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
              {/* Region Flag */}
              <span
                title="India (INR)"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-[#fffff6]/88"
              >
                <IndiaFlagIcon />
              </span>

              {/* Bell */}
              <button
                type="button"
                aria-label="Recent activity"
                onClick={() => pickTab("dashboard")}
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-[#fffff6]/88 text-[#3c382f] transition hover:bg-[#fffffa]"
              >
                <Bell size={16} />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#ef4444] ring-2 ring-white" />
              </button>

              {/* Golden Avatar + Floating Frosted Profile Dropdown */}
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  aria-label="Open account menu"
                  aria-expanded={profileOpen}
                  onClick={() => setProfileOpen((prev) => !prev)}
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
                              label: "My profile",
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
                            <span className="flex-1">{item.label}</span>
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
                            <span>Sign out</span>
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
        <main className="flex min-w-0 flex-1 flex-col gap-5 pb-8">{children}</main>
      </div>
    </div>
    </DashboardNavContext.Provider>
  );
}
