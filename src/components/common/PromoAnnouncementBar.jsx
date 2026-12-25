import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { apiRequest } from "../../api/client.js";

const DISMISS_KEY = "blinq-dismissed-promo-id";

export default function PromoAnnouncementBar() {
  const [banner, setBanner] = useState(null);
  const [dismissedId, setDismissedId] = useState(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) || "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    let alive = true;
    apiRequest("/promotions/active")
      .then((res) => {
        if (!alive) return;
        const active = res?.data?.activeBanner || null;
        if (active && active._id !== dismissedId) {
          setBanner(active);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [dismissedId]);

  if (!banner || banner._id === dismissedId) return null;

  const offerBadge =
    banner.discountType === "flat"
      ? `₹${banner.discountValue} OFF`
      : `${banner.discountValue}% OFF`;

  const message =
    banner.bannerText ||
    `${banner.name} — save ${offerBadge.toLowerCase()} on Blinq!`;

  const ctaHref = banner.targetScope === "plans" ? "/signin" : "/products";

  return (
    <div
      className="relative z-40 flex items-center justify-center gap-3 px-10 py-2 text-center text-[12.5px] font-semibold text-[#1e1d1a]"
      style={{
        background: "linear-gradient(90deg, #fde047 0%, #facc15 50%, #fde047 100%)",
      }}
    >
      <span className="inline-flex items-center gap-1 rounded-full bg-[#1e1d1a] px-2.5 py-0.5 text-[10.5px] font-extrabold tracking-wide text-[#fde047]">
        <Sparkles size={11} /> {offerBadge}
      </span>
      <span className="truncate">{message}</span>
      <Link
        to={ctaHref}
        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 text-[11.5px] font-bold text-[#1e1d1a] no-underline transition hover:bg-white"
      >
        Shop now <ArrowRight size={11} />
      </Link>
      <button
        type="button"
        onClick={() => {
          setDismissedId(banner._id);
          try {
            window.sessionStorage.setItem(DISMISS_KEY, banner._id);
          } catch {
            // ignore storage errors
          }
        }}
        aria-label="Dismiss offer banner"
        className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[#1e1d1a]/75 hover:bg-black/10 hover:text-[#1e1d1a]"
      >
        <X size={13} />
      </button>
    </div>
  );
}
