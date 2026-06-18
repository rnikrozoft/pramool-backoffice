export function entryTypeLabel(t: string): string {
  switch (t) {
    case "topup":
      return "เติมเงิน PromptPay";
    case "withdraw":
      return "ถอนเครดิต";
    case "bid_hold":
      return "ประมูล / มัดจำ";
    case "bid_refund":
      return "คืนมัดจำผู้ประมูล";
    case "listing_deposit_hold":
      return "หักมัดจำประกาศ";
    case "listing_deposit_refund":
      return "คืนมัดจำประกาศ";
    case "early_close_hold_refund":
      return "คืนมัดจำปิดก่อนเวลา";
    case "seller_sale_share":
      return "ส่วนแบ่งผู้ขาย";
    case "escrow_refund_no_ship":
      return "คืนเงินผู้ซื้อ (ไม่จัดส่ง)";
    case "platform_fee":
      return "ค่าธรรมเนียมแพลตฟอร์ม";
    case "platform_withdraw":
      return "ถอนรายได้แพลตฟอร์ม";
    default:
      return t;
  }
}

export function entryTypeTone(t: string): string {
  if (t === "topup" || t === "bid_refund" || t === "listing_deposit_refund" ||
      t === "early_close_hold_refund" || t === "seller_sale_share" || t === "escrow_refund_no_ship") {
    return "text-emerald-700 bg-emerald-50";
  }
  if (t === "withdraw" || t === "listing_deposit_hold" || t === "platform_withdraw") {
    return "text-red-700 bg-red-50";
  }
  if (t === "platform_fee") {
    return "text-violet-700 bg-violet-50";
  }
  return "text-amber-700 bg-amber-50";
}

export function formatFlowAmount(entryType: string, amount: number): { text: string; className: string } {
  if (entryType === "topup") {
    return { text: `+${amount.toLocaleString("th-TH")} ฿`, className: "text-emerald-600" };
  }
  if (amount > 0) {
    return { text: `+${amount.toLocaleString("th-TH")} ฿`, className: "text-emerald-600" };
  }
  if (amount < 0) {
    return { text: `${amount.toLocaleString("th-TH")} ฿`, className: "text-red-600" };
  }
  return { text: "0 ฿", className: "text-slate-400" };
}

export function describeFlowRow(item: {
  entry_type: string;
  auction_title?: string;
  note?: string;
  charge_id?: string;
  topup_paid?: number | null;
  topup_fee?: number | null;
}): string {
  if (item.entry_type === "topup") {
    if (item.topup_paid != null && item.topup_fee != null && item.topup_fee > 0) {
      return `ชำระ ${item.topup_paid.toLocaleString("th-TH")}฿ หักค่าธรรมเนียม ${item.topup_fee.toLocaleString("th-TH")}฿`;
    }
    return "เติมเครดิตผ่าน PromptPay";
  }
  if (item.auction_title?.trim()) return item.auction_title.trim();
  if (item.note?.trim()) return item.note.trim();
  if (item.charge_id) return item.charge_id;
  return "—";
}

export type MoneyFlowFilter = "all" | "topup" | "auction" | "withdraw" | "platform";

export const MONEY_FLOW_FILTERS: { key: MoneyFlowFilter; label: string }[] = [
  { key: "all", label: "ทั้งหมด" },
  { key: "topup", label: "เติมเงิน" },
  { key: "auction", label: "ประมูล" },
  { key: "withdraw", label: "ถอนเครดิต" },
  { key: "platform", label: "แพลตฟอร์ม" },
];
