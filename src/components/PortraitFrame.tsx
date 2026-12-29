import { cn } from "@/lib/utils";

interface PortraitFrameProps {
  src?: string;
  alt: string;
  displayName: string;
  subtitle?: string;
  className?: string;
}

/**
 * Displays ONLY a verified user-uploaded portrait; otherwise renders
 * the minimalist editorial PS monogram card from the reference design.
 */
export function PortraitFrame({
  src,
  alt,
  displayName,
  className,
}: PortraitFrameProps) {
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "PS";

  if (src && src.trim().length > 0) {
    return (
      <div
        className={cn(
          "relative aspect-[4/5] overflow-hidden rounded-[28px] bg-[var(--alt)]",
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={cn("editorial-mono", className)}
      aria-label={alt}
      role="img"
    >
      <small className="text-[13px] text-[var(--text-secondary)]">
        Science. Research.
      </small>
      <b>{initials}</b>
      <small className="text-[13px] text-[var(--text-secondary)]">
        Technology. Impact.
      </small>
    </div>
  );
}
