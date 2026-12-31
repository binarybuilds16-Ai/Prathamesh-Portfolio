import { NextResponse } from "next/server";
import { readStore, sortPublished } from "@/lib/cms-store";
import { fetchGitHubRepoStats, type GitHubRepoStats } from "@/lib/github-stats";

export async function GET() {
  const store = await readStore();
  const projects = sortPublished(store.techProjects).filter((p) =>
    Boolean(p.githubUrl)
  );

  const stats: Record<string, GitHubRepoStats> = {};
  await Promise.all(
    projects.map(async (project) => {
      const repoStats = await fetchGitHubRepoStats(project.githubUrl);
      if (repoStats) {
        stats[project.id] = repoStats;
      }
    })
  );

  return NextResponse.json(
    { stats, count: Object.keys(stats).length },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
