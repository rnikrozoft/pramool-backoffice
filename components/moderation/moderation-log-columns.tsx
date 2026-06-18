"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";

import {
  formatDate,
  MODERATION_ACTION_LABELS,
  productPageUrl,
  type ModerationActionItem,
} from "@/app/lib/api";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";

function actionLabel(type: string) {
  return MODERATION_ACTION_LABELS[type] ?? type;
}

export const moderationLogColumns: ColumnDef<ModerationActionItem>[] = [
  {
    accessorKey: "created_at",
    header: ({ column }) => <DataTableColumnHeader column={column} title="วันที่" />,
    cell: ({ row }) => formatDate(row.original.created_at),
  },
  {
    accessorKey: "action_type",
    header: ({ column }) => <DataTableColumnHeader column={column} title="ประเภท" />,
    cell: ({ row }) => (
      <span className="whitespace-nowrap rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
        {actionLabel(row.original.action_type)}
      </span>
    ),
  },
  {
    accessorKey: "summary",
    header: "รายละเอียด",
    cell: ({ row }) => (
      <div>
        <div className="font-medium text-slate-800">{row.original.summary}</div>
        {row.original.admin_note ? (
          <div className="mt-1 text-xs text-slate-500">หมายเหตุ: {row.original.admin_note}</div>
        ) : null}
      </div>
    ),
  },
  {
    id: "target",
    header: "เป้าหมาย",
    cell: ({ row }) => {
      const { target_type, target_id } = row.original;
      if (target_type === "user") {
        return (
          <Link href={`/users/${target_id}`} className="font-mono text-sm text-brand-700 hover:underline">
            {target_id}
          </Link>
        );
      }
      if (target_type === "auction") {
        return (
          <a
            href={productPageUrl(target_id)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-sm text-brand-700 hover:underline"
          >
            {target_id}
          </a>
        );
      }
      return <span className="font-mono text-sm text-slate-600">{target_id}</span>;
    },
  },
  {
    accessorKey: "admin_name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="แอดมิน" />,
    cell: ({ row }) => row.original.admin_name || `ID ${row.original.admin_id}`,
  },
];
