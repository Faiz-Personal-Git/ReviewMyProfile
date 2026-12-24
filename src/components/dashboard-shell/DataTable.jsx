import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUp, ArrowUpDown, MoreVertical } from "lucide-react";

const ROW_TINTS = [
  "bg-[#eaf7f0]/90 hover:bg-[#dff2e7]",
  "bg-[#eef4fb]/90 hover:bg-[#e3eef9]",
  "bg-[#f5effa]/90 hover:bg-[#ece2f5]",
  "bg-[#fdf2eb]/90 hover:bg-[#f9e6da]",
  "bg-[#fcf7e4]/90 hover:bg-[#f7efcf]",
];

/**
 * Reusable Dashboard DataTable template (use across Products, Orders, Leads, Blogs, Coupons).
 * Features:
 * - Uppercase sortable headers
 * - Soft pastel alternating rounded rows
 * - Checkbox multi-selection
 * - Floating white ⋮ row action dropdown
 * - Built-in pagination bar ("1–8 of 12", "Per page", "Previous / 1/2 / Next")
 */
export default function DataTable({
  eyebrow = "CATALOG",
  title = "Records",
  columns = [],
  rows = [],
  getRowId = (row) => row._id || row.id,
  rowActions = [],
  selectable = true,
  initialPageSize = 8,
  pageSizeOptions = [5, 8, 12, 20],
  emptyState,
  itemLabel = "items",
}) {
  const [sortConfig, setSortConfig] = useState({ key: "", dir: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [openMenu, setOpenMenu] = useState(null); // { id, row, top, left, openUp }
  const menuRef = useRef(null);
  const triggerRefs = useRef(new Map());

  useEffect(() => {
    if (!openMenu) return undefined;
    function onOutside(event) {
      if (menuRef.current?.contains(event.target)) return;
      const trigger = triggerRefs.current.get(openMenu.id);
      if (trigger?.contains(event.target)) return;
      setOpenMenu(null);
    }
    function onEsc(event) {
      if (event.key === "Escape") setOpenMenu(null);
    }
    function onScrollOrResize() {
      setOpenMenu(null);
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [openMenu]);

  function openRowMenu(id, row) {
    if (openMenu?.id === id) {
      setOpenMenu(null);
      return;
    }
    const el = triggerRefs.current.get(id);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const menuWidth = 192;
    const estimatedHeight = rowActions.length * 40 + 20;
    const openUp =
      window.innerHeight - rect.bottom < estimatedHeight + 16 &&
      rect.top > estimatedHeight + 16;
    const left = Math.max(
      12,
      Math.min(window.innerWidth - menuWidth - 12, rect.right - menuWidth)
    );
    const top = openUp
      ? Math.max(12, rect.top - estimatedHeight - 6)
      : rect.bottom + 6;
    setOpenMenu({ id, row, top, left, openUp });
  }

  const sortedRows = useMemo(() => {
    if (!sortConfig.key) return rows;
    const col = columns.find((c) => c.key === sortConfig.key);
    const getVal = col?.sortValue || ((r) => r[sortConfig.key]);
    return [...rows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === "number" && typeof vb === "number") {
        return sortConfig.dir === "asc" ? va - vb : vb - va;
      }
      const cmp = String(va).localeCompare(String(vb), undefined, {
        numeric: true,
        sensitivity: "base",
      });
      return sortConfig.dir === "asc" ? cmp : -cmp;
    });
  }, [rows, columns, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageRows = sortedRows.slice(startIndex, startIndex + pageSize);

  const allPageSelected =
    pageRows.length > 0 && pageRows.every((r) => selectedIds.has(getRowId(r)));

  function toggleSort(key) {
    setSortConfig((curr) =>
      curr.key === key
        ? { key, dir: curr.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" }
    );
  }

  function toggleAllPage() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pageRows.forEach((r) => next.delete(getRowId(r)));
      } else {
        pageRows.forEach((r) => next.add(getRowId(r)));
      }
      return next;
    });
  }

  function toggleOne(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section className="bq-bento flex flex-col overflow-hidden px-4 py-3.5">
      {/* Header */}
      <div className="mb-2.5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="block text-[10px] font-bold tracking-[0.14em] text-[#a16207]">
            {eyebrow}
          </span>
          <h2 className="mt-0.5 text-[16.5px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
            {title}
          </h2>
        </div>
        <span className="text-[12px] font-medium text-[#6f6a5f]">
          {selectedIds.size > 0
            ? `${selectedIds.size} selected · `
            : ""}
          {sortedRows.length} matching {itemLabel}
        </span>
      </div>

      {/* Scrollable Table */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-full w-max">
          {/* Header Row */}
          <div className="mb-1.5 flex w-full items-center gap-2.5 rounded-xl bg-[#f3ede0]/75 px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.06em] text-[#6f6a5f]">
            {selectable && (
              <div className="flex w-6 shrink-0 items-center justify-center">
                <input
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={toggleAllPage}
                  aria-label="Select all visible rows"
                  className="h-4 w-4 rounded border-[#cfc6b2] accent-[#1e1d1a]"
                />
              </div>
            )}
            {columns.map((col) => (
              <div
                key={col.key}
                className={col.widthClass || "flex-1 min-w-0"}
                style={col.align === "right" ? { textAlign: "right" } : undefined}
              >
                {col.sortable !== false ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key)}
                    className={`inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6f6a5f] transition hover:text-[#1e1d1a] ${
                      col.align === "right" ? "ml-auto" : ""
                    }`}
                  >
                    <span>{col.label}</span>
                    {sortConfig.key === col.key ? (
                      sortConfig.dir === "asc" ? (
                        <ArrowUp size={12} />
                      ) : (
                        <ArrowDown size={12} />
                      )
                    ) : (
                      <ArrowUpDown size={11} className="opacity-45" />
                    )}
                  </button>
                ) : (
                  <span className="uppercase">{col.label}</span>
                )}
              </div>
            ))}
            {rowActions.length > 0 && <div className="w-10 shrink-0" />}
          </div>

          {/* Data Rows */}
          {pageRows.length ? (
            <div className="flex flex-col gap-1.5">
              {pageRows.map((row, idx) => {
                const id = getRowId(row);
                const isSelected = selectedIds.has(id);
                const tint = ROW_TINTS[idx % ROW_TINTS.length];
                const isMenuOpen = openMenu?.id === id;

                return (
                  <div
                    key={id}
                    className={`relative flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 transition ${
                      isSelected
                        ? "border-[#eab308]/60 bg-[#fef4d1]/95"
                        : `border-white/85 ${tint}`
                    }`}
                  >
                    {selectable && (
                      <div className="flex w-6 shrink-0 items-center justify-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleOne(id)}
                          aria-label={`Select row ${idx + 1}`}
                          className="h-4 w-4 rounded border-[#cfc6b2] accent-[#1e1d1a]"
                        />
                      </div>
                    )}

                    {columns.map((col) => (
                      <div
                        key={col.key}
                        className={`min-w-0 ${col.widthClass || "flex-1"}`}
                        style={
                          col.align === "right" ? { textAlign: "right" } : undefined
                        }
                      >
                        {col.render ? col.render(row, idx) : row[col.key]}
                      </div>
                    ))}

                    {rowActions.length > 0 && (
                      <div className="relative flex w-10 shrink-0 justify-end">
                        <button
                          ref={(node) => {
                            if (node) triggerRefs.current.set(id, node);
                            else triggerRefs.current.delete(id);
                          }}
                          type="button"
                          aria-label="Row actions"
                          aria-expanded={isMenuOpen}
                          onClick={() => openRowMenu(id, row)}
                          className={`flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-white/85 text-[#4f4b42] shadow-xs transition hover:bg-white hover:text-[#1e1d1a] ${
                            isMenuOpen ? "bg-white text-[#1e1d1a]" : "bg-[#fffdf8]/90"
                          }`}
                        >
                          <MoreVertical size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#f7f2e4]/70 py-12 text-center">
              {emptyState || (
                <p className="text-[13.5px] font-medium text-[#7e7769]">
                  No matching {itemLabel} found.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pagination Bar */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#ece4d2] pt-2.5 text-[12px] font-medium text-[#6f6a5f]">
        <span>
          {sortedRows.length === 0
            ? `0 of 0 ${itemLabel}`
            : `${startIndex + 1}–${Math.min(startIndex + pageSize, sortedRows.length)} of ${sortedRows.length} ${itemLabel}`}
        </span>

        <label className="inline-flex items-center gap-2">
          <span>Per page</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-2.5 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] transition hover:bg-white disabled:opacity-45"
          >
            Previous
          </button>
          <span className="min-w-[38px] text-center font-semibold text-[#4f4b42] tabular-nums">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] transition hover:bg-white disabled:opacity-45"
          >
            Next
          </button>
        </div>
      </div>

      {openMenu &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              position: "fixed",
              top: openMenu.top,
              left: openMenu.left,
              width: 192,
              fontFamily:
                '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif',
            }}
            className="z-[9999] rounded-2xl border border-[#ece5d5] bg-[#fffdf8] p-1.5 shadow-[0_18px_40px_-10px_rgba(40,32,16,0.26)]"
          >
            {rowActions.map((action, aIdx) => {
              const label =
                typeof action.label === "function"
                  ? action.label(openMenu.row)
                  : action.label;
              const tone =
                typeof action.tone === "function"
                  ? action.tone(openMenu.row)
                  : action.tone;
              const Icon =
                typeof action.icon === "function"
                  ? action.icon(openMenu.row)
                  : action.icon;
              const isDanger = tone === "danger";
              return (
                <div key={`${label || "action"}-${aIdx}`}>
                  {action.dividerBefore && aIdx > 0 && (
                    <div className="my-1 h-px bg-[#ece5d5]" />
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      const targetRow = openMenu.row;
                      setOpenMenu(null);
                      action.onClick?.(targetRow);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-[13px] font-medium transition ${
                      isDanger
                        ? "text-[#b91c1c] hover:bg-[#fcebe6]"
                        : "text-[#2c2a24] hover:bg-[#f6f0e1]"
                    }`}
                  >
                    {Icon && <Icon size={15} />}
                    <span>{label}</span>
                  </button>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </section>
  );
}
