import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bell,
  Briefcase,
  Building2,
  ChevronsUpDown,
  CreditCard,
  HelpCircle,
  LayoutGrid,
  LineChart,
  LogOut,
  Menu,
  Package,
  Plus,
  QrCode,
  Search,
  Share2,
  Sparkles,
  Star,
  Truck,
  User,
  Wifi,
  X,
} from "lucide-react";

const RANGE_METRICS = {
  "7D": { total: "3,418", trend: "+14.2%", nfc: "2,040", qr: "1,378", conv: "19.4%" },
  "30D": { total: "14,820", trend: "+28.4%", nfc: "8,940", qr: "5,880", conv: "18.6%" },
  "1Y": { total: "162,480", trend: "+61.8%", nfc: "98,120", qr: "64,360", conv: "21.2%" },
};

const WORKSPACE_NAV = [
  { label: "Overview", icon: LayoutGrid, active: true, to: "/dashboard" },
  { label: "My Packages", icon: Package, badge: "3", to: "/dashboard" },
  { label: "Physical Cards", icon: CreditCard, badge: "2", to: "/products" },
  { label: "Insights", icon: LineChart, to: "/dashboard/google-review" },
];

const ACCOUNT_NAV = [
  { label: "Shipping Details", icon: Truck, to: "/dashboard" },
  { label: "Billing & Plans", icon: CreditCard, to: "/dashboard" },
  { label: "My Profile", icon: User, to: "/dashboard/profile" },
  { label: "Support", icon: HelpCircle, to: "/contact" },
];

const ACTIVE_WORKSPACES = [
  {
    name: "Google Review Card",
    eyebrow: "REVIEWS & TRUST",
    metric: "7,412 scans · 4.9★ avg",
    desc: "Guide happy diners & clients straight to Google in one tap.",
    accent: "#173D32",
    iconBg: "#E6EFEA",
    icon: Star,
    bars: [22, 34, 28, 46, 38, 56, 52],
    to: "/dashboard/google-review",
  },
  {
    name: "Social Media Card",
    eyebrow: "LINKS & CREATOR HUB",
    metric: "4,890 taps · 38% CTR",
    desc: "Showcase Instagram, YouTube, WhatsApp and booking links cleanly.",
    accent: "#B0893D",
    iconBg: "#F6EFE1",
    icon: Share2,
    bars: [18, 28, 36, 30, 44, 48, 54],
    to: "/dashboard/social-media",
  },
  {
    name: "Business Profile",
    eyebrow: "COMPANY & TEAM",
    metric: "2,518 views · 64 leads",
    desc: "Digital company deck, team directory, and lead capture inbox.",
    accent: "#496859",
    iconBg: "#E9EFEA",
    icon: Building2,
    bars: [16, 20, 26, 38, 34, 42, 50],
    to: "/dashboard/business",
  },
];

const EXPLORE_OFFERS = [
  {
    slug: "creator-profile",
    title: "Creator Profile",
    price: "₹99",
    desc: "Media kit, brand links, Reels embed & sponsor enquiry popup.",
    tags: ["Custom Slug", "Lead Capture"],
    icon: Sparkles,
  },
  {
    slug: "professional-profile",
    title: "Professional Profile",
    price: "₹99",
    desc: "Tailored digital identity for doctors, lawyers, designers & founders.",
    tags: ["Resume PDF", "QR Insights"],
    icon: Briefcase,
  },
];

const PHYSICAL_ORDERS = [
  {
    name: "Gold Metal NFC Card",
    meta: "BLQ-9041 · Qty 1 · ₹1,999",
    status: "Paid",
    swatchBg: "#26231C",
    swatchText: "#D4AF6A",
  },
  {
    name: "Vehicle Safety Tag",
    meta: "BLQ-8872 · Qty 2 · ₹798",
    status: "Shipped",
    swatchBg: "#183B2E",
    swatchText: "#8CE0AA",
  },
];

