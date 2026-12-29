import { cn } from "@/lib/utils";

type Tone = "neutral" | "accent" | "success" | "warning";

const TONE_CLASS: Record<Tone, string> = {
  neutral:
    "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]",
  accent:
    "border-[var(--accent)]/20 bg-[var(--accent-soft)] text-[var(--accent)]",
  success:
    "border-[var(--success)]/20 bg-[var(--success-soft)] text-[var(--success)]",
  warning:
    "border-[var(--warning)]/20 bg-[var(--warning-soft)] text-[var(--warning)]",
};

export function StatusBadge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        TONE_CLASS[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
