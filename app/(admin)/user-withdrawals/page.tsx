"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi, exportCsvUrl, formatBaht, formatDate } from "@/app/lib/api";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import type { ColumnDef } from "@tanstack/react-table";

type Row = Awaited<ReturnType<typeof adminApi.userWithdrawals>>["items"][number];

export default function UserWithdrawalsPage() {
  const table = useServerTable({ key: "created_at", dir: "desc" });
  const dt = useDataTableBridge(table);
  const [status, setStatus] = useState("all");
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.userWithdrawals>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setLoading(true);
    adminApi
      .userWithdrawals(status, table.query, table.limit, table.offset, table.sortKey, table.sortOrder)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [status, table.offset, table.limit, table.query, table.sortKey, table.sortOrder]);

  const columns: ColumnDef<Row>[] = [
    { accessorKey: "withdrawal_id", header: ({ column }) => <DataTableColumnHeader column={column} title="ID" /> },
    {
      accessorKey: "user_name",
      header: "ผู้ใช้",
      cell: ({ row }) => (
        <Link href={`/users/${row.original.user_id}`} className="text-brand-600 hover:underline">
          {row.original.user_name}
        </Link>
      ),
    },
    { accessorKey: "amount", header: "จำนวน", cell: ({ row }) => formatBaht(row.original.amount) },
    { accessorKey: "status", header: "สถานะ" },
    { accessorKey: "created_at", header: ({ column }) => <DataTableColumnHeader column={column} title="สร้างเมื่อ" />, cell: ({ row }) => formatDate(row.original.created_at) },
    {
      id: "actions",
      header: "",
      cell: ({ row }) =>
        row.original.status === "processing" || row.original.status === "pending_review" ? (
          <button
            type="button"
            className="text-xs text-rose-600 hover:underline"
            onClick={async () => {
              if (!window.confirm("คืนเครดิตและยกเลิกรายการถอนนี้?")) return;
              try {
                await adminApi.refundUserWithdrawal(row.original.withdrawal_id, "แอดมินคืนเครดิต");
                setMsg("คืนเครดิตแล้ว");
                table.setOffset(table.offset);
              } catch (e) {
                setMsg(e instanceof Error ? e.message : "ไม่สำเร็จ");
              }
            }}
          >
            คืนเครดิต
          </button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-4">
      <AdminZoneHeader title="ถอนเงินผู้ใช้" description="รายการถอนเครดิตและสถานะ Omise" />
      <div className="flex flex-wrap gap-2">
        {["all", "pending_review", "processing", "completed", "failed"].map((s) => (
          <button key={s} type="button" className={`rounded-lg px-3 py-1 text-sm ${status === s ? "bg-brand-900 text-white" : "bg-slate-100"}`} onClick={() => setStatus(s)}>
            {s}
          </button>
        ))}
      </div>
      {msg ? <p className="text-sm text-brand-700">{msg}</p> : null}
      <DataTable columns={columns} data={data?.items ?? []} total={data?.total ?? 0} loading={loading} search={table.q} onSearchChange={table.setQ} getRowId={(r) => String(r.withdrawal_id)} {...dt} />
    </div>
  );
}
