"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi, formatDate, type InboxResponse } from "@/app/lib/api";

const KIND_LABELS: Record<string, string> = {
  report: "ร้องเรียน",
  appeal: "อุทธรณ์",
  pending_ship: "ยังไม่ส่งของ",
  pending_confirm: "รอยืนยันรับ",
  stuck_withdrawal: "ถอนเงินค้าง",
};

export default function InboxPage() {
  const [data, setData] = useState<InboxResponse | null>(null);

  useEffect(() => {
    adminApi.inbox(30).then(setData).catch(() => setData(null));
  }, []);

  const s = data?.summary;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-900">คิวงานแอดมิน</h1>
        <p className="mt-1 text-sm text-slate-500">รวมงานที่ต้องดำเนินการ</p>
      </div>

      {s ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "ร้องเรียนค้าง", value: s.pending_reports, href: "/reports" },
            { label: "อุทธรณ์ค้าง", value: s.pending_appeals, href: "/appeals" },
            { label: "ยังไม่ส่งของ", value: s.pending_ship, href: "/pending-ship" },
            { label: "รอผู้ซื้อกดรับ", value: s.pending_confirm, href: "/pending-confirm" },
            { label: "ถอนเงินค้าง", value: s.stuck_withdrawals, href: "/user-withdrawals?status=processing" },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="card hover:border-brand-300">
              <div className="text-sm text-slate-500">{c.label}</div>
              <div className="mt-1 text-2xl font-bold text-brand-900">{c.value}</div>
            </Link>
          ))}
        </div>
      ) : null}

      <section className="card">
        <h2 className="mb-4 font-semibold">รายการล่าสุด</h2>
        <div className="divide-y divide-slate-100">
          {(data?.items ?? []).map((item) => (
            <Link key={`${item.kind}-${item.id}`} href={item.link_path} className="flex items-start justify-between gap-4 py-3 hover:bg-slate-50">
              <div>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">{KIND_LABELS[item.kind] ?? item.kind}</span>
                <div className="mt-1 font-medium">{item.title}</div>
                <div className="text-sm text-slate-500">{item.subtitle}</div>
              </div>
              <div className="shrink-0 text-xs text-slate-400">{formatDate(item.occurred_at)}</div>
            </Link>
          ))}
          {!data?.items?.length ? <div className="py-8 text-center text-slate-500">ไม่มีงานค้าง</div> : null}
        </div>
      </section>
    </div>
  );
}