const fontSerif = { fontFamily: '"Newsreader", Georgia, serif' };
const fontSans = { fontFamily: '"Geist", system-ui, sans-serif' };
const fontMono = { fontFamily: '"Geist Mono", ui-monospace, monospace' };

function SparklineBars({ bars, accent }) {
  const max = Math.max(...bars, 1);
  return (
    <div className="flex h-7 items-end gap-1" aria-hidden="true">
      {bars.map((val, idx) => {
        const isLast = idx === bars.length - 1;
        return (
          <span
            key={idx}
            className="w-1.5 rounded-full transition-all duration-300"
            style={{
              height: `${Math.max(20, Math.round((val / max) * 100))}%`,
              backgroundColor: isLast ? accent : "#DCD7CB",
            }}
          />
        );
      })}
    </div>
  );
}

export default function DashboardOverviewTab({
  userName = "Faiz",
  userFullName = "Faiz Alam",
  workspaceLabel = "Faiz's Studio",
  profileSlug = "blinq.in/faiz",
  onOpenShipping,
  onPurchaseMore,
  onShareCard,
  onAddPackage,
}) {
  const [range, setRange] = useState("30D");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const metrics = RANGE_METRICS[range];

  const SidebarContent = (
    <div className="flex h-full flex-col gap-5 px-[18px] pb-[22px] pt-7">
      {/* Brand Row */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-baseline gap-0.5" style={fontSerif}>
          <span className="text-[28px] font-semibold tracking-tight text-[#F5F2EB]">Blinq</span>
          <span className="text-[30px] font-semibold text-[#D4AF6A]">.</span>
        </div>
        <span
          className="rounded-full border border-[#D4AF6A]/35 bg-[#D4AF6A]/15 px-2 py-1 text-[9px] font-medium tracking-[0.12em] text-[#E6C98C]"
          style={fontMono}
        >
          ATELIER
        </span>
      </div>

      {/* Workspace Switcher */}
      <div className="flex items-center gap-2.5 rounded-[14px] border border-white/10 bg-white/[0.05] px-3 py-2.5">
        <div
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] text-[17px] font-semibold text-[#10201A]"
          style={{
            ...fontSerif,
            background: "linear-gradient(135deg, #D4AF6A 0%, #8A6E3B 100%)",
          }}
        >
          {userName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-[#F5F2EB]">{workspaceLabel}</p>
          <p className="truncate text-[11px] text-[#9BA79D]">3 active · Pro plan</p>
        </div>
        <ChevronsUpDown size={14} className="shrink-0 text-[#9BA79D]" />
      </div>

      {/* Navigation Groups */}
      <nav className="flex flex-col gap-5" aria-label="Dashboard navigation">
        <div>
          <p
            className="mb-2 px-3 text-[10px] font-medium tracking-[0.14em] text-[#76877D]"
            style={fontMono}
          >
            WORKSPACE
          </p>
          <ul className="flex flex-col gap-1">
            {WORKSPACE_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={() => setMobileNavOpen(false)}
                    className={`flex items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-[13.5px] transition ${
                      item.active
                        ? "border border-[#D4AF6A]/30 font-semibold text-[#F5F2EB]"
                        : "font-medium text-[#B5C0B7] hover:bg-white/[0.05] hover:text-[#F5F2EB]"
                    }`}
                    style={
                      item.active
                        ? { background: "linear-gradient(90deg, #215241 0%, rgba(23,59,46,0.75) 100%)" }
                        : undefined
                    }
                  >
                    {item.active && <span className="h-[18px] w-[3px] rounded-full bg-[#D4AF6A]" />}
                    <Icon size={16} className={item.active ? "text-[#E8CE97]" : "text-[#8FA095]"} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span
                        className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-medium text-[#D4AF6A]"
                        style={fontMono}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p
            className="mb-2 px-3 text-[10px] font-medium tracking-[0.14em] text-[#76877D]"
            style={fontMono}
          >
            ACCOUNT
          </p>
          <ul className="flex flex-col gap-1">
            {ACCOUNT_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={() => setMobileNavOpen(false)}
                    className="flex items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-[13.5px] font-medium text-[#B5C0B7] transition hover:bg-white/[0.05] hover:text-[#F5F2EB]"
                  >
                    <Icon size={16} className="text-[#8FA095]" />
                    <span className="flex-1">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Bottom Promo + User */}
      <div className="mt-auto flex flex-col gap-4">
        <div
          className="rounded-2xl border border-[#D4AF6A]/30 p-4"
          style={{ background: "linear-gradient(145deg, #1D4637 0%, #12261F 100%)" }}
        >
          <div className="mb-2.5 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D4AF6A]/20 text-[#E6C98C]">
              <Wifi size={14} className="rotate-90" />
            </span>
            <span
              className="text-[9.5px] font-medium tracking-[0.12em] text-[#E6C98C]"
              style={fontMono}
            >
              METAL EDITION
            </span>
          </div>
          <p className="mb-3 text-[15px] leading-snug text-[#F5F2EB]" style={fontSerif}>
            Order a brushed gold card for your team.
          </p>
          <Link
            to="/products"
            className="flex w-full items-center justify-center gap-1 rounded-full bg-[#D4AF6A] px-3 py-2 text-[12px] font-semibold text-[#10201A] transition hover:bg-[#E0BE7B]"
          >
            Explore catalog <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="flex items-center gap-2.5 border-t border-white/10 pt-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#214B3C] text-[11px] font-semibold text-[#F5F2EB]">
            {userFullName
              .split(" ")
              .map((p) => p[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium text-[#F5F2EB]">{userFullName}</p>
            <p className="truncate text-[11px] text-[#8FA095]">Owner · Verified</p>
          </div>
          <button
            type="button"
            aria-label="Sign out"
            className="rounded-lg p-1.5 text-[#8FA095] transition hover:bg-white/10 hover:text-[#F5F2EB]"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="flex min-h-screen w-full overflow-hidden bg-[#F5F2EB] text-[#1E2925]"
      style={fontSans}
    >
      {/* Desktop Sidebar */}
      <aside className="hidden w-[256px] shrink-0 border-r border-[#21382F] bg-[#10201A] lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#10201A]/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-[272px] bg-[#10201A] shadow-2xl">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-3 top-3 rounded-full bg-white/10 p-1.5 text-[#F5F2EB]"
            >
              <X size={16} />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCD7CB] bg-[#F5F2EB] px-5 py-4 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-full border border-[#DCD7CB] bg-white p-2 text-[#1E2925] lg:hidden"
            >
              <Menu size={16} />
            </button>
            <div
              className="flex items-center gap-2 text-[10.5px] font-medium tracking-[0.12em]"
              style={fontMono}
            >
              <span className="text-[#7B857D]">WORKSPACE</span>
              <span className="text-[#B8B2A4]">/</span>
              <span className="text-[#173D32]">OVERVIEW</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-[#DCD7CB] bg-white px-3.5 py-2 md:flex md:w-[250px]">
              <Search size={14} className="text-[#7B857D]" />
              <input
                type="search"
                placeholder="Search cards, packages…"
                className="w-full bg-transparent text-[12.5px] text-[#1E2925] placeholder-[#8B938B] outline-none"
              />
              <span
                className="rounded-md bg-[#F0ECE2] px-1.5 py-0.5 text-[10px] font-medium text-[#646E66]"
                style={fontMono}
              >
                ⌘K
              </span>
            </div>

            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#DCD7CB] bg-white text-[#1E2925] transition hover:border-[#173D32]/40"
            >
              <Bell size={15} />
              <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#1F7A4D]" />
            </button>

            <button
              type="button"
              onClick={onOpenShipping}
              className="hidden rounded-full border border-[#CFC9BC] bg-white px-4 py-2 text-[12.5px] font-medium text-[#1E2925] transition hover:border-[#173D32] sm:inline-flex"
            >
              Shipping Details
            </button>

            <button
              type="button"
              onClick={onPurchaseMore}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#173D32] px-4 py-2 text-[12.5px] font-semibold text-[#F5F2EB] transition hover:bg-[#1E4F40]"
            >
              <Plus size={14} /> Purchase More
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="mx-auto flex w-full max-w-[1260px] flex-col gap-7 px-5 py-7 lg:px-9 lg:pb-10">
          {/* Hero Greeting */}
          <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span
                className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-[#E4ECE6] px-3 py-1 text-[10px] font-medium tracking-[0.1em] text-[#173D32]"
                style={fontMono}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#1F7A4D]" />
                LIVE WORKSPACE · DEC 2026
              </span>
              <h1
                className="text-[36px] font-medium leading-[1.08] tracking-[-0.025em] text-[#1E2925] sm:text-[44px]"
                style={fontSerif}
              >
                Welcome back, <em className="italic text-[#173D32]">{userName}.</em>
              </h1>
              <p className="mt-1.5 text-[14px] text-[#646E66]">
                Your smart NFC cards, digital profiles, and customer reviews — performing at a glance.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center gap-0.5 rounded-full bg-[#EAE6DC] p-1">
                {["7D", "30D", "1Y"].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setRange(opt)}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
                      range === opt
                        ? "bg-[#173D32] text-[#F5F2EB] shadow-sm"
                        : "text-[#646E66] hover:text-[#1E2925]"
                    }`}
                    style={fontMono}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onShareCard}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#CFC9BC] bg-white px-4 py-2 text-[12.5px] font-medium text-[#173D32] transition hover:border-[#173D32]"
              >
                <Share2 size={13} /> Share Card
              </button>
            </div>
          </section>

          {/* Signature Bento Row */}
          <section className="grid grid-cols-1 gap-[18px] xl:grid-cols-12">
            {/* Hero Emerald Engagement Card */}
            <article
              className="flex flex-col justify-between gap-4 rounded-[22px] border border-[#D4AF6A]/25 px-6 pb-5 pt-6 text-[#F5F2EB] shadow-[0_16px_34px_-8px_rgba(15,36,28,0.28)] xl:col-span-5"
              style={{
                background: "linear-gradient(140deg, #0E1E18 0%, #16392E 55%, #1E4B3B 100%)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[10px] font-medium tracking-[0.14em] text-[#A7B8AC]"
                  style={fontMono}
                >
                  TOTAL TAPS & SCANS
                </span>
                <span
                  className="rounded-full border border-[#8CE0AA]/30 bg-[#8CE0AA]/15 px-2.5 py-1 text-[10.5px] font-medium text-[#9CE6B8]"
                  style={fontMono}
                >
                  ▲ {metrics.trend}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-3">
                <span
                  className="text-[48px] font-medium leading-none tracking-[-0.03em] text-[#F5F2EB] sm:text-[54px]"
                  style={fontSerif}
                >
                  {metrics.total}
                </span>
                <span className="text-[13px] text-[#A9B8AD]">interactions ({range})</span>
              </div>

              {/* Champagne-Gold Area Sparkline */}
              <svg
                viewBox="0 0 440 86"
                fill="none"
                className="h-[84px] w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="blinqGoldArea" x1="0" y1="0" x2="0" y2="86" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#D4AF6A" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#D4AF6A" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <line x1="0" y1="22" x2="440" y2="22" stroke="#FFFFFF" strokeOpacity="0.06" strokeDasharray="3 5" />
                <line x1="0" y1="54" x2="440" y2="54" stroke="#FFFFFF" strokeOpacity="0.06" strokeDasharray="3 5" />
                <path
                  d="M0 70 C36 68, 52 54, 88 50 C124 46, 144 60, 180 42 C216 24, 240 36, 276 28 C312 20, 342 32, 376 14 C398 4, 420 12, 440 10 L440 86 L0 86 Z"
                  fill="url(#blinqGoldArea)"
                />
                <path
                  d="M0 70 C36 68, 52 54, 88 50 C124 46, 144 60, 180 42 C216 24, 240 36, 276 28 C312 20, 342 32, 376 14 C398 4, 420 12, 440 10"
                  stroke="#E0BE7B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="376" cy="14" r="9" fill="#D4AF6A" fillOpacity="0.22" />
                <circle cx="376" cy="14" r="4.5" fill="#F3DCAA" stroke="#10201A" strokeWidth="1.8" />
              </svg>

              <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-3.5">
                {[
                  ["NFC TAPS", metrics.nfc],
                  ["QR SCANS", metrics.qr],
                  ["LEAD CONVERSION", metrics.conv],
                ].map(([label, val]) => (
                  <div key={label}>
                    <p
                      className="text-[9.5px] font-medium tracking-[0.1em] text-[#92A499]"
                      style={fontMono}
                    >
                      {label}
                    </p>
                    <p className="mt-1 text-[17px] font-semibold text-[#F5F2EB]">{val}</p>
                  </div>
                ))}
              </div>
            </article>

            {/* Metallic Brushed Gold NFC Card Showcase */}
            <article className="flex flex-col justify-between gap-3.5 rounded-[22px] border border-[#DCD7CB] bg-white p-[18px] shadow-[0_12px_28px_-6px_rgba(30,25,15,0.06)] xl:col-span-4">
              <div
                className="flex min-h-[214px] flex-1 flex-col justify-between rounded-2xl border border-[#D4AF6A]/55 p-5 shadow-[0_14px_24px_-6px_rgba(20,18,10,0.34)]"
                style={{
                  background: "linear-gradient(135deg, #161A18 0%, #2A261E 52%, #141917 100%)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[20px] font-semibold tracking-tight text-[#E6C98C]" style={fontSerif}>
                    BLINQ.
                  </span>
                  <Wifi size={18} className="rotate-90 text-[#E6C98C]" />
                </div>

                {/* EMV Gold Chip */}
                <div className="my-2 h-[26px] w-[36px] rounded-[5px] border border-[#E0BE7B]/80 bg-[#D4AF6A]/20 p-1">
                  <div className="h-full w-full rounded-[2px] border border-[#E0BE7B]/50" />
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[12.5px] font-semibold tracking-[0.08em] text-[#F5F2EB]">
                      {userFullName.toUpperCase()}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-[#C5B286]" style={fontMono}>
                      {profileSlug}
                    </p>
                  </div>
                  <QrCode size={28} className="text-[#E6C98C]" />
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <span
                  className="inline-flex items-center gap-2 text-[9.5px] font-medium tracking-[0.1em] text-[#173D32]"
                  style={fontMono}
                >
                  <span className="h-[7px] w-[7px] rounded-full bg-[#1F7A4D]" />
                  PRIMARY NFC CARD · ACTIVE
                </span>
                <Link to="/dashboard/business" className="text-[11.5px] font-semibold text-[#173D32] hover:underline">
                  Edit ↗
                </Link>
              </div>
            </article>

            {/* Dual KPI Stack */}
            <div className="flex flex-col gap-3.5 xl:col-span-3">
              <article className="flex flex-1 flex-col justify-between rounded-[20px] border border-[#DCD7CB] bg-white p-5">
                <div className="flex items-center justify-between">
                  <span
                    className="text-[9.5px] font-medium tracking-[0.12em] text-[#646E66]"
                    style={fontMono}
                  >
                    ACTIVE PACKAGES
                  </span>
                  <ArrowUpRight size={14} className="text-[#173D32]" />
                </div>
                <p
                  className="text-[42px] font-medium leading-none tracking-[-0.02em] text-[#1E2925]"
                  style={fontSerif}
                >
                  03
                </p>
                <p className="text-[12px] text-[#646E66]">Review · Social · Business</p>
              </article>

              <article className="flex flex-1 flex-col justify-between rounded-[20px] border border-[#D6D0C2] bg-[#EFECE3] p-5">
                <span
                  className="text-[9.5px] font-medium tracking-[0.12em] text-[#646E66]"
                  style={fontMono}
                >
                  GOOGLE RATING LIFT
                </span>
                <div className="flex items-baseline gap-2">
                  <span
                    className="text-[40px] font-medium leading-none tracking-[-0.02em] text-[#173D32]"
                    style={fontSerif}
                  >
                    4.9
                  </span>
                  <span className="text-[12px] font-semibold text-[#8A6A28]">★ +142 reviews</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DCD7CB]">
                  <div
                    className="h-full w-[91%] rounded-full"
                    style={{ background: "linear-gradient(90deg, #173D32 0%, #D4AF6A 100%)" }}
                  />
                </div>
              </article>
            </div>
          </section>

          {/* My Active Packages */}
          <section className="flex flex-col gap-3.5">
            <div className="flex items-end justify-between">
              <div>
                <p
                  className="text-[10px] font-medium tracking-[0.14em] text-[#798879]"
                  style={fontMono}
                >
                  YOUR WORKSPACES
                </p>
                <h2 className="text-[26px] font-medium tracking-[-0.015em] text-[#1E2925]" style={fontSerif}>
                  My active packages
                </h2>
              </div>
              <span
                className="rounded-full bg-[#E4ECE6] px-3 py-1.5 text-[10.5px] font-medium text-[#173D32]"
                style={fontMono}
              >
                3 active
              </span>
            </div>

            <div className="grid grid-cols-1 gap-[18px] md:grid-cols-3">
              {ACTIVE_WORKSPACES.map((ws) => {
                const Icon = ws.icon;
                return (
                  <article
                    key={ws.name}
                    className="flex flex-col justify-between gap-4 rounded-[20px] border border-[#DCD7CB] bg-white p-5 shadow-[0_10px_22px_-6px_rgba(25,22,15,0.05)] transition hover:-translate-y-0.5 hover:border-[#C7C0B1]"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span
                          className="flex h-[42px] w-[42px] items-center justify-center rounded-xl"
                          style={{ backgroundColor: ws.iconBg, color: ws.accent }}
                        >
                          <Icon size={19} />
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF3EC] px-2.5 py-1 text-[11px] font-medium text-[#173D32]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#1F7A4D]" />
                          Live
                        </span>
                      </div>

                      <div>
                        <p
                          className="text-[9.5px] font-medium tracking-[0.12em] text-[#798879]"
                          style={fontMono}
                        >
                          {ws.eyebrow}
                        </p>
                        <h3 className="mt-0.5 text-[21px] font-semibold tracking-[-0.01em] text-[#1E2925]" style={fontSerif}>
                          {ws.name}
                        </h3>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-[#646E66]">{ws.desc}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3">
                      <div className="flex items-end justify-between gap-3">
                        <span className="text-[11px] font-medium text-[#173D32]" style={fontMono}>
                          {ws.metric}
                        </span>
                        <SparklineBars bars={ws.bars} accent={ws.accent} />
                      </div>
                      <Link
                        to={ws.to}
                        className="flex w-full items-center justify-center rounded-xl border border-[#DCD7CB] bg-[#F5F2EB] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#173D32] transition hover:bg-[#173D32] hover:text-[#F5F2EB]"
                      >
                        Open workspace →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Bottom Asymmetric Row */}
          <section className="grid grid-cols-1 gap-[18px] xl:grid-cols-12">
            {/* Explore More Packages */}
            <article className="flex flex-col gap-3.5 rounded-[22px] border border-[#D6D0C2] bg-[#EAE6DC] p-[22px] xl:col-span-7">
              <div className="flex items-end justify-between">
                <div>
                  <p
                    className="text-[9.5px] font-medium tracking-[0.14em] text-[#6D7A6E]"
                    style={fontMono}
                  >
                    ADD TO YOUR ACCOUNT
                  </p>
                  <h2 className="text-[22px] font-medium text-[#1E2925]" style={fontSerif}>
                    Explore more packages
                  </h2>
                </div>
                <Link to="/products" className="text-[12px] font-semibold text-[#173D32] hover:underline">
                  All plans →
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                {EXPLORE_OFFERS.map((offer) => {
                  const Icon = offer.icon;
                  return (
                    <div
                      key={offer.slug}
                      className="flex flex-col gap-3 rounded-2xl border border-[#DCD7CB] bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#173D32] text-[#E6C98C]">
                        <Icon size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[17px] font-semibold text-[#1E2925]" style={fontSerif}>
                          {offer.title}
                        </h3>
                        <p className="text-[11.5px] text-[#646E66]">{offer.desc}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {offer.tags.map((tg) => (
                            <span
                              key={tg}
                              className="rounded-full bg-[#F3F0E7] px-2 py-0.5 text-[9.5px] font-medium text-[#526056]"
                              style={fontMono}
                            >
                              {tg}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
                        <div className="flex items-baseline gap-0.5">
                          <span className="text-[22px] font-semibold text-[#173D32]" style={fontSerif}>
                            {offer.price}
                          </span>
                          <span className="text-[11px] text-[#646E66]">/mo</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onAddPackage?.(offer.slug)}
                          className="rounded-full bg-[#173D32] px-3.5 py-1.5 text-[11.5px] font-semibold text-[#F5F2EB] transition hover:bg-[#1E4F40]"
                        >
                          Add →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>

            {/* Purchased Cards */}
            <article className="flex flex-col justify-between gap-3.5 rounded-[22px] border border-[#DCD7CB] bg-white p-[22px] xl:col-span-5">
              <div className="flex flex-col gap-3.5">
                <div className="flex items-end justify-between">
                  <div>
                    <p
                      className="text-[9.5px] font-medium tracking-[0.14em] text-[#798879]"
                      style={fontMono}
                    >
                      PHYSICAL ORDERS
                    </p>
                    <h2 className="text-[22px] font-medium text-[#1E2925]" style={fontSerif}>
                      Purchased cards
                    </h2>
                  </div>
                  <span className="text-[10.5px] font-medium text-[#646E66]" style={fontMono}>
                    {PHYSICAL_ORDERS.length} orders
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {PHYSICAL_ORDERS.map((ord) => (
                    <div
                      key={ord.meta}
                      className="flex items-center gap-3 rounded-[14px] bg-[#F7F4EE] p-3"
                    >
                      <span
                        className="flex h-[34px] w-[44px] shrink-0 items-center justify-center rounded-lg border border-[#D4AF6A]/40 text-[13px] font-semibold"
                        style={{ ...fontSerif, backgroundColor: ord.swatchBg, color: ord.swatchText }}
                      >
                        B.
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-[#1E2925]">{ord.name}</p>
                        <p className="truncate text-[10px] text-[#646E66]" style={fontMono}>
                          {ord.meta}
                        </p>
                      </div>
                      <span
                        className="rounded-full bg-[#E5EFE8] px-2.5 py-1 text-[9.5px] font-medium text-[#173D32]"
                        style={fontMono}
                      >
                        {ord.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenShipping}
                className="flex w-full items-center justify-center rounded-xl border border-[#DCD7CB] bg-[#F5F2EB] px-3.5 py-2.5 text-[12px] font-semibold text-[#173D32] transition hover:border-[#173D32]"
              >
                Manage shipping address ↗
              </button>
            </article>
          </section>
        </main>
      </div>
    </div>
  );
}
