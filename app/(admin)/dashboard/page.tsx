"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  adminApi,
  formatBaht,
  formatMonthLabel,
  MODERATION_ACTION_LABELS,
  type DashboardStats,
  type ModerationMonthlyReport,
  type MoneyFlowMonthlyReport,
  type UserRegistrationStats,
} from "@/app/lib/api";

const THAI_MONTHS = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

const FULFILLMENT_COLORS = ["#059669", "#d97706", "#7c3aed"];
const PLATFORM_COLORS = ["#1d4ed8", "#94a3b8"];

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-2 text-2xl font-bold text-brand-900">{value}</div>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  href,
  hrefLabel,
  children,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  hrefLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-brand-900">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
        {href ? (
          <Link href={href} className="text-sm text-brand-600 hover:underline">
            {hrefLabel ?? "ดูรายละเอียด →"}
          </Link>
        ) : null}
      </div>
      <div className="min-h-[18rem] flex-1">{children}</div>
    </div>
  );
}

function monthChartRows<T extends { month: string }>(items: T[]) {
  return items.map((item) => {
    const monthIndex = Number(item.month.split("-")[1]) - 1;
    return { ...item, label: THAI_MONTHS[monthIndex] ?? item.month };
  });
}

export default function DashboardPage() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [regStats, setRegStats] = useState<UserRegistrationStats | null>(null);
  const [moneyReport, setMoneyReport] = useState<MoneyFlowMonthlyReport | null>(null);
  const [modReport, setModReport] = useState<ModerationMonthlyReport | null>(null);
  const [bizReport, setBizReport] = useState<Awaited<ReturnType<typeof adminApi.businessAnalytics>> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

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
    Promise.all([
      adminApi.dashboard(),
      adminApi.userRegistrationStats(year),
      adminApi.moneyFlowMonthlyReport(year),
      adminApi.moderationMonthlyReport(year),
      adminApi.businessAnalytics(year),
    ])
      .then(([dash, reg, money, mod, biz]) => {
        setStats(dash);
        setRegStats(reg);
        setMoneyReport(money);
        setModReport(mod);
        setBizReport(biz);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "โหลดไม่สำเร็จ"))
      .finally(() => setLoading(false));
  }, [year]);

  const fulfillmentPie = useMemo(() => {
    if (!stats) return [];
    return [
      { name: "ประมูลกำลังดำเนิน", value: stats.active_auction_count },
      { name: "ยังไม่ส่งของ", value: stats.pending_ship_count },
      { name: "รอผู้ซื้อกดรับ", value: stats.pending_confirm_count },
    ].filter((x) => x.value > 0);
  }, [stats]);

  const platformPie = useMemo(() => {
    if (!stats) return [];
    return [
      { name: "ยอดถอนได้", value: stats.platform_available_baht },
      { name: "ถอนแล้ว", value: stats.platform_withdrawn_baht },
    ].filter((x) => x.value > 0);
  }, [stats]);

  const regChart = useMemo(
    () => monthChartRows(regStats?.items ?? []),
    [regStats]
  );

  const moneyChart = useMemo(
    () =>
      monthChartRows(moneyReport?.items ?? []).map((item) => ({
        ...item,
        topup: item.topup_credited_baht,
        platformFee: item.platform_fee_baht,
      })),
    [moneyReport]
  );

  const modChart = useMemo(
    () =>
      monthChartRows(modReport?.items ?? []).map((item) => ({
        ...item,
        reportAccept: item.report_accept,
        adminRemove: item.admin_remove_auction,
        userSuspend: item.user_suspend,
      })),
    [modReport]
  );

  const bizChart = useMemo(
    () =>
      monthChartRows(bizReport?.items ?? []).map((item) => ({
        ...item,
        gmv: item.gmv_baht,
        closed: item.closed_auctions,
      })),
    [bizReport]
  );

  if (loading && !stats) {
    return <div className="text-slate-500">กำลังโหลด...</div>;
  }

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">ภาพรวมระบบ</h1>
          <p className="mt-1 text-sm text-slate-500">สรุปสถานะปัจจุบันและแนวโน้มรายเดือน ปี {year + 543}</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          ปี (กราฟ)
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
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="ผู้ใช้ทั้งหมด" value={String(stats.user_count)} />
        <StatCard label="ประมูลที่กำลังดำเนิน" value={String(stats.active_auction_count)} />
        <StatCard label="ยังไม่ส่งของ" value={String(stats.pending_ship_count)} />
        <StatCard label="รอผู้ซื้อกดรับ" value={String(stats.pending_confirm_count)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="รายได้แพลตฟอร์มสะสม" value={formatBaht(stats.platform_revenue_baht)} />
        <StatCard label="ถอนแล้ว" value={formatBaht(stats.platform_withdrawn_baht)} />
        <StatCard label="ยอดถอนได้" value={formatBaht(stats.platform_available_baht)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="งานค้างในระบบ" subtitle="ประมูลและการจัดส่งที่ต้องติดตาม">
          {fulfillmentPie.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              ไม่มีรายการค้างในขณะนี้
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={288}>
              <PieChart>
                <Pie
                  data={fulfillmentPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={96}
                  paddingAngle={2}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {fulfillmentPie.map((_, i) => (
                    <Cell key={i} fill={FULFILLMENT_COLORS[i % FULFILLMENT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [Number(value).toLocaleString("th-TH"), "รายการ"]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="รายได้แพลตฟอร์ม"
          subtitle="สัดส่วนยอดถอนได้ vs ถอนแล้ว"
          href="/platform"
          hrefLabel="จัดการรายได้ →"
        >
          {platformPie.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              ยังไม่มีข้อมูลรายได้
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={288}>
              <PieChart>
                <Pie
                  data={platformPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={96}
                  paddingAngle={2}
                  label={({ name, value }) => `${name}: ${Number(value).toLocaleString("th-TH")} ฿`}
                >
                  {platformPie.map((_, i) => (
                    <Cell key={i} fill={PLATFORM_COLORS[i % PLATFORM_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [formatBaht(Number(value)), ""]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="ผู้สมัครใหม่รายเดือน"
          subtitle={`รวม ${regStats?.total.toLocaleString("th-TH") ?? 0} คนทั้งปี`}
          href="/users?tab=stats"
          hrefLabel="สถิติผู้ใช้ →"
        >
          <ResponsiveContainer width="100%" height={288}>
            <BarChart data={regChart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
              <Tooltip
                formatter={(value) => [String(value), "ผู้สมัคร"]}
                labelFormatter={(_, payload) => {
                  const month = payload?.[0]?.payload?.month as string | undefined;
                  return month ? formatMonthLabel(month) : "";
                }}
              />
              <Bar dataKey="count" name="ผู้สมัคร" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="การเงินรายเดือน"
          subtitle="เติมเงิน vs รายได้แพลตฟอร์ม"
          href="/money-flow/report"
          hrefLabel="รายงานการเงิน →"
        >
          <ResponsiveContainer width="100%" height={288}>
            <BarChart data={moneyChart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 12, fill: "#64748b" }} tickFormatter={(v) => `${v}`} />
              <Tooltip formatter={(value) => [`${Number(value).toLocaleString("th-TH")} ฿`, ""]} />
              <Legend />
              <Bar dataKey="topup" name="เติมเงิน" fill="#059669" radius={[4, 4, 0, 0]} />
              <Bar dataKey="platformFee" name="รายได้แพลตฟอร์ม" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="GMV และประมูลปิด" subtitle="ยอดขายและจำนวนปิดประมูลรายเดือน">
        <ResponsiveContainer width="100%" height={288}>
          <BarChart data={bizChart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} />
            <YAxis yAxisId="left" tick={{ fontSize: 12, fill: "#64748b" }} />
            <YAxis yAxisId="right" orientation="right" allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
            <Tooltip formatter={(value, name) => [name === "gmv" ? formatBaht(Number(value)) : String(value), name === "gmv" ? "GMV" : "ปิดประมูล"]} />
            <Legend />
            <Bar yAxisId="left" dataKey="gmv" name="GMV" fill="#059669" radius={[4, 4, 0, 0]} />
            <Bar yAxisId="right" dataKey="closed" name="ปิดประมูล" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="การกลั่นกรองรายเดือน"
        subtitle={`รวม ${modReport?.totals.total.toLocaleString("th-TH") ?? 0} ครั้งทั้งปี`}
        href="/moderation-log/report"
        hrefLabel="รายงานกลั่นกรอง →"
      >
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={modChart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
            <Tooltip formatter={(value) => [`${Number(value).toLocaleString("th-TH")} ครั้ง`, ""]} />
            <Legend />
            <Bar dataKey="reportAccept" name={MODERATION_ACTION_LABELS.report_accept} fill="#dc2626" stackId="a" />
            <Bar dataKey="adminRemove" name={MODERATION_ACTION_LABELS.admin_remove_auction} fill="#7c3aed" stackId="a" />
            <Bar dataKey="userSuspend" name={MODERATION_ACTION_LABELS.user_suspend} fill="#0ea5e9" stackId="a" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
