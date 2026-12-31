import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "./globals.css";
import "./story.css";
import { readStore } from "@/lib/cms-store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageViewTracker } from "@/components/PageViewTracker";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { siteSettings, profile } = await readStore();
  return {
    title: {
      default: siteSettings.siteTitle,
      template: `%s | ${profile.displayName}`,
    },
    description: siteSettings.siteDescription,
    icons: { shortcut: "/icon.svg" },
    metadataBase: new URL(
      siteSettings.canonicalBaseUrl || "https://prathamesh-portfolio-psi-swart.vercel.app",
    ),
    openGraph: {
      type: "website",
      title: siteSettings.siteTitle,
      description: siteSettings.siteDescription,
      siteName: profile.fullName,
      locale: "en_IN",
      images: profile.portraitUrl ? [{ url: profile.portraitUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: siteSettings.siteTitle,
      description: siteSettings.siteDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { profile, siteSettings } = await readStore();

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: profile.fullName,
      alternateName: profile.displayName,
      jobTitle: profile.designation,
      image: profile.portraitUrl,
      worksFor: {
        "@type": "Organization",
        name: profile.organization,
      },
      alumniOf: [
        {
          "@type": "CollegeOrUniversity",
          name: "Bharati Vidyapeeth College of Pharmacy, Kolhapur",
        },
        {
          "@type": "CollegeOrUniversity",
          name: "Govindrao Nikam College of Pharmacy, Sawarde",
        },
      ],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Mumbai",
        addressRegion: "Maharashtra",
        addressCountry: "IN",
      },
      sameAs: [profile.linkedinUrl].filter(Boolean),
      knowsAbout: profile.professionalInterests,
      email: `mailto:${profile.email}`,
    },
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem("color-scheme");var r=document.documentElement;var m=document.querySelector('meta[name="color-scheme"]');if(s==="light"||s==="dark"){r.dataset.theme=s;if(m)m.setAttribute("content",s);}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <div className="scroll-progress-bar no-print" aria-hidden="true" />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--accent-on)]"
        >
          Skip to main content
        </a>
        <Navbar
          displayName={profile.displayName}
          navLinks={siteSettings.navLinks}
        />
        <PageViewTracker />
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <Footer profile={profile} />
        <Analytics />
      </body>
    </html>
  );
}
