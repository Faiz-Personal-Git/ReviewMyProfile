import { useNotificationMessage } from '../common/notifications.js';
import { useEffect, useMemo, useRef, useState } from "react";
import "./MediaPicker.css";

const titles = { profile: "Profile photo", cover: "Cover image", pet: "Pet photo", vehicle: "Vehicle photo", business: "Business logo", logo: "Business logo", gallery: "Gallery image" };
const gallerySizes = { profile: 34, cover: 16, pet: 20, vehicle: 20, business: 16, logo: 16, gallery: 20 };
const colors = [["#e6f4ee", "#34a96f"], ["#fff0e4", "#ed9250"], ["#eeeaff", "#8672da"], ["#e6f2fb", "#4388bb"], ["#fff2e8", "#db775d"], ["#fcecf3", "#ca6e98"], ["#eff1e5", "#829c55"], ["#e7f5f5", "#3a9d9a"]];

function svgData(svg) { return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; }
function illustration(kind, index) {
  const [bg, accent] = colors[index % colors.length];
  const skin = ["#f1c09b", "#8f5439", "#dba178", "#e8b49b", "#9d6047", "#f0c5a5"][index % 6];
  let art;
  if (kind === "profile") {
    const hair = ["#563a32", "#28212c", "#b8783f", "#312b2b", "#734a3a", "#414b8e"][index % 6];
    art = `<path d="M23 94c2-19 13-28 27-28s25 9 27 28" fill="${accent}"/><path d="M34 43c0-19 32-24 36 1l-3 14H37z" fill="${hair}"/><circle cx="50" cy="48" r="17" fill="${skin}"/><path d="M33 45c1-23 34-23 36 0-8-4-13-9-17-15-4 8-10 12-19 15" fill="${hair}"/><circle cx="44" cy="49" r="1.4" fill="#3b2925"/><circle cx="56" cy="49" r="1.4" fill="#3b2925"/><path d="M45 57q5 4 10 0" fill="none" stroke="#9b5147" stroke-width="1.7"/>`;
  } else if (kind === "pet") {
    const pet = ["🐶", "🐱", "🐰", "🐕", "🐈", "🐾", "🦮", "🐩"][index % 8];
    art = `<circle cx="50" cy="50" r="35" fill="#fff" opacity=".72"/><text x="50" y="68" text-anchor="middle" font-size="49">${pet}</text>`;
  } else if (kind === "vehicle") {
    const car = ["🚗", "🚙", "🏎️", "🚕", "🚐", "🚘", "🛻", "🚓"][index % 8];
    art = `<circle cx="50" cy="50" r="35" fill="#fff" opacity=".72"/><text x="50" y="67" text-anchor="middle" font-size="45">${car}</text>`;
  } else if (kind === "cover") {
    const symbols = ["✦", "☕", "✿", "▥", "◈", "◇", "⌂", "◎"];
    art = `<rect x="0" y="48" width="100" height="52" fill="${accent}" opacity=".18"/><circle cx="78" cy="25" r="24" fill="${accent}" opacity=".18"/><text x="15" y="43" font-family="Arial" font-size="20" fill="${accent}">${symbols[index % symbols.length]}</text><path d="M0 80q22-25 42-5t58-8v33H0" fill="${accent}" opacity=".25"/>`;
  } else {
    const marks = ["◈", "✳", "▧", "◉", "✦", "⌂", "▰", "◎"];
    art = `<rect x="17" y="18" width="66" height="64" rx="19" fill="#fff"/><text x="50" y="61" text-anchor="middle" font-size="32" font-family="Arial" font-weight="bold" fill="${accent}">${marks[index % marks.length]}</text>`;
  }
  return svgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="${bg}"/>${art}</svg>`);
}

function makeFile(dataUrl, name = "selected-image.png") {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas"); canvas.width = image.naturalWidth || 512; canvas.height = image.naturalHeight || 512;
      canvas.getContext("2d").drawImage(image, 0, 0);
      canvas.toBlob((blob) => blob ? resolve(new File([blob], name, { type: "image/png" })) : reject(new Error("Could not prepare this suggested image.")), "image/png");
    };
    image.onerror = () => reject(new Error("Could not load this image.")); image.src = dataUrl;
  });
}

function ImageEditor({ asset, onCancel, onApply }) {
  const dragRef = useRef(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [shape, setShape] = useState("auto"); const [zoom, setZoom] = useState(1); const [rotate, setRotate] = useState(0); const [flipH, setFlipH] = useState(false); const [flipV, setFlipV] = useState(false);
  const [brightness, setBrightness] = useState(100); const [contrast, setContrast] = useState(100); const [saturation, setSaturation] = useState(100); const [vignette, setVignette] = useState(0); const [tab, setTab] = useState("crop"); const [working, setWorking] = useState(false);
  const shapeClass = shape === "circle" ? "is-circle" : shape === "wide" ? "is-wide" : shape === "square" ? "is-square" : "";
  async function apply() {
    setWorking(true);
    try {
      const image = new Image(); image.crossOrigin = "anonymous";
      await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; image.src = asset.url; });
      const ratio = shape === "wide" ? 16 / 9 : 1;
      const width = shape === "auto" ? Math.min(1600, image.naturalWidth || 1000) : shape === "wide" ? 1600 : 1000;
      const height = shape === "auto" ? Math.min(1600, image.naturalHeight || 1000) : Math.round(width / ratio);
      const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
      const context = canvas.getContext("2d");
      if (shape === "circle") { context.beginPath(); context.arc(width / 2, height / 2, width / 2, 0, Math.PI * 2); context.clip(); }
      context.save(); context.translate(width / 2 + pan.x * width, height / 2 + pan.y * height); context.rotate(rotate * Math.PI / 180); context.scale((flipH ? -1 : 1) * zoom, (flipV ? -1 : 1) * zoom);
      const fit = Math.max(width / image.naturalWidth, height / image.naturalHeight); context.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
      context.drawImage(image, -image.naturalWidth * fit / 2, -image.naturalHeight * fit / 2, image.naturalWidth * fit, image.naturalHeight * fit); context.restore();
      if (vignette) { const gradient = context.createRadialGradient(width / 2, height / 2, width * .2, width / 2, height / 2, width * .72); gradient.addColorStop(0, "rgba(0,0,0,0)"); gradient.addColorStop(1, `rgba(0,0,0,${vignette / 180})`); context.fillStyle = gradient; context.fillRect(0, 0, width, height); }
      const file = await new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(new File([blob], "edited-image.webp", { type: "image/webp" })) : reject(new Error("Could not edit this image.")), "image/webp", .88));
      onApply(file);
    } catch { onApply(asset.file || null); }
    finally { setWorking(false); }
  }
  const control = (label, value, min, max, set) => <label className="mp-edit-control"><span>{label}<b>{value}{label === "Rotate" ? "°" : label === "Vignette" ? "" : "%"}</b></span><input type="range" min={min} max={max} value={value} onChange={(event) => set(Number(event.target.value))} /></label>;
  return <div className="mp-edit-backdrop"><section className="mp-editor" role="dialog" aria-modal="true" aria-labelledby="mp-edit-title"><header><h2 id="mp-edit-title">Edit image</h2><button type="button" onClick={onCancel} aria-label="Close editor">×</button></header><div className="mp-editor-body"><div className={`mp-edit-canvas ${shapeClass}`} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); dragRef.current = { x: event.clientX, y: event.clientY, pan }; }} onPointerMove={(event) => { if (!dragRef.current) return; const rect = event.currentTarget.getBoundingClientRect(); const dx = (event.clientX - dragRef.current.x) / rect.width; const dy = (event.clientY - dragRef.current.y) / rect.height; setPan({ x: Math.max(-.5, Math.min(.5, dragRef.current.pan.x + dx)), y: Math.max(-.5, Math.min(.5, dragRef.current.pan.y + dy)) }); }} onPointerUp={() => { dragRef.current = null; }}><img src={asset.url} alt="Preview crop" style={{ transform: `translate(${pan.x * 100}%,${pan.y * 100}%) scale(${zoom}) rotate(${rotate}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`, filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)` }} /><span>Drag to reposition · preview crop</span></div><aside className="mp-editor-tools"><nav><button type="button" className={tab === "crop" ? "is-selected" : ""} onClick={() => setTab("crop")}>Crop</button><button type="button" className={tab === "adjust" ? "is-selected" : ""} onClick={() => setTab("adjust")}>Adjust</button></nav>{tab === "crop" ? <><b>Shape</b><div className="mp-shapes">{["auto", "square", "wide", "circle"].map((value) => <button type="button" key={value} className={shape === value ? "is-selected" : ""} onClick={() => setShape(value)}>{value[0].toUpperCase() + value.slice(1)}</button>)}</div>{control("Zoom", Math.round(zoom * 100), 100, 250, (value) => setZoom(value / 100))}{control("Rotate", rotate, 0, 360, setRotate)}<div className="mp-edit-actions"><button type="button" onClick={() => setRotate((rotate + 270) % 360)}>↶ 90°</button><button type="button" onClick={() => setRotate((rotate + 90) % 360)}>↷ 90°</button><button type="button" onClick={() => setFlipH(!flipH)}>⇋ Flip H</button><button type="button" onClick={() => setFlipV(!flipV)}>⇵ Flip V</button><button type="button" onClick={() => { setZoom(1); setRotate(0); setFlipH(false); setFlipV(false); setPan({ x: 0, y: 0 }); setShape("auto"); }}>Reset</button></div></> : <>{control("Brightness", brightness, 0, 200, setBrightness)}{control("Contrast", contrast, 0, 200, setContrast)}{control("Saturation", saturation, 0, 200, setSaturation)}{control("Vignette", vignette, 0, 100, setVignette)}<button type="button" className="mp-reset" onClick={() => { setBrightness(100); setContrast(100); setSaturation(100); setVignette(0); }}>Reset adjustments</button></>}</aside></div><footer><button type="button" onClick={onCancel}>Cancel</button><button type="button" className="mp-done" onClick={apply} disabled={working}>{working ? "Applying…" : "✓ Apply"}</button></footer></section></div>;
}

