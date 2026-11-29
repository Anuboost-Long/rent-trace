import clsx from "clsx";
import { useId } from "react";

type SectionProp = Readonly<{
  title: string;
  hint?: React.ReactNode;
  action?: React.ReactNode;
  flush?: boolean;
  className?: string;
  children?: React.ReactNode;
}>;

export default function Section({
  title,
  hint,
  action,
  flush = false,
  className,
  children,
}: SectionProp) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={clsx(!flush && "mt-10", className)}
    >
      <div className="flex items-end justify-between gap-x-4">
        <h2 id={headingId} className="min-w-0 text-section">
          {title}
        </h2>
        {action}
      </div>
      {hint && (
        <p className="mt-1 max-w-[65ch] text-body-sm text-fg-secondary">
          {hint}
        </p>
      )}
      <div className="mt-3">{children}</div>
    </section>
  );
}
