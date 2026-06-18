"use client";

import { FormEvent, useState } from "react";
import { adminApi } from "@/app/lib/api";

export default function UserRestrictionsPanel({ userId, onDone }: { userId: string; onDone: () => void }) {
  const [banDays, setBanDays] = useState(30);
  const [banReason, setBanReason] = useState("");
  const [repDelta, setRepDelta] = useState(0);
  const [repNote, setRepNote] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setMsg("");
    try {
      await fn();
      setMsg("บันทึกแล้ว");
      onDone();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "ไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card max-w-xl space-y-4">
      <h2 className="font-semibold">จัดการ restriction</h2>
      <form
        className="space-y-2"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void run(() => adminApi.applyPostingBan(userId, banDays, banReason));
        }}
      >
        <label className="block text-sm">ห้ามโพส (วัน)
          <input type="number" className="input mt-1 w-full" value={banDays} onChange={(e) => setBanDays(Number(e.target.value))} />
        </label>
        <textarea className="input min-h-[60px] w-full text-sm" placeholder="เหตุผล" value={banReason} onChange={(e) => setBanReason(e.target.value)} required />
        <button type="submit" className="btn-primary text-sm" disabled={busy}>ห้ามโพส</button>
      </form>
      <button type="button" className="btn-secondary text-sm" disabled={busy} onClick={() => run(() => adminApi.clearPostingBan(userId, "ปลดห้ามโพส"))}>
        ปลดห้ามโพส
      </button>
      <form
        className="space-y-2 border-t border-slate-100 pt-4"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void run(() => adminApi.adjustReputation(userId, repDelta, repNote));
        }}
      >
        <label className="text-sm">ปรับคะแนน (Δ)
          <input type="number" className="input mt-1 w-full" value={repDelta} onChange={(e) => setRepDelta(Number(e.target.value))} />
        </label>
        <input className="input w-full text-sm" placeholder="หมายเหตุ" value={repNote} onChange={(e) => setRepNote(e.target.value)} required />
        <button type="submit" className="btn-secondary text-sm" disabled={busy}>ปรับคะแนน</button>
      </form>
      {msg ? <p className="text-sm text-slate-600">{msg}</p> : null}
    </section>
  );
}
