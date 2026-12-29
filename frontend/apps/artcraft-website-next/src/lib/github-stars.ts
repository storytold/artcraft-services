import { cache } from "react";
import { CRAFTING_APPS } from "./crafting-apps";
import { LAUNCHER_REPO_NAME, STUDIO_REPO_NAME } from "./links";

/** Stars per storytold repo; null when GitHub could not be reached. */
export type StarCounts = Record<string, number | null>;

// One search request returns every repo, so a build stays inside GitHub's
// unauthenticated rate limit. A failure hides the counts, never the links.
export const fetchStarCounts = cache(async (): Promise<StarCounts> => {
  const repos = [LAUNCHER_REPO_NAME, STUDIO_REPO_NAME, ...CRAFTING_APPS.map((app) => app.slug)];
  const counts: StarCounts = Object.fromEntries(repos.map((repo) => [repo, null]));
  const query = repos.map((repo) => `repo:storytold/${repo}`).join("+");
  try {
    const response = await fetch(
      `https://api.github.com/search/repositories?q=${query}&per_page=100`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
    const { items } = (await response.json()) as {
      items: { name: string; stargazers_count: number }[];
    };
    for (const { name, stargazers_count } of items) counts[name] = stargazers_count;
  } catch (error) {
    console.warn("GitHub star counts unavailable:", error);
  }
  return counts;
});
