import { TABLE_PAGE_SIZE } from "@/app/lib/table-pagination";
import { tableListQuery, type SortDir } from "@/app/lib/table-sort";

export const API_BASE =
  process.env.NEXT_PUBLIC_BACKOFFICE_API?.replace(/\/$/, "") || "http://localhost:3104";

export const PUBLIC_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export function productPageUrl(auctionId: string): string {
  return `${PUBLIC_SITE_URL}/product/${encodeURIComponent(auctionId)}`;
}

export type ApiError = { message: string };

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & ApiError;
  if (!res.ok) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }
  return data;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  return parseJson<T>(res);
}

export type AdminProfile = {
  admin_id: number;
  email: string;
  display_name: string;
};

export type DashboardStats = {
  user_count: number;
  active_auction_count: number;
  pending_ship_count: number;
  pending_confirm_count: number;
  platform_revenue_baht: number;
  platform_withdrawn_baht: number;
  platform_available_baht: number;
};

export type UserListResponse = {
  total: number;
  limit: number;
  offset: number;
  items: Array<{
    user_id: string;
    tel: string;
    first_name: string;
    last_name: string;
    email: string;
    credit: number;
    created_at: string;
    is_suspended: boolean;
  }>;
};

export type UserDetail = {
  user_id: string;
  tel: string;
  first_name: string;
  last_name: string;
  email: string;
  facebook: string;
  credit: number;
  address_primary: string;
  address: string;
  soi: string;
  road: string;
  sub_district: string;
  district: string;
  province: string;
  zip_code: string;
  bank_code?: string;
  bank_name?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_account_number_masked?: boolean;
  omise_recipient_id?: string;
  reputation_points: number;
  seller_review_avg_rating?: number;
  seller_review_count: number;
  seller_no_ship_count?: number;
  is_suspended: boolean;
  suspended_at?: string;
  suspended_reason?: string;
  suspended_by_admin_id?: number;
  created_at: string;
  updated_at: string;
  active_seller_auctions: number;
  active_bid_auctions: number;
  total_auctions_listed: number;
  pending_seller_ship: number;
  pending_buyer_confirm: number;
  restricted_until?: string;
  restricted_reason?: string;
  posting_restricted_until?: string;
  posting_restricted_reason?: string;
  national_id?: string;
  national_id_masked?: boolean;
  tel_masked?: boolean;
  is_deleted?: boolean;
  anonymized_at?: string;
};

export type AdminDSARListItem = {
  id: number;
  user_id: string;
  user_name: string;
  tel: string;
  request_type: string;
  status: string;
  user_note?: string;
  admin_note?: string;
  created_at: string;
  updated_at: string;
  due_at?: string;
  completed_at?: string;
  deletion_executed_at?: string;
};

export type AdminDSARListResponse = {
  total: number;
  limit: number;
  offset: number;
  items: AdminDSARListItem[];
};

export type AccountDeletionReadiness = {
  can_delete: boolean;
  already_deleted: boolean;
  credit_balance: number;
  blockers: string[];
};

export type PrivacyBreachItem = {
  id: number;
  title: string;
  severity: string;
  status: string;
  discovered_at: string;
  summary: string;
};

export type PrivacyBreachListResponse = {
  total: number;
  items: PrivacyBreachItem[];
};

export type DpiaRecordItem = {
  id: number;
  title: string;
  processing_activity: string;
  risk_level: string;
  status: string;
};

export type DpiaListResponse = {
  total: number;
  items: DpiaRecordItem[];
};

export type RetentionJobListResponse = {
  items: Array<{
    job_id: string;
    name_th: string;
    description: string;
    retention_days: number;
    batch_runner: string;
    is_enabled: boolean;
    last_run_at?: string;
    last_deleted_count?: number;
  }>;
  batch_note: string;
};

export type DataProcessorAdminItem = {
  processor_id: number;
  name: string;
  purpose: string;
  data_categories: string;
  location: string;
  privacy_url?: string;
  dpa_status: string;
  is_active: boolean;
  sort_order: number;
};

export type DataProcessorAdminListResponse = {
  items: DataProcessorAdminItem[];
};

export type SuspendUserResponse = {
  ok: boolean;
  closed_without_bids: number;
  closed_with_refunds: number;
  refunded_bidder_count: number;
  refunded_bidder_baht: number;
  refunded_seller_listing_baht: number;
  closed_auction_ids?: string[];
};

