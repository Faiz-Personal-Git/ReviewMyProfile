import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import App from "./App";

import "./styles/main.css";
import "./styles/responsive.css";
import "./styles/faq-icons.css";

function buildFallbackSvg(img) {
  const cls = `${img.className || ""} ${img.parentElement?.className || ""}`.toLowerCase();
  const alt = String(img.getAttribute("alt") || "").trim();
  const isAvatar =
    cls.includes("avatar") ||
    cls.includes("rounded-full") ||
    cls.includes("profile-photo") ||
    cls.includes("user-photo");

  if (isAvatar) {
    const letter = (alt.match(/[a-zA-Z0-9]/)?.[0] || "U").toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe066"/><stop offset="100%" stop-color="#f7be24"/></linearGradient></defs><rect width="96" height="96" rx="48" fill="url(#g)"/><text x="48" y="48" dy=".35em" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="40" font-weight="700" fill="#1e1d1a">${letter}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><rect width="240" height="160" fill="#fbf8f1"/><rect x="8" y="8" width="224" height="144" rx="14" fill="none" stroke="#e6decb" stroke-width="2" stroke-dasharray="6 5"/><circle cx="96" cy="64" r="14" fill="#fde047" opacity="0.8"/><path d="M52 122l44-42 30 28 24-22 38 36H52z" fill="#e6decb"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Global safety net: never show a broken browser image icon anywhere in the app
window.addEventListener(
  "error",
  (event) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    if (target.dataset.blinqFallbackApplied === "1") return;
    target.dataset.blinqFallbackApplied = "1";
    target.src = buildFallbackSvg(target);
  },
  true
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
);
