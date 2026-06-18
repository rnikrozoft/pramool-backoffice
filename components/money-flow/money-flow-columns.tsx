"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";

import { formatDate, type MoneyFlowItem } from "@/app/lib/api";
import {
  describeFlowRow,
  entryTypeLabel,
  entryTypeTone,
  formatFlowAmount,
} from "@/app/lib/money-flow";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";

export const moneyFlowColumns: ColumnDef<MoneyFlowItem>[] = [
  {
    accessorKey: "created_at",
    header: ({ column }) => <DataTableColumnHeader column={column} title="วันที่" />,
    cell: ({ row }) => <span className="whitespace-nowrap">{formatDate(row.getValue("created_at"))}</span>,
  },
  {
    accessorKey: "entry_type",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ประเภท" />,
    cell: ({ row }) => (
      <span className={`rounded px-2 py-0.5 text-xs font-medium ${entryTypeTone(row.original.entry_type)}`}>
        {entryTypeLabel(row.original.entry_type)}
      </span>
    ),
  },
  {
    id: "user",
    accessorFn: (row) => row.user_name || row.user_id || "แพลตฟอร์ม",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ผู้ใช้" />,
    cell: ({ row }) =>
      row.original.user_id ? (
        <div>
          <Link href={`/users/${encodeURIComponent(row.original.user_id)}`} className="text-primary hover:underline">
            {row.original.user_name?.trim() || row.original.user_id}
          </Link>
          <div className="font-mono text-xs text-muted-foreground">{row.original.user_id}</div>
        </div>
      ) : (
        <span className="text-muted-foreground">{row.original.user_name?.trim() || "แพลตฟอร์ม"}</span>
      ),
  },
  {
    accessorKey: "auction_id",
    header: ({ column }) => <DataTableColumnHeader column={column} title="รายละเอียด" />,
    cell: ({ row }) => {
      const item = row.original;
      const detail = describeFlowRow(item);
      return (
        <div>
          <div className="max-w-xs">{detail}</div>
          {item.auction_id ? (
            <div className="mt-0.5 font-mono text-xs text-muted-foreground">{item.auction_id}</div>
          ) : null}
          {item.reference_id && item.entry_type !== "topup" ? (
            <div className="mt-0.5 font-mono text-xs text-muted-foreground/80">ref: {item.reference_id}</div>
          ) : null}
        </div>
      );
    },
  },
  {
    accessorKey: "amount",
    header: ({ column }) => <DataTableColumnHeader column={column} title="จำนวน" />,
    cell: ({ row }) => {
      const amount = formatFlowAmount(row.original.entry_type, row.original.amount);
      return <span className={`font-semibold tabular-nums ${amount.className}`}>{amount.text}</span>;
    },
  },
  {
    accessorKey: "status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="สถานะ" />,
    cell: ({ row }) => {
      const item = row.original;
      if (item.entry_type === "topup") {
        return (
          <div className="text-sm text-muted-foreground">
            <div>{item.status || "—"}</div>
            <div className="text-xs">เครดิตเข้า: {item.credited ? "แล้ว" : "รอ"}</div>
          </div>
        );
      }
      return <span className="text-sm text-muted-foreground">{item.status || "—"}</span>;
    },
  },
];

export const userTransactionColumns: ColumnDef<MoneyFlowItem>[] = [
  moneyFlowColumns[0],
  moneyFlowColumns[1],
  moneyFlowColumns[3],
  moneyFlowColumns[4],
  moneyFlowColumns[5],
];

export function moneyFlowRowKey(item: MoneyFlowItem) {
  return `${item.entry_type}-${item.reference_id ?? item.created_at}-${item.user_id ?? ""}`;
}
