import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  CircleDot,
  ExternalLink,
  GitCommitHorizontal,
  GitFork,
  Github,
  Search,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { githubRepositoryQuery } from "@/lib/github";

const numberFormat = new Intl.NumberFormat("pt-BR");

function formatDate(value: string) {
  if (!value) return "data não informada";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

type GithubSearch = { repo?: string };

export const Route = createFileRoute("/github")({
  validateSearch: (search): GithubSearch => {
    const repo = search["repo"];
    return typeof repo === "string" && repo.trim() ? { repo: repo.trim() } : {};
  },
  loaderDeps: ({ search }) => ({ repo: search.repo }),
  loader: ({ context, deps }) => {
    if (!deps.repo) return null;
    return context.queryClient.ensureQueryData(githubRepositoryQuery(deps.repo));
  },
  head: () => ({
    meta: [
      { title: "Consulta ao GitHub — Observatório EPT" },
      {
        name: "description",
        content: "Consulte dados públicos de repositórios do GitHub, commits recentes e issues abertas.",
      },
      { property: "og:title", content: "Consulta ao GitHub — Observatório EPT" },
      {
        property: "og:description",
        content: "Dados públicos de repositórios do GitHub consultados pela conexão do Observatório EPT.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GithubPage,
});

function GithubPage() {
  const { repo } = Route.useSearch();
  const navigate = useNavigate();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("repository") ?? "").trim();
    void navigate({ to: "/github", search: value ? { repo: value } : {} });
  }

  return (
    <div className="min-h-screen">
      <header className="border-b bg-card/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
          <Link to="/" className="font-serif text-lg font-semibold">
            Observatório EPT
          </Link>
          <Link to="/" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
            <ArrowLeft className="size-3.5" /> Indicadores
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 md:py-14">
        <section className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Integração · GitHub</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl">Consulta a repositórios públicos</h1>
          <p className="mt-4 text-base text-muted-foreground md:text-lg">
            Informe um repositório no formato proprietário/repositório para ver seus dados, commits recentes e issues abertas.
          </p>
        </section>

        <section className="rounded-lg border bg-card p-5">
          <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <label htmlFor="repository" className="flex flex-col gap-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Repositório
              <Input
                key={repo ?? "novo"}
                id="repository"
                name="repository"
                defaultValue={repo ?? ""}
                placeholder="octocat/Hello-World"
                autoComplete="off"
                className="bg-background normal-case tracking-normal text-foreground"
              />
            </label>
            <Button type="submit" className="w-full sm:w-auto">
              <Search /> Consultar GitHub
            </Button>
          </form>
          <p className="mt-3 text-xs text-muted-foreground">
            A consulta usa a conexão do projeto no servidor e não expõe credenciais no navegador. Repositórios privados não são exibidos.
          </p>
        </section>

        {repo ? (
          <GithubRepositoryResult repository={repo} />
        ) : (
          <section className="rounded-lg border border-dashed bg-card/40 p-6 text-center">
            <Github className="mx-auto size-8 text-primary" />
            <h2 className="mt-3 text-xl font-semibold">Comece por um repositório</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              Você pode consultar, por exemplo, o repositório público octocat/Hello-World para testar a integração.
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => void navigate({ to: "/github", search: { repo: "octocat/Hello-World" } })}
            >
              Ver exemplo
            </Button>
          </section>
        )}

        <p className="text-xs text-muted-foreground">
          Esta página consulta a API do GitHub. A sincronização do código do Observatório com um repositório é configurada separadamente nas configurações do projeto.
        </p>
      </main>
    </div>
  );
}

function GithubRepositoryResult({ repository }: { repository: string }) {
  const { data: result } = useSuspenseQuery(githubRepositoryQuery(repository));

  if (!result.ok) {
    return (
      <section role="alert" className="rounded-lg border border-destructive/40 bg-card p-5">
        <h2 className="text-xl font-semibold">Não foi possível consultar</h2>
        <p className="mt-2 text-sm text-muted-foreground">{result.error}</p>
      </section>
    );
  }

  const repo = result.data;
  const metrics = [
    { label: "Estrelas", value: numberFormat.format(repo.stars), icon: Star },
    { label: "Forks", value: numberFormat.format(repo.forks), icon: GitFork },
    { label: "Issues e PRs abertos", value: numberFormat.format(repo.openIssues), icon: CircleDot },
    { label: "Linguagem principal", value: repo.language ?? "Não informada", icon: Github },
  ];

  return (
    <div className="space-y-6" aria-live="polite">
      <section className="rounded-lg border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Repositório público</p>
            <h2 className="mt-1 break-words text-2xl font-semibold">{repo.fullName}</h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <a href={repo.url} target="_blank" rel="noreferrer">
              Abrir no GitHub <ExternalLink />
            </a>
          </Button>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{repo.description ?? "Sem descrição informada."}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => (
            <div key={metric.label} className="rounded-md border p-4">
              <metric.icon className="size-4 text-primary" />
              <p className="mt-2 text-xs text-muted-foreground">{metric.label}</p>
              <p className="mt-1 break-words font-serif text-2xl font-semibold">{metric.value}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Branch padrão: <strong>{repo.defaultBranch}</strong> · atualizado em {formatDate(repo.updatedAt)}.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-5">
          <div className="flex items-center gap-2">
            <GitCommitHorizontal className="size-5 text-primary" />
            <h2 className="text-xl font-semibold">Commits recentes</h2>
          </div>
          {repo.commits.length ? (
            <ul className="mt-4 divide-y">
              {repo.commits.map((commit) => (
                <li key={commit.sha} className="py-3 first:pt-0 last:pb-0">
                  <a href={commit.url} target="_blank" rel="noreferrer" className="text-sm font-medium hover:text-primary hover:underline">
                    {commit.message}
                  </a>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {commit.author} · {formatDate(commit.date)} · {commit.sha.slice(0, 7)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Nenhum commit encontrado.</p>
          )}
        </div>

        <div className="rounded-lg border bg-card p-5">
          <div className="flex items-center gap-2">
            <CircleDot className="size-5 text-primary" />
            <h2 className="text-xl font-semibold">Issues abertas</h2>
          </div>
          {repo.issues.length ? (
            <ul className="mt-4 divide-y">
              {repo.issues.map((issue) => (
                <li key={issue.number} className="py-3 first:pt-0 last:pb-0">
                  <a href={issue.url} target="_blank" rel="noreferrer" className="text-sm font-medium hover:text-primary hover:underline">
                    #{issue.number} · {issue.title}
                  </a>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {issue.author} · {formatDate(issue.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Nenhuma issue aberta encontrada.</p>
          )}
        </div>
      </section>
    </div>
  );
}
