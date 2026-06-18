"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminApi, formatDate, type AnnouncementItem } from "@/app/lib/api";

export default function AnnouncementsPage() {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [severity, setSeverity] = useState<AnnouncementItem["severity"]>("info");
  const [msg, setMsg] = useState("");

  function reload() {
    adminApi
      .announcements()
      .then((r) => setItems(r.items ?? []))
      .catch(() => setItems([]));
  }

  useEffect(() => {
    reload();
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      await adminApi.createAnnouncement({ title, body, severity, is_active: true });
      setTitle("");
      setBody("");
      reload();
      setMsg("สร้างประกาศแล้ว");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "สร้างไม่สำเร็จ");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ประกาศระบบ</h1>
        <p className="mt-1 text-sm text-slate-500">แสดงแบนเนอร์บน pramool.in.th</p>
      </div>

      <form onSubmit={onCreate} className="card max-w-xl space-y-3">
        <h2 className="font-semibold">สร้างประกาศ</h2>
        <input className="input w-full" placeholder="หัวข้อ" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <textarea className="input min-h-[80px] w-full" placeholder="เนื้อหา" value={body} onChange={(e) => setBody(e.target.value)} />
        <select className="input w-full" value={severity} onChange={(e) => setSeverity(e.target.value as AnnouncementItem["severity"])}>
          <option value="info">info</option>
          <option value="warning">warning</option>
          <option value="critical">critical</option>
        </select>
        <button type="submit" className="btn-primary">เผยแพร่</button>
        {msg ? <p className="text-sm text-brand-700">{msg}</p> : null}
      </form>

      <section className="card">
        <h2 className="mb-4 font-semibold">ประกาศทั้งหมด</h2>
        <div className="divide-y divide-slate-100">
          {items.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">ยังไม่มีประกาศ</div>
          ) : (
            items.map((a) => (
            <div key={a.announcement_id} className="flex flex-wrap items-start justify-between gap-3 py-3">
              <div>
                <span className={`rounded px-2 py-0.5 text-xs ${a.is_active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100"}`}>{a.severity}</span>
                <div className="mt-1 font-medium">{a.title}</div>
                <div className="text-sm text-slate-600">{a.body}</div>
                <div className="text-xs text-slate-400">{formatDate(a.starts_at)}</div>
              </div>
              <button
                type="button"
                className="text-sm text-rose-600"
                onClick={async () => {
                  await adminApi.deleteAnnouncement(a.announcement_id);
                  reload();
                }}
              >
                ลบ
              </button>
            </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
