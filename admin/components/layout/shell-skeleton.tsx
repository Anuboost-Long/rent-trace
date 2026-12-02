import Skeleton from "@/components/common/loading/skeleton";

import ContentSkeleton from "./content-skeleton";

export default function ShellSkeleton() {
  return (
    <div aria-busy className="flex min-h-screen">
      <aside
        aria-hidden
        className="hidden w-60 shrink-0 flex-col gap-6 border-r border-default p-4 lg:flex"
      >
        <div>
          <Skeleton className="h-6 w-28" />
          <Skeleton className="mt-2 h-4 w-16" />
        </div>
        <div className="flex flex-col gap-1">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-10" />
          ))}
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          aria-hidden
          className="flex h-16 shrink-0 items-center justify-between border-b border-default bg-background px-4 sm:px-6 lg:hidden"
        >
          <Skeleton className="size-11" />
          <Skeleton className="size-10 rounded-full" />
        </div>
        <main className="flex-1 bg-subtle px-4 py-5 sm:px-6 lg:p-8">
          <ContentSkeleton />
        </main>
      </div>
    </div>
  );
}
