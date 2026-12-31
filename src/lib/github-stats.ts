export interface GitHubRepoStats {
  owner: string;
  repo: string;
  fullName: string;
  stars: number;
  forks: number;
  language: string | null;
  updatedAt: string;
  htmlUrl: string;
}

export function parseGitHubRepoUrl(
  rawUrl?: string
): { owner: string; repo: string } | null {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    if (url.hostname !== "github.com" && url.hostname !== "www.github.com") {
      return null;
    }
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0].replace(/[^a-zA-Z0-9-]/g, "");
    const repo = parts[1].replace(/\.git$/, "").replace(/[^a-zA-Z0-9._-]/g, "");
    if (!owner || !repo) return null;
    return { owner, repo };
  } catch {
    return null;
  }
}

export async function fetchGitHubRepoStats(
  rawUrl?: string
): Promise<GitHubRepoStats | null> {
  const parsed = parseGitHubRepoUrl(rawUrl);
  if (!parsed) return null;

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "prathamesh-portfolio",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
      {
        headers,
        next: { revalidate: 3600 },
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      full_name?: string;
      stargazers_count?: number;
      forks_count?: number;
      language?: string | null;
      updated_at?: string;
      html_url?: string;
    };
    return {
      owner: parsed.owner,
      repo: parsed.repo,
      fullName: data.full_name || `${parsed.owner}/${parsed.repo}`,
      stars: Number(data.stargazers_count ?? 0),
      forks: Number(data.forks_count ?? 0),
      language: data.language ?? null,
      updatedAt: data.updated_at ?? "",
      htmlUrl: data.html_url || `https://github.com/${parsed.owner}/${parsed.repo}`,
    };
  } catch {
    return null;
  }
}
