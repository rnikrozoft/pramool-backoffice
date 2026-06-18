"use client";

import { useEffect, useState } from "react";

import { adminApi } from "@/app/lib/api";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { pendingConfirmColumns } from "@/components/auctions/auction-table-columns";
import { DataTable } from "@/components/data-table/data-table";

export default function PendingConfirmPage() {
  const table = useServerTable();
  const dt = useDataTableBridge(table);
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.auctions>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminApi
      .auctions("pending_confirm", table.limit, table.offset, table.query, table.sortKey, table.sortOrder)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [table.offset, table.limit, table.query, table.sortKey, table.sortOrder]);

  return (
    <div className="space-y-4">
      <AdminZoneHeader
        title="ผู้ซื้อยังไม่กดรับสินค้า"
        description="รายการที่ผู้ขายส่งของแล้ว แต่ผู้ซื้อยังไม่กดรับ"
      />
      <DataTable
        columns={pendingConfirmColumns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        loading={loading}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา รหัส / สินค้า / ผู้ซื้อ"
        getRowId={(row) => row.auction_id}
        {...dt}
      />
    </div>
  );
}
