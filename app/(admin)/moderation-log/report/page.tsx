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
  formatMonthLabel,
  MODERATION_ACTION_LABELS,
  type ModerationMonthlyReport,
  type ModerationMonthlyReportItem,
} from "@/app/lib/api";
import { useClientTable } from "@/app/lib/use-client-table";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { DataTable } from "@/components/data-table/data-table";
import { moderationReportColumns } from "@/components/moderation/moderation-report-columns";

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

function ReportTableFooter({ totals }: { totals: ModerationMonthlyReport["totals"] }) {
  const cell = "border-t bg-muted/50 px-4 py-3 font-semibold";
  return (
    <tr>
      <td className={cell}>รวมทั้งปี</td>
      <td className={cell}>{fmtCount(totals.report_accept)}</td>
      <td className={cell}>{fmtCount(totals.report_reject)}</td>
      <td className={cell}>{fmtCount(totals.admin_remove_auction)}</td>
      <td className={cell}>{fmtCount(totals.appeal_accept)}</td>
      <td className={cell}>{fmtCount(totals.appeal_reject)}</td>
      <td className={cell}>{fmtCount(totals.user_suspend)}</td>
      <td className={cell}>{fmtCount(totals.user_unsuspend)}</td>
      <td className={cell}>{fmtCount(totals.total)}</td>
    </tr>
  );
}

export default function ModerationReportPage() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [report, setReport] = useState<ModerationMonthlyReport | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const match = useCallback((item: ModerationMonthlyReportItem, q: string) => {
    const label = formatMonthLabel(item.month).toLowerCase();
    return label.includes(q) || item.month.includes(q);
  }, []);
  const value = useCallback((item: ModerationMonthlyReportItem, key: string) => {
    switch (key) {
      case "month":
        return item.month;
      case "total":
        return item.total;
      default:
        return (item as Record<string, number | string>)[key] ?? "";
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
      .moderationMonthlyReport(year)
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
        reportAccept: item.report_accept,
        reportReject: item.report_reject,
        adminRemove: item.admin_remove_auction,
        appealAccept: item.appeal_accept,
        appealReject: item.appeal_reject,
        userSuspend: item.user_suspend,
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
        title="รายงานการกลั่นกรองรายเดือน"
        description="สรุปจำนวนการดำเนินการของแอดมิน แยกตามประเภท (ตามเวลาไทย)"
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
        <StatCard label={`รับร้องเรียน ปี ${year + 543}`} value={fmtCount(t.report_accept)} />
        <StatCard label="ลบรายการ (แอดมิน)" value={fmtCount(t.admin_remove_auction)} />
        <StatCard label="ระงับบัญชี" value={fmtCount(t.user_suspend)} />
        <StatCard label="รวมทั้งปี" value={fmtCount(t.total)} />
      </div>

      <div className="card">
        <h2 className="mb-4 text-lg font-semibold text-brand-900">
          กราฟการกลั่นกรองรายเดือน ปี {year + 543}
        </h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 12, fill: "#64748b" }} allowDecimals={false} />
              <Tooltip formatter={(value) => [`${Number(value).toLocaleString("th-TH")} ครั้ง`, ""]} />
              <Legend />
              <Bar dataKey="reportAccept" name={MODERATION_ACTION_LABELS.report_accept} fill="#dc2626" stackId="a" />
              <Bar dataKey="reportReject" name={MODERATION_ACTION_LABELS.report_reject} fill="#f97316" stackId="a" />
              <Bar dataKey="adminRemove" name={MODERATION_ACTION_LABELS.admin_remove_auction} fill="#7c3aed" stackId="a" />
              <Bar dataKey="appealAccept" name={MODERATION_ACTION_LABELS.appeal_accept} fill="#059669" stackId="a" />
              <Bar dataKey="appealReject" name={MODERATION_ACTION_LABELS.appeal_reject} fill="#84cc16" stackId="a" />
              <Bar dataKey="userSuspend" name={MODERATION_ACTION_LABELS.user_suspend} fill="#0ea5e9" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <DataTable
        columns={moderationReportColumns}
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
