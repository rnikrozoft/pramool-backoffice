"use client";

import { FormEvent, useEffect, useState } from "react";

import { adminApi } from "@/app/lib/api";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { shipmentColumns } from "@/components/auctions/auction-table-columns";
import { DataTable } from "@/components/data-table/data-table";

export default function ShipmentsPage() {
  const table = useServerTable();
  const dt = useDataTableBridge(table);
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.auctions>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [auctionId, setAuctionId] = useState("");
  const [carrier, setCarrier] = useState("");
  const [tracking, setTracking] = useState("");
  const [status, setStatus] = useState("in_transit");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setLoading(true);
    adminApi
      .auctions("shipments", table.limit, table.offset, table.query, table.sortKey, table.sortOrder)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [table.offset, table.limit, table.query, table.sortKey, table.sortOrder]);

  async function onUpdate(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      await adminApi.updateShipment(auctionId.trim(), {
        carrier_name: carrier,
        tracking_number: tracking,
        shipment_status: status,
        location,
        note,
      });
      setMsg("บันทึกแล้ว");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    }
  }

  return (
    <div className="space-y-8">
      <AdminZoneHeader
        title="ติดตามพัสดุ"
        description="รายการที่ผู้ขายส่งของแล้ว — อัปเดตสถานะและเลขพัสดุได้ด้านล่าง"
      />
      <DataTable
        columns={shipmentColumns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        loading={loading}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา รหัส / สินค้า / ผู้ขาย / เลขพัสดุ"
        getRowId={(row) => row.auction_id}
        {...dt}
      />
      <form onSubmit={onUpdate} className="card max-w-2xl space-y-3">
        <h2 className="font-semibold">อัปเดตสถานะพัสดุ</h2>
        <input className="input" placeholder="Auction ID" value={auctionId} onChange={(e) => setAuctionId(e.target.value)} required />
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="บริษัทขนส่ง" value={carrier} onChange={(e) => setCarrier(e.target.value)} />
          <input className="input" placeholder="เลขพัสดุ" value={tracking} onChange={(e) => setTracking(e.target.value)} />
        </div>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="pending">pending</option>
          <option value="seller_shipped">seller_shipped</option>
          <option value="in_transit">in_transit</option>
          <option value="delivered">delivered</option>
          <option value="received">received</option>
        </select>
        <input className="input" placeholder="ตำแหน่งปัจจุบัน" value={location} onChange={(e) => setLocation(e.target.value)} />
        <input className="input" placeholder="หมายเหตุ" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn-primary">บันทึก</button>
        {msg ? <p className="text-sm text-slate-600">{msg}</p> : null}
      </form>
    </div>
  );
}
