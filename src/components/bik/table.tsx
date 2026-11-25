"use client";

/**
 * bik/table.tsx — AnalyticsTable: the data table as a first-class BI
 * citizen, not an afterthought below the charts.
 *
 * Sortable columns (click the header; direction indicator), in-cell
 * contribution bars for any numeric column (width ∝ value / column max),
 * right-aligned tabular numerals, a pinned totals row, row hover + drill
 * callbacks, and honest empty states. Responsive: the frame scrolls
 * horizontally on narrow screens instead of squashing columns.
 */
import { useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { GkFrame, seriesFor, useGkSurface, GkReadouts } from "@/components/graphkit/frame";

export interface TableCol {
  key: string;
  label: string;
  /** cell renderer override; default formats numbers right-aligned mono */
  format?: (row: Record<string, string | number | null>) => ReactNode;
  align?: "left" | "right";
  /** render a proportional bar behind the value */
  bar?: boolean;
  /** appended to numeric cells (e.g. "%") */
  suffix?: string;
  /** disable sorting for this column (e.g. free-text) */
  noSort?: boolean;
}

export interface AnalyticsTableProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  columns: TableCol[];
  rows: Array<Record<string, string | number | null>>;
  /** key whose value uniquely identifies a row (for sort stability) */
  rowKey?: string;
  /** a pinned final row (already aggregated by the caller) */
  totalsRow?: Record<string, string | number | null>;
  onRowClick?: (row: Record<string, string | number | null>) => void;
  selectedRowKey?: string | null;
  readouts?: Array<{ label: string; value: string }>;
  explanation?: ReactNode;
  surface?: "screen" | "paper";
  className?: string;
  maxHeight?: number;
  sample?: boolean;
}

type Row = Record<string, string | number | null>;

export function AnalyticsTable({
  title,
  subtitle,
  eyebrow = "Analytics",
  columns,
  rows,
  rowKey,
  totalsRow,
  onRowClick,
  selectedRowKey,
  readouts,
  explanation,
  surface,
  className,
  maxHeight,
  sample,
}: AnalyticsTableProps) {
  const mode = useGkSurface();
  const eff = surface ?? mode;
  const ramp = seriesFor(eff);
  const [sort, setSort] = useState<{ col: string; dir: "asc" | "desc" } | null>(null);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.col);
    if (!col || col.noSort) return rows;
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = a[sort.col];
      const bv = b[sort.col];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av ?? "").localeCompare(String(bv ?? "")) * dir;
    });
  }, [rows, sort, columns]);

  // column maxima for the in-cell bars
  const barMax = useMemo(() => {
    const out: Record<string, number> = {};
    for (const c of columns) {
      if (!c.bar) continue;
      let mx = 0;
      for (const r of rows) {
        const v = r[c.key];
        if (typeof v === "number" && Number.isFinite(v)) mx = Math.max(mx, v);
      }
      out[c.key] = mx || 1;
    }
    return out;
  }, [rows, columns]);

  const toggleSort = (key: string) => {
    const col = columns.find((c) => c.key === key);
    if (col?.noSort) return;
    setSort((prev) =>
      prev?.col === key
        ? prev.dir === "desc"
          ? { col: key, dir: "asc" }
          : null
        : { col: key, dir: "desc" },
    );
  };

  const defaultCell = (r: Row, c: TableCol): ReactNode => {
    const v = r[c.key];
    if (typeof v === "number") {
      const shown = Number.isFinite(v)
        ? `${(Math.round(v * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}${c.suffix ?? ""}`
        : "—";
      if (c.bar && barMax[c.key] > 0) {
        const pct = Math.max(0, Math.min(1, v / barMax[c.key]));
        return (
          <span className="relative flex items-center justify-end gap-2">
            <span className="absolute inset-y-0.5 right-0 -z-0 rounded-sm" style={{ width: `${pct * 100}%`, background: `color-mix(in srgb, ${ramp[0]} 14%, transparent)` }} />
            <span className="relative z-10 font-mono tabular">{shown}</span>
          </span>
        );
      }
      return <span className="font-mono tabular">{shown}</span>;
    }
    return <span>{v === null || v === undefined || v === "" ? "—" : String(v)}</span>;
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={eff}
      className={className}
      readouts={readouts ? <GkReadouts items={readouts} /> : undefined}
      explanation={explanation}
    >
      {rows.length === 0 && !totalsRow ? (
        <div className="grid place-items-center rounded-xl border border-dashed border-border-subtle py-12 text-sm text-ink-3">
          No rows in range
        </div>
      ) : (
        <div
          className="bik-scroll -mx-1 overflow-x-auto px-1"
          style={maxHeight ? { maxHeight, overflowY: "auto" } : undefined}
        >
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr className="border-b border-border-subtle">
                {columns.map((c) => {
                  const sortable = !c.noSort;
                  const active = sort?.col === c.key;
                  return (
                    <th
                      key={c.key}
                      scope="col"
                      className={cn(
                        "whitespace-nowrap px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-3",
                        c.align === "right" || (!c.align && c.key !== "label" && typeof rows[0]?.[c.key] === "number")
                          ? "text-right"
                          : "text-left",
                        sortable && "cursor-pointer select-none hover:text-ink-2",
                      )}
                      onClick={sortable ? () => toggleSort(c.key) : undefined}
                      aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : undefined}
                    >
                      <span className="inline-flex items-center gap-1">
                        {c.label}
                        {active &&
                          (sort!.dir === "desc" ? (
                            <ArrowDown className="h-3 w-3 text-viz-1" aria-hidden />
                          ) : (
                            <ArrowUp className="h-3 w-3 text-viz-1" aria-hidden />
                          ))}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r, i) => {
                const key = rowKey ? String(r[rowKey]) : String(i);
                const isSel = selectedRowKey === key;
                return (
                  <tr
                    key={key}
                    className={cn(
                      "border-b border-border-subtle/60 transition-colors",
                      isSel ? "bg-viz-1/8" : i % 2 === 1 ? "bg-surface-inset/40" : "",
                      "hover:bg-viz-1/6",
                      onRowClick && "cursor-pointer",
                    )}
                    onClick={onRowClick ? () => onRowClick(r) : undefined}
                  >
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className={cn(
                          "whitespace-nowrap px-3 py-2 text-ink-2",
                          c.align === "right" || (!c.align && typeof r[c.key] === "number") ? "text-right" : "text-left",
                        )}
                      >
                        {c.format ? c.format(r) : defaultCell(r, c)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
            {totalsRow && (
              <tfoot>
                <tr className="border-t-2 border-border-subtle font-semibold">
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={cn(
                        "whitespace-nowrap px-3 py-2.5 text-ink",
                        c.align === "right" || (!c.align && typeof totalsRow[c.key] === "number") ? "text-right" : "text-left",
                      )}
                    >
                      {typeof totalsRow[c.key] === "number" ? (
                        <span className="font-mono tabular">
                          {(totalsRow[c.key] as number).toLocaleString("en-US", { maximumFractionDigits: 2 })}
                        </span>
                      ) : (
                        String(totalsRow[c.key] ?? "")
                      )}
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
      {sample && (
        <p className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-ink-3">
          <span className="rounded-full border border-border-subtle px-1.5 py-px font-semibold uppercase tracking-wider">sample</span>
          Data shown is the seeded Nova Retail Co. teaching dataset.
        </p>
      )}
    </GkFrame>
  );
}
