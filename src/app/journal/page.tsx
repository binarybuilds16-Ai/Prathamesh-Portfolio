import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Articles and reflections on clinical research, pharmaceutical quality assurance, data integrity, and technology.",
};

export default async function JournalPage() {
  const store = await readStore();
  const posts = sortPublished(store.journalPosts);

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow="Articles & Insights"
        title="Journal"
        description="Notes on clinical research quality, pharmaceutical data integrity, green nanotechnology, and independent product building."
        breadcrumbs={[{ label: "Journal" }]}
      />

      <section className="mx-auto max-w-4xl space-y-5 px-4 sm:px-6">
        {posts.length === 0 ? (
          <div className="card-surface rounded-3xl p-10 text-center text-sm text-[var(--text-secondary)]">
            No published articles yet. Draft and publish posts from the Admin Dashboard.
          </div>
        ) : (
          posts.map((post) => (
            <Link
              key={post.id}
              href={`/journal/${post.slug}`}
              className="card-surface card-surface-hover block rounded-3xl p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--text-muted)]">
                <StatusBadge tone="accent">{post.category}</StatusBadge>
                {post.publishedAt && <span>{post.publishedAt}</span>}
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {post.readingTimeMinutes} min read
                </span>
              </div>
              <h2 className="mt-3 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                {post.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {post.excerpt}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <StatusBadge key={tag}>{tag}</StatusBadge>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
                  Read article
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))
        )}
      </section>
    </div>
  );
}
