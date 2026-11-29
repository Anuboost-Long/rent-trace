type PageHeaderProp = Readonly<{
  title: string;
  description?: string;
  action?: React.ReactNode;
}>;

export default function PageHeader({
  title,
  description,
  action,
}: PageHeaderProp) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-heading">{title}</h1>
        {description && (
          <p className="mt-1 max-w-[65ch] text-fg-secondary">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
