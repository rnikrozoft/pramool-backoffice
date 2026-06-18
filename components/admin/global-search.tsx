"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { adminApi } from "@/app/lib/api";

export function GlobalSearch() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Array<{ kind: string; id: string; title: string; subtitle: string; link_path: string }>>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (q.trim().length < 2) {
      setItems([]);
      return;
    }
    const t = setTimeout(() => {
      adminApi.search(q.trim()).then((r) => setItems(r.items)).catch(() => setItems([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setOpen(true);
  }

  return (
    <div className="relative mb-4 max-w-xl">
      <form onSubmit={onSubmit}>
        <input
          className="input w-full"
          placeholder="ค้นหา ผู้ใช้ / ประมูล / ถอนเงิน..."
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
        />
      </form>
      {open && q.trim().length >= 2 ? (
        <div className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          {items.length === 0 ? (
            <div className="px-3 py-2 text-sm text-slate-500">ไม่พบผลลัพธ์</div>
          ) : (
            items.map((hit) => (
              <Link
                key={`${hit.kind}-${hit.id}`}
                href={hit.link_path}
                className="block border-b border-slate-100 px-3 py-2 hover:bg-slate-50 last:border-0"
                onClick={() => setOpen(false)}
              >
                <div className="text-xs uppercase text-slate-400">{hit.kind}</div>
                <div className="font-medium text-brand-900">{hit.title}</div>
                <div className="text-sm text-slate-500">{hit.subtitle}</div>
              </Link>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
