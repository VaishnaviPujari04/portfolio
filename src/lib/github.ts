import { cacheLife } from "next/cache";
import { profile } from "./data";

export type RepoLite = {
  name: string;
  language: string | null;
  created: string; // YYYY-MM-DD
  pushed: string; // YYYY-MM-DD
  url: string;
  description: string | null;
};

export type GithubSummary = {
  live: boolean;
  fetchedAt: string;
  publicRepos: number;
  memberSince: string;
  repos: RepoLite[];
};

/**
 * Snapshot taken 2026-12-18. Used when the GitHub API is unreachable or
 * rate-limited, so the section never renders empty.
 */
const SNAPSHOT: GithubSummary = {
  live: false,
  fetchedAt: "2026-12-18",
  publicRepos: 12,
  memberSince: "2024-04-23",
  repos: [
    { name: "Study-Streak-Decay", language: null, created: "2026-10-05", pushed: "2026-10-05", url: "https://github.com/VaishnaviPujari04/Study-Streak-Decay", description: null },
    { name: "My-Portfolio", language: "JavaScript", created: "2025-06-30", pushed: "2026-09-07", url: "https://github.com/VaishnaviPujari04/My-Portfolio", description: "Personal portfolio built with React, Tailwind CSS, Framer Motion & Firebase." },
    { name: "Mess-Management-System", language: "TypeScript", created: "2026-08-15", pushed: "2026-08-22", url: "https://github.com/VaishnaviPujari04/Mess-Management-System", description: "Mess management with role-based access, attendance-based billing, UPI/Razorpay payments and QR ordering." },
    { name: "job-post-analyzer-extension", language: "JavaScript", created: "2026-07-18", pushed: "2026-07-18", url: "https://github.com/VaishnaviPujari04/job-post-analyzer-extension", description: null },
    { name: "RAG_Chatbot", language: "Python", created: "2026-07-17", pushed: "2026-07-18", url: "https://github.com/VaishnaviPujari04/RAG_Chatbot", description: null },
    { name: "ResumeRadar", language: "JavaScript", created: "2026-07-08", pushed: "2026-07-09", url: "https://github.com/VaishnaviPujari04/ResumeRadar", description: null },
    { name: "VaishnaviPujari04", language: null, created: "2025-08-13", pushed: "2026-07-08", url: "https://github.com/VaishnaviPujari04/VaishnaviPujari04", description: null },
    { name: "GitPulse", language: "JavaScript", created: "2026-07-01", pushed: "2026-07-02", url: "https://github.com/VaishnaviPujari04/GitPulse", description: null },
    { name: "weather-forecast-webapp", language: "CSS", created: "2025-06-22", pushed: "2025-10-16", url: "https://github.com/VaishnaviPujari04/weather-forecast-webapp", description: "A simple and responsive weather forecast web app using the OpenWeatherMap API." },
    { name: "Meme-Generator", language: "JavaScript", created: "2025-06-30", pushed: "2025-06-30", url: "https://github.com/VaishnaviPujari04/Meme-Generator", description: "A React-based meme generator for uploaded images or videos." },
    { name: "Flutter-Web-Calculator", language: "C++", created: "2025-06-29", pushed: "2025-06-29", url: "https://github.com/VaishnaviPujari04/Flutter-Web-Calculator", description: "A simple, responsive calculator built with Flutter." },
    { name: "Flipkart-Clone-Frontend-Project", language: "CSS", created: "2025-06-22", pushed: "2025-06-22", url: "https://github.com/VaishnaviPujari04/Flipkart-Clone-Frontend-Project", description: "A responsive e-commerce frontend clone built with HTML, CSS and JavaScript." },
  ],
};

type ApiRepo = {
  name: string;
  language: string | null;
  created_at: string;
  pushed_at: string;
  html_url: string;
  description: string | null;
  fork: boolean;
};

const hidden = new Set<string>(profile.hiddenRepos);

/** Drops repos listed in profile.hiddenRepos and recounts. */
function withoutHidden(s: GithubSummary): GithubSummary {
  const repos = s.repos.filter((r) => !hidden.has(r.name));
  return { ...s, repos, publicRepos: repos.length };
}

/** Fetches the public profile, cached for an hour; falls back to the snapshot. */
export async function getGithubSummary(): Promise<GithubSummary> {
  "use cache";
  cacheLife("hours");
  return withoutHidden(await fetchSummary());
}

async function fetchSummary(): Promise<GithubSummary> {

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-site",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const base = `https://api.github.com/users/${profile.githubUser}`;
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(base, { headers }),
      fetch(`${base}/repos?per_page=100&sort=pushed`, { headers }),
    ]);
    if (!(userRes.ok && reposRes.ok)) {
      return SNAPSHOT;
    }
    const user = (await userRes.json()) as {
      public_repos: number;
      created_at: string;
    };
    const repos = ((await reposRes.json()) as ApiRepo[])
      .filter((r) => !r.fork)
      .map<RepoLite>((r) => ({
        name: r.name,
        language: r.language,
        created: r.created_at.slice(0, 10),
        pushed: r.pushed_at.slice(0, 10),
        url: r.html_url,
        description: r.description,
      }))
      .sort((a, b) => b.pushed.localeCompare(a.pushed));
    return {
      live: true,
      fetchedAt: new Date().toISOString().slice(0, 10),
      publicRepos: user.public_repos,
      memberSince: user.created_at.slice(0, 10),
      repos,
    };
  } catch {
    return SNAPSHOT;
  }
}
