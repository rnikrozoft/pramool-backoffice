"use client";

import { ColumnDef } from "@tanstack/react-table";

import { formatBaht, formatDate, type AuctionListResponse } from "@/app/lib/api";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";

export type AuctionRow = AuctionListResponse["items"][number];

export const activeAuctionColumns: ColumnDef<AuctionRow>[] = [
  {
    accessorKey: "auction_id",
    header: ({ column }) => <DataTableColumnHeader column={column} title="รหัส" />,
    cell: ({ row }) => <span className="font-mono text-xs">{row.getValue("auction_id")}</span>,
  },
  {
    accessorKey: "title",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ชื่อสินค้า" />,
  },
  {
    id: "seller",
    accessorFn: (row) => row.seller_name || row.seller_id,
    header: ({ column }) => <DataTableColumnHeader column={column} title="ผู้ขาย" />,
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
];

export const shipmentColumns: ColumnDef<AuctionRow>[] = [
  {
    accessorKey: "auction_id",
    header: ({ column }) => <DataTableColumnHeader column={column} title="รหัส" />,
    cell: ({ row }) => <span className="font-mono text-xs">{row.getValue("auction_id")}</span>,
  },
  {
    accessorKey: "title",
    header: ({ column }) => <DataTableColumnHeader column={column} title="สินค้า" />,
  },
  {
    id: "seller",
    accessorFn: (row) => `${row.seller_name || row.seller_id} → ${row.winner_name || row.winner_id || "—"}`,
    header: ({ column }) => <DataTableColumnHeader column={column} title="ผู้ขาย → ผู้ซื้อ" />,
    cell: ({ row }) => (
      <>
        {row.original.seller_name || row.original.seller_id} → {row.original.winner_name || row.original.winner_id || "—"}
      </>
    ),
  },
  {
    accessorKey: "carrier_name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ขนส่ง" />,
    cell: ({ row }) => row.getValue("carrier_name") || "—",
  },
  {
    accessorKey: "tracking_number",
    header: ({ column }) => <DataTableColumnHeader column={column} title="เลขพัสดุ" />,
    cell: ({ row }) => row.getValue("tracking_number") || "—",
  },
  {
    accessorKey: "shipment_status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="สถานะพัสดุ" />,
    cell: ({ row }) => row.getValue("shipment_status") || "—",
  },
  {
    accessorKey: "seller_shipped_at",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ส่งเมื่อ" />,
    cell: ({ row }) => formatDate(row.getValue("seller_shipped_at")),
  },
  {
    accessorKey: "buyer_received_at",
    enableSorting: false,
    header: () => "รับแล้ว",
    cell: ({ row }) => formatDate(row.getValue("buyer_received_at")),
  },
];

export const pendingShipColumns: ColumnDef<AuctionRow>[] = [
  {
    accessorKey: "auction_id",
    header: ({ column }) => <DataTableColumnHeader column={column} title="รหัส" />,
    cell: ({ row }) => <span className="font-mono text-xs">{row.getValue("auction_id")}</span>,
  },
  {
    accessorKey: "title",
    header: ({ column }) => <DataTableColumnHeader column={column} title="สินค้า" />,
  },
  {
    id: "seller",
    accessorFn: (row) => row.seller_name || row.seller_id,
    header: ({ column }) => <DataTableColumnHeader column={column} title="ผู้ขาย" />,
  },
  {
    id: "winner",
    accessorFn: (row) => row.winner_name || row.winner_id || "—",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ผู้ซื้อ" />,
  },
  {
    accessorKey: "end_at",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ปิดประมูล" />,
    cell: ({ row }) => formatDate(row.getValue("end_at")),
  },
];

export const pendingConfirmColumns: ColumnDef<AuctionRow>[] = [
  {
    accessorKey: "auction_id",
    header: ({ column }) => <DataTableColumnHeader column={column} title="รหัส" />,
    cell: ({ row }) => <span className="font-mono text-xs">{row.getValue("auction_id")}</span>,
  },
  {
    accessorKey: "title",
    header: ({ column }) => <DataTableColumnHeader column={column} title="สินค้า" />,
  },
  {
    id: "winner",
    accessorFn: (row) => row.winner_name || row.winner_id || "—",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ผู้ซื้อ" />,
  },
  {
    accessorKey: "seller_shipped_at",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ส่งเมื่อ" />,
    cell: ({ row }) => formatDate(row.getValue("seller_shipped_at")),
  },
  {
    accessorKey: "shipment_status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="สถานะพัสดุ" />,
    cell: ({ row }) => row.getValue("shipment_status") || "—",
  },
];