export default function MediaPicker({ value = "", category = "profile", onApply, disabled = false, label = "Choose image", supportingText = "Recommended image size varies by placement.", compact = false }) {
  const [open, setOpen] = useState(false); const [tab, setTab] = useState("upload"); const [asset, setAsset] = useState(null); const [link, setLink] = useState(""); const [visibleCount, setVisibleCount] = useState(8); const [dragging, setDragging] = useState(false); const [editing, setEditing] = useState(false); const [error, setError] = useNotificationMessage('error'); const inputRef = useRef(null);
  const gallery = useMemo(() => Array.from({ length: gallerySizes[category] || 16 }, (_, index) => ({ index, url: illustration(category, index), name: `${titles[category] || "Image"} suggestion ${index + 1}` })), [category]);
  useEffect(() => { if (!open) return; const close = (event) => { if (event.key === "Escape") { setOpen(false); setEditing(false); } }; window.addEventListener("keydown", close); document.body.classList.add("mp-modal-open"); return () => { window.removeEventListener("keydown", close); document.body.classList.remove("mp-modal-open"); }; }, [open]);
  useEffect(() => { const preview = asset?.url; return () => { if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview); }; }, [asset?.url]);
  function chooseFile(file) { setError(""); if (!file) return; if (!file.type.startsWith("image/")) { setError("Choose an image file."); return; } if (file.size > 5 * 1024 * 1024) { setError("Images must be 5 MB or smaller."); return; } setAsset({ file, url: URL.createObjectURL(file), name: file.name, source: "upload" }); }
  function pickSuggestion(item) { setAsset({ ...item, source: "suggestion" }); setError(""); }
  async function done() { setError(""); if (tab === "link") { if (!link.trim()) { setError("Enter an image link first."); return; } try { const url = new URL(link.trim()); if (!['https:', 'http:'].includes(url.protocol)) throw new Error(); onApply?.({ url: url.href, source: "link" }); setOpen(false); } catch { setError("Enter a valid image URL starting with https:// or http://."); } return; } if (!asset) { setError("Upload an image or select one from the gallery."); return; } try { const file = asset.file || await makeFile(asset.url, `suggested-${category}.png`); await onApply?.({ file, url: asset.url, source: asset.source }); setOpen(false); } catch (e) { setError(e.message || "Could not apply this image."); } }
  function dismiss() { setOpen(false); setAsset(null); setError(""); }
  const title = titles[category] || "Image";
  return <>
    <button type="button" className={`mp-trigger ${compact ? "mp-trigger--compact" : ""}`} onClick={() => { setOpen(true); setTab("upload"); setAsset(null); setLink(/^https?:\/\//i.test(value) ? value : ""); setError(""); }} disabled={disabled}><span className="mp-trigger-icon">＋</span>{value ? "Change image" : label}</button>
    {supportingText && <small className="mp-supporting">{supportingText}</small>}
    {open && <div className="mp-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) dismiss(); }}><section className="mp-modal" role="dialog" aria-modal="true" aria-labelledby="mp-title"><header className="mp-modal-head"><div><p className="mp-eyebrow">{title.toUpperCase()}</p><h2 id="mp-title">Choose an image</h2></div><button type="button" aria-label="Close" onClick={dismiss}>×</button></header><div className="mp-tabs"><button type="button" className={tab === "upload" ? "is-active" : ""} onClick={() => setTab("upload")}>♧ UPLOAD</button><button type="button" className={tab === "link" ? "is-active" : ""} onClick={() => { setTab("link"); if (/^https?:\/\//i.test(value)) setLink(value); }}>↗ LINK</button></div>{tab === "upload" ? <><button type="button" className={`mp-dropzone ${dragging ? "is-dragging" : ""}`} onClick={() => inputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); chooseFile(event.dataTransfer.files?.[0]); }}><span>☁</span><b>{asset?.file ? asset.name : "Drop an image here"}</b><small>or click to browse your files · JPG, PNG, WebP · max 5 MB</small></button><input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => chooseFile(event.target.files?.[0])} /><div className="mp-gallery-head"><b>▦ &nbsp; Media gallery</b><span>{gallery.length} images</span></div><div className="mp-gallery">{gallery.slice(0, visibleCount).map((item) => <button type="button" key={item.index} className={`mp-gallery-item ${asset?.index === item.index && asset?.source === "suggestion" ? "is-selected" : ""}`} onClick={() => pickSuggestion(item)}><img src={item.url} alt={item.name} /><span>{item.name}</span></button>)}</div>{visibleCount < gallery.length && <button type="button" className="mp-load-more" onClick={() => setVisibleCount((count) => Math.min(gallery.length, count + 8))}>Load More</button>}{asset && <div className="mp-selected"><img src={asset.url} alt="Selected"/><span>{asset.name}</span><button type="button" onClick={() => setEditing(true)}>Edit image</button></div>}</> : <div className="mp-link-panel"><label htmlFor="mp-link">Image URL</label><input id="mp-link" type="url" placeholder="https://example.com/image.jpg" value={link} onChange={(event) => setLink(event.target.value)} /><small>Use a public image URL. The remote host must allow your site to display the image.</small>{link && <img src={link} alt="Link preview" onError={() => setError("This image link could not be previewed. Check that it is publicly accessible.")} />}</div>}{error && <p className="mp-error" role="alert">{error}</p>}<footer className="mp-modal-footer"><button type="button" onClick={dismiss}>Cancel</button><button type="button" className="mp-done" onClick={done}>✓ Done</button></footer></section></div>}
    {open && editing && asset && <ImageEditor asset={asset} onCancel={() => setEditing(false)} onApply={(file) => { if (file) setAsset({ file, url: URL.createObjectURL(file), name: file.name, source: "edited" }); setEditing(false); }} />}
  </>;
}
