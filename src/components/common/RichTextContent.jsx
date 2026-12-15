import { createElement } from "react";
import { apiAssetUrl } from "../../api/client.js";

const allowedTags = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "blockquote", "pre", "code", "strong", "b", "em", "i", "u", "s", "del", "br", "hr", "a", "img", "table", "thead", "tbody", "tr", "th", "td"]);
const droppedTags = new Set(["script", "style", "iframe", "object", "embed", "svg", "math", "form", "input", "button"]);

function parseHtml(value) {
  if (typeof DOMParser === "undefined") return null;
  return new DOMParser().parseFromString(String(value || ""), "text/html");
}

function renderNode(node, key) {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const tag = node.tagName.toLowerCase();
  if (droppedTags.has(tag)) return null;
  const children = Array.from(node.childNodes).map((child, index) => renderNode(child, `${key}.${index}`));
  if (!allowedTags.has(tag)) return children;

  const props = { key };
  if (tag === "a") {
    const href = (node.getAttribute("href") || "").trim();
    if (/^(https?:|mailto:|tel:)/i.test(href) || (href.startsWith("/") && !href.startsWith("//")) || href.startsWith("#")) props.href = href;
    if (node.getAttribute("target") === "_blank") { props.target = "_blank"; props.rel = "noopener noreferrer"; }
  }
  if (tag === "img") {
    const src = (node.getAttribute("src") || "").trim();
    if (!(/^\/uploads\/blogs\/[a-f\d]{32}\.webp$/i.test(src) || /^https:\/\//i.test(src))) return null;
    props.src = apiAssetUrl(src);
    props.alt = (node.getAttribute("alt") || "").slice(0, 200);
    props.loading = "lazy";
    props.decoding = "async";
    const width = Number(node.getAttribute("width"));
    if (Number.isInteger(width) && width > 0 && width <= 2000) props.width = width;
  }
  if (["p", "h1", "h2", "h3", "h4", "h5", "h6"].includes(tag)) {
    const align = node.style.textAlign;
    if (["left", "center", "right", "justify"].includes(align)) props.style = { textAlign: align };
  }
  if (tag === "th" || tag === "td") {
    const colSpan = Number(node.getAttribute("colspan"));
    const rowSpan = Number(node.getAttribute("rowspan"));
    if (Number.isInteger(colSpan) && colSpan > 0 && colSpan < 20) props.colSpan = colSpan;
    if (Number.isInteger(rowSpan) && rowSpan > 0 && rowSpan < 20) props.rowSpan = rowSpan;
  }
  return createElement(tag, props, ...children);
}

export function richTextToPlainText(value) {
  const parsed = parseHtml(value);
  parsed?.body.querySelectorAll("script,style,iframe,object,embed").forEach((node) => node.remove());
  return (parsed?.body.textContent || String(value || "")).replace(/\s+/g, " ").trim();
}

export default function RichTextContent({ html, className = "" }) {
  const parsed = parseHtml(html);
  const content = parsed ? Array.from(parsed.body.childNodes).map((node, index) => renderNode(node, `rich-${index}`)) : String(html || "");
  return <div className={className}>{content}</div>;
}
