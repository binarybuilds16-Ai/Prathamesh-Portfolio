import type { MetadataRoute } from "next";
import { readStore, sortPublished } from "@/lib/cms-store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const store = await readStore();
  const base =
    store.siteSettings.canonicalBaseUrl || "https://prathameshsalunkhe.vercel.app";

  const staticRoutes = [
    "",
    "/about",
    "/experience",
    "/education",
    "/research",
    "/publications",
    "/certifications",
    "/skills",
    "/projects",
    "/ventures",
    "/volunteering",
    "/gallery",
    "/journal",
    "/resume",
    "/contact",
  ];

  const researchRoutes = sortPublished(store.researchProjects).map(
    (r) => `/research/${r.slug}`
  );
  const projectRoutes = sortPublished(store.techProjects).map(
    (p) => `/projects/${p.slug}`
  );
  const journalRoutes = sortPublished(store.journalPosts).map(
    (j) => `/journal/${j.slug}`
  );

  return [...staticRoutes, ...researchRoutes, ...projectRoutes, ...journalRoutes].map(
    (route) => ({
      url: `${base}${route}`,
      lastModified: new Date(store.updatedAt),
      changeFrequency: route === "" ? "weekly" : "monthly",
      priority: route === "" ? 1 : route.startsWith("/research/") || route.startsWith("/projects/") ? 0.75 : 0.8,
    })
  );
}
