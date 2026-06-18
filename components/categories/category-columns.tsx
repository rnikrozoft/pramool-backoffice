"use client";

import { ColumnDef } from "@tanstack/react-table";

import { type CategoryItem } from "@/app/lib/api";
import { Button } from "@/components/ui/button";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";

export function categoryColumns(
  onToggle: (item: CategoryItem) => void,
  onRemove: (item: CategoryItem) => void,
): ColumnDef<CategoryItem>[] {
  return [
    {
      accessorKey: "category_id",
      header: ({ column }) => <DataTableColumnHeader column={column} title="ID" />,
    },
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="ชื่อ" />,
      cell: ({ row }) => (
        <>
          {row.getValue("name")}
          {row.original.is_system ? (
            <span className="ml-2 rounded bg-slate-200 px-2 py-0.5 text-xs text-slate-700">ระบบ</span>
          ) : null}
        </>
      ),
    },
    {
      accessorKey: "sort_order",
      header: ({ column }) => <DataTableColumnHeader column={column} title="ลำดับ" />,
    },
    {
      accessorKey: "is_active",
      header: ({ column }) => <DataTableColumnHeader column={column} title="ใช้งาน" />,
      cell: ({ row }) => (row.original.is_active ? "เปิด" : "ปิด"),
    },
    {
      id: "actions",
      enableSorting: false,
      header: () => null,
      cell: ({ row }) => {
        const c = row.original;
        if (c.is_system) return null;
        return (
          <div className="space-x-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onToggle(c)}>
              {c.is_active ? "ปิด" : "เปิด"}
            </Button>
            <Button type="button" variant="outline" size="sm" className="text-red-600" onClick={() => onRemove(c)}>
              ลบ
            </Button>
          </div>
        );
      },
    },
  ];
}
