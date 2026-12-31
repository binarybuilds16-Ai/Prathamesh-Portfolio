import { describe, expect, it } from "vitest";
import { INITIAL_SEED_DATA } from "@/lib/seed-data";
import { contactEnquirySchema, sanitizeHref } from "@/lib/validation";

describe("Verified Portfolio Content Integrity", () => {
  it("never contains prohibited MBA or D. Y. Patil Vidyapeeth references", () => {
    const serialized = JSON.stringify(INITIAL_SEED_DATA).toLowerCase();
    expect(serialized).not.toMatch(/\bmba\b/);
    expect(serialized).not.toContain("d. y. patil");
    expect(serialized).not.toContain("dypatil");
    expect(serialized).not.toContain("dy patil");
  });

  it("keeps M.Pharm as highest qualification and B.Pharm CGPA unpublished", () => {
    expect(INITIAL_SEED_DATA.profile.highestQualification).toContain("M.Pharm");
    const bpharm = INITIAL_SEED_DATA.education.find((e) => e.degree === "B.Pharm");
    expect(bpharm).toBeDefined();
    expect(bpharm?.cgpaVerified).toBe(false);
    expect(bpharm?.cgpa).toBe("");
  });

  it("keeps 5 deduplicated publications separated into journal, patent publication, and magazine", () => {
    const pubs = INITIAL_SEED_DATA.publications;
    expect(pubs).toHaveLength(5);
    expect(pubs.filter((p) => p.category === "journal")).toHaveLength(3);
    expect(pubs.filter((p) => p.category === "patent")).toHaveLength(1);
    expect(pubs.filter((p) => p.category === "magazine")).toHaveLength(1);

    const ijps = pubs.find((p) => p.doi === "10.5281/zenodo.18749504");
    expect(ijps?.authorRole?.toLowerCase()).toContain("first");
    expect(ijps?.authorRole?.toLowerCase()).toContain("corresponding");
  });

  it("keeps unpublished research findings private by default", () => {
    for (const r of INITIAL_SEED_DATA.researchProjects) {
      expect(r.findingsPublished).toBe(false);
    }
  });

  it("includes all 10 verified certifications and all 7 Binary Builds projects", () => {
    expect(INITIAL_SEED_DATA.certifications).toHaveLength(10);
    expect(INITIAL_SEED_DATA.techProjects).toHaveLength(7);
  });
});

describe("Security & Validation Helpers", () => {
  it("sanitizes unsafe URL protocols", () => {
    expect(sanitizeHref("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeHref("//evil.example")).toBeUndefined();
    expect(sanitizeHref("https://example.com")).toBe("https://example.com/");
    expect(sanitizeHref("/resume")).toBe("/resume");
  });

  it("validates contact enquiries and rejects honeypot spam", () => {
    const valid = contactEnquirySchema.safeParse({
      name: "Test Recruiter",
      email: "recruiter@example.com",
      subject: "Clinical Research Role",
      message: "We would love to connect regarding an opportunity.",
      website: "",
    });
    expect(valid.success).toBe(true);

    const spam = contactEnquirySchema.safeParse({
      name: "Bot",
      email: "bot@example.com",
      subject: "Spam",
      message: "Buy something cheap right now here.",
      website: "https://spam.example",
    });
    expect(spam.success).toBe(false);
  });

  it("escapes dangerous characters in JSON-LD output", async () => {
    const { safeJsonLd } = await import("@/lib/security");
    const serialized = safeJsonLd({ title: "</script><script>alert(1)</script>&test" });
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script\\u003e");
    expect(serialized).toContain("\\u0026");
  });

  it("blocks cross-origin state-changing requests", async () => {
    const { isSameOriginRequest } = await import("@/lib/security");
    const crossSite = new Request("https://prathamesh.example/api/contact", {
      method: "POST",
      headers: {
        host: "prathamesh.example",
        origin: "https://evil.example",
      },
    });
    expect(isSameOriginRequest(crossSite)).toBe(false);

    const sameSite = new Request("https://prathamesh.example/api/contact", {
      method: "POST",
      headers: {
        host: "prathamesh.example",
        origin: "https://prathamesh.example",
        "sec-fetch-site": "same-origin",
      },
    });
    expect(isSameOriginRequest(sameSite)).toBe(true);
  });

  it("rejects javascript: URLs inside siteSettingsSchema", async () => {
    const { siteSettingsSchema } = await import("@/lib/validation");
    const bad = siteSettingsSchema.safeParse({
      siteTitle: "Test",
      siteDescription: "Valid description text",
      defaultTheme: "system",
      accentColor: "#0066cc",
      canonicalBaseUrl: "javascript:alert(1)",
      seoOgImageUrl: "",
      sectionVisibility: {},
      navLinks: [{ label: "Home", href: "/", visible: true }],
    });
    expect(bad.success).toBe(false);
  });

  it("formats BibTeX and APA citations cleanly", async () => {
    const { formatApa, formatBibTex, bibFilename } = await import("@/lib/citations");
    const ijps = INITIAL_SEED_DATA.publications.find(
      (p) => p.doi === "10.5281/zenodo.18749504"
    )!;
    const bib = formatBibTex(ijps);
    expect(bib).toContain("@article{");
    expect(bib).toContain("doi = {10.5281/zenodo.18749504}");
    expect(formatApa(ijps)).toContain("https://doi.org/10.5281/zenodo.18749504");
    expect(bibFilename(ijps)).toMatch(/\.bib$/);
  });

  it("parses valid GitHub repository URLs safely", async () => {
    const { parseGitHubRepoUrl } = await import("@/lib/github-stats");
    expect(
      parseGitHubRepoUrl("https://github.com/binarybuilds16-Ai/Prathamesh-Portfolio")
    ).toEqual({ owner: "binarybuilds16-Ai", repo: "Prathamesh-Portfolio" });
    expect(parseGitHubRepoUrl("https://evil.example/a/b")).toBeNull();
    expect(parseGitHubRepoUrl("")).toBeNull();
  });
});
