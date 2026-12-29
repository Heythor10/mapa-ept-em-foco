import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { fetchGithubRepository } from "./github.server";

export const getGithubRepository = createServerFn({ method: "GET" })
  .inputValidator((input) =>
    z.object({ repository: z.string().trim().min(3).max(150) }).parse(input),
  )
  .handler(async ({ data }) => fetchGithubRepository(data.repository));
