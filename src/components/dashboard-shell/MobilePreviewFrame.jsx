import { useState } from "react";
import { Check, Copy, ExternalLink, Eye } from "lucide-react";
import { notifyError, notifySuccess } from "../../common/notifications.js";

/**
 * Standardized ProfileTap-style compact Mobile Preview Frame shared across every
 * Blinq sub-dashboard. Uses a true 390px mobile viewport scaled cleanly into a
 * sleek 244×492 iPhone shell with edge-to-edge flush content rendering.
 */
export default function MobilePreviewFrame({
  publicUrl = "",
  children,
}) {
  const [copied, setCopied] = useState(false);

  async function copyUrl() {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      notifySuccess("Public profile URL copied.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notifyError("Could not copy URL.");
    }
  }

  return (
    <section className="flex flex-col items-center gap-3">
      {/* Compact ProfileTap-style Top Action Bar */}
      <div className="inline-flex items-center gap-1 rounded-full border border-[#e6decb] bg-[#fffdf8] p-1 shadow-[0_8px_20px_-10px_rgba(42,34,18,0.18)]">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5efe0] px-3 py-1 text-[12px] font-bold text-[#1e1d1a]">
          <Eye size={13.5} strokeWidth={2} />
          <span>Preview</span>
        </span>

        {publicUrl ? (
          <>
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold text-[#5e584d] transition hover:bg-[#f5efe0]/70 hover:text-[#1e1d1a]"
            >
              <span>Live page</span>
              <ExternalLink size={12.5} />
            </a>
            <button
              type="button"
              onClick={copyUrl}
              title="Copy public URL"
              aria-label="Copy public URL"
              className="flex h-7 w-7 items-center justify-center rounded-full border-0 bg-transparent text-[#6f6a5f] transition hover:bg-[#f5efe0] hover:text-[#1e1d1a]"
            >
              {copied ? (
                <Check size={13} className="text-[#047857]" />
              ) : (
                <Copy size={13} />
              )}
            </button>
          </>
        ) : (
          <span className="px-2.5 py-1 text-[11.5px] font-medium text-[#8a8272]">
            Save to publish
          </span>
        )}
      </div>

      {/* Compact Realistic iPhone Shell (244 × 492 outer, true 390px logical inner) */}
      <div
        className="relative flex flex-col overflow-hidden rounded-[34px] border-[5px] border-[#111110] bg-white shadow-[0_24px_48px_-18px_rgba(32,26,14,0.42),0_0_0_1.5px_rgba(205,193,168,0.85)]"
        style={{ width: "244px", height: "550px", maxWidth: "100%" }}
      >
        {/* Minimal White iOS Status Bar */}
        <div
          aria-hidden="true"
          className="flex h-[26px] shrink-0 items-center justify-between bg-white px-4 text-[10px] font-bold tracking-tight text-[#111110]"
        >
          <span className="w-[30px]">9:41</span>
          <span className="h-[15px] w-[58px] rounded-full bg-[#090909]" />
          <span className="flex w-[34px] items-center justify-end gap-1">
            <svg width="10" height="7" viewBox="0 0 12 9" fill="currentColor">
              <rect x="0" y="5.5" width="2" height="3.5" rx="0.5" />
              <rect x="3" y="4" width="2" height="5" rx="0.5" />
              <rect x="6" y="2" width="2" height="7" rx="0.5" />
              <rect x="9" y="0" width="2" height="9" rx="0.5" />
            </svg>
            <svg
              width="10"
              height="7"
              viewBox="0 0 14 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <path d="M1.5 3.5a8.5 8.5 0 0 1 11 0" />
              <path d="M3.8 6a5 5 0 0 1 6.4 0" />
              <circle cx="7" cy="8.5" r="0.9" fill="currentColor" stroke="none" />
            </svg>
            <span className="relative flex h-[7px] w-[13px] items-center rounded-[2px] border border-[#111110]/70 p-[1px]">
              <span className="h-full w-[82%] rounded-[1px] bg-[#111110]" />
            </span>
          </span>
        </div>

        {/* Flush Edge-to-Edge App Viewport (true 390px logical width -> scaled cleanly to 234px) */}
        <div className="bq-no-scrollbar bq-phone-screen relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-white">
          <div className="bq-phone-content" style={{ width: "390px", zoom: 0.6 }}>
            {children}
          </div>
        </div>

        {/* Subtle Home Indicator Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 left-1/2 z-20 h-[3.5px] w-[76px] -translate-x-1/2 rounded-full bg-[#111110]/25"
        />
      </div>
    </section>
  );
}
