"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { NavLinkConfig } from "@/types/portfolio";

interface NavbarProps {
  displayName: string;
  navLinks: NavLinkConfig[];
}

export function Navbar({ displayName, navLinks }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const visibleLinks = navLinks.filter((l) => l.visible);
  const primaryLinks = [
    { label: "About", href: "/about" },
    { label: "Experience", href: "/experience" },
    { label: "Research", href: "/research" },
    { label: "Binary Builds", href: "/ventures" },
    { label: "Résumé", href: "/resume" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header
      className="sticky top-0 z-50 border-b border-[var(--border)] text-[13px]"
      style={{
        backgroundColor: "var(--surface-elevated)",
        backdropFilter: "saturate(180%) blur(20px)",
        WebkitBackdropFilter: "saturate(180%) blur(20px)",
      }}
    >
      <div className="editorial-wrap flex items-center justify-between gap-3 py-3">
        <Link
          href="/"
          className="font-semibold tracking-tight text-[var(--text-primary)]"
        >
          {displayName}
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 md:flex"
        >
          {primaryLinks.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "font-medium text-[var(--accent)]"
                    : "text-[var(--text-primary)] opacity-85 transition hover:opacity-100"
                }
              >
                {item.label}
              </Link>
            );
          })}
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-primary)]"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--border)] bg-[var(--bg)] px-[6vw] py-4 md:hidden"
        >
          <div className="grid grid-cols-2 gap-2.5">
            {visibleLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-2 py-1.5 text-sm text-[var(--text-primary)] hover:bg-[var(--alt)]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="rounded-xl px-2 py-1.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--alt)]"
            >
              Admin
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
