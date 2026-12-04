import type { HistoryEntity } from "@/types/history/models";

export const HistoryEntityLabel: Record<HistoryEntity, string> = {
  property: "Property",
  unit: "Unit",
  tenancy: "Tenancy",
  condition: "Condition note",
  document: "Paper",
  record: "Record",
};

export const HistoryFilters: { label: string; entity?: HistoryEntity }[] = [
  { label: "Everything" },
  { label: "Properties", entity: "property" },
  { label: "Units", entity: "unit" },
  { label: "Tenancies", entity: "tenancy" },
  { label: "Condition notes", entity: "condition" },
  { label: "Papers", entity: "document" },
];

const words = (text: string) =>
  text
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());

export const actionLabel = words;

export const fieldLabel = words;

export const valueText = (value: unknown) =>
  value === null || value === undefined || value === ""
    ? "none"
    : typeof value === "object"
      ? JSON.stringify(value)
      : String(value);
