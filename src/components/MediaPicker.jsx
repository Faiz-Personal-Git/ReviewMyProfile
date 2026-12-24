import { useNotificationMessage } from "../common/notifications.js";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Circle,
  CloudUpload,
  FlipHorizontal2,
  FlipVertical2,
  Grid2x2,
  Link2,
  Plus,
  RectangleHorizontal,
  RotateCcw,
  RotateCw,
  Scan,
  Square,
  X,
} from "lucide-react";
import "./MediaPicker.css";

const titles = {
  profile: "Profile photo",
  cover: "Cover image",
  pet: "Pet photo",
  vehicle: "Vehicle photo",
  luggage: "Luggage photo",
  business: "Business photo",
  logo: "Business logo",
  gallery: "Gallery image",
};

const unsplashThumb = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=260&h=260&q=72`;
const unsplashFull = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=85`;

// All IDs below were live-verified (HTTP 200, image/*, CORS-enabled via Unsplash CDN)
const CURATED_PHOTOS = {
  vehicle: [
    { id: "1511919884226-fd3cad34687c", name: "Sports car" },
    { id: "1503376780353-7e6692767b70", name: "Luxury coupe" },
    { id: "1552519507-da3b142c6e3d", name: "Blue sports car" },
    { id: "1519641471654-76ce0107ad1b", name: "SUV" },
    { id: "1601359169004-f9663c04c892", name: "Modern SUV" },
    { id: "1602200059552-39ed78989991", name: "Sedan car" },
    { id: "1558980394-da1f85d3b540", name: "Motorcycle" },
    { id: "1558980394-0a06c4631733", name: "Street bike" },
    { id: "1622185135505-2d795003994a", name: "Royal Enfield bike" },
    { id: "1515777315835-281b94c9589f", name: "Cruiser motorcycle" },
  ],
  pet: [
    { id: "1552053831-71594a27632d", name: "Golden retriever" },
    { id: "1600804340584-c7db2eacf0bf", name: "Puppy on grass" },
    { id: "1546238232-20216dec9f72", name: "Golden puppies" },
    { id: "1543466835-00a7907e9de1", name: "Happy dog" },
    { id: "1558788353-f76d92427f16", name: "Cute puppy" },
    { id: "1760448918262-f89bb4da2c85", name: "Retriever portrait" },
    { id: "1514888286974-6c03e2ca1dba", name: "Cat portrait" },
    { id: "1533738363-b7f9aef128ce", name: "Cool cat" },
    { id: "1585110396000-c9ffd4e4b308", name: "Cute rabbit" },
  ],
  luggage: [
    { id: "1569154941061-e231b4725ef1", name: "Airport luggage" },
    { id: "1436491865332-7a61a109cc05", name: "Flight travel" },
    { id: "1553062407-98eeb64c6a62", name: "Travel backpack" },
    { id: "1622560480654-d96214fdc887", name: "Daypack bag" },
    { id: "1548036328-c9fa89d128fa", name: "Leather travel bag" },
    { id: "1584917865442-de89df76afd3", name: "Handbag" },
    { id: "1488190211105-8b0e65b80b4e", name: "Travel essentials" },
    { id: "1445810694374-0a94739e4a03", name: "Backpack traveler" },
  ],
  profile: [
    { id: "1507003211169-0a1dd7228f2d", name: "Smiling man" },
    { id: "1494790108377-be9c29b29330", name: "Smiling woman" },
    { id: "1500648767791-00dcc994a43e", name: "Bearded portrait" },
    { id: "1534528741775-53994a69daeb", name: "Studio portrait" },
    { id: "1633332755192-727a05c4013d", name: "Clean headshot" },
    { id: "1544005313-94ddf0286df2", name: "Natural portrait" },
    { id: "1506794778202-cad84cf45f1d", name: "Classic portrait" },
    { id: "1499714608240-22fc6ad53fb2", name: "Casual profile" },
    { id: "1544264796-acfb69e05b37", name: "Outdoor portrait" },
    { id: "1489710437720-ebb67ec84dd2", name: "Happy child" },
    { id: "1502086223501-7ea6ecd79368", name: "Kids portrait" },
  ],
  cover: [
    { id: "1506744038136-46273834b3fb", name: "Mountain valley" },
    { id: "1448375240586-882707db888b", name: "Green forest" },
    { id: "1507525428034-b723cf961d3e", name: "Sunset beach" },
    { id: "1490682143684-14369e18dce8", name: "Forest sunset" },
    { id: "1470071459604-3b5ec3a7fe05", name: "Misty hills" },
    { id: "1511884642898-4c92249e20b6", name: "Scenic landscape" },
    { id: "1497366754035-f200968a6e72", name: "Modern workspace" },
    { id: "1501339847302-ac426a4a7cbb", name: "Warm cafe" },
    { id: "1513694203232-719a280e022f", name: "Minimal interior" },
    { id: "1524758631624-e2822e304c36", name: "Design studio" },
  ],
  business: [
    { id: "1497366754035-f200968a6e72", name: "Modern office" },
    { id: "1497215728101-856f4ea42174", name: "Office desk" },
    { id: "1497366811353-6870744d04b2", name: "Corporate space" },
    { id: "1522071820081-009f0129c71c", name: "Team collaboration" },
    { id: "1556761175-5973dc0f32e7", name: "Business meeting" },
    { id: "1600880292203-757bb62b4baf", name: "Business team" },
    { id: "1554118811-1e0d58224f24", name: "Coffee shop" },
    { id: "1501339847302-ac426a4a7cbb", name: "Cozy cafe" },
    { id: "1517248135467-4c7edcad34c4", name: "Restaurant interior" },
    { id: "1552566626-52f8b828add9", name: "Dining room" },
    { id: "1441986300917-64674bd600d8", name: "Retail store" },
    { id: "1567401893414-76b7b1e5a7a5", name: "Boutique shop" },
  ],
  gallery: [
    { id: "1506744038136-46273834b3fb", name: "Mountain valley" },
    { id: "1497366754035-f200968a6e72", name: "Modern office" },
    { id: "1554118811-1e0d58224f24", name: "Coffee shop" },
    { id: "1517248135467-4c7edcad34c4", name: "Restaurant interior" },
    { id: "1441986300917-64674bd600d8", name: "Retail store" },
    { id: "1524758631624-e2822e304c36", name: "Design studio" },
    { id: "1507525428034-b723cf961d3e", name: "Sunset beach" },
    { id: "1537047902294-62a40c20a6ae", name: "Warm ambiance" },
    { id: "1442512595331-e89e73853f31", name: "Coffee bar" },
    { id: "1513694203232-719a280e022f", name: "Minimal studio" },
  ],
};
CURATED_PHOTOS.logo = CURATED_PHOTOS.business;

