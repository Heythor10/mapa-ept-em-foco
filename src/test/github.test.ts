import { describe, expect, it } from "vitest";
import { parseGithubRepository } from "@/lib/github.shared";

describe("parseGithubRepository", () => {
  it("aceita proprietário e repositório no formato da API", () => {
    expect(parseGithubRepository("octocat/Hello-World")).toEqual({
      owner: "octocat",
      repo: "Hello-World",
    });
  });

  it("rejeita URLs, caminhos incompletos e segmentos extras", () => {
    expect(parseGithubRepository("https://github.com/octocat/Hello-World")).toBeNull();
    expect(parseGithubRepository("octocat")).toBeNull();
    expect(parseGithubRepository("octocat/Hello-World/commits")).toBeNull();
  });
});
