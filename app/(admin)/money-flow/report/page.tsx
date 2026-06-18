"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  adminApi,
  formatBaht,
  formatMonthLabel,
  type MoneyFlowMonthlyReport,
  type MoneyFlowMonthlyReportItem,
} from "@/app/lib/api";
import { useClientTable } from "@/app/lib/use-client-table";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { DataTable } from "@/components/data-table/data-table";
import { moneyFlowReportColumns } from "@/components/money-flow/money-flow-report-columns";

const THAI_MONTHS = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-2 text-xl font-bold text-brand-900">{value}</div>
    </div>
  );
}

function fmtCount(n: number) {
  return n.toLocaleString("th-TH");
}

function ReportTableFooter({ totals }: { totals: MoneyFlowMonthlyReport["totals"] }) {
  const cell = "border-t bg-muted/50 px-4 py-3 font-semibold";
  const sub = "text-xs font-normal text-muted-foreground";
  return (
    <tr>
      <td className={cell}>รวมทั้งปี</td>
      <td className={cell}>
        <div>{formatBaht(totals.topup_credited_baht)}</div>
        <div className={sub}>{fmtCount(totals.topup_count)} ครั้ง</div>
      </td>
      <td className={cell}>
        <div>{formatBaht(totals.withdraw_completed_baht)}</div>
        <div className={sub}>{fmtCount(totals.withdraw_count)} ครั้ง</div>
      </td>
      <td className={cell}>{formatBaht(totals.topup_fee_baht)}</td>
      <td className={cell}>
        <div>{formatBaht(totals.platform_fee_baht)}</div>
        <div className={sub}>{fmtCount(totals.platform_fee_count)} ครั้ง</div>
      </td>
      <td className={cell}>{formatBaht(totals.platform_withdraw_baht)}</td>
      <td className={cell}>{formatBaht(totals.seller_payout_baht)}</td>
      <td className={cell}>{fmtCount(totals.auction_tx_count)}</td>
    </tr>
  );
}

export default function MoneyFlowReportPage() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [report, setReport] = useState<MoneyFlowMonthlyReport | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const match = useCallback((item: MoneyFlowMonthlyReportItem, q: string) => {
    const label = formatMonthLabel(item.month).toLowerCase();
    return label.includes(q) || item.month.includes(q);
  }, []);
  const value = useCallback((item: MoneyFlowMonthlyReportItem, key: string) => {
    switch (key) {
      case "month":
        return item.month;
      case "topup":
        return item.topup_credited_baht;
      case "withdraw":
        return item.withdraw_completed_baht;
      case "topup_fee":
        return item.topup_fee_baht;
      case "platform_fee":
        return item.platform_fee_baht;
      case "platform_withdraw":
        return item.platform_withdraw_baht;
      case "seller_payout":
        return item.seller_payout_baht;
      case "auction_tx":
        return item.auction_tx_count;
      default:
        return "";
    }
  }, []);
  const table = useClientTable(report?.items ?? [], match, value);
  const dt = useDataTableBridge(table);

  const yearOptions = useMemo(() => {
    const years: number[] = [];
    for (let y = currentYear; y >= currentYear - 5; y--) {
      years.push(y);
    }
    return years;
  }, [currentYear]);

  useEffect(() => {
    setLoading(true);
    setError("");
    table.setOffset(0);
    adminApi
      .moneyFlowMonthlyReport(year)
      .then(setReport)
      .catch((e) => setError(e instanceof Error ? e.message : "โหลดไม่สำเร็จ"))
      .finally(() => setLoading(false));
  }, [year]);

  const chartData = useMemo(() => {
    if (!report) return [];
    return report.items.map((item) => {
      const monthIndex = Number(item.month.split("-")[1]) - 1;
      return {
        label: THAI_MONTHS[monthIndex] ?? item.month,
        topup: item.topup_credited_baht,
        withdraw: item.withdraw_completed_baht,
        platformFee: item.platform_fee_baht,
        sellerPayout: item.seller_payout_baht,
      };
    });
  }, [report]);

  if (loading && !report) {
    return <div className="text-slate-500">กำลังโหลด...</div>;
  }

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }

  if (!report) return null;

  const t = report.totals;

  return (
    <div className="space-y-6">
      <AdminZoneHeader
        title="รายงานการเงินรายเดือน"
        description="สรุปเงินเข้า-ออกในระบบแยกตามเดือน (ตามเวลาไทย)"
        actions={
          <label className="flex items-center gap-2 text-sm text-slate-600">
            ปี
            <select
              className="input w-auto min-w-[7rem]"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y + 543}
                </option>
              ))}
            </select>
          </label>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={`เติมเงินทั้งปี ${year + 543}`} value={formatBaht(t.topup_credited_baht)} />
        <StatCard label="ถอนเครดิตทั้งปี" value={formatBaht(t.withdraw_completed_baht)} />
        <StatCard label="รายได้แพลตฟอร์มทั้งปี" value={formatBaht(t.platform_fee_baht)} />
        <StatCard label="จ่ายผู้ขายทั้งปี" value={formatBaht(t.seller_payout_baht)} />
      </div>

      <div className="card">
        <h2 className="mb-4 text-lg font-semibold text-brand-900">
          กราฟเปรียบเทียบรายเดือน ปี {year + 543}
        </h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 12, fill: "#64748b" }} tickFormatter={(v) => `${v}`} />
              <Tooltip formatter={(value) => [`${Number(value).toLocaleString("th-TH")} ฿`, ""]} />
              <Legend />
              <Bar dataKey="topup" name="เติมเงิน" fill="#059669" radius={[4, 4, 0, 0]} />
              <Bar dataKey="withdraw" name="ถอนเครดิต" fill="#dc2626" radius={[4, 4, 0, 0]} />
              <Bar dataKey="platformFee" name="รายได้แพลตฟอร์ม" fill="#7c3aed" radius={[4, 4, 0, 0]} />
              <Bar dataKey="sellerPayout" name="จ่ายผู้ขาย" fill="#d97706" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <DataTable
        columns={moneyFlowReportColumns}
        data={table.pageItems}
        total={table.total}
        loading={loading}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา เดือน"
        getRowId={(row) => row.month}
        footer={<ReportTableFooter totals={t} />}
        {...dt}
      />
    </div>
  );
}