export type AuctionListResponse = {
  total: number;
  limit: number;
  offset: number;
  items: Array<{
    auction_id: string;
    title: string;
    seller_id: string;
    seller_name?: string;
    winner_id?: string;
    winner_name?: string;
    status: string;
    current_bid: number;
    end_at: string;
    seller_shipped_at?: string;
    buyer_received_at?: string;
    shipment_status?: string;
    carrier_name?: string;
    tracking_number?: string;
  }>;
};

export type CategoryItem = {
  category_id: number;
  name: string;
  sort_order: number;
  is_active: boolean;
  is_system: boolean;
};

export type PlatformRevenue = {
  total_platform_share_baht: number;
  completed_payout_auctions: number;
  total_withdrawn_baht: number;
  available_balance_baht: number;
};

export type UserRegistrationStats = {
  year: number;
  items: Array<{ month: string; count: number }>;
  total: number;
};

export type MoneyFlowItem = {
  entry_type: string;
  user_id?: string;
  user_name?: string;
  created_at: string;
  charge_id?: string;
  auction_id?: string;
  auction_title?: string;
  amount: number;
  topup_paid?: number;
  topup_fee?: number;
  bid_amount?: number;
  status?: string;
  paid?: boolean;
  credited?: boolean;
  note?: string;
  reference_id?: string;
};

export type MoneyFlowListResponse = {
  total: number;
  limit: number;
  offset: number;
  items: MoneyFlowItem[];
};

export type MoneyFlowSummary = {
  total_user_credit_baht: number;
  total_topup_credited_baht: number;
  total_withdraw_completed_baht: number;
  escrow_held_baht: number;
  platform_revenue_baht: number;
  platform_withdrawn_baht: number;
};

export type MoneyFlowMonthlyReportItem = {
  month: string;
  topup_credited_baht: number;
  topup_count: number;
  topup_fee_baht: number;
  withdraw_completed_baht: number;
  withdraw_count: number;
  platform_fee_baht: number;
  platform_fee_count: number;
  platform_withdraw_baht: number;
  seller_payout_baht: number;
  auction_tx_count: number;
};

export type MoneyFlowMonthlyReport = {
  year: number;
  items: MoneyFlowMonthlyReportItem[];
  totals: Omit<MoneyFlowMonthlyReportItem, "month">;
};

export type ModerationActionItem = {
  action_id: number;
  admin_id: number;
  admin_name: string;
  action_type: string;
  target_type: string;
  target_id: string;
  summary: string;
  admin_note?: string;
  created_at: string;
};

export type ModerationActionListResponse = {
  total: number;
  limit: number;
  offset: number;
  items: ModerationActionItem[];
};

export type ModerationMonthlyReportItem = {
  month: string;
  report_accept: number;
  report_reject: number;
  admin_remove_auction: number;
  appeal_accept: number;
  appeal_reject: number;
  user_suspend: number;
  user_unsuspend: number;
  total: number;
};

export type ModerationMonthlyReport = {
  year: number;
  items: ModerationMonthlyReportItem[];
  totals: Omit<ModerationMonthlyReportItem, "month">;
};

export const MODERATION_ACTION_LABELS: Record<string, string> = {
  report_accept: "รับร้องเรียน",
  report_reject: "ปฏิเสธร้องเรียน",
  admin_remove_auction: "ลบรายการ (แอดมิน)",
  appeal_accept: "อนุมัติอุทธรณ์",
  appeal_reject: "ปฏิเสธอุทธรณ์",
  user_suspend: "ระงับบัญชี",
  user_unsuspend: "ปลดระงับบัญชี",
  dispute_refund_buyer: "บังคับคืน escrow",
  dispute_payout_seller: "บังคับโอนผู้ขาย",
  dispute_extend_ship: "ขยายกำหนดส่ง",
  dispute_extend_confirm: "ขยายกำหนดยืนยันรับ",
  posting_ban: "ห้ามโพส",
  posting_unban: "ปลดห้ามโพส",
  adjust_reputation: "ปรับคะแนน",
  withdraw_refund: "คืนเครดิตถอนเงิน",
};

export type InboxSummary = {
  pending_reports: number;
  pending_appeals: number;
  pending_ship: number;
  pending_confirm: number;
  stuck_withdrawals: number;
  active_auctions: number;
  total_urgent: number;
};

