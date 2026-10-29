import type { Observation } from "@/data/schema";

export type Filters = { anoInicio: number; anoFim: number; uf: string; rede: string; eixo: string; indicador: string };

export function applyFilters(rows: Observation[], f: Filters) {
  return rows.filter(
    (r) =>
      r.indicador === f.indicador &&
      r.ano >= f.anoInicio &&
      r.ano <= f.anoFim &&
      (f.uf === "todas" || r.uf === f.uf) &&
      (f.rede === "todas" || r.rede === f.rede) &&
      (f.eixo === "todos" || r.eixo === f.eixo),
  );
}

export function seriesByYear(rows: Observation[]) {
  const m = new Map<number, number>();
  rows.forEach((r) => m.set(r.ano, (m.get(r.ano) ?? 0) + r.valor));
  return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([ano, valor]) => ({ ano, valor }));
}

export function totalsByUf(rows: Observation[], ano: number) {
  const m = new Map<string, number>();
  rows.filter((r) => r.ano === ano).forEach((r) => m.set(r.uf, (m.get(r.uf) ?? 0) + r.valor));
  return [...m.entries()].map(([uf, valor]) => ({ uf, valor })).sort((a, b) => b.valor - a.valor);
}

export function pctChange(from: number, to: number) {
  return from === 0 ? null : ((to - from) / from) * 100;
}

export function totalsByEixo(rows: Observation[], ano: number) {
  const m = new Map<string, number>();
  rows.filter((r) => r.ano === ano && r.eixo).forEach((r) => m.set(r.eixo!, (m.get(r.eixo!) ?? 0) + r.valor));
  return [...m.entries()].map(([eixo, valor]) => ({ eixo, valor })).sort((a, b) => b.valor - a.valor);
}
