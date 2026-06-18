"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { adminApi, formatBaht, formatDate, productPageUrl, MODERATION_ACTION_LABELS, type AuctionDetail } from "@/app/lib/api";

export default function AuctionDetailPage() {
  const params = useParams<{ id: string }>();
  const [detail, setDetail] = useState<AuctionDetail | null>(null);
  const [note, setNote] = useState("");
  const [extendDays, setExtendDays] = useState(7);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  function reload() {
    adminApi.auctionDetail(params.id).then(setDetail).catch(() => setDetail(null));
  }

  useEffect(() => {
    reload();
  }, [params.id]);

  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setMsg("");
    try {
      await fn();
      setMsg("ดำเนินการแล้ว");
      reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "ไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  if (!detail) return <div className="text-slate-500">กำลังโหลด...</div>;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/auctions" className="text-sm text-brand-600 hover:underline">← กลับประมูล</Link>
        <h1 className="mt-2 text-2xl font-bold">{detail.title}</h1>
        <p className="font-mono text-sm text-slate-500">{detail.auction_id}</p>
        <a href={productPageUrl(detail.auction_id)} className="text-sm text-brand-600 hover:underline" target="_blank" rel="noreferrer">
          เปิดหน้ารายการบนเว็บ →
        </a>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card space-y-2 text-sm">
          <h2 className="font-semibold">สถานะ</h2>
          <p>สถานะ: {detail.status} · บิด {detail.total_bids} ครั้ง · {formatBaht(detail.current_bid)}</p>
          <p>ผู้ขาย: <Link href={`/users/${detail.seller_id}`} className="text-brand-600">{detail.seller_name ?? detail.seller_id}</Link></p>
          {detail.winner_id ? (
            <p>ผู้ชนะ: <Link href={`/users/${detail.winner_id}`} className="text-brand-600">{detail.winner_name ?? detail.winner_id}</Link></p>
          ) : null}
          <p>ปิดเมื่อ: {formatDate(detail.end_at)}</p>
          {detail.seller_shipped_at ? <p>ส่งของ: {formatDate(detail.seller_shipped_at)} ({detail.shipment_status})</p> : null}
          {detail.admin_ship_deadline_at ? <p>กำหนดส่ง (แอดมิน): {formatDate(detail.admin_ship_deadline_at)}</p> : null}
          {detail.admin_confirm_deadline_at ? <p>กำหนดยืนยัน (แอดมิน): {formatDate(detail.admin_confirm_deadline_at)}</p> : null}
        </section>

        <section className="card space-y-3">
          <h2 className="font-semibold">แก้ไขข้อพิพาท</h2>
          <textarea className="input min-h-[60px] w-full text-sm" placeholder="หมายเหตุแอดมิน" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary text-sm" disabled={busy} onClick={() => act(() => adminApi.forceRefundBuyer(detail.auction_id, note))}>
              บังคับคืน escrow ผู้ซื้อ
            </button>
            <button className="btn-primary text-sm" disabled={busy} onClick={() => act(() => adminApi.forcePayoutSeller(detail.auction_id, note))}>
              บังคับโอนผู้ขาย
            </button>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-sm">
              ขยาย
              <input type="number" min={1} max={90} className="input ml-2 w-16" value={extendDays} onChange={(e) => setExtendDays(Number(e.target.value))} />
              วัน
            </label>
            <button className="btn-secondary text-sm" disabled={busy} onClick={() => act(() => adminApi.extendShipDeadline(detail.auction_id, extendDays, note))}>
              ขยายกำหนดส่ง
            </button>
            <button className="btn-secondary text-sm" disabled={busy} onClick={() => act(() => adminApi.extendConfirmDeadline(detail.auction_id, extendDays, note))}>
              ขยายกำหนดยืนยันรับ
            </button>
          </div>
          {msg ? <p className="text-sm text-brand-700">{msg}</p> : null}
        </section>
      </div>

      <section className="card">
        <h2 className="mb-3 font-semibold">ประวัติการบิด</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-slate-500"><th>ผู้บิด</th><th>จำนวน</th><th>เวลา</th></tr></thead>
            <tbody>
              {(detail.bids ?? []).map((b) => (
                <tr key={`${b.bidder_id}-${b.created_at}`} className="border-t border-slate-100">
                  <td className="py-2"><Link href={`/users/${b.bidder_id}`} className="text-brand-600">{b.bidder_name}</Link></td>
                  <td>{formatBaht(b.amount)}</td>
                  <td>{formatDate(b.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {((detail.reports ?? []).length > 0 || (detail.moderation ?? []).length > 0) ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {(detail.reports ?? []).length > 0 ? (
            <section className="card">
              <h2 className="mb-3 font-semibold">ร้องเรียน</h2>
              {(detail.reports ?? []).map((r) => (
                <div key={r.report_id} className="border-t border-slate-100 py-2 text-sm">
                  <div>{r.reason} · {r.status}</div>
                  <div className="text-slate-500">{formatDate(r.created_at)}</div>
                </div>
              ))}
            </section>
          ) : null}
          {(detail.moderation ?? []).length > 0 ? (
            <section className="card">
              <h2 className="mb-3 font-semibold">บันทึกกลั่นกรอง</h2>
              {(detail.moderation ?? []).map((m) => (
                <div key={m.action_id} className="border-t border-slate-100 py-2 text-sm">
                  <div>{MODERATION_ACTION_LABELS[m.action_type] ?? m.action_type} — {m.summary}</div>
                  <div className="text-slate-500">{m.admin_name} · {formatDate(m.created_at)}</div>
                </div>
              ))}
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