const SHAPE_OPTIONS = [
  { key: "original", label: "Original", Icon: Scan },
  { key: "square", label: "Square", Icon: Square },
  { key: "circle", label: "Circle", Icon: Circle },
  { key: "wide", label: "Wide", Icon: RectangleHorizontal },
];

function normalizeAngle(deg) {
  let angle = (((deg + 180) % 360) + 360) % 360 - 180;
  if (angle === -180 && deg > 0) angle = 180;
  return angle;
}

function makeFile(dataUrl, name = "selected-image.webp") {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      const maxSide = 1600;
      const scale = Math.min(
        1,
        maxSide / Math.max(image.naturalWidth || 1, image.naturalHeight || 1)
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round((image.naturalWidth || 800) * scale));
      canvas.height = Math.max(1, Math.round((image.naturalHeight || 800) * scale));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) =>
          blob
            ? resolve(new File([blob], name, { type: "image/webp" }))
            : reject(new Error("Could not prepare this suggested image.")),
        "image/webp",
        0.9
      );
    };
    image.onerror = () => reject(new Error("Could not load this image."));
    image.src = dataUrl;
  });
}

function computeCropLayout(stageW, stageH, natW, natH, shape) {
  const safeW = Math.max(200, stageW || 640);
  const safeH = Math.max(200, stageH || 420);
  const imgW = Math.max(1, natW || 1000);
  const imgH = Math.max(1, natH || 1000);
  const natRatio = imgW / imgH;

  const cropRatio =
    shape === "wide" ? 16 / 9 : shape === "square" || shape === "circle" ? 1 : natRatio;

  const padX = 36;
  const padY = 44;
  const maxW = Math.max(120, safeW - padX * 2);
  const maxH = Math.max(120, safeH - padY * 2);

  let cropW = maxW;
  let cropH = cropW / cropRatio;
  if (cropH > maxH) {
    cropH = maxH;
    cropW = cropH * cropRatio;
  }

  // Contain fit guarantees the COMPLETE image is visible inside every shape at 1.00x
  const fit = Math.min(cropW / imgW, cropH / imgH);
  const drawW = imgW * fit;
  const drawH = imgH * fit;

  return {
    cropW,
    cropH,
    drawW,
    drawH,
    cropRatio,
  };
}

