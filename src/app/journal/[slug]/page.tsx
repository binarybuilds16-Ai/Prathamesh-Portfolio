import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { readStore } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { MarkdownContent } from "@/components/MarkdownContent";
import { safeJsonLd } from "@/lib/security";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = await readStore();
  const post = store.journalPosts.find((p) => p.slug === slug && p.published);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
    },
  };
}

export default async function JournalPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await readStore();
  const post = store.journalPosts.find((p) => p.slug === slug && p.published);
  if (!post) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    author: {
      "@type": "Person",
      name: store.profile.fullName,
    },
  };

  return (
    <article className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }}
      />
      <PageHeader
        eyebrow={post.category}
        title={post.title}
        description={post.excerpt}
        breadcrumbs={[
          { label: "Journal", href: "/journal" },
          { label: post.title },
        ]}
        actions={
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            {post.publishedAt && <StatusBadge>{post.publishedAt}</StatusBadge>}
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {post.readingTimeMinutes} min read
            </span>
          </div>
        }
      />

      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="card-surface rounded-3xl p-7 sm:p-10">
          <MarkdownContent content={post.contentMarkdown} />
          <div className="mt-8 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-5">
            {post.tags.map((tag) => (
              <StatusBadge key={tag}>{tag}</StatusBadge>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <Link
            href="/journal"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Journal
          </Link>
        </div>
      </div>
    </article>
  );
}
