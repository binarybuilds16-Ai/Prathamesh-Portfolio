import Link from "next/link";
import type { Profile } from "@/types/portfolio";

interface FooterProps {
  profile: Profile;
}

export function Footer({ profile }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg)] py-8 text-center text-[13px] text-[var(--text-secondary)]">
      <div className="editorial-wrap flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p>© {year} {profile.displayName}</p>
        <div className="flex flex-wrap justify-center gap-5">
          <Link href="/about" className="hover:text-[var(--text-primary)]">About</Link>
          <Link href="/publications" className="hover:text-[var(--text-primary)]">Publications</Link>
          <Link href="/certifications" className="hover:text-[var(--text-primary)]">Certifications</Link>
          <Link href="/ventures" className="hover:text-[var(--text-primary)]">Binary Builds</Link>
          <Link href="/resume" className="hover:text-[var(--text-primary)]">Résumé</Link>
          <Link href="/gallery" className="hover:text-[var(--text-primary)]">Gallery</Link>
          <Link href="/contact" className="hover:text-[var(--text-primary)]">Contact</Link>
          <Link href="/admin" className="hover:text-[var(--text-primary)]">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
