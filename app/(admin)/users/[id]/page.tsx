"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { adminApi, formatBaht, formatDate, type UserDetail } from "@/app/lib/api";
import UserTransactionsPanel from "@/app/components/user-transactions-panel";
import UserRestrictionsPanel from "@/app/components/user-restrictions-panel";

function suspendSummary(resp: {
  closed_without_bids: number;
  closed_with_refunds: number;
  refunded_bidder_count: number;
  refunded_bidder_baht: number;
  refunded_seller_listing_baht: number;
}) {
  const parts = ["ระงับบัญชีแล้ว"];
  if (resp.refunded_seller_listing_baht > 0) {
    parts.push(`คืนมัดจำผู้ขาย ${formatBaht(resp.refunded_seller_listing_baht)}`);
  }
  if (resp.closed_without_bids > 0) {
    parts.push(`ปิดประมูลไม่มีผู้บิด ${resp.closed_without_bids} รายการ`);
  }
  if (resp.closed_with_refunds > 0) {
    parts.push(
      `ปิดประมูลที่มีผู้บิด ${resp.closed_with_refunds} รายการ คืนเงินผู้บิด ${resp.refunded_bidder_count} คน รวม ${formatBaht(resp.refunded_bidder_baht)}`
    );
  }
  return parts.join(" · ");
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-0.5 text-sm">{value || "—"}</div>
    </div>
  );
}

