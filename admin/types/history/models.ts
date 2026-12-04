export type HistoryEntity =
  "property" | "unit" | "tenancy" | "condition" | "document" | "record";

export type ChangeEntry = {
  id: number;
  created_at: string;
  entity: HistoryEntity;
  entity_id: number | null;
  entity_label: string;
  action: string;
  actor_name: string | null;
  on_behalf_of_name: string | null;
  reason: string;
  before_values: Record<string, unknown>;
  after_values: Record<string, unknown>;
  request_id: number | null;
};
