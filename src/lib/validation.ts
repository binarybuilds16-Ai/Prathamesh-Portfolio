import { z } from "zod";

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return !val.startsWith("//");
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "URL must be relative or use http(s) protocol." }
  );

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  organization: z.string().trim().max(140).optional().default(""),
  subject: z.string().trim().min(3, "Please enter a brief subject.").max(160),
  message: z
    .string()
    .trim()
    .min(15, "Please share at least 15 characters so I can respond meaningfully.")
    .max(3000),
  // Honeypot anti-spam field — must remain empty
  website: z.string().max(0).optional().default(""),
});

export const adminLoginSchema = z.object({
  password: z.string().min(1, "Passphrase is required.").max(256),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  displayName: z.string().trim().min(2).max(80),
  designation: z.string().trim().min(2).max(120),
  organization: z.string().trim().min(2).max(140),
  highestQualification: z.string().trim().min(2).max(140),
  headline: z.string().trim().min(5).max(200),
  tagline: z.string().trim().min(2).max(120),
  bioShort: z.string().trim().min(10).max(600),
  bioLong: z.array(z.string().trim().min(1).max(2000)).min(1),
  hometown: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  linkedinUrl: safeUrlSchema,
  githubUrl: safeUrlSchema.optional().or(z.literal("")),
  portraitUrl: safeUrlSchema.optional().or(z.literal("")),
  portraitAlt: z.string().trim().max(240),
  languages: z.array(
    z.object({
      language: z.string().trim().min(1).max(60),
      proficiency: z.string().trim().min(1).max(80),
    })
  ),
  interests: z.array(z.string().trim().min(1).max(80)),
  professionalInterests: z.array(z.string().trim().min(1).max(100)),
  binaryBuildsSlogan: z.string().trim().min(2).max(120),
  binaryBuildsSummary: z.string().trim().min(10).max(1000),
});

