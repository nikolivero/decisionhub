import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

const variants = {
  primary:
    "bg-[var(--app-primary)] text-[var(--app-primary-foreground)] hover:opacity-95",
  secondary:
    "bg-[var(--app-secondary)] text-[var(--app-secondary-foreground)] hover:opacity-95",
  ghost:
    "bg-transparent text-[var(--app-foreground)] hover:bg-[var(--app-muted)]",
  accent:
    "bg-[var(--app-accent)] text-[var(--app-accent-foreground)] hover:opacity-95",
  destructive:
    "bg-[var(--app-danger)] text-white hover:opacity-95",
  outline:
    "border border-[color:var(--app-border)] bg-transparent text-[var(--app-card-foreground)] hover:bg-[var(--app-muted)]"
};

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--app-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--app-card)] disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
