"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { activeAdminNavHref, findAdminNavSection } from "@/app/lib/admin-nav";

type AdminZoneHeaderProps = {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
};

export function AdminZoneHeader({ title, description, actions }: AdminZoneHeaderProps) {
  const pathname = usePathname();
  const section = findAdminNavSection(pathname);
  const activeHref = activeAdminNavHref(pathname);

  return (
    <div className="space-y-4">
      {section && section.items.length > 1 ? (
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">{section.title}</div>
          <nav className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            {section.items.map((item) => {
              const active = item.href === activeHref;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? "bg-brand-600 font-medium text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {description ? <div className="mt-1 text-sm text-slate-500">{description}</div> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}
