import clsx from "clsx";

type SurfaceListProp = Readonly<{
  className?: string;
  children: React.ReactNode;
}>;

export default function SurfaceList({ className, children }: SurfaceListProp) {
  return (
    <ul
      className={clsx(
        "divide-y divide-default overflow-hidden rounded-xl border border-default bg-background",
        className,
      )}
    >
      {children}
    </ul>
  );
}
