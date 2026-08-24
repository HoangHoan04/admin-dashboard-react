import React, { useState, useMemo, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Download,
  Filter,
  RefreshCw,
  Settings2,
  Edit,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface TableColumn<T = any> {
  field: string;
  header: string;
  width?: string | number;
  sortable?: boolean;
  filter?: boolean;
  filterPlaceholder?: string;
  align?: "left" | "center" | "right";
  hidden?: boolean;
  type?: "text" | "number" | "currency" | "date" | "boolean" | "badge" | "tag";
  render?: (value: any, row: T, index: number) => React.ReactNode;
}

export interface RowAction<T = any> {
  key: string;
  label?: string;
  icon?: React.ReactNode;
  tooltip?: string;
  severity?: "secondary" | "success" | "info" | "warning" | "danger" | "primary";
  onClick?: (record: T, index: number) => void;
  disabled?: boolean | ((record: T) => boolean);
  visible?: boolean | ((record: T) => boolean);
}

export interface TableAction {
  key: string;
  label?: string;
  icon?: React.ReactNode;
  severity?: "primary" | "secondary" | "success" | "info" | "warning" | "danger" | "default";
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  visible?: boolean;
  subActions?: TableAction[];
}

export interface TableCustomProps<T = any> {
  id?: string;
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  emptyText?: string;
  dataKey?: string;
  enableSelection?: boolean;
  showIndexList?: boolean;
  selectedRows?: T[];
  onSelectionChange?: (rows: T[]) => void;
  rowActions?: RowAction<T>[];
  toolbarActions?: TableAction[];
  showGridlines?: boolean;
  stripedRows?: boolean;
  size?: "small" | "normal" | "large";
  total?: number;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number, pageSize: number) => void;
  onRefresh?: () => void;
  onRowClick?: (row: T) => void;
}

