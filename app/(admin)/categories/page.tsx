"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { adminApi, formatBaht, type CategoryItem } from "@/app/lib/api";
import { useClientTable } from "@/app/lib/use-client-table";
import { useDataTableBridge } from "@/app/lib/use-data-table-bridge";
import { AdminZoneHeader } from "@/components/admin/admin-zone-header";
import { categoryColumns } from "@/components/categories/category-columns";
import { DataTable } from "@/components/data-table/data-table";

export default function CategoriesPage() {
  const [items, setItems] = useState<CategoryItem[]>([]);
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState("100");
  const [msg, setMsg] = useState("");
  const [analytics, setAnalytics] = useState<Awaited<ReturnType<typeof adminApi.categoryAnalytics>> | null>(null);

  useEffect(() => {
    adminApi.categoryAnalytics().then(setAnalytics).catch(() => setAnalytics(null));
  }, []);

  const match = useCallback(
    (c: CategoryItem, q: string) =>
      c.name.toLowerCase().includes(q) ||
      String(c.category_id).includes(q) ||
      String(c.sort_order).includes(q),
    [],
  );
  const value = useCallback((c: CategoryItem, key: string) => {
    switch (key) {
      case "category_id":
        return c.category_id;
      case "name":
        return c.name;
      case "sort_order":
        return c.sort_order;
      case "is_active":
        return c.is_active ? 1 : 0;
      default:
        return "";
    }
  }, []);

  const table = useClientTable(items, match, value);
  const dt = useDataTableBridge(table);

  function reload() {
    adminApi
      .categories()
      .then((r) => {
        setItems(r.items);
        table.setOffset(0);
      })
      .catch(() => {
        setItems([]);
        table.setOffset(0);
      });
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      await adminApi.createCategory(name.trim(), Number(sortOrder) || 0);
      setName("");
      reload();
      setMsg("เพิ่มหมวดหมู่แล้ว");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "เพิ่มไม่สำเร็จ");
    }
  }

  async function toggleActive(item: CategoryItem) {
    if (item.is_system && item.is_active) return;
    try {
      await adminApi.updateCategory(item.category_id, { is_active: !item.is_active });
      reload();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "อัปเดตไม่สำเร็จ");
    }
  }

  async function remove(item: CategoryItem) {
    if (item.is_system) return;
    if (
      !confirm(
        `ลบหมวด "${item.name}"?\n\nสินค้าที่อยู่ในหมวดนี้จะถูกย้ายไปหมวด "อื่นๆ" โดยอัตโนมัติ`,
      )
    ) {
      return;
    }
    try {
      await adminApi.deleteCategory(item.category_id);
      reload();
      setMsg(`ลบหมวด "${item.name}" แล้ว`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "ลบไม่สำเร็จ");
    }
  }

  const columns = useMemo(
    () => categoryColumns(toggleActive, remove),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items],
  );

  return (
    <div className="space-y-6">
      <AdminZoneHeader
        title="หมวดหมู่สินค้า"
        description={'หมวด "อื่นๆ" เป็นหมวดระบบ — ลบไม่ได้ และใช้เป็นหมวดเริ่มต้นเมื่อลบหมวดอื่นที่มีสินค้า'}
      />
      <form onSubmit={onCreate} className="card max-w-lg space-y-3">
        <h2 className="font-semibold">เพิ่มหมวดหมู่ใหม่</h2>
        <input className="input" placeholder="ชื่อหมวด" value={name} onChange={(e) => setName(e.target.value)} required />
        <input className="input" type="number" placeholder="ลำดับ (sort_order)" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
        <button className="btn-primary">เพิ่ม</button>
        {msg ? <p className="text-sm text-slate-600">{msg}</p> : null}
      </form>
      {analytics?.items?.length ? (
        <section className="card overflow-x-auto">
          <h2 className="mb-3 font-semibold">Analytics หมวดหมู่</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-2">หมวด</th>
                <th>โพส</th>
                <th>ปิดแล้ว</th>
                <th>GMV</th>
                <th>ร้องเรียน</th>
              </tr>
            </thead>
            <tbody>
              {analytics.items.map((c) => (
                <tr key={c.category_name} className="border-t border-slate-100">
                  <td className="py-2">{c.category_name}</td>
                  <td>{c.auction_count}</td>
                  <td>{c.closed_count}</td>
                  <td>{formatBaht(c.gmv_baht)}</td>
                  <td>{c.report_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
      <DataTable
        columns={columns}
        data={table.pageItems}
        total={table.total}
        search={table.q}
        onSearchChange={table.setQ}
        searchPlaceholder="ค้นหา ชื่อ / ID / ลำดับ"
        getRowId={(row) => String(row.category_id)}
        {...dt}
      />
    </div>
  );
}
