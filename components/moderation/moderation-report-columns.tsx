"use client";

import { ColumnDef } from "@tanstack/react-table";

import { formatMonthLabel, type ModerationMonthlyReportItem } from "@/app/lib/api";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";

function fmtCount(n: number) {
  return n.toLocaleString("th-TH");
}

export const moderationReportColumns: ColumnDef<ModerationMonthlyReportItem>[] = [
  {
    accessorKey: "month",
    header: ({ column }) => <DataTableColumnHeader column={column} title="เดือน" />,
    cell: ({ row }) => <span className="font-medium">{formatMonthLabel(row.original.month)}</span>,
  },
  {
    accessorKey: "report_accept",
    header: ({ column }) => <DataTableColumnHeader column={column} title="รับร้องเรียน" />,
    cell: ({ row }) => fmtCount(row.original.report_accept),
  },
  {
    accessorKey: "report_reject",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ปฏิเสธร้องเรียน" />,
    cell: ({ row }) => fmtCount(row.original.report_reject),
  },
  {
    accessorKey: "admin_remove_auction",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ลบรายการ" />,
    cell: ({ row }) => fmtCount(row.original.admin_remove_auction),
  },
  {
    accessorKey: "appeal_accept",
    header: ({ column }) => <DataTableColumnHeader column={column} title="อนุมัติอุทธรณ์" />,
    cell: ({ row }) => fmtCount(row.original.appeal_accept),
  },
  {
    accessorKey: "appeal_reject",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ปฏิเสธอุทธรณ์" />,
    cell: ({ row }) => fmtCount(row.original.appeal_reject),
  },
  {
    accessorKey: "user_suspend",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ระงับบัญชี" />,
    cell: ({ row }) => fmtCount(row.original.user_suspend),
  },
  {
    accessorKey: "user_unsuspend",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ปลดระงับ" />,
    cell: ({ row }) => fmtCount(row.original.user_unsuspend),
  },
  {
    accessorKey: "total",
    header: ({ column }) => <DataTableColumnHeader column={column} title="รวม" />,
    cell: ({ row }) => <span className="font-semibold">{fmtCount(row.original.total)}</span>,
  },
];
