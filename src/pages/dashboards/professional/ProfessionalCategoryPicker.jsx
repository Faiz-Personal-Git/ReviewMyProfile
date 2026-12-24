import { useMemo, useRef, useState } from "react";
import {
  Brush,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Flame,
  HeartPulse,
  Home as HomeIcon,
  Info,
  Lock,
  MessageCircle,
  Phone,
  Scale,
  Shield,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { confirmAction } from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import {
  PrimaryButton,
  StatusPill,
} from "../../../components/dashboard-shell/index.js";

const FILTER_GROUPS = [
  { id: "all", label: "All" },
  { id: "healthcare", label: "Healthcare" },
  { id: "legal-finance", label: "Legal & Finance" },
  { id: "design-tech", label: "Design & Tech" },
  { id: "creative", label: "Creative & Events" },
  { id: "guidance", label: "Guidance & Tradition" },
];

export const PROFESSIONAL_CATEGORIES = [
  {
    id: "lawyer",
    label: "Lawyers",
    group: "legal-finance",
    icon: Scale,
    sampleName: "Adv. Rohan Mehta",
    sampleRole: "Senior Advocate · High Court",
    tagline: "Civil, Corporate & Property Law",
    chips: ["Bar Council", "Courts", "Consultations"],
    cta: "Book Consultation",
    sectionsHint: "Bar council, practice areas, courts & consultation slots",
    banner: "linear-gradient(145deg, #2d261e 0%, #5c4932 58%, #9c7946 100%)",
    surface: "#faf6ee",
    accent: "#b4832c",
    btnText: "#ffffff",
  },
  {
    id: "doctor",
    label: "Doctors",
    group: "healthcare",
    icon: Stethoscope,
    sampleName: "Dr. Ananya Sharma",
    sampleRole: "MBBS, MD · Physician",
    tagline: "Trusted care for families & clinics",
    chips: ["Specializations", "Clinic Timings", "WhatsApp"],
    cta: "Book Appointment",
    sectionsHint: "Registration, clinic hours, specializations & gallery",
    banner: "linear-gradient(145deg, #0e4a47 0%, #1c7c73 60%, #56b0a3 100%)",
    surface: "#f1faf8",
    accent: "#0f766e",
    btnText: "#ffffff",
  },
  {
    id: "dentist",
    label: "Dentists",
    group: "healthcare",
    icon: HeartPulse,
    sampleName: "Dr. Kabir Verma",
    sampleRole: "BDS, MDS · Dental Surgeon",
    tagline: "Implants, Aligners & Smile Design",
    chips: ["Treatments", "Clinic Gallery", "Certificates"],
    cta: "Book Checkup",
    sectionsHint: "Treatments list, clinic gallery & patient booking",
    banner: "linear-gradient(145deg, #164e63 0%, #0284c7 62%, #67c2e8 100%)",
    surface: "#f2f9fd",
    accent: "#0369a1",
    btnText: "#ffffff",
  },
  {
    id: "physiotherapist",
    label: "Physiotherapists",
    group: "healthcare",
    icon: HeartPulse,
    sampleName: "Dr. Priya Nair",
    sampleRole: "MPT · Sports Rehab",
    tagline: "Pain relief & mobility recovery",
    chips: ["Treatments", "Home Visits", "Timings"],
    cta: "Schedule Session",
    sectionsHint: "Therapy treatments, clinic photos & rehab certifications",
    banner: "linear-gradient(145deg, #14532d 0%, #15803d 58%, #6cc38d 100%)",
    surface: "#f2faf4",
    accent: "#15803d",
    btnText: "#ffffff",
  },
  {
    id: "financial-advisor",
    label: "Financial Advisors",
    group: "legal-finance",
    icon: TrendingUp,
    sampleName: "Vikram Malhotra",
    sampleRole: "CFP · Wealth Planner",
    tagline: "SIP, Tax & Retirement Planning",
    chips: ["Services", "Insights", "Certificates"],
    cta: "Book Strategy Call",
    sectionsHint: "Advisory services, market insights & credentials",
    banner: "linear-gradient(145deg, #172554 0%, #1e40af 58%, #d99b06 100%)",
    surface: "#f4f6fc",
    accent: "#1e3a8a",
    btnText: "#ffffff",
  },
  {
    id: "insurance-agent",
    label: "Insurance Agents",
    group: "legal-finance",
    icon: ShieldCheck,
    sampleName: "Rajesh Gupta",
    sampleRole: "Insurance Advisor",
    tagline: "Life, Health & Motor Protection",
    chips: ["Products", "Claim Help", "Achievements"],
    cta: "Get a Quote",
    sectionsHint: "Policy products, company logo, services & awards",
    banner: "linear-gradient(145deg, #1e293b 0%, #334155 55%, #0d9488 100%)",
    surface: "#f4f7f8",
    accent: "#0f766e",
    btnText: "#ffffff",
  },
  {
    id: "lic-agent",
    label: "LIC Agents",
    group: "legal-finance",
    icon: Shield,
    sampleName: "Suresh Kulkarni",
    sampleRole: "LIC Development Advisor",
    tagline: "Family security & pension plans",
    chips: ["LIC Plans", "Services", "Achievements"],
    cta: "Explore Plans",
    sectionsHint: "LIC plans catalog, policy services & milestones",
    banner: "linear-gradient(145deg, #1d3557 0%, #2a558c 58%, #e9b44c 100%)",
    surface: "#f5f7fb",
    accent: "#1d4ed8",
    btnText: "#ffffff",
  },
  {
    id: "architect",
    label: "Architects",
    group: "design-tech",
    icon: Building2,
    sampleName: "Ar. Arjun Kapoor",
    sampleRole: "Principal Architect",
    tagline: "Modern homes & commercial spaces",
    chips: ["Projects", "Services", "Certificates"],
    cta: "View Portfolio",
    sectionsHint: "Architectural projects, services & license docs",
    banner: "linear-gradient(145deg, #27272a 0%, #52525b 60%, #a8a29e 100%)",
    surface: "#f7f6f3",
    accent: "#3f3f46",
    btnText: "#ffffff",
  },
  {
    id: "interior-designer",
    label: "Interior Designers",
    group: "design-tech",
    icon: HomeIcon,
    sampleName: "Neha Sethi",
    sampleRole: "Interior Designer",
    tagline: "Before & after luxury makeovers",
    chips: ["Before / After", "Services", "Style"],
    cta: "Book Site Visit",
    sectionsHint: "Before/after project galleries & design packages",
    banner: "linear-gradient(145deg, #6b3f2a 0%, #b0744e 60%, #e5c3a6 100%)",
    surface: "#fbf6f1",
    accent: "#9a542f",
    btnText: "#ffffff",
  },
  {
    id: "engineer",
    label: "Engineers",
    group: "design-tech",
    icon: Wrench,
    sampleName: "Siddharth Rao",
    sampleRole: "Civil & Structural Engineer",
    tagline: "Smart execution & site consulting",
    chips: ["Projects", "Services", "Specialties"],
    cta: "Request Estimate",
    sectionsHint: "Engineering services, completed projects & specs",
    banner: "linear-gradient(145deg, #0f172a 0%, #1e40af 58%, #64748b 100%)",
    surface: "#f3f6fb",
    accent: "#1e40af",
    btnText: "#ffffff",
  },
  {
    id: "graphic-designer",
    label: "Graphic Designers",
    group: "design-tech",
    icon: Brush,
    sampleName: "Ishaan Roy",
    sampleRole: "Brand & UI Designer",
    tagline: "Logos, packaging & digital visuals",
    chips: ["Projects", "Packages", "Services"],
    cta: "Start a Project",
    sectionsHint: "Design projects, creative packages & services",
    banner: "linear-gradient(145deg, #4c1d95 0%, #7c3aed 56%, #f59e0b 100%)",
    surface: "#f8f5fe",
    accent: "#6d28d9",
    btnText: "#ffffff",
  },
  {
    id: "photographer",
    label: "Photographers",
    group: "creative",
    icon: Camera,
    sampleName: "Riya Deshmukh",
    sampleRole: "Wedding & Editorial",
    tagline: "Timeless stories captured live",
    chips: ["Portfolio", "Packages", "Services"],
    cta: "Check Dates",
    sectionsHint: "Photo shoots, packages, pricing & project galleries",
    banner: "linear-gradient(145deg, #18181b 0%, #3f3a34 60%, #c89d54 100%)",
    surface: "#f9f6f0",
    accent: "#292524",
    btnText: "#ffffff",
  },
  {
    id: "makeup-artist",
    label: "Makeup Artists",
    group: "creative",
    icon: Sparkles,
    sampleName: "Aarti Tiwari",
    sampleRole: "Bridal & Celebrity MUA",
    tagline: "Soft glam & bridal transformations",
    chips: ["Portfolio", "Packages", "Services"],
    cta: "Book Bridal Trial",
    sectionsHint: "Makeup looks, bridal packages & service menu",
    banner: "linear-gradient(145deg, #831843 0%, #be185d 56%, #f9a8d4 100%)",
    surface: "#fdf4f8",
    accent: "#be185d",
    btnText: "#ffffff",
  },
  {
    id: "pandit",
    label: "Pandits",
    group: "guidance",
    icon: Flame,
    sampleName: "Pt. Raghav Shastri",
    sampleRole: "Vedic Priest & Purohit",
    tagline: "Puja, Hawan & Griha Pravesh",
    chips: ["Puja Services", "Samagri", "Certificates"],
    cta: "Book Puja",
    sectionsHint: "Puja services, samagri lists, galleries & certificates",
    banner: "linear-gradient(145deg, #7c2d12 0%, #d97706 58%, #fde047 100%)",
    surface: "#fef8ec",
    accent: "#b45309",
    btnText: "#ffffff",
  },
  {
    id: "astrologer",
    label: "Astrologers",
    group: "guidance",
    icon: Compass,
    sampleName: "Acharya Devansh",
    sampleRole: "Vedic Astrology & Vastu",
    tagline: "Kundli, Numerology & Remedies",
    chips: ["Consultations", "Packages", "Reviews"],
    cta: "Book Reading",
    sectionsHint: "Astrology services, packages & client testimonials",
    banner: "linear-gradient(145deg, #1e1b4b 0%, #4338ca 56%, #eab308 100%)",
    surface: "#f5f4fe",
    accent: "#4338ca",
    btnText: "#ffffff",
  },
];

export function getProfessionalCategoryMeta(id) {
  return (
    PROFESSIONAL_CATEGORIES.find((category) => category.id === id) || null
  );
}

function CategoryMiniCard({ category, selected, onSelect }) {
  const Icon = category.icon;
  const initials = category.sampleName
    .replace(/^(Adv\.|Dr\.|Pt\.|Ar\.|Acharya)\s+/i, "")
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex w-[244px] shrink-0 snap-start flex-col gap-2.5 sm:w-[258px]">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="truncate text-[14.5px] font-bold text-[#1e1d1a]">
          {category.label}
        </span>
        {selected && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fef0b8] px-2 py-0.5 text-[10.5px] font-bold text-[#92400e]">
            <Check size={11} /> Selected
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => onSelect(category.id)}
        aria-pressed={selected}
        className={`group relative flex h-[392px] w-full flex-col overflow-hidden rounded-[26px] border-2 p-0 text-left transition duration-200 hover:-translate-y-1 ${
          selected
            ? "border-[#eab308] shadow-[0_20px_42px_-16px_rgba(217,155,6,0.55)] ring-4 ring-[#fde68a]/50"
            : "border-white/90 shadow-[0_14px_30px_-14px_rgba(72,56,28,0.26)] hover:border-[#f2d079]"
        }`}
        style={{ backgroundColor: category.surface }}
      >
        {/* Top Banner */}
        <div
          className="relative flex h-[118px] w-full shrink-0 items-start justify-between p-3.5"
          style={{ background: category.banner }}
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/25 text-white">
            <Icon size={16} />
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-[#ffe37a] px-2.5 py-1 text-[10px] font-extrabold text-[#3a2500] shadow-xs">
            <Sparkles size={10} /> Template
          </span>
        </div>

        {/* Overlapping Avatar */}
        <div className="relative -mt-9 flex flex-1 flex-col px-4 pb-4">
          <div className="flex items-end justify-between">
            <span
              className="flex h-[64px] w-[64px] items-center justify-center rounded-full border-4 border-white text-[19px] font-extrabold text-white shadow-md transition duration-200 group-hover:scale-105"
              style={{ background: category.banner }}
            >
              {initials}
            </span>
            {selected && (
              <span className="mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#eab308] text-white shadow-sm">
                <Check size={14} strokeWidth={3} />
              </span>
            )}
          </div>

          <div className="mt-2.5">
            <strong className="block truncate text-[15.5px] font-extrabold tracking-tight text-[#1e1d1a]">
              {category.sampleName}
            </strong>
            <span className="block truncate text-[11.5px] font-semibold text-[#5f5a4f]">
              {category.sampleRole}
            </span>
            <p className="mt-1 truncate text-[11px] text-[#7a7364]">
              {category.tagline}
            </p>
          </div>

          {/* Mini Action Buttons */}
          <div className="mt-3 flex flex-col gap-1.5">
            <div
              className="flex h-8 items-center justify-center gap-1.5 rounded-xl text-[11px] font-bold shadow-xs"
              style={{
                backgroundColor: category.accent,
                color: category.btnText,
              }}
            >
              <Download size={12} />
              <span>{category.cta}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <span className="flex h-7 items-center justify-center gap-1 rounded-xl border border-[#e3dac6] bg-white/90 text-[10.5px] font-semibold text-[#1e1d1a]">
                <MessageCircle size={11} className="text-[#059669]" />
                WhatsApp
              </span>
              <span className="flex h-7 items-center justify-center gap-1 rounded-xl border border-[#e3dac6] bg-white/90 text-[10.5px] font-semibold text-[#1e1d1a]">
                <Phone size={11} className="text-[#1d4ed8]" />
                Call
              </span>
            </div>
          </div>

          {/* Tailored Section Preview Chips */}
          <div className="mt-auto pt-3">
            <span className="mb-1.5 block text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#7a7364]">
              Includes sections
            </span>
            <div className="flex flex-wrap gap-1">
              {category.chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-lg border border-[#e3dac6]/90 bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#3c382f]"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>
      </button>

      <p className="px-1 text-[11.5px] leading-snug text-[#6f6a5f]">
        {category.sectionsHint}
      </p>
    </div>
  );
}

export default function ProfessionalCategoryPicker({
  onConfirmCategory,
  saving = false,
}) {
  const [activeGroup, setActiveGroup] = useState("all");
  const [selectedId, setSelectedId] = useState("");
  const scrollerRef = useRef(null);

  const counts = useMemo(() => {
    const map = { all: PROFESSIONAL_CATEGORIES.length };
    for (const cat of PROFESSIONAL_CATEGORIES) {
      map[cat.group] = (map[cat.group] || 0) + 1;
    }
    return map;
  }, []);

  const visibleCategories = useMemo(
    () =>
      activeGroup === "all"
        ? PROFESSIONAL_CATEGORIES
        : PROFESSIONAL_CATEGORIES.filter((cat) => cat.group === activeGroup),
    [activeGroup]
  );

  const selectedCategory = getProfessionalCategoryMeta(selectedId);

  function scrollByCards(direction) {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({
      left: direction * 540,
      behavior: "smooth",
    });
  }

  async function handleConfirm() {
    if (!selectedCategory) return;
    const confirmed = await confirmAction({
      heading: "Lock profession category",
      title: `Continue as ${selectedCategory.label}?`,
      message: `Once confirmed, your category (${selectedCategory.label}) will be permanently locked so your specialized sections stay consistent. You won’t be able to change it later.`,
      confirmLabel: `Lock ${selectedCategory.label}`,
      cancelLabel: "Choose another",
      tone: "warning",
    });
    if (!confirmed) return;
    onConfirmCategory(selectedCategory.id);
  }

  return (
    <section className="flex flex-col gap-5">
      {/* Header Banner */}
      <article className="bq-bento flex flex-wrap items-center justify-between gap-4 px-6 py-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[22px] font-extrabold tracking-tight text-[#1e1d1a]">
              Choose your profession category
            </h2>
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#fef0b8] text-[#92400e]" title="Permanent choice">
              <Info size={13} />
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-[13.5px] text-[#5f5a4f]">
            Select the category that fits your profession to unlock tailored sections alongside your common profile fields.
          </p>
        </div>

        <StatusPill tone="butter">
          <span className="inline-flex items-center gap-1.5">
            <Lock size={12} /> Permanent after confirming
          </span>
        </StatusPill>
      </article>

      {/* Filter Pills + Carousel Arrows */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter profession categories"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTER_GROUPS.map((group) => {
            const isActive = activeGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveGroup(group.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-semibold transition ${
                  isActive
                    ? "border-[#e5bd4a] bg-gradient-to-r from-[#ffe88c] to-[#f8cf58] text-[#1e1d1a] shadow-xs"
                    : "border-[#e3dac6] bg-[#fffdf8]/90 text-[#4f4b42] hover:border-[#e5bd4a] hover:bg-white"
                }`}
              >
                <span>{group.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                    isActive
                      ? "bg-[#1e1d1a]/10 text-[#1e1d1a]"
                      : "bg-[#efe7d3] text-[#6f6a5f]"
                  }`}
                >
                  {counts[group.id] || 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            aria-label="Scroll categories left"
            onClick={() => scrollByCards(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e3dac6] bg-[#fffdf8] text-[#1e1d1a] shadow-2xs transition hover:border-[#eab308] hover:bg-[#fef4d1]"
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            aria-label="Scroll categories right"
            onClick={() => scrollByCards(1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e3dac6] bg-[#fffdf8] text-[#1e1d1a] shadow-2xs transition hover:border-[#eab308] hover:bg-[#fef4d1]"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      {/* Category Preview Cards Track */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[13px] font-bold text-[#46433c]">
            Example profession profiles
          </span>
          <span className="text-[12px] text-[#7a7364]">
            Click any card to select it
          </span>
        </div>

        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pt-2"
        >
          {visibleCategories.map((category) => (
            <CategoryMiniCard
              key={category.id}
              category={category}
              selected={selectedId === category.id}
              onSelect={setSelectedId}
            />
          ))}
        </div>
      </div>

      {/* Bottom Sticky Confirm Bar */}
      <article className="bq-bento sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-4 border-[#e5bd4a]/60 px-6 py-4 shadow-[0_18px_40px_-14px_rgba(72,56,28,0.28)]">
        {selectedCategory ? (
          <div className="flex min-w-0 items-center gap-3.5">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ background: selectedCategory.banner }}
            >
              <selectedCategory.icon size={20} />
            </span>
            <div className="min-w-0 leading-snug">
              <strong className="flex items-center gap-1.5 truncate text-[15px] font-bold text-[#1e1d1a]">
                <CheckCircle2 size={15} className="text-[#059669]" />
                {selectedCategory.label} selected
              </strong>
              <span className="block truncate text-[12px] text-[#6f6a5f]">
                Unlocks: {selectedCategory.sectionsHint}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
              <Lock size={17} />
            </span>
            <div className="leading-snug">
              <strong className="block text-[14px] font-bold text-[#1e1d1a]">
                Pick a profession category above
              </strong>
              <span className="block text-[12px] text-[#6f6a5f]">
                You’ll be asked to confirm before your category is locked.
              </span>
            </div>
          </div>
        )}

        <PrimaryButton
          onClick={handleConfirm}
          disabled={!selectedCategory || saving}
        >
          {saving ? (
            <Loader variant="button" label="Locking category…" />
          ) : (
            <>
              <Lock size={15} />
              <span>
                {selectedCategory
                  ? `Lock ${selectedCategory.label} & Continue`
                  : "Lock & Continue"}
              </span>
            </>
          )}
        </PrimaryButton>
      </article>
    </section>
  );
}
