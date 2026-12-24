import { ArrowLeft } from "lucide-react";
import { useDashboardNav } from "./DashboardNavContext.js";
import { useDashboardI18n } from "./dashboardI18n.js";

/**
 * Shared Button Templates — consistent across every dashboard tab & table.
 */
export function PrimaryButton({
  children,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[14px] border border-[#f5c438] px-4 py-2.5 text-[13.5px] font-bold text-[#1e1d1a] shadow-[0_8px_18px_-8px_rgba(217,155,6,0.55),inset_0_1px_0_rgba(255,255,255,0.55)] transition hover:brightness-[1.03] active:scale-[0.99] disabled:opacity-55 ${className}`}
      style={{
        background: "linear-gradient(180deg, #ffe066 0%, #f7be24 100%)",
      }}
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[14px] border border-[#e6decb] bg-[#fffdf8]/95 px-4 py-2.5 text-[13.5px] font-semibold text-[#1e1d1a] shadow-[0_4px_12px_-6px_rgba(84,68,38,0.14)] transition hover:border-[#d8ccb0] hover:bg-white active:scale-[0.99] disabled:opacity-55 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * Shared Page Header ("Workspace > Products" + bold "Products." + actions).
 */
export function PageHeader({
  breadcrumbs = [],
  title,
  backLabel,
  onBack,
  actions,
}) {
  const { goHome } = useDashboardNav();
  const { t } = useDashboardI18n();

  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="mb-1.5 inline-flex items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] font-medium text-[#6f6a5f] transition hover:text-[#1e1d1a]"
          >
            <ArrowLeft size={14} /> {backLabel || "Back"}
          </button>
        ) : breadcrumbs.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className="mb-1 flex flex-wrap items-center gap-1.5 text-[12.5px] font-medium text-[#7e7769]"
          >
            {breadcrumbs.map((crumb, idx) => {
              const label = typeof crumb === "string" ? crumb : crumb.label;
              const isLast = idx === breadcrumbs.length - 1;
              const handleClick =
                typeof crumb === "object" && crumb.onClick
                  ? crumb.onClick
                  : idx === 0 && !isLast && label.toLowerCase() === "workspace"
                    ? goHome
                    : null;

              return (
                <span key={`${label}-${idx}`} className="inline-flex items-center gap-1.5">
                  {idx > 0 && <span className="text-[#b5ab96]">›</span>}
                  {handleClick ? (
                    <button
                      type="button"
                      onClick={handleClick}
                      className="cursor-pointer border-0 bg-transparent p-0 text-[12.5px] font-medium text-[#7e7769] transition hover:text-[#1e1d1a] hover:underline"
                    >
                      {t(label)}
                    </button>
                  ) : (
                    <span className={isLast ? "font-semibold text-[#46433c]" : ""}>
                      {t(label)}
                    </span>
                  )}
                </span>
              );
            })}
          </nav>
        ) : null}

        <h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.03em] text-[#1e1d1a] sm:text-[34px]">
          {t(title)}
          <span className="text-[#eab308]">.</span>
        </h1>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </header>
  );
}

/**
 * Shared 4-card top Summary Stat Card matching the reference Products page.
 */
const STAT_TONES = {
  mint: {
    icon: "bg-[#dff5e8] text-[#0b8a55]",
    wash: "bg-[#d8f3e3]/60",
  },
  emerald: {
    icon: "bg-[#d9f3e7] text-[#047857]",
    wash: "bg-[#d4f2e2]/55",
  },
  butter: {
    icon: "bg-[#fef0b8] text-[#b45309]",
    wash: "bg-[#fcebb2]/60",
  },
  peach: {
    icon: "bg-[#fbdcd6] text-[#c2410c]",
    wash: "bg-[#f8d3cb]/60",
  },
  sky: {
    icon: "bg-[#dbeafe] text-[#1d4ed8]",
    wash: "bg-[#d1e5fe]/60",
  },
};

export function SummaryStatCard({
  icon: Icon,
  label,
  value,
  meta,
  tone = "mint",
}) {
  const palette = STAT_TONES[tone] || STAT_TONES.mint;
  return (
    <article className="bq-bento relative overflow-hidden px-4 py-3">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-6 -right-6 h-20 w-20 rounded-full ${palette.wash}`}
      />
      <div className="relative flex items-center justify-between gap-2.5">
        {Icon && (
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${palette.icon}`}
          >
            <Icon size={15} strokeWidth={2} />
          </span>
        )}
        {meta && (
          <span className="truncate text-right text-[11px] font-medium text-[#6f6a5f]">
            {meta}
          </span>
        )}
      </div>
      <div className="relative mt-2.5">
        <strong className="block text-[22px] font-extrabold leading-none tracking-[-0.025em] text-[#1e1d1a] tabular-nums">
          {value}
        </strong>
        <span className="mt-1 block text-[12px] font-medium text-[#6f6a5f]">
          {label}
        </span>
      </div>
    </article>
  );
}

/**
 * Shared Filter Toolbar pill row used above every DataTable.
 */
export function FilterToolbar({ children, right }) {
  return (
    <div className="bq-bento flex flex-col gap-2.5 px-3.5 py-2.5 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">{children}</div>
      {right && (
        <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
          {right}
        </div>
      )}
    </div>
  );
}

/**
 * Shared Status Pill badge (used across tables, cards, detail pages).
 */
const PILL_STYLES = {
  mint: "bg-[#dff5e8] text-[#047857]",
  butter: "bg-[#fef0b8] text-[#92400e]",
  peach: "bg-[#fbdcd6] text-[#b91c1c]",
  sky: "bg-[#dbeafe] text-[#1d4ed8]",
  violet: "bg-[#ede9fe] text-[#6d28d9]",
  neutral: "bg-[#ece6d7] text-[#4f4b42]",
};

export function StatusPill({ tone = "neutral", dot = true, children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${
        PILL_STYLES[tone] || PILL_STYLES.neutral
      }`}
    >
      {dot && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-current"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

/**
 * Shared emerald toggle switch matching the reference editor screenshot.
 */
export function ToggleSwitch({ checked, onChange, label, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-0 p-0.5 transition-colors duration-200 ${
        checked ? "bg-[#10b981]" : "bg-[#d4cbb8]"
      }`}
    >
      <span
        className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}
