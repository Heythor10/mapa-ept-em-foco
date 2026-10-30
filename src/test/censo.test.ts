import { describe, it, expect } from "vitest";
import { LINHAS, filtrar, somar } from "@/lib/censo";

const todos = { ufs: [], rede: "todas", eixo: "todos", modalidade: "todas" };

describe("censo 2025", () => {
  it("total Brasil confere com a planilha do Inep", () => {
    expect(somar(LINHAS)).toBe(2490145);
  });
  it("rede federal", () => {
    expect(somar(filtrar(LINHAS, { ...todos, rede: "Federal" }))).toBe(330505);
  });
  it("subsequente", () => {
    expect(somar(filtrar(LINHAS, { ...todos, modalidade: "Subsequente" }))).toBe(832032);
  });
  it("filtra vários estados", () => {
    const sp = somar(filtrar(LINHAS, { ...todos, ufs: ["SP"] }));
    const rj = somar(filtrar(LINHAS, { ...todos, ufs: ["RJ"] }));
    expect(somar(filtrar(LINHAS, { ...todos, ufs: ["SP", "RJ"] }))).toBe(sp + rj);
  });
});

import { UF_REDE, somarCampo } from "@/lib/censo";
describe("escolas e docentes 2025", () => {
  it("escolas com curso técnico", () => expect(somarCampo(UF_REDE, "escolas")).toBe(12026));
  it("docentes da educação profissional técnica", () => expect(somarCampo(UF_REDE, "docentes")).toBe(214144));
});
