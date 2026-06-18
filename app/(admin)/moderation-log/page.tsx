"use client";

import { useEffect, useState } from "react";

import { adminApi, exportCsvUrl } from "@/app/lib/api";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { moderationLogColumns } from "@/components/moderation/moderation-log-columns";
import { DataTable } from "@/components/data-table/data-table";

const ACTION_FILTERS = [
  { value: "all", label: "ทั้งหมด" },
  { value: "report_accept", label: "รับร้องเรียน" },
  { value: "report_reject", label: "ปฏิเสธร้องเรียน" },
  { value: "admin_remove_auction", label: "ลบรายการ (แอดมิน)" },
  { value: "appeal_accept", label: "อนุมัติอุทธรณ์" },
  { value: "appeal_reject", label: "ปฏิเสธอุทธรณ์" },
  { value: "user_suspend", label: "ระงับบัญชี" },
  { value: "user_unsuspend", label: "ปลดระงับบัญชี" },
] as const;

export default function ModerationLogPage() {
  const table = useServerTable({ key: "created_at", dir: "desc" });
  const dt = useDataTableBridge(table);
  const [actionType, setActionType] = useState("all");
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.moderationActions>> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError("");
    adminApi
      .moderationActions(actionType, table.limit, table.offset, table.query, table.sortKey, table.sortOrder)
      .then(setData)
      .catch((e) => {
        setData(null);
        setError(e instanceof Error ? e.message : "โหลดไม่สำเร็จ");
      })
      .finally(() => setLoading(false));
  }, [actionType, table.offset, table.limit, table.query, table.sortKey, table.sortOrder]);

  return (
    <div className="space-y-6">
      <AdminZoneHeader
        title="บันทึกการกลั่นกรอง"
        description="ประวัติการระงับ/ลบรายการ รับ-ปฏิเสธร้องเรียน อุทธรณ์ และระงับบัญชีโดยแอดมิน"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <a href={exportCsvUrl("/admin/moderation-actions/export.csv")} className="btn-secondary text-sm">
              Export CSV
            </a>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              ประเภท
              <select
                className="input w-auto min-w-[10rem]"
                value={actionType}
                onChange={(e) => {
                  setActionType(e.target.value);
                  table.setOffset(0);
                }}
              >
                {ACTION_FILTERS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        }
      />

      {error ? <div className="text-red-600">{error}</div> : null}

      <DataTable
        columns={moderationLogColumns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        loading={loading}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา รายละเอียด / รหัส / แอดมิน"
        getRowId={(row) => String(row.action_id)}
        {...dt}
      />
    </div>
  );
}
