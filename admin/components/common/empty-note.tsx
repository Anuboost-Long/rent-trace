export default function EmptyNote({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <p className="rounded-xl border border-dashed border-strong px-4 py-6 text-body-sm text-fg-secondary">
      {children}
    </p>
  );
}
