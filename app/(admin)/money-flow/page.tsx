"use client";

import { useEffect, useState } from "react";

import { adminApi, exportCsvUrl, formatBaht, formatDate, type MoneyFlowSummary } from "@/app/lib/api";
import { MONEY_FLOW_FILTERS, type MoneyFlowFilter } from "@/app/lib/money-flow";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { moneyFlowColumns, moneyFlowRowKey } from "@/components/money-flow/money-flow-columns";
import { DataTable } from "@/components/data-table/data-table";

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-2 text-xl font-bold text-brand-900">{value}</div>
    </div>
  );
}

export default function MoneyFlowPage() {
  const table = useServerTable();
  const dt = useDataTableBridge(table);
  const [filter, setFilter] = useState<MoneyFlowFilter>("all");
  const [summary, setSummary] = useState<MoneyFlowSummary | null>(null);
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.moneyFlow>> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.moneyFlowSummary().then(setSummary).catch(() => setSummary(null));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    adminApi
      .moneyFlow(table.query, filter, table.limit, table.offset, table.sortKey, table.sortOrder)
      .then(setData)
      .catch((e) => {
        setData(null);
        setError(e instanceof Error ? e.message : "โหลดไม่สำเร็จ");
      })
      .finally(() => setLoading(false));
  }, [table.query, filter, table.offset, table.limit, table.sortKey, table.sortOrder]);

  function onFilterChange(next: MoneyFlowFilter) {
    setFilter(next);
    table.setOffset(0);
  }

  return (
    <div className="space-y-6">
      <AdminZoneHeader
        title="เส้นทางเงินในระบบ"
        description="ติดตามเงินเข้า-ออก: เติมเครดิต, ประมูล, ถอนเงิน และรายได้แพลตฟอร์ม"
        actions={
          <a href={exportCsvUrl("/admin/money-flow/export.csv")} className="btn-secondary text-sm">
            Export CSV
          </a>
        }
      />

      {summary ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard label="เครดิตผู้ใช้คงเหลือรวม" value={formatBaht(summary.total_user_credit_baht)} />
          <StatCard label="เติมเงินสำเร็จสะสม" value={formatBaht(summary.total_topup_credited_baht)} />
          <StatCard label="ถอนเครดิตสำเร็จสะสม" value={formatBaht(summary.total_withdraw_completed_baht)} />
          <StatCard label="เงินมัดจำ/ Escrow คงค้าง" value={formatBaht(summary.escrow_held_baht)} />
          <StatCard label="รายได้แพลตฟอร์มสะสม" value={formatBaht(summary.platform_revenue_baht)} />
          <StatCard label="ถอนรายได้แพลตฟอร์มแล้ว" value={formatBaht(summary.platform_withdrawn_baht)} />
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {MONEY_FLOW_FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`rounded-lg px-3 py-1.5 text-sm ${
              filter === item.key
                ? "bg-brand-600 text-white"
                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
            onClick={() => onFilterChange(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error ? <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

      <DataTable
        columns={moneyFlowColumns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        loading={loading}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา User ID / Auction ID / Charge ID"
        emptyMessage={error ? "โหลดไม่สำเร็จ" : "ไม่พบรายการ"}
        getRowId={moneyFlowRowKey}
        {...dt}
      />
    </div>
  );
}
