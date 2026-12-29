export type GithubCommit = {
  sha: string;
  message: string;
  author: string;
  date: string;
  url: string;
};

export type GithubIssue = {
  number: number;
  title: string;
  author: string;
  createdAt: string;
  url: string;
};

export type GithubRepository = {
  fullName: string;
  description: string | null;
  url: string;
  stars: number;
  forks: number;
  openIssues: number;
  language: string | null;
  updatedAt: string;
  defaultBranch: string;
  commits: GithubCommit[];
  issues: GithubIssue[];
};

export type GithubResult =
  | { ok: true; data: GithubRepository }
  | { ok: false; error: string };

export function parseGithubRepository(value: string): { owner: string; repo: string } | null {
  const [owner, repo, extra] = value.trim().split("/");
  if (!owner || !repo || extra !== undefined) return null;
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(owner)) return null;
  if (!/^[a-zA-Z0-9_.-]{1,100}$/.test(repo)) return null;
  return { owner, repo };
}