export default function TableCustom<T extends Record<string, any>>({
  id = "custom-table",
  data = [],
  columns = [],
  loading = false,
  emptyText = "Không có dữ liệu",
  dataKey = "id",
  enableSelection = false,
  showIndexList = false,
  selectedRows = [],
  onSelectionChange,
  rowActions = [],
  toolbarActions = [],
  showGridlines = true,
  stripedRows = false,
  size = "normal",
  total,
  page = 1,
  pageSize = 10,
  onPageChange,
  onRefresh,
  onRowClick,
}: TableCustomProps<T>) {
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(page);
  const [itemsPerPage, setItemsPerPage] = useState(pageSize);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | null>(null);
  const [density, setDensity] = useState<"small" | "normal" | "large">(size);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [showFilterRow, setShowFilterRow] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem(`${id}_visible_cols`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    const initial: Record<string, boolean> = {};
    columns.forEach((c) => {
      initial[c.field] = !c.hidden;
    });
    return initial;
  });

  const [selected, setSelected] = useState<T[]>(selectedRows);
  const configRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelected(selectedRows);
  }, [selectedRows]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (configRef.current && !configRef.current.contains(e.target as Node)) {
        setShowConfig(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleColumn = (field: string) => {
    setVisibleColumns((prev) => {
      const updated = { ...prev, [field]: !prev[field] };
      localStorage.setItem(`${id}_visible_cols`, JSON.stringify(updated));
      return updated;
    });
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      if (sortOrder === "asc") setSortOrder("desc");
      else if (sortOrder === "desc") {
        setSortField(null);
        setSortOrder(null);
      }
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // Filtered & Sorted local data
  const filteredData = useMemo(() => {
    let result = [...data];

    // Column filtering
    Object.keys(filters).forEach((field) => {
      const val = filters[field]?.trim().toLowerCase();
      if (val) {
        result = result.filter((item) => {
          const itemVal = String(item[field] ?? "").toLowerCase();
          return itemVal.includes(val);
        });
      }
    });

    // Sorting
    if (sortField && sortOrder) {
      result.sort((a, b) => {
        const valA = a[sortField];
        const valB = b[sortField];
        if (valA === valB) return 0;
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;
        if (typeof valA === "number" && typeof valB === "number") {
          return sortOrder === "asc" ? valA - valB : valB - valA;
        }
        return sortOrder === "asc"
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
    }

    return result;
  }, [data, filters, sortField, sortOrder]);

  const totalCount = total !== undefined ? total : filteredData.length;
  const paginatedData = useMemo(() => {
    if (total !== undefined) return filteredData;
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage, itemsPerPage, total]);

  const totalPages = Math.ceil(totalCount / itemsPerPage) || 1;

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSelected = e.target.checked ? [...paginatedData] : [];
    setSelected(newSelected);
    onSelectionChange?.(newSelected);
  };

  const handleSelectRow = (row: T) => {
    const keyVal = row[dataKey];
    const exists = selected.some((item) => item[dataKey] === keyVal);
    let newSelected: T[];
    if (exists) {
      newSelected = selected.filter((item) => item[dataKey] !== keyVal);
    } else {
      newSelected = [...selected, row];
    }
    setSelected(newSelected);
    onSelectionChange?.(newSelected);
  };

  const exportCSV = () => {
    const visibleCols = columns.filter((c) => visibleColumns[c.field] !== false);
    const headers = visibleCols.map((c) => `"${c.header}"`).join(",");
    const rows = filteredData.map((row) =>
      visibleCols
        .map((c) => {
          const val = row[c.field];
          return `"${String(val ?? "").replace(/"/g, '""')}"`;
        })
        .join(",")
    );
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${id}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const activeCols = columns.filter((c) => visibleColumns[c.field] !== false);

  const paddingClass =
    density === "small"
      ? "py-1.5 px-3 text-xs"
      : density === "large"
      ? "py-4 px-4 text-sm"
      : "py-2.5 px-3.5 text-sm";

  return (
    <div className="w-full space-y-3">
      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center gap-2">
          {toolbarActions.map((act) => (
            <button
              key={act.key}
              type="button"
              disabled={act.disabled}
              onClick={act.onClick}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-xs transition-all",
                act.severity === "danger"
                  ? "border border-red-500/30 bg-red-500/10 text-red-600 hover:bg-red-500/20 dark:text-red-400"
                  : act.severity === "success"
                  ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
                  : act.severity === "warning"
                  ? "border border-amber-500/30 bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 dark:text-amber-400"
                  : "border border-blue-500/30 bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 dark:text-blue-400"
              )}
            >
              {act.icon}
              <span>{t(act.label || "") || act.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Filter toggle */}
          <button
            type="button"
            onClick={() => setShowFilterRow(!showFilterRow)}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
              showFilterRow
                ? "border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-300"
            )}
            title="Lọc dữ liệu"
          >
            <Filter size={14} />
            <span>Lọc</span>
          </button>

          {/* Density options */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-zinc-700 dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setDensity("small")}
              className={cn(
                "rounded px-2 py-1 text-xs font-medium transition-colors",
                density === "small"
                  ? "bg-white font-semibold text-blue-600 shadow-xs dark:bg-zinc-900 dark:text-blue-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              )}
            >
              Mini
            </button>
            <button
              type="button"
              onClick={() => setDensity("normal")}
              className={cn(
                "rounded px-2 py-1 text-xs font-medium transition-colors",
                density === "normal"
                  ? "bg-white font-semibold text-blue-600 shadow-xs dark:bg-zinc-900 dark:text-blue-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              )}
            >
              Vừa
            </button>
            <button
              type="button"
              onClick={() => setDensity("large")}
              className={cn(
                "rounded px-2 py-1 text-xs font-medium transition-colors",
                density === "large"
                  ? "bg-white font-semibold text-blue-600 shadow-xs dark:bg-zinc-900 dark:text-blue-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              )}
            >
              Rộng
            </button>
          </div>

          {/* Export CSV */}
          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-300"
            title="Xuất CSV"
          >
            <Download size={14} />
            <span>Xuất file</span>
          </button>

          {/* Refresh */}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-300"
              title="Làm mới"
            >
              <RefreshCw size={14} />
            </button>
          )}

          {/* Column Settings Dropdown */}
          <div className="relative" ref={configRef}>
            <button
              type="button"
              onClick={() => setShowConfig(!showConfig)}
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-300"
              title="Cài đặt cột"
            >
              <Settings2 size={14} />
            </button>

            {showConfig && (
              <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                <div className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                  Ẩn/Hiện Cột
                </div>
                <div className="max-h-60 space-y-1.5 overflow-y-auto">
                  {columns.map((c) => (
                    <label
                      key={c.field}
                      className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 hover:text-slate-900 dark:text-slate-300"
                    >
                      <input
                        type="checkbox"
                        checked={visibleColumns[c.field] !== false}
                        onChange={() => toggleColumn(c.field)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span>{c.header}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TABLE CONTAINER */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-slate-300">
              <tr>
                {enableSelection && (
                  <th className="w-10 px-3 py-3 text-center">
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={
                        paginatedData.length > 0 &&
                        paginatedData.every((row) =>
                          selected.some((s) => s[dataKey] === row[dataKey])
                        )
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                )}
                {showIndexList && <th className="w-12 px-3 py-3 text-center">#</th>}
                {activeCols.map((col) => (
                  <th
                    key={col.field}
                    style={{ width: col.width }}
                    className={cn(
                      "px-3 py-3 font-semibold",
                      col.align === "center" && "text-center",
                      col.align === "right" && "text-right",
                      col.sortable && "cursor-pointer select-none hover:bg-slate-100 dark:hover:bg-zinc-800"
                    )}
                    onClick={() => col.sortable && handleSort(col.field)}
                  >
                    <div className={cn(
                      "inline-flex items-center gap-1.5",
                      col.align === "center" && "justify-center",
                      col.align === "right" && "justify-end"
                    )}>
                      <span>{col.header}</span>
                      {col.sortable && (
                        <span className="text-slate-400">
                          {sortField === col.field ? (
                            sortOrder === "asc" ? (
                              <ChevronUp size={14} className="text-blue-600 dark:text-blue-400" />
                            ) : (
                              <ChevronDown size={14} className="text-blue-600 dark:text-blue-400" />
                            )
                          ) : (
                            <ChevronsUpDown size={12} />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                {rowActions.length > 0 && (
                  <th className="w-28 px-3 py-3 text-center">Thao tác</th>
                )}
              </tr>

              {/* FILTER ROW */}
              {showFilterRow && (
                <tr className="border-b border-slate-200 bg-slate-100/70 dark:border-zinc-800 dark:bg-zinc-900/90">
                  {enableSelection && <th></th>}
                  {showIndexList && <th></th>}
                  {activeCols.map((col) => (
                    <th key={`filter-${col.field}`} className="p-1.5">
                      <div className="relative">
                        <input
                          type="text"
                          value={filters[col.field] || ""}
                          onChange={(e) =>
                            setFilters((prev) => ({ ...prev, [col.field]: e.target.value }))
                          }
                          placeholder={col.filterPlaceholder || `Lọc ${col.header}...`}
                          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-normal text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-200"
                        />
                        {filters[col.field] && (
                          <button
                            type="button"
                            onClick={() =>
                              setFilters((prev) => ({ ...prev, [col.field]: "" }))
                            }
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                  {rowActions.length > 0 && <th></th>}
                </tr>
              )}
            </thead>

            <tbody className="divide-y divide-slate-100 text-slate-800 dark:divide-zinc-800 dark:text-slate-200">
              {loading ? (
                <tr>
                  <td
                    colSpan={
                      activeCols.length +
                      (enableSelection ? 1 : 0) +
                      (showIndexList ? 1 : 0) +
                      (rowActions.length > 0 ? 1 : 0)
                    }
                    className="py-12 text-center text-sm text-slate-500"
                  >
                    <div className="inline-flex items-center gap-2">
                      <RefreshCw className="animate-spin text-blue-500" size={18} />
                      <span>Đang tải dữ liệu...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td
                    colSpan={
                      activeCols.length +
                      (enableSelection ? 1 : 0) +
                      (showIndexList ? 1 : 0) +
                      (rowActions.length > 0 ? 1 : 0)
                    }
                    className="py-12 text-center text-sm text-slate-400 dark:text-slate-500"
                  >
                    {emptyText}
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, rowIdx) => {
                  const isRowSelected = selected.some((s) => s[dataKey] === row[dataKey]);
                  return (
                    <tr
                      key={row[dataKey] ?? rowIdx}
                      onClick={() => onRowClick?.(row)}
                      className={cn(
                        "transition-colors hover:bg-blue-50/40 dark:hover:bg-zinc-800/40",
                        stripedRows && rowIdx % 2 === 1 && "bg-slate-50/50 dark:bg-zinc-950/20",
                        isRowSelected && "bg-blue-50 dark:bg-blue-950/30"
                      )}
                    >
                      {enableSelection && (
                        <td className="px-3 py-2 text-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isRowSelected}
                            onChange={() => handleSelectRow(row)}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                        </td>
                      )}
                      {showIndexList && (
                        <td className="px-3 py-2 text-center text-xs text-slate-400">
                          {(currentPage - 1) * itemsPerPage + rowIdx + 1}
                        </td>
                      )}
                      {activeCols.map((col) => {
                        const val = row[col.field];
                        return (
                          <td
                            key={col.field}
                            className={cn(
                              paddingClass,
                              showGridlines && "border-r border-slate-100 last:border-r-0 dark:border-zinc-800",
                              col.align === "center" && "text-center",
                              col.align === "right" && "text-right"
                            )}
                          >
                            {col.render ? (
                              col.render(val, row, rowIdx)
                            ) : col.type === "badge" || col.type === "tag" ? (
                              <span className="inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                                {val}
                              </span>
                            ) : col.type === "boolean" ? (
                              <span
                                className={cn(
                                  "inline-flex rounded-full px-2 py-0.5 text-xs font-semibold",
                                  val
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
                                )}
                              >
                                {val ? "Có" : "Không"}
                              </span>
                            ) : (
                              String(val ?? "-")
                            )}
                          </td>
                        );
                      })}
                      {rowActions.length > 0 && (
                        <td
                          className={cn(paddingClass, "text-center")}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            {rowActions.map((act) => {
                              const isVisible =
                                typeof act.visible === "function" ? act.visible(row) : act.visible !== false;
                              const isDisabled =
                                typeof act.disabled === "function" ? act.disabled(row) : act.disabled;

                              if (!isVisible) return null;

                              return (
                                <button
                                  key={act.key}
                                  type="button"
                                  disabled={isDisabled}
                                  onClick={() => act.onClick?.(row, rowIdx)}
                                  title={act.tooltip || act.label}
                                  className={cn(
                                    "rounded-md p-1 transition-colors",
                                    act.severity === "danger"
                                      ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                                      : act.severity === "success"
                                      ? "text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                                      : act.severity === "warning"
                                      ? "text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                                      : "text-slate-600 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-zinc-800"
                                  )}
                                >
                                  {act.icon || <Edit size={14} />}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-600 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>Hiển thị</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                const newSize = Number(e.target.value);
                setItemsPerPage(newSize);
                setCurrentPage(1);
                onPageChange?.(1, newSize);
              }}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-200"
            >
              {[10, 20, 50, 100].map((sz) => (
                <option key={sz} value={sz}>
                  {sz} dòng
                </option>
              ))}
            </select>
            <span>/ Tổng số <strong>{totalCount}</strong> mục</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => {
                const prev = currentPage - 1;
                setCurrentPage(prev);
                onPageChange?.(prev, itemsPerPage);
              }}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium shadow-2xs hover:bg-slate-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800"
            >
              Trước
            </button>
            <span className="px-2 font-medium">
              Trang {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => {
                const next = currentPage + 1;
                setCurrentPage(next);
                onPageChange?.(next, itemsPerPage);
              }}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium shadow-2xs hover:bg-slate-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800"
            >
              Sau
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
