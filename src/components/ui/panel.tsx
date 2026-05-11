import type { CSSProperties } from "react";
import { cn } from "@/lib/utils/cn";

export function Panel({
  className,
  children,
  style
}: {
  className?: string;
  children: React.ReactNode;
  style?: CSSProperties;
}) {
  return (
    <section className={cn("panel", className)} style={style}>
      {children}
    </section>
  );
}