function ImageEditor({ asset, onCancel, onApply, onUseOriginal }) {
  const stageRef = useRef(null);
  const dragRef = useRef(null);

  const [stageSize, setStageSize] = useState({ w: 660, h: 420 });
  const [naturalSize, setNaturalSize] = useState({ w: 1000, h: 1000 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [shape, setShape] = useState("original");
  const [background, setBackground] = useState("transparent");
  const [zoom, setZoom] = useState(1);
  const [rotate, setRotate] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [vignette, setVignette] = useState(0);
  const [tab, setTab] = useState("crop");
  const [working, setWorking] = useState(false);

  useLayoutEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ w: rect.width, h: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(
    () =>
      computeCropLayout(
        stageSize.w,
        stageSize.h,
        naturalSize.w,
        naturalSize.h,
        shape
      ),
    [stageSize.w, stageSize.h, naturalSize.w, naturalSize.h, shape]
  );

  const imageTransformStyle = {
    width: `${layout.drawW}px`,
    height: `${layout.drawH}px`,
    transform: `translate(-50%, -50%) translate(${pan.x * layout.cropW}px, ${
      pan.y * layout.cropH
    }px) rotate(${rotate}deg) scale(${(flipH ? -1 : 1) * zoom}, ${
      (flipV ? -1 : 1) * zoom
    })`,
    filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`,
  };

  function handlePointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, pan };
  }

  function handlePointerMove(event) {
    if (!dragRef.current) return;
    const dx = (event.clientX - dragRef.current.x) / Math.max(1, layout.cropW);
    const dy = (event.clientY - dragRef.current.y) / Math.max(1, layout.cropH);
    setPan({
      x: Math.max(-1.5, Math.min(1.5, dragRef.current.pan.x + dx)),
      y: Math.max(-1.5, Math.min(1.5, dragRef.current.pan.y + dy)),
    });
  }

  function handlePointerUp() {
    dragRef.current = null;
  }

  function resetCrop() {
    setShape("original");
    setBackground("transparent");
    setZoom(1);
    setRotate(0);
    setFlipH(false);
    setFlipV(false);
    setPan({ x: 0, y: 0 });
  }

  function resetAdjust() {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setVignette(0);
  }

  async function apply() {
    setWorking(true);
    try {
      const image = new Image();
      image.crossOrigin = "anonymous";
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = asset.url;
      });

      const imgW = image.naturalWidth || 1000;
      const imgH = image.naturalHeight || 1000;

      let outW;
      let outH;
      if (shape === "original") {
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / Math.max(imgW, imgH));
        outW = Math.max(1, Math.round(imgW * scale));
        outH = Math.max(1, Math.round(imgH * scale));
      } else if (shape === "wide") {
        outW = 1600;
        outH = 900;
      } else {
        outW = 1000;
        outH = 1000;
      }

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");

      ctx.clearRect(0, 0, outW, outH);

      if (shape === "circle") {
        ctx.save();
        ctx.beginPath();
        ctx.arc(outW / 2, outH / 2, Math.min(outW, outH) / 2, 0, Math.PI * 2);
        ctx.clip();
      }

      if (background === "white") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, outW, outH);
      }

      // Exact same contain-fit math as the live preview
      const fit = Math.min(outW / imgW, outH / imgH);
      const drawW = imgW * fit;
      const drawH = imgH * fit;

      ctx.save();
      ctx.translate(outW / 2 + pan.x * outW, outH / 2 + pan.y * outH);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.scale((flipH ? -1 : 1) * zoom, (flipV ? -1 : 1) * zoom);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
      ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      if (vignette > 0) {
        const grad = ctx.createRadialGradient(
          outW / 2,
          outH / 2,
          outW * 0.22,
          outW / 2,
          outH / 2,
          outW * 0.72
        );
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, `rgba(0,0,0,${vignette / 170})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, outW, outH);
      }

      if (shape === "circle") {
        ctx.restore();
      }

      const file = await new Promise((resolve, reject) =>
        canvas.toBlob(
          (blob) =>
            blob
              ? resolve(
                  new File([blob], "edited-image.webp", { type: "image/webp" })
                )
              : reject(new Error("Could not edit this image.")),
          "image/webp",
          0.92
        )
      );
      await onApply(file);
    } catch {
      await onUseOriginal?.();
    } finally {
      setWorking(false);
    }
  }

  return (
    <div
      className="mp-edit-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        className="mp-editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mp-edit-title"
      >
        <header className="mp-editor-header">
          <h2 id="mp-edit-title">Edit image</h2>
          <button
            type="button"
            className="mp-icon-close"
            onClick={onCancel}
            aria-label="Close editor"
          >
            <X size={20} strokeWidth={2} />
          </button>
        </header>

        <div className="mp-editor-body">
          {/* Interactive Stage: Full dimmed image + bright kept crop window */}
          <div
            ref={stageRef}
            className="mp-edit-stage"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {/* Layer 1: Complete image dimmed so the user sees what sits outside the crop */}
            <img
              src={asset.url}
              alt=""
              aria-hidden="true"
              crossOrigin="anonymous"
              draggable={false}
              className="mp-edit-img mp-edit-img--ghost"
              style={imageTransformStyle}
              onLoad={(event) => {
                const { naturalWidth, naturalHeight } = event.currentTarget;
                if (naturalWidth > 0 && naturalHeight > 0) {
                  setNaturalSize({ w: naturalWidth, h: naturalHeight });
                }
              }}
            />

            {/* Layer 2: Bright kept crop frame (exact export output) */}
            <div
              className={`mp-edit-crop-window ${
                shape === "circle" ? "is-circle" : ""
              } ${background === "white" ? "has-white-bg" : ""}`}
              style={{
                width: `${layout.cropW}px`,
                height: `${layout.cropH}px`,
              }}
            >
              <img
                src={asset.url}
                alt="Crop preview"
                crossOrigin="anonymous"
                draggable={false}
                className="mp-edit-img"
                style={imageTransformStyle}
              />
              {vignette > 0 && (
                <div
                  className="mp-edit-vignette"
                  style={{
                    background: `radial-gradient(circle, rgba(0,0,0,0) 35%, rgba(0,0,0,${
                      vignette / 170
                    }) 100%)`,
                  }}
                />
              )}
            </div>

            <span className="mp-edit-hint">
              drag to reposition · bright area is what&apos;s kept
            </span>
          </div>

          {/* Right Control Panel */}
          <aside className="mp-editor-tools">
            <nav className="mp-editor-tabs">
              <button
                type="button"
                className={tab === "crop" ? "is-selected" : ""}
                onClick={() => setTab("crop")}
              >
                Crop
              </button>
              <button
                type="button"
                className={tab === "adjust" ? "is-selected" : ""}
                onClick={() => setTab("adjust")}
              >
                Adjust
              </button>
            </nav>

            {tab === "crop" ? (
              <div className="mp-tools-stack">
                <div className="mp-tool-group">
                  <span className="mp-tool-label">Shape</span>
                  <div className="mp-shapes">
                    {SHAPE_OPTIONS.map(({ key, label, Icon }) => (
                      <button
                        type="button"
                        key={key}
                        className={shape === key ? "is-selected" : ""}
                        onClick={() => {
                          setShape(key);
                          setPan({ x: 0, y: 0 });
                        }}
                      >
                        <Icon
                          size={17}
                          strokeWidth={1.9}
                          className={key === "original" ? "mp-shape-dashed" : ""}
                        />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mp-tool-group">
                  <span className="mp-tool-label">Background</span>
                  <div className="mp-bg-toggle">
                    <button
                      type="button"
                      className={background === "transparent" ? "is-selected" : ""}
                      onClick={() => setBackground("transparent")}
                    >
                      Transparent
                    </button>
                    <button
                      type="button"
                      className={background === "white" ? "is-selected" : ""}
                      onClick={() => setBackground("white")}
                    >
                      White
                    </button>
                  </div>
                </div>

                <label className="mp-edit-control">
                  <span>
                    <strong>Zoom</strong>
                    <b>{zoom.toFixed(2)}x</b>
                  </span>
                  <input
                    type="range"
                    min={0.5}
                    max={3}
                    step={0.01}
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                  />
                </label>

                <label className="mp-edit-control">
                  <span>
                    <strong>Rotate</strong>
                    <b>{rotate}°</b>
                  </span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={rotate}
                    onChange={(event) => setRotate(Number(event.target.value))}
                  />
                </label>

                <div className="mp-edit-actions">
                  <button
                    type="button"
                    onClick={() => setRotate((prev) => normalizeAngle(prev - 90))}
                  >
                    <RotateCcw size={14} strokeWidth={2} />
                    <span>90°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotate((prev) => normalizeAngle(prev + 90))}
                  >
                    <RotateCw size={14} strokeWidth={2} />
                    <span>90°</span>
                  </button>
                  <button
                    type="button"
                    className={flipH ? "is-active" : ""}
                    onClick={() => setFlipH((prev) => !prev)}
                  >
                    <FlipHorizontal2 size={14} strokeWidth={2} />
                    <span>Flip H</span>
                  </button>
                  <button
                    type="button"
                    className={flipV ? "is-active" : ""}
                    onClick={() => setFlipV((prev) => !prev)}
                  >
                    <FlipVertical2 size={14} strokeWidth={2} />
                    <span>Flip V</span>
                  </button>
                  <button
                    type="button"
                    className="is-reset"
                    onClick={resetCrop}
                  >
                    Reset
                  </button>
                </div>
              </div>
            ) : (
              <div className="mp-tools-stack">
                <label className="mp-edit-control">
                  <span>
                    <strong>Brightness</strong>
                    <b>{brightness}%</b>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    value={brightness}
                    onChange={(event) => setBrightness(Number(event.target.value))}
                  />
                </label>
                <label className="mp-edit-control">
                  <span>
                    <strong>Contrast</strong>
                    <b>{contrast}%</b>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    value={contrast}
                    onChange={(event) => setContrast(Number(event.target.value))}
                  />
                </label>
                <label className="mp-edit-control">
                  <span>
                    <strong>Saturation</strong>
                    <b>{saturation}%</b>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    value={saturation}
                    onChange={(event) => setSaturation(Number(event.target.value))}
                  />
                </label>
                <label className="mp-edit-control">
                  <span>
                    <strong>Vignette</strong>
                    <b>{vignette}%</b>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={vignette}
                    onChange={(event) => setVignette(Number(event.target.value))}
                  />
                </label>
                <button
                  type="button"
                  className="mp-reset"
                  onClick={resetAdjust}
                >
                  Reset adjustments
                </button>
              </div>
            )}
          </aside>
        </div>

        <footer className="mp-editor-footer">
          <button
            type="button"
            className="mp-use-original"
            onClick={onUseOriginal}
            disabled={working}
          >
            Use original
          </button>
          <div className="mp-editor-footer-right">
            <button type="button" onClick={onCancel} disabled={working}>
              Cancel
            </button>
            <button
              type="button"
              className="mp-done"
              onClick={apply}
              disabled={working}
            >
              <Check size={16} strokeWidth={2.5} />
              <span>{working ? "Applying…" : "Apply"}</span>
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

export default function MediaPicker({
  value = "",
  category = "profile",
  onApply,
  disabled = false,
  label = "Choose image",
  supportingText = "Recommended image size varies by placement.",
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("upload");
  const [asset, setAsset] = useState(null);
  const [link, setLink] = useState("");
  const [visibleCount, setVisibleCount] = useState(8);
  const [dragging, setDragging] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useNotificationMessage("error");
  const inputRef = useRef(null);

  const gallery = useMemo(() => {
    const items = CURATED_PHOTOS[category] || CURATED_PHOTOS.profile;
    return items.map((item, index) => ({
      index,
      name: item.name,
      thumb: unsplashThumb(item.id),
      url: unsplashFull(item.id),
    }));
  }, [category]);

  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (event.key === "Escape") {
        if (editing) setEditing(false);
        else setOpen(false);
      }
    };
    window.addEventListener("keydown", close);
    document.body.classList.add("mp-modal-open");
    return () => {
      window.removeEventListener("keydown", close);
      document.body.classList.remove("mp-modal-open");
    };
  }, [open, editing]);

  useEffect(() => {
    const preview = asset?.url;
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [asset?.url]);

  function chooseFile(file) {
    setError("");
    if (!file) return;
    if (!file.type.startsWith("image/") && !/\.(jpe?g|png|webp|jfif)$/i.test(file.name)) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Images must be 5 MB or smaller.");
      return;
    }
    setAsset({
      file,
      url: URL.createObjectURL(file),
      name: file.name,
      source: "upload",
    });
    // Immediately open the full Edit Image screen on selection
    setEditing(true);
  }

  function pickSuggestion(item) {
    setError("");
    setAsset({ ...item, source: "suggestion" });
    setEditing(true);
  }

  async function applyFinalFile(file, source = "edited") {
    try {
      const targetFile =
        file ||
        asset?.file ||
        (asset?.url ? await makeFile(asset.url, `suggested-${category}.webp`) : null);
      if (!targetFile) return;
      const objectUrl = URL.createObjectURL(targetFile);
      await onApply?.({ file: targetFile, url: objectUrl, source });
      setEditing(false);
      setOpen(false);
      setAsset(null);
    } catch (err) {
      setError(err?.message || "Could not apply this image.");
    }
  }

  async function done() {
    setError("");
    if (tab === "link") {
      if (!link.trim()) {
        setError("Enter an image link first.");
        return;
      }
      try {
        const url = new URL(link.trim());
        if (!["https:", "http:"].includes(url.protocol)) throw new Error();
        await onApply?.({ url: url.href, source: "link" });
        setOpen(false);
      } catch {
        setError("Enter a valid image URL starting with https:// or http://.");
      }
      return;
    }
    if (!asset) {
      setError("Upload an image or select one from the gallery.");
      return;
    }
    await applyFinalFile(asset.file, asset.source);
  }

  function dismiss() {
    setOpen(false);
    setEditing(false);
    setAsset(null);
    setError("");
  }

  const title = titles[category] || "Image";

  return (
    <>
      <button
        type="button"
        className={`mp-trigger ${compact ? "mp-trigger--compact" : ""}`}
        onClick={() => {
          setOpen(true);
          setTab("upload");
          setAsset(null);
          setEditing(false);
          setLink(/^https?:\/\//i.test(value) ? value : "");
          setError("");
        }}
        disabled={disabled}
      >
        <span className="mp-trigger-icon">
          <Plus size={14} strokeWidth={2.5} />
        </span>
        {value ? "Change image" : label}
      </button>
      {supportingText && <small className="mp-supporting">{supportingText}</small>}

      {open &&
        !editing &&
        createPortal(
          <div
            className="mp-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) dismiss();
            }}
          >
            <section
              className="mp-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="mp-title"
            >
              <header className="mp-modal-head">
                <div>
                  <p className="mp-eyebrow">{title.toUpperCase()}</p>
                  <h2 id="mp-title">Choose an image</h2>
                </div>
                <button
                  type="button"
                  className="mp-icon-close"
                  aria-label="Close"
                  onClick={dismiss}
                >
                  <X size={20} strokeWidth={2} />
                </button>
              </header>

              <div className="mp-tabs">
                <button
                  type="button"
                  className={tab === "upload" ? "is-active" : ""}
                  onClick={() => setTab("upload")}
                >
                  <CloudUpload size={14} strokeWidth={2} />
                  <span>UPLOAD</span>
                </button>
                <button
                  type="button"
                  className={tab === "link" ? "is-active" : ""}
                  onClick={() => {
                    setTab("link");
                    if (/^https?:\/\//i.test(value)) setLink(value);
                  }}
                >
                  <Link2 size={14} strokeWidth={2} />
                  <span>LINK</span>
                </button>
              </div>

              {tab === "upload" ? (
                <>
                  <button
                    type="button"
                    className={`mp-dropzone ${dragging ? "is-dragging" : ""}`}
                    onClick={() => inputRef.current?.click()}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDragging(false);
                      chooseFile(event.dataTransfer.files?.[0]);
                    }}
                  >
                    <span className="mp-dropzone-icon">
                      <CloudUpload size={32} strokeWidth={1.8} />
                    </span>
                    <b>{asset?.file ? asset.name : "Drop an image here"}</b>
                    <small>
                      or click to browse your files · JPG, PNG, WebP · max 5 MB
                    </small>
                  </button>
                  <input
                    ref={inputRef}
                    hidden
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jfif"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      chooseFile(file);
                    }}
                  />

                  <div className="mp-gallery-head">
                    <b>
                      <Grid2x2 size={15} strokeWidth={2} />
                      <span>Media gallery</span>
                    </b>
                    <span>{gallery.length} images</span>
                  </div>

                  <div className="mp-gallery">
                    {gallery.slice(0, visibleCount).map((item) => (
                      <button
                        type="button"
                        key={item.index}
                        title={item.name}
                        className={`mp-gallery-item ${
                          asset?.index === item.index && asset?.source === "suggestion"
                            ? "is-selected"
                            : ""
                        }`}
                        onClick={() => pickSuggestion(item)}
                      >
                        <img
                          src={item.thumb}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="mp-gallery-caption">{item.name}</span>
                      </button>
                    ))}
                  </div>

                  {visibleCount < gallery.length && (
                    <button
                      type="button"
                      className="mp-load-more"
                      onClick={() =>
                        setVisibleCount((count) => Math.min(gallery.length, count + 8))
                      }
                    >
                      Load More
                    </button>
                  )}

                  {asset && (
                    <div className="mp-selected">
                      <img src={asset.url} alt="Selected" />
                      <span>{asset.name}</span>
                      <button type="button" onClick={() => setEditing(true)}>
                        Edit image
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="mp-link-panel">
                  <label htmlFor="mp-link">Image URL</label>
                  <input
                    id="mp-link"
                    type="url"
                    placeholder="https://example.com/image.jpg"
                    value={link}
                    onChange={(event) => setLink(event.target.value)}
                  />
                  <small>
                    Use a public image URL. The remote host must allow your site to
                    display the image.
                  </small>
                  {link && (
                    <img
                      src={link}
                      alt="Link preview"
                      onError={() =>
                        setError(
                          "This image link could not be previewed. Check that it is publicly accessible."
                        )
                      }
                    />
                  )}
                </div>
              )}

              {error && (
                <p className="mp-error" role="alert">
                  {error}
                </p>
              )}

              <footer className="mp-modal-footer">
                <button type="button" onClick={dismiss}>
                  Cancel
                </button>
                <button type="button" className="mp-done" onClick={done}>
                  <Check size={16} strokeWidth={2.5} />
                  <span>Done</span>
                </button>
              </footer>
            </section>
          </div>,
          document.body
        )}

      {open &&
        editing &&
        asset &&
        createPortal(
          <ImageEditor
            asset={asset}
            onCancel={() => setEditing(false)}
            onApply={(file) => applyFinalFile(file, "edited")}
            onUseOriginal={() => applyFinalFile(null, asset.source || "upload")}
          />,
          document.body
        )}
    </>
  );
}
