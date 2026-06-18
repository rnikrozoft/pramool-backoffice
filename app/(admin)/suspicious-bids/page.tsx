"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi, formatDate } from "@/app/lib/api";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";

export default function SuspiciousBidsPage() {
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.suspiciousBids>> | null>(null);

  useEffect(() => {
    adminApi.suspiciousBids(50, 0).then(setData).catch(() => setData(null));
  }, []);

  return (
    <div className="space-y-4">
      <AdminZoneHeader title="บิดผิดปกติ" description="ผู้ขายบิดตัวเอง หรือบิดถี่ผิดปกติ" />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500">
              <th className="py-2">ประมูล</th>
              <th>ผู้บิด</th>
              <th>ครั้ง</th>
              <th>เหตุผล</th>
              <th>ล่าสุด</th>
            </tr>
          </thead>
          <tbody>
            {(data?.items ?? []).map((r) => (
              <tr key={`${r.auction_id}-${r.bidder_id}`} className="border-t border-slate-100">
                <td className="py-2">
                  <Link href={`/auctions/${r.auction_id}`} className="text-brand-600 hover:underline">{r.auction_title}</Link>
                </td>
                <td><Link href={`/users/${r.bidder_id}`} className="text-brand-600">{r.bidder_name}</Link></td>
                <td>{r.bid_count}</td>
                <td>{r.flag_reason}</td>
                <td>{formatDate(r.last_bid_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.items?.length ? <div className="py-8 text-center text-slate-500">ไม่พบรายการ</div> : null}
      </div>
    </div>
  );
}
