"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminApi, formatDate, type DataProcessorAdminItem } from "@/app/lib/api";

const emptyProcessor = (): Partial<DataProcessorAdminItem> => ({
  name: "",
  purpose: "",
  data_categories: "",
  location: "",
  privacy_url: "",
  dpa_status: "pending",
  is_active: true,
  sort_order: 0,
});

export default function PrivacyCompliancePage() {
  const [retention, setRetention] = useState<Awaited<ReturnType<typeof adminApi.listRetentionJobs>> | null>(null);
  const [breaches, setBreaches] = useState<Awaited<ReturnType<typeof adminApi.listPrivacyBreaches>> | null>(null);
  const [dpia, setDpia] = useState<Awaited<ReturnType<typeof adminApi.listDpiaRecords>> | null>(null);
  const [processors, setProcessors] = useState<DataProcessorAdminItem[]>([]);
  const [breachTitle, setBreachTitle] = useState("");
  const [breachSummary, setBreachSummary] = useState("");
  const [dpiaTitle, setDpiaTitle] = useState("");
  const [dpiaActivity, setDpiaActivity] = useState("");
  const [processorForm, setProcessorForm] = useState<Partial<DataProcessorAdminItem>>(emptyProcessor());
  const [editingId, setEditingId] = useState<number | null>(null);
  const [msg, setMsg] = useState("");

  function reload() {
    adminApi.listRetentionJobs().then(setRetention).catch(() => setRetention(null));
    adminApi.listPrivacyBreaches().then(setBreaches).catch(() => setBreaches(null));
    adminApi.listDpiaRecords().then(setDpia).catch(() => setDpia(null));
    adminApi.listDataProcessors().then((r) => setProcessors(r.items ?? [])).catch(() => setProcessors([]));
  }

  useEffect(() => {
    reload();
  }, []);

  async function onCreateBreach(e: FormEvent) {
    e.preventDefault();
    try {
      await adminApi.createPrivacyBreach({
        title: breachTitle.trim(),
        summary: breachSummary.trim(),
        severity: "medium",
        status: "open",
        discovered_at: new Date().toISOString(),
      });
      setBreachTitle("");
      setBreachSummary("");
      setMsg("บันทึกเหตุการณ์แล้ว");
      reload();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    }
  }

  async function onCreateDpia(e: FormEvent) {
    e.preventDefault();
    try {
      await adminApi.createDpiaRecord({
        title: dpiaTitle.trim(),
        processing_activity: dpiaActivity.trim(),
        risk_level: "medium",
        status: "draft",
      });
      setDpiaTitle("");
      setDpiaActivity("");
      setMsg("บันทึก DPIA แล้ว");
      reload();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    }
  }

  async function onSaveProcessor(e: FormEvent) {
    e.preventDefault();
    try {
      if (editingId) {
        await adminApi.updateDataProcessor(editingId, processorForm);
        setMsg("อัปเดต data processor แล้ว");
      } else {
        await adminApi.createDataProcessor(processorForm);
        setMsg("เพิ่ม data processor แล้ว");
      }
      setProcessorForm(emptyProcessor());
      setEditingId(null);
      reload();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    }
  }

  function startEdit(p: DataProcessorAdminItem) {
    setEditingId(p.processor_id);
    setProcessorForm({ ...p });
  }

  async function onDeleteProcessor(id: number) {
    if (!confirm("ลบ data processor นี้?")) return;
    try {
      await adminApi.deleteDataProcessor(id);
      setMsg("ลบแล้ว");
      if (editingId === id) {
        setEditingId(null);
        setProcessorForm(emptyProcessor());
      }
      reload();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "ลบไม่สำเร็จ");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Compliance & PDPA</h1>
        <p className="mt-1 text-sm text-slate-500">data processors · breach · DPIA · retention jobs</p>
      </div>
      {msg ? <p className="text-sm text-slate-600">{msg}</p> : null}

      <section className="card space-y-3">
        <h2 className="font-semibold">Data processors</h2>
        <p className="text-xs text-slate-500">แสดงบนหน้า /privacy ของเว็บไซต์ (เฉพาะที่ is_active)</p>
        <form onSubmit={onSaveProcessor} className="grid gap-2 sm:grid-cols-2">
          <input className="input" placeholder="ชื่อผู้ประมวลผล" value={processorForm.name ?? ""} onChange={(e) => setProcessorForm({ ...processorForm, name: e.target.value })} required />
          <input className="input" placeholder="ประเทศ/ที่ตั้ง" value={processorForm.location ?? ""} onChange={(e) => setProcessorForm({ ...processorForm, location: e.target.value })} required />
          <input className="input sm:col-span-2" placeholder="วัตถุประสงค์" value={processorForm.purpose ?? ""} onChange={(e) => setProcessorForm({ ...processorForm, purpose: e.target.value })} required />
          <input className="input sm:col-span-2" placeholder="ประเภทข้อมูล" value={processorForm.data_categories ?? ""} onChange={(e) => setProcessorForm({ ...processorForm, data_categories: e.target.value })} required />
          <input className="input" placeholder="Privacy URL" value={processorForm.privacy_url ?? ""} onChange={(e) => setProcessorForm({ ...processorForm, privacy_url: e.target.value })} />
          <select className="input" value={processorForm.dpa_status ?? "pending"} onChange={(e) => setProcessorForm({ ...processorForm, dpa_status: e.target.value })}>
            <option value="pending">pending</option>
            <option value="signed">signed</option>
            <option value="not_required">not_required</option>
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={processorForm.is_active ?? true} onChange={(e) => setProcessorForm({ ...processorForm, is_active: e.target.checked })} />
            แสดงบนเว็บ
          </label>
          <input className="input" type="number" placeholder="sort" value={processorForm.sort_order ?? 0} onChange={(e) => setProcessorForm({ ...processorForm, sort_order: Number(e.target.value) })} />
          <div className="flex gap-2 sm:col-span-2">
            <button className="btn-primary" type="submit">{editingId ? "บันทึกการแก้ไข" : "เพิ่ม"}</button>
            {editingId ? (
              <button type="button" className="btn-secondary" onClick={() => { setEditingId(null); setProcessorForm(emptyProcessor()); }}>
                ยกเลิก
              </button>
            ) : null}
          </div>
        </form>
        <ul className="divide-y text-sm">
          {processors.map((p) => (
            <li key={p.processor_id} className="flex flex-wrap items-start justify-between gap-2 py-2">
              <div>
                <div className="font-medium">{p.name} {!p.is_active ? <span className="text-xs text-slate-400">(ปิด)</span> : null}</div>
                <div className="text-xs text-slate-500">{p.location} · DPA: {p.dpa_status}</div>
              </div>
              <div className="flex gap-2">
                <button type="button" className="text-xs text-brand-600" onClick={() => startEdit(p)}>แก้ไข</button>
                <button type="button" className="text-xs text-red-600" onClick={() => onDeleteProcessor(p.processor_id)}>ลบ</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Retention jobs</h2>
        <p className="text-xs text-slate-500">{retention?.batch_note}</p>
        <ul className="space-y-2 text-sm">
          {(retention?.items ?? []).map((job) => (
            <li key={job.job_id} className="rounded-lg border border-slate-200 p-3">
              <div className="font-medium">{job.name_th}</div>
              <div className="text-xs text-slate-500">{job.description}</div>
              <div className="mt-1 text-xs">
                {job.retention_days} วัน · runner: {job.batch_runner}
                {job.batch_runner === "future" ? " (รอ batch)" : ""}
                {job.last_run_at ? ` · รันล่าสุด ${formatDate(job.last_run_at)}` : ""}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Privacy breach incidents</h2>
        <form onSubmit={onCreateBreach} className="space-y-2">
          <input className="input" placeholder="หัวข้อเหตุการณ์" value={breachTitle} onChange={(e) => setBreachTitle(e.target.value)} required />
          <textarea className="input min-h-[80px]" placeholder="สรุปเหตุการณ์" value={breachSummary} onChange={(e) => setBreachSummary(e.target.value)} required />
          <button className="btn-primary" type="submit">บันทึกเหตุการณ์</button>
        </form>
        <ul className="divide-y text-sm">
          {(breaches?.items ?? []).map((b) => (
            <li key={b.id} className="py-2">
              <div className="font-medium">{b.title}</div>
              <div className="text-xs text-slate-500">{formatDate(b.discovered_at)} · {b.status}</div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">DPIA records</h2>
        <form onSubmit={onCreateDpia} className="space-y-2">
          <input className="input" placeholder="ชื่อกิจกรรม" value={dpiaTitle} onChange={(e) => setDpiaTitle(e.target.value)} required />
          <textarea className="input min-h-[80px]" placeholder="รายละเอียดการประมวลผล" value={dpiaActivity} onChange={(e) => setDpiaActivity(e.target.value)} required />
          <button className="btn-primary" type="submit">บันทึก DPIA</button>
        </form>
        <ul className="divide-y text-sm">
          {(dpia?.items ?? []).map((d) => (
            <li key={d.id} className="py-2">
              <div className="font-medium">{d.title}</div>
              <div className="text-xs text-slate-500">{d.risk_level} · {d.status}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
