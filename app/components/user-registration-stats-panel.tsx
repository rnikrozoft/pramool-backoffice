"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { adminApi, formatMonthLabel, type UserRegistrationStats } from "@/app/lib/api";
import { useClientTable } from "@/app/lib/use-client-table";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { ColumnDef } from "@tanstack/react-table";

const THAI_MONTHS = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-2 text-2xl font-bold text-brand-900">{value}</div>
    </div>
  );
}

export default function UserRegistrationStatsPanel() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [stats, setStats] = useState<UserRegistrationStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const match = useCallback(
    (item: UserRegistrationStats["items"][number], q: string) => {
      const label = formatMonthLabel(item.month).toLowerCase();
      return label.includes(q) || item.month.includes(q);
    },
    []
  );
  const value = useCallback((item: UserRegistrationStats["items"][number], key: string) => {
    if (key === "month") return item.month;
    if (key === "count") return item.count;
    return "";
  }, []);
  const table = useClientTable(stats?.items ?? [], match, value);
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
      .userRegistrationStats(year)
      .then((data) => {
        setStats(data);
        setSelectedMonth((prev) => {
          if (prev && data.items.some((item) => item.month === prev)) {
            return prev;
          }
          const now = new Date();
          if (data.year === now.getFullYear()) {
            return `${data.year}-${String(now.getMonth() + 1).padStart(2, "0")}`;
          }
          return data.items[0]?.month ?? "";
        });
      })
      .catch((e) => setError(e instanceof Error ? e.message : "โหลดไม่สำเร็จ"))
      .finally(() => setLoading(false));
  }, [year]);

  const chartData = useMemo(() => {
    if (!stats) return [];
    return stats.items.map((item) => {
      const monthIndex = Number(item.month.split("-")[1]) - 1;
      return {
        month: item.month,
        label: THAI_MONTHS[monthIndex] ?? item.month,
        count: item.count,
      };
    });
  }, [stats]);

  const selectedItem = stats?.items.find((item) => item.month === selectedMonth);
  const maxCount = stats ? Math.max(...stats.items.map((item) => item.count), 1) : 1;

  const regColumns = useMemo((): ColumnDef<UserRegistrationStats["items"][number]>[] => {
    if (!stats) return [];
    return [
      {
        accessorKey: "month",
        header: ({ column }) => <DataTableColumnHeader column={column} title="เดือน" />,
        cell: ({ row }) => {
          const isSelected = row.original.month === selectedMonth;
          return (
            <span className={isSelected ? "font-medium text-brand-900" : undefined}>
              {formatMonthLabel(row.original.month)}
            </span>
          );
        },
      },
      {
        accessorKey: "count",
        header: ({ column }) => <DataTableColumnHeader column={column} title="จำนวนสมัคร" />,
        cell: ({ row }) => row.original.count.toLocaleString("th-TH"),
      },
      {
        id: "share",
        enableSorting: false,
        header: () => "สัดส่วน",
        cell: ({ row }) => {
          const pct = stats.total > 0 ? (row.original.count / stats.total) * 100 : 0;
          return (
            <div className="flex items-center gap-2">
              <div className="h-2 max-w-[8rem] flex-1 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-600"
                  style={{ width: `${(row.original.count / maxCount) * 100}%` }}
                />
              </div>
              <span className="text-slate-500">{pct.toFixed(1)}%</span>
            </div>
          );
        },
      },
    ];
  }, [stats, selectedMonth, maxCount]);

  if (loading && !stats) {
    return <div className="text-slate-500">กำลังโหลด...</div>;
  }

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="text-sm text-slate-500">
          จำนวนผู้ใช้ที่สมัครสมาชิกใหม่ในแต่ละเดือน (ตามเวลาไทย)
        </p>
        <div className="flex flex-wrap items-center gap-3">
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
          <label className="flex items-center gap-2 text-sm text-slate-600">
            เดือน
            <select
              className="input w-auto min-w-[10rem]"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              {stats.items.map((item) => (
                <option key={item.month} value={item.month}>
                  {formatMonthLabel(item.month)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={`สมัครใน ${selectedItem ? formatMonthLabel(selectedItem.month) : "—"}`}
          value={String(selectedItem?.count ?? 0)}
        />
        <StatCard label={`รวมทั้งปี ${stats.year + 543}`} value={String(stats.total)} />
        <StatCard label="เฉลี่ยต่อเดือน" value={(stats.total / 12).toFixed(1)} />
      </div>

      <div className="card">
        <h2 className="mb-4 text-lg font-semibold text-brand-900">
          กราฟการสมัครรายเดือน ปี {stats.year + 543}
        </h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
              <Tooltip
                formatter={(value) => [String(value), "จำนวนสมัคร"]}
                labelFormatter={(_, payload) => {
                  const month = payload?.[0]?.payload?.month as string | undefined;
                  return month ? formatMonthLabel(month) : "";
                }}
              />
              <Bar
                dataKey="count"
                fill="#1d4ed8"
                radius={[6, 6, 0, 0]}
                onClick={(_data, index) => {
                  const item = chartData[index];
                  if (item) setSelectedMonth(item.month);
                }}
                cursor="pointer"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-slate-500">คลิกที่แท่งกราฟเพื่อเลือกเดือน</p>
      </div>

      <DataTable
        columns={regColumns}
        data={table.pageItems}
        total={table.total}
        loading={loading}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา เดือน"
        getRowId={(row) => row.month}
        onRowClick={(row) => setSelectedMonth(row.month)}
        rowClassName={(row) => (row.month === selectedMonth ? "bg-brand-50" : undefined)}
        footer={
          <tr>
            <td className="border-t bg-muted/50 px-4 py-3 font-semibold">รวม</td>
            <td className="border-t bg-muted/50 px-4 py-3 font-semibold">
              {stats.total.toLocaleString("th-TH")}
            </td>
            <td className="border-t bg-muted/50 px-4 py-3 font-semibold">100%</td>
          </tr>
        }
        {...dt}
      />
    </div>
  );
}
