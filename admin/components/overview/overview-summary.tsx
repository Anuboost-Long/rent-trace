import { getQueues, waitingTotal } from "./admin-queues";

export default async function OverviewSummary() {
  const total = waitingTotal(await getQueues());

  return (
    <p className="mt-1 text-body text-fg-secondary">
      {total === 0
        ? "Nothing is waiting for you."
        : `${total} ${total === 1 ? "item needs" : "items need"} a decision.`}
    </p>
  );
}
