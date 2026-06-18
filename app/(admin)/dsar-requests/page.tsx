"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { adminApi, formatDate, type AdminDSARListItem } from "@/app/lib/api";

const requestTypeLabels: Record<string, string> = {
  access: "เข้าถึงข้อมูล",
  delete: "ลบบัญชี",
  correct: "แก้ไขข้อมูล",
};

const statusLabels: Record<string, string> = {
  pending: "รอดำเนินการ",
  in_progress: "กำลังดำเนินการ",
  completed: "เสร็จสิ้น",
  rejected: "ปฏิเสธ",
};

export default function DsarRequestsPage() {
  const [status, setStatus] = useState("pending");
  const [items, setItems] = useState<AdminDSARListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<AdminDSARListItem | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [newStatus, setNewStatus] = useState("in_progress");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  function reload() {
    setLoading(true);
    setError("");
    adminApi
      .dsarRequests(status)
      .then((r) => {
        setItems(r.items);
        setTotal(r.total);
      })
      .catch((e) => {
        setItems([]);
        setTotal(0);
        setError(e instanceof Error ? e.message : "โหลดไม่สำเร็จ");
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    reload();
  }, [status]);

  async function onUpdate(e: FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    setMsg("");
    try {
      await adminApi.updateDsarRequest(selected.id, { status: newStatus, admin_note: adminNote.trim() });
      setMsg("อัปเดตแล้ว");
      setSelected(null);
      setAdminNote("");
      reload();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "อัปเดตไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">คำขอ PDPA (DSAR)</h1>
        <p className="mt-1 text-sm text-slate-500">คำขอเข้าถึง แก้ไข หรือลบข้อมูลจากผู้ใช้</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["pending", "in_progress", "completed", "rejected", "all"] as const).map((s) => (
          <button
            key={s}
            type="button"
            className={`rounded-lg px-3 py-1.5 text-sm ${status === s ? "bg-brand-600 text-white" : "bg-slate-100"}`}
            onClick={() => setStatus(s)}
          >
            {s === "all" ? "ทั้งหมด" : statusLabels[s]}
          </button>
        ))}
      </div>

      {error ? <div className="text-red-600">{error}</div> : null}
      {loading ? (
        <div className="text-slate-500">กำลังโหลด...</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">ผู้ใช้</th>
                <th className="px-3 py-2">ประเภท</th>
                <th className="px-3 py-2">สถานะ</th>
                <th className="px-3 py-2">ส่งเมื่อ</th>
                <th className="px-3 py-2">ครบกำหนด</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="px-3 py-2">{item.id}</td>
                  <td className="px-3 py-2">
                    <div>{item.user_name}</div>
                    <Link href={`/users/${encodeURIComponent(item.user_id)}`} className="font-mono text-xs text-brand-600 hover:underline">
                      {item.user_id}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{requestTypeLabels[item.request_type] ?? item.request_type}</td>
                  <td className="px-3 py-2">{statusLabels[item.status] ?? item.status}</td>
                  <td className="px-3 py-2">{formatDate(item.created_at)}</td>
                  <td className="px-3 py-2 text-xs text-slate-500">{item.due_at ? `ครบ ${formatDate(item.due_at)}` : "—"}</td>
                  <td className="px-3 py-2">
                    <button type="button" className="text-brand-600 hover:underline" onClick={() => {
                      setSelected(item);
                      setNewStatus(item.status === "pending" ? "in_progress" : item.status);
                      setAdminNote(item.admin_note ?? "");
                    }}>
                      จัดการ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 ? <p className="p-4 text-slate-500">ไม่มีรายการ ({total})</p> : null}
        </div>
      )}

      {selected ? (
        <section className="card max-w-xl space-y-3">
          <h2 className="font-semibold">จัดการคำขอ #{selected.id}</h2>
          <p className="text-sm">
            {requestTypeLabels[selected.request_type]} · {selected.user_name} ({selected.tel})
          </p>
          {selected.user_note ? <p className="rounded-lg bg-slate-50 p-3 text-sm">{selected.user_note}</p> : null}
          <form onSubmit={onUpdate} className="space-y-3">
            <label className="block space-y-1 text-sm">
              <span>สถานะ</span>
              <select className="input" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                <option value="pending">รอดำเนินการ</option>
                <option value="in_progress">กำลังดำเนินการ</option>
                <option value="completed">เสร็จสิ้น</option>
                <option value="rejected">ปฏิเสธ</option>
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span>หมายเหตุถึงผู้ใช้</span>
              <textarea className="input min-h-[80px]" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} />
            </label>
            <div className="flex gap-2">
            <button type="submit" className="btn-primary" disabled={busy}>
              บันทึก
            </button>
            {selected.request_type === "delete" && selected.status !== "rejected" && !selected.deletion_executed_at ? (
              <button
                type="button"
                className="btn-secondary text-red-700"
                disabled={busy}
                onClick={async () => {
                  if (!confirm("ดำเนินการลบ/ทำให้บัญชีไม่ระบุตัวตนทันที?")) return;
                  setBusy(true);
                  try {
                    await adminApi.executeAccountDeletion(selected.user_id, selected.id);
                    setMsg("ลบบัญชีแล้ว");
                    setSelected(null);
                    reload();
                  } catch (err) {
                    setMsg(err instanceof Error ? err.message : "ลบไม่สำเร็จ");
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                ดำเนินการลบบัญชี
              </button>
            ) : null}
              <button type="button" className="btn-secondary" onClick={() => setSelected(null)}>
                ปิด
              </button>
            </div>
          </form>
          {msg ? <p className="text-sm text-slate-600">{msg}</p> : null}
        </section>
      ) : null}
    </div>
  );
}
