export type AdminNavItem = {
  href: string;
  label: string;
  badgeKey?: keyof import("@/app/lib/api").InboxSummary;
};

export type AdminNavSection = {
  id: string;
  title: string;
  items: AdminNavItem[];
};

export const ADMIN_NAV_SECTIONS: AdminNavSection[] = [
  {
    id: "overview",
    title: "ภาพรวม",
    items: [
      { href: "/dashboard", label: "ภาพรวมระบบ" },
      { href: "/inbox", label: "คิวงาน", badgeKey: "total_urgent" },
      { href: "/announcements", label: "ประกาศระบบ" },
      { href: "/settings", label: "ตั้งค่าแพลตฟอร์ม" },
    ],
  },
  {
    id: "users",
    title: "ผู้ใช้",
    items: [{ href: "/users", label: "รายชื่อผู้ใช้" }, { href: "/dsar-requests", label: "คำขอ PDPA" }, { href: "/privacy-compliance", label: "Compliance" }],
  },
  {
    id: "moderation",
    title: "กลั่นกรองและร้องเรียน",
    items: [
      { href: "/auctions", label: "ประมูลที่กำลังดำเนิน" },
      { href: "/reports", label: "ร้องเรียนรายการ", badgeKey: "pending_reports" },
      { href: "/appeals", label: "อุทธรณ์", badgeKey: "pending_appeals" },
      { href: "/moderation-log", label: "บันทึกการกลั่นกรอง" },
      { href: "/moderation-log/report", label: "รายงานกลั่นกรอง" },
      { href: "/suspicious-bids", label: "บิดผิดปกติ" },
      { href: "/categories", label: "หมวดหมู่สินค้า" },
    ],
  },
  {
    id: "fulfillment",
    title: "การจัดส่ง",
    items: [
      { href: "/shipments", label: "ติดตามพัสดุ" },
      { href: "/pending-ship", label: "ยังไม่ส่งของ", badgeKey: "pending_ship" },
      { href: "/pending-confirm", label: "รอผู้ซื้อกดรับ", badgeKey: "pending_confirm" },
    ],
  },
  {
    id: "finance",
    title: "การเงิน",
    items: [
      { href: "/platform", label: "รายได้แพลตฟอร์ม" },
      { href: "/user-withdrawals", label: "ถอนเงินผู้ใช้", badgeKey: "stuck_withdrawals" },
      { href: "/money-flow", label: "เส้นทางเงิน" },
      { href: "/money-flow/report", label: "รายงานการเงินรายเดือน" },
    ],
  },
];

export function flatAdminNav(): AdminNavItem[] {
  return ADMIN_NAV_SECTIONS.flatMap((section) => section.items);
}

export function matchAdminNavHref(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  if (href === "/users") {
    return pathname === "/users" || pathname.startsWith("/users/");
  }
  if (href === "/dsar-requests") {
    return pathname === "/dsar-requests" || pathname.startsWith("/dsar-requests/");
  }
  if (href === "/privacy-compliance") {
    return pathname === "/privacy-compliance" || pathname.startsWith("/privacy-compliance/");
  }
  if (href === "/auctions") {
    return pathname === "/auctions" || pathname.startsWith("/auctions/");
  }
  if (href === "/moderation-log") {
    return pathname === "/moderation-log";
  }
  return pathname.startsWith(`${href}/`);
}

export function activeAdminNavHref(pathname: string): string {
  return (
    flatAdminNav()
      .filter((item) => matchAdminNavHref(pathname, item.href))
      .sort((a, b) => b.href.length - a.href.length)[0]?.href ?? ""
  );
}

export function findAdminNavSection(pathname: string): AdminNavSection | null {
  for (const section of ADMIN_NAV_SECTIONS) {
    if (section.items.some((item) => matchAdminNavHref(pathname, item.href))) {
      return section;
    }
  }
  return null;
}
