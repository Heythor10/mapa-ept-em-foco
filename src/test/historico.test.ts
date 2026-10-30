import { describe, expect, it } from "vitest";
import { HIST, HIST_UR, EIXO_TIC, serieAnual, serieUfRede, variacao } from "@/lib/censo";

const todos = { ufs: [], rede: "todas", eixo: "todos", modalidade: "todas" };
describe("série histórica 2023–2025", () => {
  it("matrículas técnicas no Brasil por ano batem com o Censo", () => {
    expect(serieAnual(HIST, todos).map((s) => s.valor)).toEqual([2271607, 2389454, 2490145]);
  });
  it("eixo Informação e comunicação por ano", () => {
    expect(serieAnual(HIST, { ...todos, eixo: EIXO_TIC }).map((s) => s.valor)).toEqual([301787, 372988, 424627]);
  });
  it("ensino médio e professores por ano", () => {
    const s = serieUfRede(HIST_UR, [], "todas");
    expect(s.map((x) => x.em)).toEqual([7676743, 7790396, 7370879]);
    expect(s.map((x) => x.docentes)).toEqual([160151, 187203, 214144]);
  });
  it("variação percentual", () => {
    expect(variacao(100, 150)).toBe(50);
    expect(variacao(0, 5)).toBeNull();
  });
});
