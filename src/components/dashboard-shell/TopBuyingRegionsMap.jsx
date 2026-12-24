import { useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import { ArrowRight, Globe } from "lucide-react";

const MAP_W = 540;
const MAP_H = 265;

const DEFAULT_REGIONS = [
  { code: "US", isoId: "840", name: "United States", amount: "₹19,158", pct: 28, badgeBg: "bg-[#f8e7e4] text-[#9b3f36]" },
  { code: "GB", isoId: "826", name: "United Kingdom", amount: "₹10,947", pct: 16, badgeBg: "bg-[#e5edfa] text-[#1d4ed8]" },
  { code: "CA", isoId: "124", name: "Canada", amount: "₹8,210", pct: 12, badgeBg: "bg-[#fae4e7] text-[#be123c]" },
  { code: "DE", isoId: "276", name: "Germany", amount: "₹6,842", pct: 10, badgeBg: "bg-[#f5ebd2] text-[#8a5d00]" },
  { code: "AU", isoId: "036", name: "Australia", amount: "₹5,474", pct: 8, badgeBg: "bg-[#e5eefb] text-[#1e40af]" },
  { code: "OTHER", isoId: null, name: "Other regions", amount: "₹17,789", pct: 26, badgeBg: "bg-[#e6f4ec] text-[#047857]" },
];

function fillForShare(pct, isHighlighted) {
  if (isHighlighted) return "#c78614";
  if (pct >= 25) return "#c98a18";
  if (pct >= 15) return "#e5ab34";
  if (pct >= 8) return "#f1c25a";
  return "#f5dfb0";
}

/**
 * Interactive warm-amber choropleth World Map ("Top Buying Regions")
 * matching the exact Veylix reference hover tooltip & region cards.
 */
export default function TopBuyingRegionsMap({
  title = "Top Buying Regions",
  regions = DEFAULT_REGIONS,
  onViewAll,
}) {
  const [selectedCode, setSelectedCode] = useState(regions[0]?.code || "US");
  const [hoverInfo, setHoverInfo] = useState(null);
  const svgRef = useRef(null);
  const svgRectRef = useRef(null);

  const regionByIso = useMemo(() => {
    const map = new Map();
    regions.forEach((r) => {
      if (r.isoId) map.set(String(r.isoId), r);
    });
    return map;
  }, [regions]);

  const mapPaths = useMemo(() => {
    const geo = feature(worldAtlas, worldAtlas.objects.countries);
    // Drop Antarctica (010) for clean balanced framing matching the reference.
    geo.features = geo.features.filter((f) => String(f.id) !== "010");
    const projection = geoNaturalEarth1().fitExtent(
      [
        [8, 6],
        [MAP_W - 8, MAP_H - 6],
      ],
      geo
    );
    const pathGen = geoPath(projection);
    return geo.features
      .map((f) => ({
        id: f.id,
        isoId: String(f.id).padStart(3, "0"),
        name: f.properties?.name || "Region",
        d: pathGen(f),
      }))
      .filter((item) => item.d);
  }, []);

  const activeRegion =
    regions.find((r) => r.code === selectedCode) || regions[0] || null;

  function cacheSvgRect() {
    if (svgRef.current) svgRectRef.current = svgRef.current.getBoundingClientRect();
  }

  function handleCountryMove(event, item) {
    const rect = svgRectRef.current || svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const matched = regionByIso.get(item.isoId);
    setHoverInfo({
      x,
      y,
      w: rect.width || MAP_W,
      isoId: item.isoId,
      countryName: matched?.name || item.name,
      matched,
    });
  }

  return (
    <article className="bq-bento flex flex-col gap-4 p-5 lg:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
          {title}
        </h2>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 border-0 bg-transparent text-[12.5px] font-medium text-[#6f6a5f] transition hover:text-[#1e1d1a]"
          >
            View all <ArrowRight size={13} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Interactive Choropleth Map */}
        <div className="relative flex items-center justify-center lg:col-span-6">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            className="h-auto w-full max-w-[540px] select-none overflow-visible"
            role="img"
            aria-label="Top buying regions world map"
            onMouseEnter={cacheSvgRect}
            onMouseLeave={() => {
              svgRectRef.current = null;
              setHoverInfo(null);
            }}
          >
            {mapPaths.map((item) => {
              const matched = regionByIso.get(item.isoId);
              const isSelected = matched && matched.code === selectedCode;
              const isHovered = hoverInfo?.isoId === item.isoId;
              return (
                <path
                  key={item.id || item.name}
                  d={item.d}
                  fill={fillForShare(matched?.pct || 0, isSelected || isHovered)}
                  stroke={isHovered || isSelected ? "#8a5a08" : "#fdfbf5"}
                  strokeWidth={isHovered || isSelected ? 0.9 : 0.45}
                  className="cursor-pointer transition-colors duration-150"
                  onMouseMove={(e) => handleCountryMove(e, item)}
                  onClick={() => {
                    if (matched) setSelectedCode(matched.code);
                  }}
                />
              );
            })}
          </svg>

          {/* Pure-white floating hover tooltip matching reference screenshot */}
          {hoverInfo && (
            <div
              className="pointer-events-none absolute z-30 min-w-[190px] -translate-x-1/2 -translate-y-full rounded-2xl border border-[#ece5d5] bg-white px-4 py-3 shadow-[0_16px_36px_-10px_rgba(40,32,16,0.22)]"
              style={{
                left: `${Math.min(82, Math.max(18, (hoverInfo.x / hoverInfo.w) * 100))}%`,
                top: `${Math.max(46, hoverInfo.y - 10)}px`,
              }}
            >
              <strong className="block text-[14px] font-bold text-[#1e1d1a]">
                {hoverInfo.countryName}
              </strong>
              {hoverInfo.matched ? (
                <span className="mt-1 block text-[12.5px] font-medium text-[#5e594f]">
                  {hoverInfo.matched.pct}% share · {hoverInfo.matched.amount}
                </span>
              ) : (
                <span className="mt-1 block text-[12.5px] leading-snug text-[#6f6a5f]">
                  No individual breakdown in this demo
                </span>
              )}
            </div>
          )}
        </div>

        {/* 2x3 Interactive Pastel Region Cards */}
        <div className="flex flex-col gap-3 lg:col-span-6">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {regions.map((r) => {
              const isSelected = r.code === selectedCode;
              return (
                <button
                  key={r.code}
                  type="button"
                  onMouseEnter={() => setSelectedCode(r.code)}
                  onClick={() => setSelectedCode(r.code)}
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
                    isSelected
                      ? "border-[#f2d079] bg-[#fef0c4]/90 shadow-[0_6px_16px_-8px_rgba(217,155,6,0.45)]"
                      : "border-white/80 bg-[#fbf7ec]/75 hover:bg-[#fef6dc]/80"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${r.badgeBg}`}
                    >
                      {r.code === "OTHER" ? <Globe size={15} /> : r.code}
                    </span>
                    <span className="min-w-0 leading-tight">
                      <strong className="block truncate text-[13px] font-semibold text-[#1e1d1a]">
                        {r.name}
                      </strong>
                      <span className="mt-0.5 block text-[12px] font-medium text-[#6f6a5f]">
                        {r.amount}
                      </span>
                    </span>
                  </span>
                  <strong className="shrink-0 text-[13.5px] font-bold text-[#1e1d1a] tabular-nums">
                    {r.pct}%
                  </strong>
                </button>
              );
            })}
          </div>

          {activeRegion && (
            <p className="text-center text-[12.5px] font-medium text-[#6f6a5f]">
              {activeRegion.name} · {activeRegion.pct}% · {activeRegion.amount}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