export type InboxResponse = {
  summary: InboxSummary;
  items: Array<{
    kind: string;
    id: string;
    title: string;
    subtitle: string;
    link_path: string;
    priority: number;
    occurred_at: string;
  }>;
};

export type AuctionDetail = AuctionListResponse["items"][number] & {
  description: string;
  category: string;
  start_price: number;
  total_bids: number;
  settled_at?: string;
  seller_payout_at?: string;
  buyer_escrow_refunded_at?: string;
  admin_ship_deadline_at?: string;
  admin_confirm_deadline_at?: string;
  created_at: string;
  updated_at: string;
  bids: Array<{ bidder_id: string; bidder_name: string; amount: number; created_at: string }>;
  reports: Array<{ report_id: number; reason: string; status: string; created_at: string }>;
  moderation: Array<{ action_id: number; action_type: string; summary: string; admin_name: string; created_at: string }>;
  shipment_events: Array<{ event_id: number; status: string; location?: string; note?: string; created_at: string }>;
};

export type PlatformSettings = {
  fulfillment: Record<string, number>;
  fees: Record<string, number>;
  listing: Record<string, number>;
  notifications: Record<string, string | null>;
};

export type AnnouncementItem = {
  announcement_id: number;
  title: string;
  body: string;
  link_url?: string;
  severity: "info" | "warning" | "critical";
  is_active: boolean;
  starts_at: string;
  ends_at?: string;
  created_at: string;
  updated_at: string;
};

export function exportCsvUrl(path: string) {
  return `${API_BASE}${path}`;
}

