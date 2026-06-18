"use client";

import { useEffect, useState } from "react";

import { adminApi } from "@/app/lib/api";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { pendingShipColumns } from "@/components/auctions/auction-table-columns";
import { DataTable } from "@/components/data-table/data-table";

export default function PendingShipPage() {
  const table = useServerTable();
  const dt = useDataTableBridge(table);
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.auctions>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminApi
      .auctions("pending_ship", table.limit, table.offset, table.query, table.sortKey, table.sortOrder)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [table.offset, table.limit, table.query, table.sortKey, table.sortOrder]);

  return (
    <div className="space-y-4">
      <AdminZoneHeader
        title="โพสที่ยังไม่ถูกส่ง"
        description="รายการที่ปิดประมูลแล้ว ผู้ขายยังไม่ได้กดส่งของ"
      />
      <DataTable
        columns={pendingShipColumns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        loading={loading}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา รหัส / สินค้า / ผู้ขาย / ผู้ซื้อ"
        getRowId={(row) => row.auction_id}
        {...dt}
      />
    </div>
  );
}
