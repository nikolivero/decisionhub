export function SectionTitle({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className="flex flex-col gap-4 border-b pb-5 md:flex-row md:items-end md:justify-between"
      style={{ borderColor: "color-mix(in srgb, var(--app-border) 85%, transparent)" }}
    >
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
          {eyebrow}
        </p>
        <h2 className="mt-2 font-display text-3xl" style={{ color: "var(--app-card-foreground)" }}>
          {title}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}
