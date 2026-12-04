import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

type PaginationProp = Readonly<{
  page: number;
  totalPages: number;
  count: number;
  hrefForPage: (page: number) => string;
  embedded?: boolean;
}>;

const controlClass =
  "grid size-11 place-items-center rounded-lg text-fg-secondary hover:bg-muted hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border";

export default function Pagination({
  page,
  totalPages,
  count,
  hrefForPage,
  embedded = false,
}: PaginationProp) {
  return (
    <nav
      aria-label="Pagination"
      className={
        embedded
          ? "flex flex-wrap items-center justify-between gap-2 border-t border-default px-4 py-2 text-body-sm"
          : "mt-4 flex flex-wrap items-center justify-between gap-2 text-body-sm"
      }
    >
      <p className="text-fg-secondary">
        {count} {count === 1 ? "result" : "results"} · Page {page} of{" "}
        {totalPages}
      </p>
      <div className="flex items-center gap-1">
        {page > 1 ? (
          <Link
            href={hrefForPage(page - 1)}
            aria-label="Previous page"
            className={controlClass}
          >
            <ChevronLeft aria-hidden className="size-5" />
          </Link>
        ) : (
          <span
            aria-label="Previous page unavailable"
            aria-disabled="true"
            className={`${controlClass} opacity-40`}
          >
            <ChevronLeft aria-hidden className="size-5" />
          </span>
        )}
        {page < totalPages ? (
          <Link
            href={hrefForPage(page + 1)}
            aria-label="Next page"
            className={controlClass}
          >
            <ChevronRight aria-hidden className="size-5" />
          </Link>
        ) : (
          <span
            aria-label="Next page unavailable"
            aria-disabled="true"
            className={`${controlClass} opacity-40`}
          >
            <ChevronRight aria-hidden className="size-5" />
          </span>
        )}
      </div>
    </nav>
  );
}
