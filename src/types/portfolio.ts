export type LanguageProficiency = {
  language: string;
  proficiency: string;
};

export interface Profile {
  fullName: string;
  displayName: string;
  designation: string;
  organization: string;
  highestQualification: string;
  headline: string;
  tagline: string;
  bioShort: string;
  bioLong: string[];
  hometown: string;
  location: string;
  email: string;
  linkedinUrl: string;
  githubUrl?: string;
  portraitUrl?: string;
  portraitAlt: string;
  languages: LanguageProficiency[];
  interests: string[];
  professionalInterests: string[];
  binaryBuildsSlogan: string;
  binaryBuildsSummary: string;
}

export interface Experience {
  id: string;
  organization: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  summary: string;
  highlights: string[];
  skills: string[];
  domains: string[];
  sortOrder: number;
  published: boolean;
}

export interface Education {
  id: string;
  degree: string;
  field: string;
  institution: string;
  university?: string;
  location: string;
  startDate: string;
  endDate: string;
  resultLabel: string;
  percentage?: string;
  cgpa?: string;
  cgpaVerified: boolean;
  notes?: string;
  sortOrder: number;
  published: boolean;
}

export interface MediaAsset {
  url: string;
  caption: string;
  alt: string;
}

export type ResearchStatus =
  | "Ongoing"
  | "Completed"
  | "Manuscript in Preparation"
  | "Archived";

export interface ResearchProject {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  period: string;
  status: ResearchStatus;
  summary: string;
  abstract?: string;
  methodology?: string;
  findings?: string;
  findingsPublished: boolean;
  graphicalAbstractUrl?: string;
  labPhotos: MediaAsset[];
  techniques: string[];
  figures: MediaAsset[];
  relatedPublicationIds: string[];
  featured: boolean;
  sortOrder: number;
  published: boolean;
}

export type PublicationCategory = "journal" | "patent" | "magazine";

export interface Publication {
  id: string;
  title: string;
  category: PublicationCategory;
  venue: string;
  publicationDate: string;
  year: number;
  authors?: string;
  authorRole?: string;
  doi?: string;
  externalUrl?: string;
  patentStatus?: string;
  summary: string;
  keywords: string[];
  featured: boolean;
  sortOrder: number;
  published: boolean;
}

export interface Certification {
  id: string;
  title: string;
  issuer?: string;
  issueDate?: string;
  expiryDate?: string;
  credentialId?: string;
  verificationUrl?: string;
  certificateImageUrl?: string;
  documentUrl?: string;
  category: string;
  summary?: string;
  sortOrder: number;
  published: boolean;
}

export type SkillProficiency = "Core" | "Proficient" | "Familiar" | "Foundational";

export interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency: SkillProficiency;
  description?: string;
  domains: string[];
  sortOrder: number;
  published: boolean;
}

export type ProjectStatus = "Released" | "In Progress" | "Concept" | "Archived";

export interface TechProject {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  venture: string;
  category: string;
  status: ProjectStatus;
  description: string;
  objective: string;
  contribution: string;
  technologies: string[];
  screenshots: MediaAsset[];
  githubUrl?: string;
  liveUrl?: string;
  appUrl?: string;
  featured: boolean;
  sortOrder: number;
  published: boolean;
}

export type ActivityCategory =
  | "Volunteering"
  | "Leadership"
  | "Conference"
  | "Webinar"
  | "Workshop";

export interface Activity {
  id: string;
  title: string;
  organization: string;
  category: ActivityCategory;
  period: string;
  summary: string;
  highlights: string[];
  sortOrder: number;
  published: boolean;
}

export type GalleryCategory =
  | "Professional"
  | "Academic"
  | "Research"
  | "Travel"
  | "Personal";

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  caption?: string;
  location?: string;
  takenDate?: string;
  imageUrl?: string;
  altText: string;
  featured: boolean;
  sortOrder: number;
  published: boolean;
}

export interface JournalPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentMarkdown: string;
  category: string;
  tags: string[];
  readingTimeMinutes: number;
  coverImageUrl?: string;
  publishedAt?: string;
  featured: boolean;
  sortOrder: number;
  published: boolean;
}

export type ResumeVariant =
  | "complete"
  | "clinical-research"
  | "quality-assurance"
  | "regulatory-affairs"
  | "pharmacovigilance"
  | "clinical-data-management"
  | "academic-research";

export type ResumeSectionKey =
  | "summary"
  | "experience"
  | "education"
  | "research"
  | "publications"
  | "certifications"
  | "skills"
  | "projects"
  | "activities";

export interface ResumeVersion {
  id: string;
  name: string;
  variant: ResumeVariant;
  description: string;
  isDefault: boolean;
  uploadedPdfUrl?: string;
  sectionOrder: ResumeSectionKey[];
  hiddenSections: ResumeSectionKey[];
  summaryOverride?: string;
  versionLabel: string;
  published: boolean;
  updatedAt: string;
}

export interface ContactEnquiry {
  id: string;
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
  status: "new" | "read" | "replied" | "archived";
  createdAt: string;
}

export interface NavLinkConfig {
  label: string;
  href: string;
  visible: boolean;
}

export interface SiteSettings {
  siteTitle: string;
  siteDescription: string;
  defaultTheme: "system" | "light" | "dark";
  accentColor: string;
  canonicalBaseUrl: string;
  seoOgImageUrl?: string;
  sectionVisibility: Record<string, boolean>;
  navLinks: NavLinkConfig[];
}

export interface AnalyticsSummary {
  totalViews: number;
  byPath: Record<string, number>;
  recentEvents: Array<{
    path: string;
    timestamp: string;
  }>;
}

export interface CmsStore {
  version: number;
  updatedAt: string;
  profile: Profile;
  experiences: Experience[];
  education: Education[];
  researchProjects: ResearchProject[];
  publications: Publication[];
  certifications: Certification[];
  skills: Skill[];
  techProjects: TechProject[];
  activities: Activity[];
  galleryItems: GalleryItem[];
  journalPosts: JournalPost[];
  resumeVersions: ResumeVersion[];
  enquiries: ContactEnquiry[];
  siteSettings: SiteSettings;
  analytics: AnalyticsSummary;
}

export type CmsCollectionKey =
  | "experiences"
  | "education"
  | "researchProjects"
  | "publications"
  | "certifications"
  | "skills"
  | "techProjects"
  | "activities"
  | "galleryItems"
  | "journalPosts"
  | "resumeVersions";
