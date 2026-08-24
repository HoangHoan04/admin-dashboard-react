import { useState } from "react";
import { Eye, History, RefreshCw, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ActionLogItem {
  id: string | number;
  entityName: string;
  entityId?: string;
  action: string;
  userName: string;
  createdDate: string;
  oldValue?: string;
  newValue?: string;
  ipAddress?: string;
}

export interface ActionLogProps {
  entityName?: string;
  entityId?: string;
  logs?: ActionLogItem[];
  loading?: boolean;
  onRefresh?: () => void;
}

export default function ActionLog({
  entityName,
  entityId,
  logs = [],
  loading = false,
  onRefresh,
}: ActionLogProps) {
  const [selectedLog, setSelectedLog] = useState<ActionLogItem | null>(null);

  const mockLogs: ActionLogItem[] = logs.length > 0 ? logs : [
    {
      id: "1",
      entityName: entityName || "User",
      entityId: entityId || "101",
      action: "UPDATE",
      userName: "admin",
      createdDate: "2026-08-24 09:30:15",
      oldValue: JSON.stringify({ role: "Staff", status: "Active" }, null, 2),
      newValue: JSON.stringify({ role: "Manager", status: "Active" }, null, 2),
      ipAddress: "192.168.1.100",
    },
    {
      id: "2",
      entityName: entityName || "User",
      entityId: entityId || "101",
      action: "CREATE",
      userName: "system",
      createdDate: "2026-08-20 14:12:00",
      oldValue: "",
      newValue: JSON.stringify({ username: "john_doe", role: "Staff", status: "Active" }, null, 2),
      ipAddress: "127.0.0.1",
    },
  ];

  return (
    <div className="w-full space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <History className="text-blue-500" size={18} />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Lịch sử thao tác {entityName && `(${entityName})`}
          </h3>
        </div>
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 dark:border-zinc-700 dark:text-slate-400 dark:hover:bg-zinc-800"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-700 dark:bg-zinc-800/60 dark:text-slate-300">
            <tr>
              <th className="px-3 py-2.5 font-semibold">Thời gian</th>
              <th className="px-3 py-2.5 font-semibold">Người thực hiện</th>
              <th className="px-3 py-2.5 font-semibold">Hành động</th>
              <th className="px-3 py-2.5 font-semibold">Địa chỉ IP</th>
              <th className="px-3 py-2.5 text-center font-semibold">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
            {mockLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/30">
                <td className="px-3 py-2.5 font-mono text-slate-600 dark:text-slate-400">
                  {log.createdDate}
                </td>
                <td className="px-3 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                  {log.userName}
                </td>
                <td className="px-3 py-2.5">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2 py-0.5 font-semibold",
                      log.action === "CREATE"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : log.action === "UPDATE"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                        : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                    )}
                  >
                    {log.action}
                  </span>
                </td>
                <td className="px-3 py-2.5 font-mono text-slate-500">{log.ipAddress || "-"}</td>
                <td className="px-3 py-2.5 text-center">
                  <button
                    type="button"
                    onClick={() => setSelectedLog(log)}
                    className="rounded p-1 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
                    title="Xem chi tiết thay đổi"
                  >
                    <Eye size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* DETAIL MODAL */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-zinc-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Chi tiết thay đổi #{selectedLog.id} ({selectedLog.action})
              </h4>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <div className="font-semibold text-red-600 dark:text-red-400">Dữ liệu cũ (Old Value):</div>
                <pre className="max-h-60 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-slate-200">
                  {selectedLog.oldValue || "(Không có)"}
                </pre>
              </div>
              <div className="space-y-1.5">
                <div className="font-semibold text-emerald-600 dark:text-emerald-400">Dữ liệu mới (New Value):</div>
                <pre className="max-h-60 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-slate-200">
                  {selectedLog.newValue || "(Không có)"}
                </pre>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-zinc-800 dark:text-slate-200"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
