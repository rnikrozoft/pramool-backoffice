"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";

import { formatBaht, formatDate } from "@/app/lib/api";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTable } from "@/components/data-table/data-table";
import type { PaginationState, SortingState } from "@tanstack/react-table";

export type UserRow = {
  user_id: string;
  tel: string;
  first_name: string;
  last_name: string;
  email: string;
  credit: number;
  created_at: string;
  is_suspended: boolean;
};

const columns: ColumnDef<UserRow>[] = [
  {
    accessorKey: "user_id",
    header: ({ column }) => <DataTableColumnHeader column={column} title="รหัสระบบ" />,
    cell: ({ row }) => <span className="font-mono text-xs">{row.getValue("user_id")}</span>,
  },
  {
    id: "name",
    accessorFn: (row) => `${row.first_name} ${row.last_name}`.trim(),
    header: ({ column }) => <DataTableColumnHeader column={column} title="ชื่อ" />,
  },
  {
    accessorKey: "tel",
    header: ({ column }) => <DataTableColumnHeader column={column} title="เบอร์" />,
  },
  {
    accessorKey: "email",
    header: ({ column }) => <DataTableColumnHeader column={column} title="อีเมล" />,
    cell: ({ row }) => row.getValue("email") || "—",
  },
  {
    accessorKey: "credit",
    header: ({ column }) => <DataTableColumnHeader column={column} title="เครดิต" />,
    cell: ({ row }) => {
      const credit = Number(row.getValue("credit") ?? 0);
      if (credit < 0) {
        return <span className="font-medium text-rose-700">{formatBaht(credit)} (ค้างชำระ)</span>;
      }
      return formatBaht(credit);
    },
  },
  {
    accessorKey: "is_suspended",
    id: "status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="สถานะ" />,
    cell: ({ row }) =>
      row.original.is_suspended ? (
        <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">ระงับ</span>
      ) : (
        <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">ใช้งาน</span>
      ),
  },
  {
    accessorKey: "created_at",
    header: ({ column }) => <DataTableColumnHeader column={column} title="สมัครเมื่อ" />,
    cell: ({ row }) => formatDate(row.getValue("created_at")),
  },
  {
    id: "actions",
    enableSorting: false,
    header: () => null,
    cell: ({ row }) => (
      <Link className="text-primary hover:underline" href={`/users/${row.original.user_id}`}>
        ดูรายละเอียด
      </Link>
    ),
  },
];

type UsersDataTableProps = {
  data: UserRow[];
  total: number;
  loading?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  pagination: PaginationState;
  onPaginationChange: (updater: PaginationState | ((old: PaginationState) => PaginationState)) => void;
  sorting: SortingState;
  onSortingChange: (updater: SortingState | ((old: SortingState) => SortingState)) => void;
};

export function UsersDataTable(props: UsersDataTableProps) {
  return (
    <DataTable
      columns={columns}
      getRowId={(row) => row.user_id}
      {...props}
    />
  );
}
