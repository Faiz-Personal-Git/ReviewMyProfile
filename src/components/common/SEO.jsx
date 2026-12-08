
import { useEffect } from "react";

const DEFAULTS = {
  siteName: "Blinq",
  title: "Blinq | Smart NFC Cards & Digital Identity",
  description:
    "Discover smart NFC business cards, Google review cards, QR products and digital profiles with Blinq. Connect, share and grow with one simple tap.",
  type: "website",
  robots: "index, follow",
};

const SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  (typeof window !== "undefined" ? window.location.origin : "")
).replace(/\/$/, "");

function setMeta(attribute, key, content) {
  if (!content) return;

  let element = document.head.querySelector(
    `meta[${attribute}="${key}"]`
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function setCanonical(url) {
  if (!url) return;

  let element = document.head.querySelector(
    'link[rel="canonical"]'
  );

  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.appendChild(element);
  }

  element.href = url;
}

export default function SEO({
  title,
  description,
  path = "/",
  image,
  type = DEFAULTS.type,
  robots = DEFAULTS.robots,
  structuredData,
}) {
  useEffect(() => {
    const pageTitle = title
      ? `${title} | ${DEFAULTS.siteName}`
      : DEFAULTS.title;

    const pageDescription =
      description || DEFAULTS.description;

    const canonicalUrl = SITE_URL
      ? new URL(path, `${SITE_URL}/`).href
      : "";

    const imageUrl = image
      ? new URL(image, `${SITE_URL || window.location.origin}/`).href
      : "";

    document.title = pageTitle;

    // Basic SEO
    setMeta("name", "description", pageDescription);
    setMeta("name", "robots", robots);

    // Open Graph
    setMeta("property", "og:type", type);
    setMeta("property", "og:title", pageTitle);
    setMeta("property", "og:description", pageDescription);
    setMeta("property", "og:site_name", DEFAULTS.siteName);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:image", imageUrl);

    // Twitter
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", pageTitle);
    setMeta("name", "twitter:description", pageDescription);
    setMeta("name", "twitter:image", imageUrl);

    // Canonical
    setCanonical(canonicalUrl);

    // Structured Data
    const scriptId = "blinq-page-schema";
    let script = document.getElementById(scriptId);

    if (structuredData) {
      if (!script) {
        script = document.createElement("script");
        script.id = scriptId;
        script.type = "application/ld+json";
        document.head.appendChild(script);
      }

      script.textContent = JSON.stringify(structuredData);
    } else if (script) {
      script.remove();
    }

  }, [
    title,
    description,
    path,
    image,
    type,
    robots,
    structuredData,
  ]);

  return null;
}