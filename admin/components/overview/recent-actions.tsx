import LocalTime from "@/components/common/local-time";
import Section from "@/components/common/section";
import { ActivityLabel } from "@/constants/overview";
import { Route } from "@/constants/web-routes";
import type { ActivityEntry } from "@/types/overview/models";
import Link from "next/link";

const fullName = (person: { first_name: string; last_name: string }) =>
  `${person.first_name} ${person.last_name}`;

export default function RecentActions({
  activity,
}: Readonly<{ activity: ActivityEntry[] }>) {
  return (
    <Section title="Recent admin actions" flush>
      <div className="rounded-xl border border-default bg-background">
        {activity.length === 0 ? (
          <p className="p-4 text-body-sm text-fg-secondary">
            Nothing has changed yet.
          </p>
        ) : (
          <ol className="divide-y divide-default">
            {activity.map((entry) => (
              <li
                key={`${entry.at}-${entry.action}-${entry.person.id}`}
                className="px-4 py-3"
              >
                <p className="wrap-anywhere text-body-sm">
                  <span className="font-medium">
                    {entry.by ? fullName(entry.by) : "Someone"}
                  </span>{" "}
                  {ActivityLabel[entry.action] ?? "changed"}{" "}
                  <Link
                    href={Route.admin.user(entry.person.id)}
                    className="font-medium text-fg-brand hover:underline"
                  >
                    {fullName(entry.person)}
                  </Link>
                </p>
                <p className="mt-0.5 text-caption font-normal text-fg-secondary">
                  <LocalTime iso={entry.at} withTime />
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Section>
  );
}