export const adminApi = {
  login: (email: string, password: string) =>
    apiFetch<AdminProfile>("/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => apiFetch<{ ok: boolean }>("/admin/logout", { method: "POST" }),
  me: () => apiFetch<AdminProfile>("/admin/me"),
  dashboard: () => apiFetch<DashboardStats>("/admin/dashboard/stats"),
  userRegistrationStats: (year?: number) =>
    apiFetch<UserRegistrationStats>(
      year ? `/admin/analytics/user-registrations?year=${year}` : "/admin/analytics/user-registrations"
    ),
  moneyFlowSummary: () => apiFetch<MoneyFlowSummary>("/admin/money-flow/summary"),
  moneyFlow: (
    q = "",
    filter = "all",
    limit = TABLE_PAGE_SIZE,
    offset = 0,
    sort?: string,
    order?: SortDir
  ) =>
    apiFetch<MoneyFlowListResponse>(
      `/admin/money-flow${tableListQuery({ q, filter, limit, offset, sort, order })}`
    ),
  moneyFlowMonthlyReport: (year?: number) =>
    apiFetch<MoneyFlowMonthlyReport>(
      year ? `/admin/money-flow/monthly-report?year=${year}` : "/admin/money-flow/monthly-report"
    ),
  users: (q = "", limit = TABLE_PAGE_SIZE, offset = 0, sort?: string, order?: SortDir, creditDebt = false) =>
    apiFetch<UserListResponse>(
      `/admin/users${tableListQuery({ q, limit, offset, sort, order, credit_debt: creditDebt ? "1" : undefined })}`
    ),
  user: (id: string) => apiFetch<UserDetail>(`/admin/users/${encodeURIComponent(id)}`),
  revealUserSensitive: (id: string, field: string) =>
    apiFetch<{ field: string; value: string }>(`/admin/users/${encodeURIComponent(id)}/reveal-sensitive`, {
      method: "POST",
      body: JSON.stringify({ field }),
    }),
  userTransactions: (
    id: string,
    q = "",
    filter = "all",
    limit = TABLE_PAGE_SIZE,
    offset = 0,
    sort?: string,
    order?: SortDir
  ) =>
    apiFetch<MoneyFlowListResponse>(
      `/admin/users/${encodeURIComponent(id)}/transactions${tableListQuery({ q, filter, limit, offset, sort, order })}`
    ),
  suspendUser: (id: string, reason: string) =>
    apiFetch<SuspendUserResponse>(`/admin/users/${encodeURIComponent(id)}/suspend`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  unsuspendUser: (id: string) =>
    apiFetch<{ ok: boolean }>(`/admin/users/${encodeURIComponent(id)}/unsuspend`, {
      method: "POST",
    }),
  auctions: (
    scope = "active",
    limit = TABLE_PAGE_SIZE,
    offset = 0,
    q = "",
    sort?: string,
    order?: SortDir
  ) =>
    apiFetch<AuctionListResponse>(
      `/admin/auctions${tableListQuery({ scope, limit, offset, q, sort, order })}`
    ),
  removeActiveAuction: (auctionId: string, admin_note = "") =>
    apiFetch<{
      ok: boolean;
      auction_id: string;
      refunded_bidder_count: number;
      rewarded_reporter_count: number;
    }>(`/admin/auctions/${encodeURIComponent(auctionId)}/remove`, {
      method: "POST",
      body: JSON.stringify({ admin_note }),
    }),
  updateShipment: (
    auctionId: string,
    body: {
      carrier_name?: string;
      tracking_number?: string;
      shipment_status?: string;
      location?: string;
      note?: string;
    }
  ) =>
    apiFetch<{ ok: boolean }>(`/admin/shipments/${auctionId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  categories: () => apiFetch<{ items: CategoryItem[] }>("/admin/categories"),
  createCategory: (name: string, sort_order: number) =>
    apiFetch<CategoryItem>("/admin/categories", {
      method: "POST",
      body: JSON.stringify({ name, sort_order }),
    }),
  updateCategory: (
    id: number,
    body: Partial<{ name: string; sort_order: number; is_active: boolean }>
  ) =>
    apiFetch<CategoryItem>(`/admin/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  deleteCategory: (id: number) =>
    apiFetch<{ ok: boolean }>(`/admin/categories/${id}`, { method: "DELETE" }),
  platformRevenue: () => apiFetch<PlatformRevenue>("/admin/platform/revenue"),
  platformWithdraw: (amount_baht: number) =>
    apiFetch<PlatformRevenue & { withdrawal_id: number; status: string }>("/admin/platform/withdraw", {
      method: "POST",
      body: JSON.stringify({ amount_baht }),
    }),
  reports: (
    status = "pending",
    limit = TABLE_PAGE_SIZE,
    offset = 0,
    q = "",
    sort?: string,
    order?: SortDir
  ) =>
    apiFetch<{
      total: number;
      limit: number;
      offset: number;
      items: Array<{
        report_count: number;
        report_id: number;
        auction_id: string;
        auction_title: string;
        auction_status: string;
        auction_total_bids: number;
        seller_id: string;
        seller_name?: string;
        reporter_names?: string;
        reason: string;
        status: string;
        created_at: string;
      }>;
    }>(`/admin/reports${tableListQuery({ status, limit, offset, q, sort, order })}`),
  acceptReport: (id: number, admin_note = "") =>
    apiFetch<{
      ok: boolean;
      auction_id: string;
      refunded_bidder_count: number;
      refunded_bidder_baht: number;
      penalized_bidder_count: number;
    }>(`/admin/reports/${id}/accept`, {
      method: "POST",
      body: JSON.stringify({ admin_note }),
    }),
  rejectReport: (id: number, admin_note = "") =>
    apiFetch<{ ok: boolean }>(`/admin/reports/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ admin_note }),
    }),
  appeals: (
    status = "pending",
    limit = TABLE_PAGE_SIZE,
    offset = 0,
    q = "",
    sort?: string,
    order?: SortDir
  ) =>
    apiFetch<{
      total: number;
      limit: number;
      offset: number;
      items: Array<{
        appeal_id: number;
        user_id: string;
        user_name?: string;
        user_tel: string;
        reason: string;
        status: string;
        restricted_until?: string;
        restricted_reason?: string;
        reputation_points: number;
        created_at: string;
      }>;
    }>(`/admin/appeals${tableListQuery({ status, limit, offset, q, sort, order })}`),
  acceptAppeal: (id: number, admin_note = "") =>
    apiFetch<{ ok: boolean }>(`/admin/appeals/${id}/accept`, {
      method: "POST",
      body: JSON.stringify({ admin_note }),
    }),
  rejectAppeal: (id: number, admin_note = "") =>
    apiFetch<{ ok: boolean }>(`/admin/appeals/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ admin_note }),
    }),
  moderationActions: (
    actionType = "all",
    limit = TABLE_PAGE_SIZE,
    offset = 0,
    q = "",
    sort?: string,
    order?: SortDir
  ) =>
    apiFetch<ModerationActionListResponse>(
      `/admin/moderation-actions${tableListQuery({ action_type: actionType, limit, offset, q, sort, order })}`
    ),
  moderationMonthlyReport: (year?: number) =>
    apiFetch<ModerationMonthlyReport>(
      year
        ? `/admin/moderation-actions/monthly-report?year=${year}`
        : "/admin/moderation-actions/monthly-report"
    ),
  inbox: (limit = 20) => apiFetch<InboxResponse>(`/admin/inbox?limit=${limit}`),
  search: (q: string) => apiFetch<{ items: Array<{ kind: string; id: string; title: string; subtitle: string; link_path: string }> }>(`/admin/search?q=${encodeURIComponent(q)}`),
  auctionDetail: (id: string) => apiFetch<AuctionDetail>(`/admin/auctions/${encodeURIComponent(id)}/detail`),
  forceRefundBuyer: (auctionId: string, admin_note = "") =>
    apiFetch<{ ok: boolean }>(`/admin/auctions/${encodeURIComponent(auctionId)}/dispute/refund-buyer`, {
      method: "POST",
      body: JSON.stringify({ admin_note }),
    }),
  forcePayoutSeller: (auctionId: string, admin_note = "") =>
    apiFetch<{ ok: boolean }>(`/admin/auctions/${encodeURIComponent(auctionId)}/dispute/payout-seller`, {
      method: "POST",
      body: JSON.stringify({ admin_note }),
    }),
  extendShipDeadline: (auctionId: string, extend_days: number, admin_note = "") =>
    apiFetch<{ ok: boolean }>(`/admin/auctions/${encodeURIComponent(auctionId)}/dispute/extend-ship`, {
      method: "POST",
      body: JSON.stringify({ extend_days, admin_note }),
    }),
  extendConfirmDeadline: (auctionId: string, extend_days: number, admin_note = "") =>
    apiFetch<{ ok: boolean }>(`/admin/auctions/${encodeURIComponent(auctionId)}/dispute/extend-confirm`, {
      method: "POST",
      body: JSON.stringify({ extend_days, admin_note }),
    }),
  applyPostingBan: (userId: string, days: number, reason: string) =>
    apiFetch<{ ok: boolean }>(`/admin/users/${encodeURIComponent(userId)}/posting-ban`, {
      method: "POST",
      body: JSON.stringify({ days, reason }),
    }),
  clearPostingBan: (userId: string, admin_note = "") =>
    apiFetch<{ ok: boolean }>(`/admin/users/${encodeURIComponent(userId)}/posting-unban`, {
      method: "POST",
      body: JSON.stringify({ admin_note }),
    }),
  adjustReputation: (userId: string, delta: number, note: string) =>
    apiFetch<{ ok: boolean }>(`/admin/users/${encodeURIComponent(userId)}/adjust-reputation`, {
      method: "POST",
      body: JSON.stringify({ delta, note }),
    }),
  userModerationHistory: (userId: string) =>
    apiFetch<{ items: ModerationActionItem[] }>(`/admin/users/${encodeURIComponent(userId)}/moderation-history`),
  userWithdrawals: (status = "all", q = "", limit = TABLE_PAGE_SIZE, offset = 0, sort?: string, order?: SortDir) =>
    apiFetch<{
      total: number;
      limit: number;
      offset: number;
      items: Array<{
        withdrawal_id: number;
        user_id: string;
        user_name: string;
        amount: number;
        fee_amount: number;
        transfer_amount: number;
        status: string;
        omise_transfer_id?: string;
        failure_reason?: string;
        created_at: string;
        updated_at: string;
      }>;
    }>(`/admin/user-withdrawals${tableListQuery({ status, q, limit, offset, sort, order })}`),
  refundUserWithdrawal: (id: number, admin_note = "") =>
    apiFetch<{ ok: boolean }>(`/admin/user-withdrawals/${id}/refund`, {
      method: "POST",
      body: JSON.stringify({ admin_note }),
    }),
  businessAnalytics: (year?: number) =>
    apiFetch<{ year: number; items: Array<{ month: string; gmv_baht: number; closed_auctions: number; opened_auctions: number; reports_count: number; no_ship_refunds: number }> }>(
      year ? `/admin/analytics/business?year=${year}` : "/admin/analytics/business"
    ),
  categoryAnalytics: () =>
    apiFetch<{ items: Array<{ category_name: string; auction_count: number; closed_count: number; gmv_baht: number; report_count: number }> }>(
      "/admin/analytics/categories"
    ),
  suspiciousBids: (limit = 20, offset = 0) =>
    apiFetch<{
      total: number;
      limit: number;
      offset: number;
      items: Array<{ auction_id: string; auction_title: string; seller_id: string; bidder_id: string; bidder_name: string; bid_count: number; last_bid_at: string; flag_reason: string }>;
    }>(`/admin/analytics/suspicious-bids?limit=${limit}&offset=${offset}`),
  platformSettings: () => apiFetch<PlatformSettings>("/admin/settings/platform"),
  updatePlatformSettings: (body: Partial<PlatformSettings>) =>
    apiFetch<{ ok: boolean }>("/admin/settings/platform", { method: "PATCH", body: JSON.stringify(body) }),
  testNotification: () => apiFetch<{ ok: boolean }>("/admin/settings/test-notification", { method: "POST" }),
  announcements: () => apiFetch<{ items: AnnouncementItem[] }>("/admin/announcements"),
  createAnnouncement: (body: Partial<AnnouncementItem>) =>
    apiFetch<AnnouncementItem>("/admin/announcements", { method: "POST", body: JSON.stringify(body) }),
  updateAnnouncement: (id: number, body: Partial<AnnouncementItem>) =>
    apiFetch<{ ok: boolean }>(`/admin/announcements/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteAnnouncement: (id: number) =>
    apiFetch<{ ok: boolean }>(`/admin/announcements/${id}`, { method: "DELETE" }),
  dsarRequests: (status = "pending", limit = TABLE_PAGE_SIZE, offset = 0) =>
    apiFetch<AdminDSARListResponse>(
      `/admin/dsar-requests?status=${encodeURIComponent(status)}&limit=${limit}&offset=${offset}`
    ),
  updateDsarRequest: (id: number, body: { status: string; admin_note?: string }) =>
    apiFetch<{ ok: boolean }>(`/admin/dsar-requests/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  getDeletionReadiness: (userId: string) =>
    apiFetch<AccountDeletionReadiness>(`/admin/users/${encodeURIComponent(userId)}/deletion-readiness`),
  executeAccountDeletion: (userId: string, dsarRequestId?: number) =>
    apiFetch<{ ok: boolean }>(`/admin/users/${encodeURIComponent(userId)}/execute-deletion`, {
      method: "POST",
      body: JSON.stringify({ dsar_request_id: dsarRequestId ?? 0 }),
    }),
  listPrivacyBreaches: (limit = 20, offset = 0) =>
    apiFetch<PrivacyBreachListResponse>(`/admin/privacy/breaches?limit=${limit}&offset=${offset}`),
  createPrivacyBreach: (body: Partial<PrivacyBreachItem>) =>
    apiFetch<PrivacyBreachItem>("/admin/privacy/breaches", { method: "POST", body: JSON.stringify(body) }),
  listDpiaRecords: (limit = 20, offset = 0) =>
    apiFetch<DpiaListResponse>(`/admin/privacy/dpia?limit=${limit}&offset=${offset}`),
  createDpiaRecord: (body: Partial<DpiaRecordItem>) =>
    apiFetch<DpiaRecordItem>("/admin/privacy/dpia", { method: "POST", body: JSON.stringify(body) }),
  listRetentionJobs: () => apiFetch<RetentionJobListResponse>("/admin/privacy/retention-jobs"),
  listDataProcessors: () => apiFetch<DataProcessorAdminListResponse>("/admin/privacy/data-processors"),
  createDataProcessor: (body: Partial<DataProcessorAdminItem>) =>
    apiFetch<DataProcessorAdminItem>("/admin/privacy/data-processors", { method: "POST", body: JSON.stringify(body) }),
  updateDataProcessor: (id: number, body: Partial<DataProcessorAdminItem>) =>
    apiFetch<{ ok: boolean }>(`/admin/privacy/data-processors/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteDataProcessor: (id: number) =>
    apiFetch<{ ok: boolean }>(`/admin/privacy/data-processors/${id}`, { method: "DELETE" }),
};

export function formatBaht(n: number) {
  return new Intl.NumberFormat("th-TH").format(n) + " บาท";
}

export function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("th-TH");
}

export function formatMonthLabel(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("th-TH", { year: "numeric", month: "long" });
}