export const experienceSchema = z.object({
  id: z.string().trim().min(1).max(80),
  organization: z.string().trim().min(2).max(140),
  role: z.string().trim().min(2).max(140),
  location: z.string().trim().min(2).max(120),
  startDate: z.string().trim().min(2).max(60),
  endDate: z.string().trim().max(60).nullable(),
  isCurrent: z.boolean(),
  summary: z.string().trim().min(5).max(1000),
  highlights: z.array(z.string().trim().min(1).max(400)),
  skills: z.array(z.string().trim().min(1).max(80)),
  domains: z.array(z.string().trim().min(1).max(80)),
  sortOrder: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const educationSchema = z.object({
  id: z.string().trim().min(1).max(80),
  degree: z.string().trim().min(1).max(80),
  field: z.string().trim().min(1).max(140),
  institution: z.string().trim().min(2).max(180),
  university: z.string().trim().max(180).optional().or(z.literal("")),
  location: z.string().trim().min(2).max(120),
  startDate: z.string().trim().min(2).max(40),
  endDate: z.string().trim().min(2).max(40),
  resultLabel: z.string().trim().min(1).max(80),
  percentage: z.string().trim().max(20).optional().or(z.literal("")),
  cgpa: z.string().trim().max(20).optional().or(z.literal("")),
  cgpaVerified: z.boolean(),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const publicationSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(3).max(320),
  category: z.enum(["journal", "patent", "magazine"]),
  venue: z.string().trim().min(2).max(200),
  publicationDate: z.string().trim().min(2).max(60),
  year: z.number().int().min(1990).max(2100),
  authors: z.string().trim().max(320).optional().or(z.literal("")),
  authorRole: z.string().trim().max(160).optional().or(z.literal("")),
  doi: z.string().trim().max(120).optional().or(z.literal("")),
  externalUrl: safeUrlSchema.optional().or(z.literal("")),
  patentStatus: z.string().trim().max(120).optional().or(z.literal("")),
  summary: z.string().trim().min(5).max(1200),
  keywords: z.array(z.string().trim().min(1).max(60)),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const certificationSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(180),
  issuer: z.string().trim().max(160).optional().or(z.literal("")),
  issueDate: z.string().trim().max(60).optional().or(z.literal("")),
  expiryDate: z.string().trim().max(60).optional().or(z.literal("")),
  credentialId: z.string().trim().max(120).optional().or(z.literal("")),
  verificationUrl: safeUrlSchema.optional().or(z.literal("")),
  certificateImageUrl: safeUrlSchema.optional().or(z.literal("")),
  documentUrl: safeUrlSchema.optional().or(z.literal("")),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().max(600).optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const researchSchema = z.object({
  id: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(3).max(320),
  shortTitle: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(100),
  period: z.string().trim().min(2).max(80),
  status: z.enum(["Ongoing", "Completed", "Manuscript in Preparation", "Archived"]),
  summary: z.string().trim().min(5).max(1000),
  abstract: z.string().trim().max(4000).optional().or(z.literal("")),
  methodology: z.string().trim().max(4000).optional().or(z.literal("")),
  findings: z.string().trim().max(4000).optional().or(z.literal("")),
  findingsPublished: z.boolean(),
  graphicalAbstractUrl: safeUrlSchema.optional().or(z.literal("")),
  labPhotos: z.array(
    z.object({ url: safeUrlSchema, caption: z.string().max(240), alt: z.string().max(240) })
  ),
  techniques: z.array(z.string().trim().min(1).max(100)),
  figures: z.array(
    z.object({ url: safeUrlSchema, caption: z.string().max(240), alt: z.string().max(240) })
  ),
  relatedPublicationIds: z.array(z.string().trim().min(1).max(80)),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const techProjectSchema = z.object({
  id: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(180),
  venture: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(100),
  status: z.enum(["Released", "In Progress", "Concept", "Archived"]),
  description: z.string().trim().min(5).max(1600),
  objective: z.string().trim().min(5).max(1000),
  contribution: z.string().trim().min(3).max(800),
  technologies: z.array(z.string().trim().min(1).max(60)),
  screenshots: z.array(
    z.object({ url: safeUrlSchema, caption: z.string().max(240), alt: z.string().max(240) })
  ),
  githubUrl: safeUrlSchema.optional().or(z.literal("")),
  liveUrl: safeUrlSchema.optional().or(z.literal("")),
  appUrl: safeUrlSchema.optional().or(z.literal("")),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const journalPostSchema = z.object({
  id: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(3).max(200),
  excerpt: z.string().trim().min(5).max(500),
  contentMarkdown: z.string().trim().min(10).max(40000),
  category: z.string().trim().min(2).max(80),
  tags: z.array(z.string().trim().min(1).max(60)),
  readingTimeMinutes: z.number().int().min(1).max(120),
  coverImageUrl: safeUrlSchema.optional().or(z.literal("")),
  publishedAt: z.string().trim().max(60).optional().or(z.literal("")),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const skillSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(80),
  proficiency: z.enum(["Core", "Proficient", "Familiar", "Foundational"]),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  domains: z.array(z.string().trim().min(1).max(80)),
  sortOrder: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const activitySchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(180),
  organization: z.string().trim().min(2).max(180),
  category: z.enum(["Volunteering", "Leadership", "Conference", "Webinar", "Workshop"]),
  period: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(5).max(1000),
  highlights: z.array(z.string().trim().min(1).max(400)),
  sortOrder: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const galleryItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(180),
  category: z.enum(["Professional", "Academic", "Research", "Travel", "Personal"]),
  caption: z.string().trim().max(400).optional().or(z.literal("")),
  location: z.string().trim().max(120).optional().or(z.literal("")),
  takenDate: z.string().trim().max(60).optional().or(z.literal("")),
  imageUrl: safeUrlSchema.optional().or(z.literal("")),
  altText: z.string().trim().min(2).max(240),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const resumeSectionKeySchema = z.enum([
  "summary",
  "experience",
  "education",
  "research",
  "publications",
  "certifications",
  "skills",
  "projects",
  "activities",
]);

export const resumeVersionSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(2).max(120),
  variant: z.enum([
    "complete",
    "clinical-research",
    "quality-assurance",
    "regulatory-affairs",
    "pharmacovigilance",
    "clinical-data-management",
    "academic-research",
  ]),
  description: z.string().trim().min(5).max(500),
  isDefault: z.boolean(),
  uploadedPdfUrl: safeUrlSchema.optional().or(z.literal("")),
  sectionOrder: z.array(resumeSectionKeySchema),
  hiddenSections: z.array(resumeSectionKeySchema),
  summaryOverride: z.string().trim().max(1000).optional().or(z.literal("")),
  versionLabel: z.string().trim().min(1).max(20),
  published: z.boolean(),
  updatedAt: z.string().trim().min(2).max(60),
});

export const siteSettingsSchema = z.object({
  siteTitle: z.string().trim().min(2).max(140),
  siteDescription: z.string().trim().min(5).max(320),
  defaultTheme: z.enum(["system", "light", "dark"]),
  accentColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/),
  canonicalBaseUrl: safeUrlSchema,
  seoOgImageUrl: safeUrlSchema.optional().or(z.literal("")),
  sectionVisibility: z.record(z.string(), z.boolean()),
  navLinks: z.array(
    z.object({
      label: z.string().trim().min(1).max(40),
      href: safeUrlSchema,
      visible: z.boolean(),
    })
  ),
});

export const orderedIdsSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1).max(80)).max(500),
});

export const enquiryPatchSchema = z.union([
  z.object({ deleteEnquiryId: z.string().trim().min(1).max(80) }),
  z.object({
    enquiryId: z.string().trim().min(1).max(80),
    status: z.enum(["new", "read", "replied", "archived"]),
  }),
]);

export function sanitizeHref(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:") {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}
