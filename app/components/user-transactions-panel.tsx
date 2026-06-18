"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { adminApi } from "@/app/lib/api";
import { type MoneyFlowFilter } from "@/app/lib/money-flow";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import { moneyFlowRowKey, userTransactionColumns } from "@/components/money-flow/money-flow-columns";
import { DataTable } from "@/components/data-table/data-table";

const USER_FILTERS: { key: MoneyFlowFilter; label: string }[] = [
  { key: "all", label: "ทั้งหมด" },
  { key: "topup", label: "เติมเงิน" },
  { key: "auction", label: "ประมูล" },
  { key: "withdraw", label: "ถอนเครดิต" },
];

export default function UserTransactionsPanel({ userId }: { userId: string }) {
  const table = useServerTable();
  const dt = useDataTableBridge(table);
  const [filter, setFilter] = useState<MoneyFlowFilter>("all");
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.userTransactions>> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError("");
    adminApi
      .userTransactions(userId, table.query, filter, table.limit, table.offset, table.sortKey, table.sortOrder)
      .then(setData)
      .catch((e) => {
        setData(null);
        setError(e instanceof Error ? e.message : "โหลดไม่สำเร็จ");
      })
      .finally(() => setLoading(false));
  }, [userId, table.query, filter, table.offset, table.limit, table.sortKey, table.sortOrder]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">ประวัติธุรกรรม / เครดิต</h2>
          <p className="mt-1 text-sm text-slate-500">เติมเงิน, ประมูล, ถอนเครดิต ของผู้ใช้คนนี้</p>
        </div>
        <Link href={`/money-flow?q=${encodeURIComponent(userId)}`} className="text-sm text-brand-600 hover:underline">
          ดูในเส้นทางเงิน →
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {USER_FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`rounded-lg px-3 py-1.5 text-sm ${
              filter === item.key
                ? "bg-brand-600 text-white"
                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
            onClick={() => {
              setFilter(item.key);
              table.setOffset(0);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error ? <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

      <DataTable
        columns={userTransactionColumns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        loading={loading}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา Auction ID / Charge ID"
        getRowId={moneyFlowRowKey}
        {...dt}
      />
    </section>
  );
}
