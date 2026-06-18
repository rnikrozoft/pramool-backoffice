"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { adminApi, formatBaht, formatDate, productPageUrl } from "@/app/lib/api";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import type { AuctionRow } from "@/components/auctions/auction-table-columns";
import type { ColumnDef } from "@tanstack/react-table";

function RemoveAuctionButton({ row, onDone }: { row: AuctionRow; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    const ok = window.confirm(
      `ลบรายการ "${row.title}"?\n\nจะลบโพสที่กำลังประมูลของผู้ขายรายนี้ทั้งหมด คืนเงินผู้บิด (ถ้ามี) ระงับบัญชีและห้ามโพส 30 วัน หักคะแนน — หากมีเรื่องร้องเรียนค้างจะให้รางวัลผู้ร้องเรียน 1 บาท/คน`
    );
    if (!ok) return;
    setBusy(true);
    setError("");
    try {
      await adminApi.removeActiveAuction(row.auction_id);
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "เกิดข้อผิดพลาด");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        className="rounded bg-rose-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
        disabled={busy}
        onClick={() => void remove()}
      >
        {busy ? "..." : "ลบรายการ"}
      </button>
      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
    </div>
  );
}

export default function AuctionsPage() {
  const table = useServerTable();
  const dt = useDataTableBridge(table);
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.auctions>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .auctions("active", table.limit, table.offset, table.query, table.sortKey, table.sortOrder)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [table.offset, table.limit, table.query, table.sortKey, table.sortOrder]);

  useEffect(() => {
    load();
  }, [load, reloadKey]);

  const columns = useMemo<ColumnDef<AuctionRow>[]>(
    () => [
      {
        accessorKey: "auction_id",
        header: ({ column }) => <DataTableColumnHeader column={column} title="รหัส" />,
        cell: ({ row }) => (
          <Link href={`/auctions/${row.original.auction_id}`} className="font-mono text-xs text-brand-700 hover:underline">
            {row.original.auction_id}
          </Link>
        ),
      },
      {
        accessorKey: "title",
        header: ({ column }) => <DataTableColumnHeader column={column} title="ชื่อสินค้า" />,
        cell: ({ row }) => (
          <a
            href={productPageUrl(row.original.auction_id)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-700 hover:underline"
          >
            {row.original.title}
          </a>
        ),
      },
      {
        id: "seller",
        accessorFn: (row) => row.seller_name || row.seller_id,
        header: ({ column }) => <DataTableColumnHeader column={column} title="ผู้ขาย" />,
        cell: ({ row }) => (
          <Link href={`/users/${row.original.seller_id}`} className="text-brand-700 hover:underline">
            {row.original.seller_name || row.original.seller_id}
          </Link>
        ),
      },
      {
        accessorKey: "current_bid",
        header: ({ column }) => <DataTableColumnHeader column={column} title="ราคาปัจจุบัน" />,
        cell: ({ row }) => formatBaht(row.getValue("current_bid")),
      },
      {
        accessorKey: "end_at",
        header: ({ column }) => <DataTableColumnHeader column={column} title="ปิดประมูล" />,
        cell: ({ row }) => formatDate(row.getValue("end_at")),
      },
      {
        accessorKey: "status",
        header: ({ column }) => <DataTableColumnHeader column={column} title="สถานะ" />,
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <RemoveAuctionButton row={row.original} onDone={() => setReloadKey((k) => k + 1)} />
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-4">
      <AdminZoneHeader
        title="ประมูลที่กำลังดำเนิน"
        description="ลบรายการที่ฝ่าฝืนกฎได้ทันที — จะลบโพสที่กำลังประมูลทั้งหมดของผู้ขายรายนั้น (ผลเหมือนกดยอมรับเรื่องร้องเรียน)"
      />
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        loading={loading}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา รหัส / ชื่อสินค้า / ผู้ขาย"
        getRowId={(row) => row.auction_id}
        {...dt}
      />
    </div>
  );
}
