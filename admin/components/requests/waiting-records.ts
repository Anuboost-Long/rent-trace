import type { Correction } from "@/types/corrections/models";
import type { Removal } from "@/types/removals/models";

export const waitingRecordIds = (
  corrections: Correction[],
  removals: Removal[],
) => [
  ...corrections
    .filter((correction) => correction.status === "PENDING_REVIEW")
    .map((correction) => correction.record_id),
  ...removals
    .filter((removal) => removal.status === "PENDING_REVIEW")
    .flatMap((removal) => removal.items.map((item) => item.record_id)),
];