function MaskedSensitiveField({
  userId,
  field,
  maskedValue,
  isMasked,
  label,
}: {
  userId: string;
  field: string;
  maskedValue: string;
  isMasked?: boolean;
  label: string;
}) {
  const [fullValue, setFullValue] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function reveal() {
    setBusy(true);
    setErr("");
    try {
      const resp = await adminApi.revealUserSensitive(userId, field);
      setFullValue(resp.value);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "โหลดไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm font-mono">
        <span>{fullValue ?? maskedValue ?? "—"}</span>
        {isMasked && !fullValue ? (
          <button type="button" className="text-xs text-brand-600 hover:underline" disabled={busy} onClick={reveal}>
            {busy ? "กำลังโหลด..." : "แสดงเต็ม"}
          </button>
        ) : null}
      </div>
      {err ? <p className="mt-1 text-xs text-red-600">{err}</p> : null}
    </div>
  );
}

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = params.id;
  const [user, setUser] = useState<UserDetail | null>(null);
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  function reload() {
    setError("");
    adminApi
      .user(userId)
      .then(setUser)
      .catch((e) => {
        setUser(null);
        setError(e instanceof Error ? e.message : "โหลดไม่สำเร็จ");
      });
  }

  useEffect(() => {
    reload();
  }, [userId]);

  async function onSuspend(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const resp = await adminApi.suspendUser(userId, reason.trim());
      setReason("");
      setMsg(suspendSummary(resp));
      reload();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "ระงับไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  async function onUnsuspend() {
    setBusy(true);
    setMsg("");
    try {
      await adminApi.unsuspendUser(userId);
      setMsg("ปลดระงับแล้ว");
      reload();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "ปลดระงับไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link href="/users" className="text-sm text-brand-600 hover:underline">
          ← กลับรายชื่อผู้ใช้
        </Link>
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  if (!user) {
    return <div className="text-slate-500">กำลังโหลด...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/users" className="text-sm text-brand-600 hover:underline">
            ← กลับรายชื่อผู้ใช้
          </Link>
          <h1 className="mt-2 text-2xl font-bold">
            {user.first_name} {user.last_name}
          </h1>
          <p className="font-mono text-sm text-slate-500">{user.user_id}</p>
          {user.is_deleted ? <p className="text-xs text-red-600">บัญชีถูกลบ/ทำให้ไม่ระบุตัวตนแล้ว</p> : null}
        </div>
        <div>
          {user.is_suspended ? (
            <span className="rounded-lg bg-red-100 px-3 py-1 text-sm font-medium text-red-700">ถูกระงับ</span>
          ) : (
            <span className="rounded-lg bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">ใช้งานปกติ</span>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card space-y-3">
          <h2 className="font-semibold">ข้อมูลติดต่อ</h2>
          <MaskedSensitiveField userId={userId} field="national_id" maskedValue={user.national_id || ""} isMasked={user.national_id_masked} label="เลขบัตรประชาชน" />
          <Field label="เบอร์โทร" value={user.tel} />
          <Field label="อีเมล" value={user.email} />
          <Field label="Facebook" value={user.facebook} />
          <Field label="เครดิต" value={formatBaht(user.credit)} />
          <Field label="สมัครเมื่อ" value={formatDate(user.created_at)} />
          <Field label="อัปเดตล่าสุด" value={formatDate(user.updated_at)} />
        </section>

        <section className="card space-y-3">
          <h2 className="font-semibold">ที่อยู่</h2>
          <Field label="ที่อยู่หลัก" value={user.address_primary} />
          <Field label="บ้านเลขที่ / หมู่" value={user.address} />
          <Field label="ซอย" value={user.soi} />
          <Field label="ถนน" value={user.road} />
          <Field label="ตำบล/แขวง" value={user.sub_district} />
          <Field label="อำเภอ/เขต" value={user.district} />
          <Field label="จังหวัด" value={user.province} />
          <Field label="รหัสไปรษณีย์" value={user.zip_code} />
        </section>

        <section className="card space-y-3">
          <h2 className="font-semibold">บัญชีธนาคาร / Omise</h2>
          <Field label="ธนาคาร" value={user.bank_name ? `${user.bank_name} (${user.bank_code || ""})` : ""} />
          <Field label="ชื่อบัญชี" value={user.bank_account_name || ""} />
          <MaskedSensitiveField userId={userId} field="bank_account_number" maskedValue={user.bank_account_number || ""} isMasked={user.bank_account_number_masked} label="เลขบัญชี" />
          <Field label="Omise Recipient" value={user.omise_recipient_id || ""} />
        </section>

        <section className="card space-y-3">
          <h2 className="font-semibold">กิจกรรมประมูล</h2>
          <Field label="ประมูลที่เปิดอยู่ (ผู้ขาย)" value={String(user.active_seller_auctions)} />
          <Field label="ประมูลที่กำลังบิด (ผู้ซื้อ)" value={String(user.active_bid_auctions)} />
          <Field label="โพสทั้งหมด" value={String(user.total_auctions_listed)} />
          <Field label="รอจัดส่ง (ปิดประมูลแล้ว)" value={String(user.pending_seller_ship ?? 0)} />
          <Field label="รอยืนยันรับของจากผู้ซื้อ" value={String(user.pending_buyer_confirm ?? 0)} />
          <Field
            label="คะแนนดาว"
            value={
              (user.seller_review_count ?? 0) > 0 && (user.seller_review_avg_rating ?? 0) > 0
                ? `${user.seller_review_avg_rating?.toFixed(1)}/5 (${user.seller_review_count} รีวิว)`
                : "—"
            }
          />
          {(user.seller_no_ship_count ?? 0) > 0 ? (
            <Field label="ไม่จัดส่งตามกำหนด" value={`${user.seller_no_ship_count} ครั้ง`} />
          ) : null}
        </section>

        <section className="card space-y-3">
          <h2 className="font-semibold">ข้อจำกัด / คะแนน</h2>
          <Field label="คะแนนสะสม (ปรับ ±)" value={String(user.reputation_points ?? 0)} />
          <Field label="ถูกจำกัดบัญชีถึง" value={formatDate(user.restricted_until)} />
          <Field label="เหตุผลจำกัดบัญชี" value={user.restricted_reason || ""} />
          <Field label="ห้ามโพสถึง" value={formatDate(user.posting_restricted_until)} />
          <Field label="เหตุผลห้ามโพส" value={user.posting_restricted_reason || ""} />
        </section>
      </div>

      <UserRestrictionsPanel userId={user.user_id} onDone={reload} />

      <UserTransactionsPanel userId={user.user_id} />

      <section className="card max-w-xl space-y-3">
        <h2 className="font-semibold">ลบ/ทำให้ไม่ระบุตัวตน (PDPA)</h2>
        <DeletionPanel userId={userId} isDeleted={user.is_deleted} onDone={reload} />
      </section>

      <section className="card max-w-xl space-y-3">
        <h2 className="font-semibold">ระงับการใช้งาน</h2>
        {user.is_suspended ? (
          <>
            <Field label="ระงับเมื่อ" value={formatDate(user.suspended_at)} />
            <Field label="เหตุผล" value={user.suspended_reason || ""} />
            <button className="btn-primary" disabled={busy} onClick={onUnsuspend}>
              ปลดระงับบัญชี
            </button>
          </>
        ) : (
          <form onSubmit={onSuspend} className="space-y-3">
            <label className="block space-y-1 text-sm">
              <span>เหตุผลการระงับ</span>
              <textarea
                className="input min-h-[80px]"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="เช่น ฉ้อโกง / ละเมิดข้อกำหนด"
                required
              />
            </label>
            <button className="btn-primary bg-red-600 hover:bg-red-700" disabled={busy}>
              ระงับบัญชี
            </button>
          </form>
        )}
        {msg ? <p className="text-sm text-slate-600">{msg}</p> : null}
        <p className="text-xs text-slate-500">
          เมื่อแบน: ห้ามโพสและถอนเงิน · ประมูลที่เปิดอยู่จะถูกปิดและคืนเงิน · ถ้ากำลังบิดอยู่จะบิดต่อไม่ได้แต่ยังอยู่ในห้องได้ ·
          การจัดส่งและยืนยันรับของยังทำได้ตามปกติ
        </p>
      </section>
    </div>
  );
}

function DeletionPanel({ userId, isDeleted, onDone }: { userId: string; isDeleted?: boolean; onDone: () => void }) {
  const [readiness, setReadiness] = useState<{ can_delete: boolean; blockers: string[] } | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi.getDeletionReadiness(userId).then(setReadiness).catch(() => setReadiness(null));
  }, [userId, isDeleted]);

  async function execute() {
    if (!confirm("ยืนยันลบ/ทำให้บัญชีไม่ระบุตัวตน? การกระทำนี้ไม่สามารถย้อนกลับได้")) return;
    setBusy(true);
    setMsg("");
    try {
      await adminApi.executeAccountDeletion(userId);
      setMsg("ดำเนินการแล้ว");
      onDone();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "ลบไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  if (isDeleted) return <p className="text-sm text-slate-600">บัญชีถูกลบแล้ว</p>;
  if (!readiness) return <p className="text-sm text-slate-500">กำลังตรวจสอบ...</p>;

  return (
    <div className="space-y-3 text-sm">
      {readiness.blockers.length > 0 ? (
        <ul className="list-disc pl-5 text-amber-800">
          {readiness.blockers.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      ) : (
        <p className="text-emerald-700">พร้อมลบ/ทำให้ไม่ระบุตัวตน</p>
      )}
      <button type="button" className="btn-primary bg-red-600 hover:bg-red-700" disabled={busy || !readiness.can_delete} onClick={execute}>
        ดำเนินการลบบัญชี
      </button>
      {msg ? <p className="text-slate-600">{msg}</p> : null}
      <p className="text-xs text-slate-500">เลขบัตรยังคงเป็นคีย์อ้างอิงธุรกรรมในระบบ แต่ข้อมูลส่วนตัวจะถูกลบ/ทำให้ไม่ระบุตัวตน</p>
    </div>
  );
}
