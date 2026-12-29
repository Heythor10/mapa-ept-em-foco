import {
  parseGithubRepository,
  type GithubResult,
} from "./github.shared";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/github";

type GithubRepoResponse = {
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  updated_at: string;
  default_branch: string;
  private: boolean;
};

type GithubCommitResponse = {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: { name: string; date: string } | null;
  };
  author: { login: string } | null;
};

type GithubIssueResponse = {
  number: number;
  title: string;
  html_url: string;
  created_at: string;
  user: { login: string } | null;
  pull_request?: unknown;
};

async function githubRequest(path: string): Promise<unknown> {
  const lovableApiKey = process.env["LOVABLE_API_KEY"];
  const githubApiKey = process.env["GITHUB_API_KEY"];
  if (!lovableApiKey || !githubApiKey) {
    throw new Error("A conexão com o GitHub ainda não está configurada.");
  }

  const response = await fetch(`${GATEWAY_URL}/${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${lovableApiKey}`,
      "X-Connection-Api-Key": githubApiKey,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    console.error(`GitHub request failed [${response.status}]: ${body}`);
    throw new Error(`GitHub respondeu ${response.status}: ${body.slice(0, 240)}`);
  }

  return response.json();
}

export async function fetchGithubRepository(fullName: string): Promise<GithubResult> {
  const parsed = parseGithubRepository(fullName);
  if (!parsed) {
    return {
      ok: false,
      error: "Informe o repositório no formato proprietario/repositorio, por exemplo octocat/Hello-World.",
    };
  }

  const owner = encodeURIComponent(parsed.owner);
  const repo = encodeURIComponent(parsed.repo);
  const base = `repos/${owner}/${repo}`;

  try {
    const repository = (await githubRequest(base)) as GithubRepoResponse;
    if (repository.private) {
      return { ok: false, error: "Este painel consulta apenas repositórios públicos." };
    }

    const [commitsResponse, issuesResponse] = await Promise.all([
      githubRequest(`${base}/commits?per_page=5`),
      githubRequest(`${base}/issues?state=open&per_page=10`),
    ]);

    const commits = (commitsResponse as GithubCommitResponse[]).map((item) => ({
      sha: item.sha,
      message: item.commit.message.split("\n")[0] ?? item.commit.message,
      author: item.author?.login ?? item.commit.author?.name ?? "GitHub",
      date: item.commit.author?.date ?? "",
      url: item.html_url,
    }));

    const issues = (issuesResponse as GithubIssueResponse[])
      .filter((issue) => !issue.pull_request)
      .slice(0, 5)
      .map((issue) => ({
        number: issue.number,
        title: issue.title,
        author: issue.user?.login ?? "GitHub",
        createdAt: issue.created_at,
        url: issue.html_url,
      }));

    return {
      ok: true,
      data: {
        fullName: repository.full_name,
        description: repository.description,
        url: repository.html_url,
        stars: repository.stargazers_count,
        forks: repository.forks_count,
        openIssues: repository.open_issues_count,
        language: repository.language,
        updatedAt: repository.updated_at,
        defaultBranch: repository.default_branch,
        commits,
        issues,
      },
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Não foi possível consultar o GitHub agora.",
    };
  }
}
