"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { adminApi, formatDate } from "@/app/lib/api";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { DataTable } from "@/components/data-table/data-table";
import type { ColumnDef } from "@tanstack/react-table";

type AppealRow = Awaited<ReturnType<typeof adminApi.appeals>>["items"][number];

const columns: ColumnDef<AppealRow>[] = [
  { accessorKey: "appeal_id", header: "รหัส" },
  {
    id: "user",
    header: "ผู้ใช้",
    cell: ({ row }) => (
      <div>
        <Link href={`/users/${row.original.user_id}`} className="font-medium text-brand-700 hover:underline">
          {row.original.user_name || row.original.user_id}
        </Link>
        <div className="text-xs text-slate-500">{row.original.user_tel}</div>
      </div>
    ),
  },
  {
    accessorKey: "reason",
    header: "เหตุผลอุทธรณ์",
    cell: ({ row }) => <span className="line-clamp-2 max-w-md text-sm">{row.original.reason}</span>,
  },
  {
    id: "points",
    header: "คะแนน",
    cell: ({ row }) => (
      <span className="text-xs tabular-nums">
        {row.original.reputation_points.toLocaleString()} คะแนน
      </span>
    ),
  },
  {
    accessorKey: "restricted_until",
    header: "จำกัดถึง",
    cell: ({ row }) => formatDate(row.original.restricted_until),
  },
  {
    accessorKey: "created_at",
    header: "ยื่นเมื่อ",
    cell: ({ row }) => formatDate(row.original.created_at),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <AppealActions row={row.original} onDone={() => window.location.reload()} />,
  },
];

function AppealActions({ row, onDone }: { row: AppealRow; onDone: () => void }) {
  const [busy, setBusy] = useState<"accept" | "reject" | null>(null);
  const [error, setError] = useState("");

  async function resolve(action: "accept" | "reject") {
    const label = action === "accept" ? "อนุมัติและปลดการจำกัด" : "ปฏิเสธคำขอ";
    if (!window.confirm(`${label}?\n\nผู้ใช้: ${row.user_name || row.user_id}`)) return;
    setBusy(action);
    setError("");
    try {
      if (action === "accept") await adminApi.acceptAppeal(row.appeal_id);
      else await adminApi.rejectAppeal(row.appeal_id);
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "เกิดข้อผิดพลาด");
    } finally {
      setBusy(null);
    }
  }

  if (row.status !== "pending") {
    return <span className="text-xs text-slate-500">{row.status}</span>;
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded bg-emerald-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
          disabled={busy !== null}
          onClick={() => void resolve("accept")}
        >
          {busy === "accept" ? "..." : "อนุมัติ"}
        </button>
        <button
          type="button"
          className="rounded border border-slate-300 px-2 py-1 text-xs disabled:opacity-50"
          disabled={busy !== null}
          onClick={() => void resolve("reject")}
        >
          {busy === "reject" ? "..." : "ปฏิเสธ"}
        </button>
      </div>
      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
    </div>
  );
}

export default function AppealsPage() {
  const table = useServerTable();
  const dt = useDataTableBridge(table);
  const [status, setStatus] = useState("pending");
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.appeals>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminApi
      .appeals(status, table.limit, table.offset, table.query, table.sortKey, table.sortOrder)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [status, table.offset, table.limit, table.query, table.sortKey, table.sortOrder]);

  return (
    <div className="space-y-4">
      <AdminZoneHeader
        title="คำขออุทธรณ์การจำกัดบัญชี"
        description="อนุมัติแล้วระบบจะปลดการจำกัด (เติม/ถอน/โพส/บิด) ทันที — คะแนนที่หักไว้ยังคงอยู่"
        actions={
          <>
            {(["pending", "accepted", "rejected"] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={`rounded-lg px-3 py-1.5 text-sm ${status === s ? "bg-brand-600 text-white" : "border border-slate-200"}`}
                onClick={() => {
                  setStatus(s);
                  table.setOffset(0);
                }}
              >
                {s === "pending" ? "รอตรวจ" : s === "accepted" ? "อนุมัติแล้ว" : "ปฏิเสธแล้ว"}
              </button>
            ))}
          </>
        }
      />
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        loading={loading}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา รหัส / ชื่อ / เบอร์"
        getRowId={(row) => String(row.appeal_id)}
        {...dt}
      />
    </div>
  );
}
