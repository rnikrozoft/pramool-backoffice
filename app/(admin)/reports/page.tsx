"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { adminApi, formatDate, productPageUrl } from "@/app/lib/api";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { DataTable } from "@/components/data-table/data-table";
import type { ColumnDef } from "@tanstack/react-table";

type ReportRow = Awaited<ReturnType<typeof adminApi.reports>>["items"][number];

const columns: ColumnDef<ReportRow>[] = [
  {
    accessorKey: "report_count",
    header: "จำนวนร้องเรียน",
    cell: ({ row }) => (
      <span className={row.original.report_count > 1 ? "font-semibold text-rose-600" : ""}>
        {row.original.report_count}
      </span>
    ),
  },
  {
    accessorKey: "auction_title",
    header: "รายการ",
    cell: ({ row }) => {
      const href = productPageUrl(row.original.auction_id);
      return (
        <div>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-700 hover:underline"
          >
            {row.original.auction_title}
          </a>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="block font-mono text-xs text-slate-500 hover:text-brand-700 hover:underline"
          >
            {row.original.auction_id}
          </a>
        </div>
      );
    },
  },
  {
    id: "seller",
    header: "ผู้ขาย",
    cell: ({ row }) => (
      <Link href={`/users/${row.original.seller_id}`} className="text-brand-700 hover:underline">
        {row.original.seller_name || row.original.seller_id}
      </Link>
    ),
  },
  {
    id: "reporter",
    header: "ผู้ร้องเรียน",
    cell: ({ row }) => (
      <span className="line-clamp-2 max-w-xs text-sm">{row.original.reporter_names || "—"}</span>
    ),
  },
  {
    accessorKey: "reason",
    header: "เหตุผล",
    cell: ({ row }) => (
      <span className="line-clamp-2 max-w-md text-sm">{row.original.reason?.trim() || "—"}</span>
    ),
  },
  {
    accessorKey: "created_at",
    header: "วันที่",
    cell: ({ row }) => formatDate(row.original.created_at),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <ReportActions row={row.original} onDone={() => window.location.reload()} />,
  },
];

function ReportActions({ row, onDone }: { row: ReportRow; onDone: () => void }) {
  const [busy, setBusy] = useState<"accept" | "reject" | null>(null);
  const [error, setError] = useState("");

  async function resolve(action: "accept" | "reject") {
    const label = action === "accept" ? "ยอมรับและลบรายการ" : "ปฏิเสธเรื่องร้องเรียน";
    const countNote =
      row.report_count > 1 ? `\n\nมี ${row.report_count} เรื่องร้องเรียนในรายการนี้ (จะดำเนินการทั้งหมดพร้อมกัน)` : "";
    const ok = window.confirm(
      `${label}?\n\nรายการ: ${row.auction_title}${countNote}\n\nการยอมรับจะลบโพสที่กำลังประมูลทั้งหมดของผู้ขายรายนี้ คืนเงินผู้บิด (ถ้ามี) ล็อกบัญชี 1 เดือน หักคะแนน และให้เครดิต 1 บาท/ผู้ร้องเรียน`
    );
    if (!ok) return;
    setBusy(action);
    setError("");
    try {
      if (action === "accept") {
        await adminApi.acceptReport(row.report_id);
      } else {
        await adminApi.rejectReport(row.report_id);
      }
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
          className="rounded bg-rose-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
          disabled={busy !== null}
          onClick={() => void resolve("accept")}
        >
          {busy === "accept" ? "..." : "ยอมรับ"}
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

export default function ReportsPage() {
  const table = useServerTable();
  const dt = useDataTableBridge(table);
  const [status, setStatus] = useState("pending");
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.reports>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminApi
      .reports(status, table.limit, table.offset, table.query, table.sortKey, table.sortOrder)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [status, table.offset, table.limit, table.query, table.sortKey, table.sortOrder]);

  return (
    <div className="space-y-4">
      <AdminZoneHeader
        title="เรื่องร้องเรียนรายการ"
        description="กดยอมรับเพื่อลบโพสที่กำลังประมูลทั้งหมดของผู้ขายรายนั้น คืนเงินผู้บิด 100% (ถ้ามี) ล็อกเติม/ถอน/โพส/บิด 1 เดือน — ผู้บิด -5 คะแนน ผู้ขาย -10 คะแนน — ผู้ร้องเรียนได้เครดิต 1 บาท/คน"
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
                {s === "pending" ? "รอตรวจ" : s === "accepted" ? "ยอมรับแล้ว" : "ปฏิเสธแล้ว"}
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
        searchPlaceholder="ค้นหา รหัส / ชื่อสินค้า / ผู้ขาย / ผู้ร้องเรียน"
        getRowId={(row) => row.auction_id}
        {...dt}
      />
    </div>
  );
}
