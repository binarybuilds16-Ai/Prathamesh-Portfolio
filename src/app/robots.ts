import type { MetadataRoute } from "next";
import { readStore } from "@/lib/cms-store";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { siteSettings } = await readStore();
  const base =
    siteSettings.canonicalBaseUrl || "https://prathameshsalunkhe.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
