"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminApi, type AdminProfile, type InboxSummary } from "@/app/lib/api";
import { activeAdminNavHref, ADMIN_NAV_SECTIONS } from "@/app/lib/admin-nav";
import { GlobalSearch } from "@/components/admin/global-search";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [inbox, setInbox] = useState<InboxSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const activeHref = activeAdminNavHref(pathname);

  useEffect(() => {
    adminApi
      .me()
      .then(setAdmin)
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    adminApi.inbox(5).then((r) => setInbox(r.summary)).catch(() => setInbox(null));
    const t = setInterval(() => {
      adminApi.inbox(5).then((r) => setInbox(r.summary)).catch(() => undefined);
    }, 60000);
    return () => clearInterval(t);
  }, []);

  async function logout() {
    await adminApi.logout().catch(() => undefined);
    router.replace("/login");
  }

  function badgeCount(key?: keyof InboxSummary) {
    if (!key || !inbox) return 0;
    return inbox[key] ?? 0;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        กำลังโหลด...
      </div>
    );
  }

  if (!admin) return null;

  return (
    <div className="min-h-screen lg:flex">
      <aside className="w-full border-b border-slate-200 bg-brand-900 text-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
        <div className="px-5 py-6">
          <div className="text-lg font-bold">Pramool Admin</div>
          <div className="mt-1 text-sm text-blue-100">{admin.display_name || admin.email}</div>
        </div>
        <nav className="space-y-5 px-3 pb-4">
          {ADMIN_NAV_SECTIONS.map((section) => (
            <div key={section.id}>
              <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-blue-200/80">
                {section.title}
              </div>
              <div className="flex flex-wrap gap-1 lg:flex-col">
                {section.items.map((item) => {
                  const active = item.href === activeHref;
                  const badge = badgeCount(item.badgeKey);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                        active ? "bg-white/15 font-medium" : "hover:bg-white/10"
                      }`}
                    >
                      <span>{item.label}</span>
                      {badge > 0 ? (
                        <span className="ml-2 rounded-full bg-rose-500 px-2 py-0.5 text-xs font-semibold text-white">
                          {badge > 99 ? "99+" : badge}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="px-5 pb-6">
          <button
            onClick={logout}
            className="btn-secondary w-full border-white/20 bg-transparent text-white hover:bg-white/10"
          >
            ออกจากระบบ
          </button>
        </div>
      </aside>
      <main className="flex-1 p-4 lg:p-8">
        <GlobalSearch />
        {children}
      </main>
    </div>
  );
}
