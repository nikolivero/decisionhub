import { cn } from "@/lib/utils/cn";
import type { CSSProperties } from "react";

export function Badge({
  className,
  children,
  style,
  tone = "muted"
}: {
  className?: string;
  children: React.ReactNode;
  style?: CSSProperties;
  tone?: "muted" | "success" | "warning" | "danger" | "primary";
}) {
  const toneClass =
    tone === "success"
      ? "status-success"
      : tone === "warning"
        ? "status-warning"
        : tone === "danger"
          ? "status-danger"
          : tone === "primary"
            ? "status-primary"
            : "status-muted";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.18em]",
        toneClass,
        className
      )}
      style={style}
    >
      {children}
    </span>
  );
}
