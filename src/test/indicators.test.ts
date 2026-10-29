import { describe, it, expect } from "vitest";
import { applyFilters, seriesByYear, pctChange } from "@/lib/indicators";
import { parseObservationsCSV } from "@/data/schema";

const rows = parseObservationsCSV(
  "indicador,ano,uf,rede,valor\nm,2020,SP,Federal,100\nm,2021,SP,Federal,150\nm,2021,RJ,Estadual,50",
);

describe("indicadores", () => {
  it("filtra por UF e rede", () => {
    const r = applyFilters(rows, { anoInicio: 2020, anoFim: 2021, uf: "SP", rede: "todas", eixo: "todos", indicador: "m" });
    expect(r).toHaveLength(2);
  });
  it("filtra por eixo tecnológico", () => {
    const csv = parseObservationsCSV("indicador,ano,uf,rede,valor,eixo\nm,2025,SP,Federal,10,Ambiente e Saúde\nm,2025,SP,Federal,7,Informação e Comunicação");
    const r = applyFilters(csv, { anoInicio: 2025, anoFim: 2025, uf: "todas", rede: "todas", eixo: "Ambiente e Saúde", indicador: "m" });
    expect(r.map((x) => x.valor)).toEqual([10]);
  });
  it("soma por ano", () => {
    expect(seriesByYear(rows)).toEqual([{ ano: 2020, valor: 100 }, { ano: 2021, valor: 200 }]);
  });
  it("variação percentual", () => {
    expect(pctChange(100, 150)).toBe(50);
  });
});
