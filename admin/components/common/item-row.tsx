type ItemRowProp = Readonly<{
  children: React.ReactNode;
  actions?: React.ReactNode;
}>;

export default function ItemRow({ children, actions }: ItemRowProp) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="min-w-0 max-w-[65ch] sm:flex-1">{children}</div>
      {actions && (
        <div className="flex flex-wrap gap-2 empty:hidden max-sm:[&_button]:min-h-11 max-sm:[&_button]:flex-1 max-sm:[&>div]:contents sm:shrink-0 sm:justify-end">
          {actions}
        </div>
      )}
    </div>
  );
}
