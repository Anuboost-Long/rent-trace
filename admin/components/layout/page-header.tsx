import clsx from "clsx";

type PageHeaderProp = Readonly<{
  title: string;
  description?: string;
  hideTitle?: boolean;
}>;

export default function PageHeader({
  title,
  description,
  hideTitle = false,
}: PageHeaderProp) {
  return (
    <div className="mb-6">
      <h1 className={clsx("text-heading", hideTitle && "sr-only")}>{title}</h1>
      {description && (
        <p className={clsx("text-fg-secondary", !hideTitle && "mt-1")}>
          {description}
        </p>
      )}
    </div>
  );
}
