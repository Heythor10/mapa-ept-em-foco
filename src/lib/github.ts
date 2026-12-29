import { queryOptions } from "@tanstack/react-query";
import { getGithubRepository } from "./github.functions";

export function githubRepositoryQuery(repository: string) {
  return queryOptions({
    queryKey: ["github-repository", repository],
    queryFn: () => getGithubRepository({ data: { repository } }),
    staleTime: 60_000,
    retry: false,
  });
}
