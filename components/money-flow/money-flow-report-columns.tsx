"use client";

import { ColumnDef } from "@tanstack/react-table";

import { formatBaht, formatMonthLabel, type MoneyFlowMonthlyReportItem } from "@/app/lib/api";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";

function fmtCount(n: number) {
  return n.toLocaleString("th-TH");
}

export const moneyFlowReportColumns: ColumnDef<MoneyFlowMonthlyReportItem>[] = [
  {
    accessorKey: "month",
    header: ({ column }) => <DataTableColumnHeader column={column} title="เดือน" />,
    cell: ({ row }) => <span className="font-medium">{formatMonthLabel(row.original.month)}</span>,
  },
  {
    id: "topup",
    accessorFn: (row) => row.topup_credited_baht,
    header: ({ column }) => <DataTableColumnHeader column={column} title="เติมเงิน" />,
    cell: ({ row }) => (
      <>
        <div>{formatBaht(row.original.topup_credited_baht)}</div>
        <div className="text-xs text-muted-foreground">{fmtCount(row.original.topup_count)} ครั้ง</div>
      </>
    ),
  },
  {
    id: "withdraw",
    accessorFn: (row) => row.withdraw_completed_baht,
    header: ({ column }) => <DataTableColumnHeader column={column} title="ถอนเครดิต" />,
    cell: ({ row }) => (
      <>
        <div>{formatBaht(row.original.withdraw_completed_baht)}</div>
        <div className="text-xs text-muted-foreground">{fmtCount(row.original.withdraw_count)} ครั้ง</div>
      </>
    ),
  },
  {
    id: "topup_fee",
    accessorFn: (row) => row.topup_fee_baht,
    header: ({ column }) => <DataTableColumnHeader column={column} title="ค่าธรรมเนียมเติม" />,
    cell: ({ row }) => formatBaht(row.original.topup_fee_baht),
  },
  {
    id: "platform_fee",
    accessorFn: (row) => row.platform_fee_baht,
    header: ({ column }) => <DataTableColumnHeader column={column} title="รายได้แพลตฟอร์ม" />,
    cell: ({ row }) => (
      <>
        <div>{formatBaht(row.original.platform_fee_baht)}</div>
        <div className="text-xs text-muted-foreground">{fmtCount(row.original.platform_fee_count)} ครั้ง</div>
      </>
    ),
  },
  {
    id: "platform_withdraw",
    accessorFn: (row) => row.platform_withdraw_baht,
    header: ({ column }) => <DataTableColumnHeader column={column} title="ถอนรายได้แพลตฟอร์ม" />,
    cell: ({ row }) => formatBaht(row.original.platform_withdraw_baht),
  },
  {
    id: "seller_payout",
    accessorFn: (row) => row.seller_payout_baht,
    header: ({ column }) => <DataTableColumnHeader column={column} title="จ่ายผู้ขาย" />,
    cell: ({ row }) => formatBaht(row.original.seller_payout_baht),
  },
  {
    id: "auction_tx",
    accessorFn: (row) => row.auction_tx_count,
    header: ({ column }) => <DataTableColumnHeader column={column} title="ธุรกรรมประมูล" />,
    cell: ({ row }) => fmtCount(row.original.auction_tx_count),
  },
];
