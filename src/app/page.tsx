import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { DeviceScrollStage } from "@/components/DeviceScrollStage";
import { ShadeWaveSelector } from "@/components/ShadeWaveSelector";
import { CareerTimeline } from "@/components/CareerTimeline";
import { PublicationsIndex } from "@/components/PublicationsIndex";
import { BinaryBuildsShowcase } from "@/components/BinaryBuildsShowcase";
import { CredentialsShowcase } from "@/components/CredentialsShowcase";

export default async function HomePage() {
  const store = await readStore();
  const { profile } = store;

  const research = sortPublished(store.researchProjects);
  const publications = sortPublished(store.publications);
  const certifications = sortPublished(store.certifications);
  const projects = sortPublished(store.techProjects);
  const resumeVersions = store.resumeVersions.filter((v) => v.published);

  return (
    <div>
      {/* 1. Bold Poster Hero (Katran + Hot Take scale & contrast) */}
      <section className="editorial-wrap pb-20 pt-10 sm:pb-24 sm:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.35fr_0.9fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <span className="status-dot-live h-2 w-2 rounded-full bg-[#12754a]" />
              {profile.designation} · {profile.organization}
            </div>

            <h1 className="font-display mt-6 text-[clamp(3.1rem,8.4vw,6.8rem)] leading-[0.92] tracking-[-0.045em] text-[var(--text-primary)]">
              Prathamesh
              <br />
              <span className="text-[var(--accent)]">Salunkhe.</span>
            </h1>

            <p className="mt-6 max-w-[38ch] text-[clamp(1.1rem,1rem+0.5vw,1.35rem)] font-medium leading-[1.4] text-[var(--text-secondary)]">
              Clinical research professional, M.Pharm in Pharmaceutical Quality
              Assurance, and builder of{" "}
              <strong className="text-[var(--text-primary)]">Binary Builds</strong>.
              Based in Mumbai.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#command-stage"
                className="editorial-btn editorial-btn-main px-7 py-3.5 text-[15px]"
              >
                See my work
                <ArrowRight className="btn-arrow h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/resume"
                className="editorial-btn editorial-btn-ink px-7 py-3.5 text-[15px]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Interactive CV
              </Link>
              <a href="#contact" className="editorial-btn px-6 py-3.5 text-[15px]">
                Contact
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[340px] lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] border-[3px] border-[var(--ink)] bg-[var(--alt)] shadow-[0_24px_60px_rgba(16,19,34,0.16)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.portraitUrl || "/assets/prathamesh-portrait.jpg"}
                alt={profile.portraitAlt}
                className="h-full w-full object-cover object-top"
                fetchPriority="high"
              />
            </div>
            <div className="mt-3 flex items-center justify-between px-1 font-mono-label text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
              <span>Mumbai, IN</span>
              <span>Science · Tech · Impact</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Katran-style Sticky Scroll Phone Console Stage */}
      <div id="command-stage">
        <DeviceScrollStage />
      </div>

      {/* 3. Full-Bleed Color Field Statement Band (Katran signature) */}
      <section
        className="color-field"
        style={{ backgroundColor: "#1f4fd8" }}
      >
        <h2 className="font-display text-[clamp(3rem,8vw,7rem)] leading-[0.92] text-white">
          Science first.
          <br />
          Code next.
        </h2>
        <div className="space-y-4">
          <p className="text-[1.1rem] leading-relaxed text-white/90">
            M.Pharm (Pharmaceutical Quality Assurance, Distinction) meets
            hands-on BA/BE clinical coordination and independent software
            engineering under Binary Builds.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 font-mono-label text-[11px] uppercase tracking-[0.08em]">
            <span className="rounded-full bg-white/15 px-3 py-1 text-white">
              {publications.length} Publications &amp; IP
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-white">
              {research.length} Research Projects
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-white">
              {projects.length} Builds
            </span>
          </div>
        </div>
      </section>

      {/* 4. Interactive Career Trajectory */}
      <section className="editorial-wrap py-20 view-reveal" id="experience">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              01 / Trajectory
            </p>
            <h2 className="font-display mt-2 text-[clamp(2.2rem,4.4vw,3.4rem)] text-[var(--text-primary)]">
              Career path.
            </h2>
            <p className="mt-3 text-[15px] text-[var(--text-secondary)]">
              Select any milestone to inspect verified roles, education, and NSS
              community service.
            </p>
          </div>
          <CareerTimeline />
        </div>
      </section>

      {/* 5. Hot Take-style Diagonal Wave-Wipe Discipline Selector */}
      <ShadeWaveSelector />

      {/* 6. Scholarly Publications Index */}
      <section className="editorial-wrap py-20 view-reveal" id="publications">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              02 / Scholarly Record
            </p>
            <h2 className="font-display mt-2 text-[clamp(2.2rem,4.4vw,3.4rem)] text-[var(--text-primary)]">
              Publications.
            </h2>
            <p className="mt-3 text-[15px] text-[var(--text-secondary)]">
              Deduplicated journals, patent office publication, and magazine
              article. Copy any DOI in one click.
            </p>
          </div>
          <PublicationsIndex publications={publications} />
        </div>
      </section>

      {/* 7. Binary Builds Showcase */}
      <section
        className="border-y border-[var(--border)] bg-[var(--alt)] py-20 view-reveal"
        id="ventures"
      >
        <div className="editorial-wrap grid gap-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a60614]">
              03 / Venture
            </p>
            <h2 className="font-display mt-2 text-[clamp(2.2rem,4.4vw,3.4rem)] text-[var(--text-primary)]">
              Binary Builds.
            </h2>
            <p className="mt-3 text-[15px] text-[var(--text-secondary)]">
              {profile.binaryBuildsSlogan} — Independent products and concepts
              across pharma tech, productivity, and interactive software.
            </p>
            <div className="mt-6">
              <Link href="/ventures" className="editorial-btn editorial-btn-ink">
                Explore Binary Builds
                <ArrowRight className="btn-arrow h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <BinaryBuildsShowcase projects={projects} />
        </div>
      </section>

      {/* 8. Filterable Credentials Grid */}
      <section className="editorial-wrap py-20 view-reveal" id="certifications">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.14em] text-[#12754a]">
              04 / Credentials
            </p>
            <h2 className="font-display mt-2 text-[clamp(2.2rem,4.4vw,3.4rem)] text-[var(--text-primary)]">
              Verified training.
            </h2>
            <p className="mt-3 text-[15px] text-[var(--text-secondary)]">
              {certifications.length} verified records across clinical research,
              GMP quality systems, and AI.
            </p>
          </div>
          <CredentialsShowcase certifications={certifications} />
        </div>
      </section>

      {/* 9. Full-Bleed Closing Band (Hot Take + Katran bold contrast) */}
      <section
        id="contact"
        className="px-[var(--m)] py-24 text-center text-[#f6e9dc]"
        style={{ backgroundColor: "#101322" }}
      >
        <p className="font-mono-label text-[11px] uppercase tracking-[0.16em] text-[#e0a912]">
          {resumeVersions.length} CV Variants · Mumbai, India
        </p>
        <h2 className="font-display mx-auto mt-4 max-w-[14ch] text-[clamp(2.8rem,7vw,5.6rem)] leading-[0.94] text-[#f6e9dc]">
          Let’s build something rigorous.
        </h2>
        <p className="font-mono-label mt-5 text-[14px] text-[#f6e9dc]/80">
          {profile.email}
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#e0a912] px-7 py-3.5 text-[15px] font-bold text-[#101322] transition hover:-translate-y-0.5"
          >
            Send email
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#f6e9dc]/70 px-7 py-3.5 text-[15px] font-bold text-[#f6e9dc] transition hover:bg-[#f6e9dc] hover:text-[#101322]"
          >
            LinkedIn ↗
          </a>
          <Link
            href="/resume"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#f6e9dc]/70 px-7 py-3.5 text-[15px] font-bold text-[#f6e9dc] transition hover:bg-[#f6e9dc] hover:text-[#101322]"
          >
            Interactive CV
          </Link>
        </div>
      </section>
    </div>
  );
}
