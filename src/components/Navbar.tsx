"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { sanitizeHref } from "@/lib/validation";
import type { NavLinkConfig } from "@/types/portfolio";

interface NavbarProps {
  displayName: string;
  navLinks: NavLinkConfig[];
}

export function Navbar({ displayName, navLinks }: NavbarProps) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const open = openPath === pathname;
  const visibleLinks = navLinks
    .filter((item) => item.visible)
    .flatMap((item) => {
      const href = sanitizeHref(item.href);
      return href ? [{ ...item, href }] : [];
    });

  function renderLinks() {
    return visibleLinks.map(({ href, label }) => {
      const active =
        pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
      return (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          onClick={() => setOpenPath(null)}
          className={`rounded-md px-2 py-2 text-sm transition hover:bg-[var(--alt)] ${active ? "font-semibold text-[var(--accent)]" : "text-[var(--text-secondary)]"}`}
        >
          {label}
        </Link>
      );
    });
  }

  return (
    <header
      className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface-elevated)]"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpenPath(null);
          menuButton.current?.focus();
        }
      }}
    >
      <div className="editorial-wrap flex min-h-16 items-center gap-2">
        <Link
          href="/"
          onClick={() => setOpenPath(null)}
          className="mr-auto flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--text-primary)]"
        >
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-md bg-[#344bb8] text-[10px] tracking-wider text-[#f5f5e8]"
          >
            {displayName
              .split(/\s+/)
              .map((word) => word[0])
              .slice(0, 2)
              .join("")}
          </span>
          <span>{displayName}</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center lg:flex"
        >
          {renderLinks()}
        </nav>

        <ThemeToggle />
        <button
          ref={menuButton}
          type="button"
          onClick={() => setOpenPath(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="compact-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--border)] text-[var(--text-primary)] lg:hidden"
        >
          {open ? (
            <X size={17} aria-hidden="true" />
          ) : (
            <Menu size={17} aria-hidden="true" />
          )}
        </button>
      </div>

      <nav
        id="compact-navigation"
        aria-label="Primary navigation"
        hidden={!open}
        className="border-t border-[var(--border)] bg-[var(--bg)] lg:hidden"
      >
        <div className="editorial-wrap grid max-h-[70dvh] grid-cols-2 gap-1 overflow-y-auto py-3 sm:grid-cols-4">
          {renderLinks()}
        </div>
      </nav>
    </header>
  );
}
