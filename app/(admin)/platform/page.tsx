"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminApi, formatBaht } from "@/app/lib/api";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";

export default function PlatformPage() {
  const [rev, setRev] = useState<Awaited<ReturnType<typeof adminApi.platformRevenue>> | null>(null);
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState("");

  function reload() {
    adminApi.platformRevenue().then(setRev).catch(() => setRev(null));
  }

  useEffect(() => {
    reload();
  }, []);

  async function onWithdraw(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    const n = Number(amount);
    if (!Number.isFinite(n) || n < 1) {
      setMsg("กรุณาระบุจำนวนเงินที่ถูกต้อง");
      return;
    }
    try {
      const res = await adminApi.platformWithdraw(n);
      setRev({
        total_platform_share_baht: res.total_platform_share_baht,
        completed_payout_auctions: rev?.completed_payout_auctions ?? 0,
        total_withdrawn_baht: res.total_withdrawn_baht,
        available_balance_baht: res.available_balance_baht,
      });
      setMsg(`ถอนสำเร็จ — คงเหลือ ${res.available_balance_baht.toLocaleString("th-TH")} บาท`);
      setAmount("");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "ถอนไม่สำเร็จ");
    }
  }

  return (
    <div className="space-y-6">
      <AdminZoneHeader
        title="รายได้แพลตฟอร์ม"
        description="ดูยอดรายได้สะสมและถอนเงินไป Omise"
      />
      {rev ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card"><div className="text-sm text-slate-500">คงเหลือถอนได้</div><div className="mt-2 text-xl font-bold">{formatBaht(rev.available_balance_baht)}</div></div>
          <div className="card"><div className="text-sm text-slate-500">ถอนแล้ว</div><div className="mt-2 text-xl font-bold">{formatBaht(rev.total_withdrawn_baht)}</div></div>
          <div className="card"><div className="text-sm text-slate-500">รายได้รวมสะสม</div><div className="mt-2 text-xl font-bold">{formatBaht(rev.total_platform_share_baht)}</div></div>
        </div>
      ) : (
        <div className="text-slate-500">กำลังโหลด...</div>
      )}
      <form onSubmit={onWithdraw} className="card max-w-md space-y-3">
        <h2 className="font-semibold">ถอนเงินไป Omise</h2>
        <p className="text-sm text-slate-500">ตั้งค่า OMISE_SECRET_KEY และ PLATFORM_OMISE_RECIPIENT_ID ที่ wallet-service</p>
        <input className="input" type="number" min={1} placeholder="จำนวน (บาท)" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <button className="btn-primary">ถอนเงิน</button>
        {msg ? <p className="text-sm text-slate-600">{msg}</p> : null}
      </form>
    </div>
  );
}
