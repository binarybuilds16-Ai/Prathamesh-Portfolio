import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Briefcase, Code2, FileText, FlaskConical, MapPin } from "lucide-react";
import { CareerTimeline } from "@/components/CareerTimeline";
import { PublicationsIndex } from "@/components/PublicationsIndex";
import { BinaryBuildsShowcase } from "@/components/BinaryBuildsShowcase";
import { CredentialsShowcase } from "@/components/CredentialsShowcase";
import { readStore, sortPublished } from "@/lib/cms-store";
import { sanitizeHref } from "@/lib/validation";

export default async function HomePage() {
  const { profile, ...store } = await readStore();
  const research = sortPublished(store.researchProjects);
  const publications = sortPublished(store.publications);
  const certifications = sortPublished(store.certifications);
  const projects = sortPublished(store.techProjects);
  const linkedin = sanitizeHref(profile.linkedinUrl);
  const portrait = sanitizeHref(profile.portraitUrl) ?? "/assets/prathamesh-portrait.jpg";
  const featuredResearch = research.find((item) => item.featured) ?? research[0];
  const featuredProject = projects.find((item) => item.featured) ?? projects[0];

  const focusAreas = [
    {
      title: "Clinical operations",
      description: "BA/BE study coordination, CRO liaison, and clinical documentation at " + profile.organization,
      detail: "Experience",
      href: "/experience",
      icon: Briefcase,
    },
    {
      title: "Pharmaceutical research",
      description: featuredResearch?.shortTitle ?? "Academic work in pharmaceutical quality and sustainable materials.",
      detail: "Research projects",
      href: "/research",
      icon: FlaskConical,
    },
    {
      title: "Binary Builds",
      description: featuredProject ? `${featuredProject.name} · ${featuredProject.tagline}` : profile.binaryBuildsSummary,
      detail: "Explore the venture",
      href: "/ventures",
      icon: Code2,
    },
  ];

  return (
    <div>
      <section className="editorial-wrap portfolio-hero">
        <div className="portfolio-intro">
          <p className="portfolio-kicker flex items-center gap-2.5">
            <span className="portfolio-status" aria-hidden="true" />
            <span>{profile.designation} <span aria-hidden="true">/</span> {profile.organization}</span>
          </p>
          <h1 className="portfolio-name">
            <span className="sr-only">{profile.fullName}</span>
            <span aria-hidden="true">
              {profile.displayName}
            </span>
          </h1>
          <p className="portfolio-subtitle">Clinical research, pharmaceutical quality &amp; software.</p>
          <p className="portfolio-summary">
            I support clinical studies at {profile.organization} and build independent
            software through Binary Builds. My background is in pharmaceutical quality assurance.
          </p>
          <div className="portfolio-actions">
            <a href="#selected-work" className="editorial-btn editorial-btn-main">
              Explore my work <ArrowDown size={16} aria-hidden="true" />
            </a>
            <Link href="/resume" className="editorial-btn">
              <FileText size={16} aria-hidden="true" />
              View &amp; Download Résumé
            </Link>
          </div>
        </div>

        <figure className="portfolio-portrait">
          <div className="portfolio-portrait-mat">
            {/* The CMS supports both uploaded local portraits and remote photos. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={portrait} alt={profile.portraitAlt} fetchPriority="high" />
          </div>
          <figcaption className="portfolio-portrait-caption">
            <MapPin size={14} aria-hidden="true" /> {profile.location}
          </figcaption>
        </figure>

        <ul className="portfolio-index" aria-label="Portfolio index">
          <li><Link href="/education"><strong>M.Pharm</strong><span>Pharmaceutical Quality Assurance</span></Link></li>
          <li><Link href="/research"><strong>{research.length}</strong><span>Research projects</span></Link></li>
          <li><Link href="/publications"><strong>{publications.length}</strong><span>Publications &amp; IP</span></Link></li>
          <li><Link href="/ventures"><strong>{projects.length}</strong><span>Binary Builds projects</span></Link></li>
        </ul>
      </section>

      <section id="selected-work" className="portfolio-work">
        <div className="editorial-wrap py-14 sm:py-20">
          <h2 className="portfolio-section-title">Selected work</h2>
          <div className="portfolio-work-grid">
            {focusAreas.map(({ title, description, detail, href, icon: Icon }) => (
              <Link key={href} href={href} className="portfolio-work-card">
                <span className="portfolio-work-icon"><Icon size={23} strokeWidth={1.6} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="portfolio-work-link">
                  {detail} <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="editorial-wrap portfolio-detail" id="experience">
        <div>
          <h2 className="portfolio-section-title">Career path</h2>
          <p className="portfolio-section-copy">Explore milestones across clinical research, pharmacy education, and community service.</p>
        </div>
        <CareerTimeline />
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--surface-subtle)]" id="publications">
        <div className="editorial-wrap portfolio-detail">
          <div>
            <h2 className="portfolio-section-title">Publications</h2>
            <p className="portfolio-section-copy">Journal articles, a patent office publication, and a magazine article.</p>
            <Link href="/publications" className="portfolio-text-link">Publication archive <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <PublicationsIndex publications={publications} />
        </div>
      </section>

      <section className="editorial-wrap portfolio-detail" id="ventures">
        <div>
          <h2 className="portfolio-section-title">Binary Builds</h2>
          <p className="portfolio-section-copy">{profile.binaryBuildsSummary}</p>
          <Link href="/ventures" className="portfolio-text-link">All Binary Builds projects <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <BinaryBuildsShowcase projects={projects} />
      </section>

      <section className="border-t border-[var(--border)] bg-[var(--surface-subtle)]" id="certifications">
        <div className="editorial-wrap portfolio-detail">
          <div>
            <h2 className="portfolio-section-title">Training &amp; credentials</h2>
            <p className="portfolio-section-copy">{certifications.length} records across clinical research, pharmaceutical quality, and technology.</p>
            <Link href="/certifications" className="portfolio-text-link">All credentials <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <CredentialsShowcase certifications={certifications} />
        </div>
      </section>

      <section id="contact" className="portfolio-contact">
        <div className="editorial-wrap flex flex-wrap items-end justify-between gap-8 py-14 sm:py-20">
          <div>
            <h2 className="portfolio-section-title">Get in touch</h2>
            <p className="mt-3">For clinical research opportunities, software projects, or collaborations.</p>
          </div>
          <div className="portfolio-actions">
            <Link href="/contact" className="editorial-btn editorial-btn-main">
              Contact me <ArrowRight size={16} aria-hidden="true" />
            </Link>
            {linkedin && (
              <a href={linkedin} target="_blank" rel="noopener noreferrer" className="editorial-btn">
                LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
