import { PackageOpen } from "lucide-react";

/* ── Status badge helpers ────────────────────────────────────── */
const statusKey = (value) => {
  const t = String(value || "").toLowerCase();
  if (t.includes("dang") || t.includes("active"))        return "active";
  if (t.includes("da ra") || t.includes("completed"))    return "completed";
  if (t.includes("huy")  || t.includes("cancel"))        return "cancelled";
  return "pending";
};

const StatusBadge = ({ value }) => {
  const key = statusKey(value);
  const cls = {
    active:    "badge-active",
    completed: "badge-completed",
    cancelled: "badge-cancelled",
    pending:   "badge-pending",
  }[key];
  const label = {
    active:    value || "Đang hoạt động",
    completed: value || "Hoàn thành",
    cancelled: value || "Đã hủy",
    pending:   value || "Chờ xử lý",
  }[key];

  return <span className={cls}>{label}</span>;
};

/* ── Empty state ────────────────────────────────────────────── */
const EmptyState = ({ colSpan, text }) => (
  <tr>
    <td colSpan={colSpan} className="px-4 py-14 text-center">
      <div className="flex flex-col items-center gap-2 text-slate-400 dark:text-slate-500">
        <PackageOpen size={36} strokeWidth={1.2} />
        <p className="text-sm font-medium">{text}</p>
      </div>
    </td>
  </tr>
);

/* ── Skeleton rows ──────────────────────────────────────────── */
const SkeletonRows = ({ cols, rows = 5 }) =>
  Array.from({ length: rows }).map((_, ri) => (
    <tr key={ri} className="animate-pulse border-t border-slate-100">
      {Array.from({ length: cols }).map((_, ci) => (
        <td key={ci} className="px-4 py-3">
          <div className="h-4 rounded bg-slate-200" style={{ width: `${60 + (ci % 3) * 15}%` }} />
        </td>
      ))}
    </tr>
  ));

/* ── DataTable ──────────────────────────────────────────────── */
/**
 * Props:
 *  columns  : { key, title, type?, render?, align? }[]
 *  data     : object[]
 *  loading  : boolean (optional) — shows skeleton rows
 *  emptyText: string (optional)
 */
const DataTable = ({
  columns,
  data = [],
  loading = false,
  emptyText = "Không có dữ liệu",
}) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-700 dark:bg-slate-900 dark:shadow-none">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">

          {/* ── Sticky header ────────────────────────────────── */}
          <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400
                    ${col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : ""}`}
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>

          {/* ── Body ─────────────────────────────────────────── */}
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <SkeletonRows cols={columns.length} />
            ) : data.length === 0 ? (
              <EmptyState colSpan={columns.length} text={emptyText} />
            ) : (
              data.map((row, ri) => (
                <tr
                  key={row.id ?? ri}
                  className="group transition-colors hover:bg-blue-50/60 even:bg-slate-50/50 dark:hover:bg-blue-950/25 dark:even:bg-slate-800/40"
                >
                  {columns.map((col) => {
                    const value = row[col.key];

                    /* Status badge column */
                    if (col.type === "status") {
                      const display = col.render ? col.render(row) : value;
                      return (
                        <td key={col.key} className="px-4 py-3">
                          <StatusBadge value={display} />
                        </td>
                      );
                    }

                    /* Custom render column */
                    if (col.render) {
                      return (
                        <td
                          key={col.key}
                          className={`px-4 py-3
                            ${col.align === "right"  ? "text-right"  : ""}
                            ${col.align === "center" ? "text-center" : ""}`}
                        >
                          {col.render(row)}
                        </td>
                      );
                    }

                    /* Plain text column */
                    return (
                      <td
                        key={col.key}
                        className={`px-4 py-3 text-slate-700 dark:text-slate-200
                          ${col.align === "right"  ? "text-right"  : ""}
                          ${col.align === "center" ? "text-center" : ""}`}
                      >
                        {value ?? <span className="text-slate-400 dark:text-slate-500">—</span>}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
