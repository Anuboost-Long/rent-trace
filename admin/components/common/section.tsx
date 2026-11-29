import clsx from "clsx";
import { useId } from "react";

type SectionProp = Readonly<{
  title: string;
  hint?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}>;

export default function Section({
  title,
  hint,
  action,
  className,
  children,
}: SectionProp) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className={clsx("mt-10", className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h2 id={headingId} className="text-section">
            {title}
          </h2>
          {hint && (
            <p className="mt-1 max-w-[65ch] text-body-sm text-fg-secondary">
              {hint}
            </p>
          )}
        </div>
        {action}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}
