export type AuditSource = "ACCOUNT" | "ROLE";

export type AuditEntry = {
  id: string;
  source: AuditSource;
  at: string;
  actor_id: number | null;
  actor_name: string | null;
  target_id: number;
  target_name: string;
  target_detail: string | null;
  action: string;
  reason: string;
  before_values: Record<string, unknown>;
  after_values: Record<string, unknown>;
};

export type AuditPage = {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: AuditEntry[];
};

export type AuditFilters = {
  q?: string;
  source?: AuditSource;
  user_id?: number;
  page?: number;
  page_size?: number;
};
