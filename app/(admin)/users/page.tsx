"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { adminApi } from "@/app/lib/api";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { useServerTable } from "@/app/lib/use-server-table";
import UserRegistrationStatsPanel from "@/app/components/user-registration-stats-panel";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { UsersDataTable } from "@/components/users/users-data-table";

type UsersTab = "list" | "stats";

const TABS: { key: UsersTab; label: string }[] = [
  { key: "list", label: "รายชื่อผู้ใช้" },
  { key: "stats", label: "สถิติการสมัคร" },
];

function tabClass(active: boolean) {
  return active
    ? "rounded-lg bg-brand-600 px-3 py-1.5 text-sm text-white"
    : "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50";
}

export default function UsersPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab: UsersTab = searchParams.get("tab") === "stats" ? "stats" : "list";
  const creditDebtOnly = searchParams.get("credit_debt") === "1";
  const table = useServerTable();
  const dt = useDataTableBridge(table);
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.users>> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tab !== "list") return;
    setLoading(true);
    setError("");
    adminApi
      .users(table.query, table.limit, table.offset, table.sortKey, table.sortOrder, creditDebtOnly)
      .then(setData)
      .catch((e) => {
        setData(null);
        setError(e instanceof Error ? e.message : "โหลดไม่สำเร็จ");
      })
      .finally(() => setLoading(false));
  }, [tab, table.query, table.offset, table.limit, table.sortKey, table.sortOrder, creditDebtOnly]);

  function setCreditDebtFilter(next: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (next) {
      params.set("credit_debt", "1");
    } else {
      params.delete("credit_debt");
    }
    table.setOffset(0);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  function setTab(next: UsersTab) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "stats") {
      params.set("tab", "stats");
    } else {
      params.delete("tab");
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <div className="space-y-4">
      <AdminZoneHeader
        title="ผู้ใช้ในระบบ"
        description="ค้นหา ดูรายละเอียด และระงับ/ปลดระงับบัญชีผู้ใช้"
        actions={
          <>
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={tabClass(tab === item.key)}
                onClick={() => setTab(item.key)}
              >
                {item.label}
              </button>
            ))}
          </>
        }
      />

      {tab === "list" ? (
        <>
          {error ? <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={tabClass(!creditDebtOnly)}
              onClick={() => setCreditDebtFilter(false)}
            >
              ผู้ใช้ทั้งหมด
            </button>
            <button
              type="button"
              className={tabClass(creditDebtOnly)}
              onClick={() => setCreditDebtFilter(true)}
            >
              เครดิตติดลบ
            </button>
          </div>
          <UsersDataTable
            data={data?.items ?? []}
            total={data?.total ?? 0}
            loading={loading}
            search={table.q}
            onSearchChange={table.setQ}
            searchPlaceholder="ค้นหา ชื่อ / เบอร์ / อีเมล / user id"
            {...dt}
          />
        </>
      ) : (
        <UserRegistrationStatsPanel />
      )}
    </div>
  );
}
