import { useEffect } from "react";
import { X } from "lucide-react";

/**
 * Shared Blinq Dashboard Modal — matches the crisp solid Coupon modal design.
 * Solid warm-cream surface (#fffdf8), zero transparency bleed, clean header/footer.
 */
export default function DashboardModal({
  open = true,
  title,
  subtitle,
  onClose,
  footer,
  maxWidth = "max-w-[680px]",
  children,
  asForm = false,
  onSubmit,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const Wrapper = asForm ? "form" : "div";
  const wrapperProps = asForm ? { onSubmit } : {};

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#1e1d1a]/30 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={typeof title === "string" ? title : "Modal"}
    >
      <Wrapper
        {...wrapperProps}
        onClick={(e) => e.stopPropagation()}
        className={`relative flex max-h-[88vh] w-full ${maxWidth} flex-col overflow-hidden rounded-[24px] border border-solid border-[#e8e0cc] bg-[#fffdf8] shadow-[0_28px_70px_-20px_rgba(30,29,26,0.32)]`}
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-solid border-[#efe7d6] bg-[#fffdf8] px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-[18px] font-bold tracking-[-0.02em] text-[#1e1d1a]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 truncate text-[12px] text-[#6f6a5f]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[#5e5645] transition hover:bg-[#f2ebdb] hover:text-[#1e1d1a]"
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto bg-[#fffdf8] px-6 py-5">
          {children}
        </div>

        {footer && (
          <footer className="flex shrink-0 items-center justify-end gap-2.5 border-t border-solid border-[#efe7d6] bg-[#fffdf8] px-6 py-3.5">
            {footer}
          </footer>
        )}
      </Wrapper>
    </div>
  );
}
