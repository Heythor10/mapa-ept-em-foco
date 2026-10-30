import raw from "@/data/censo2025-matriculas.json";

export type Linha = { uf: string; rede: string; eixo: string; modalidade: string; valor: number };
export const LINHAS = raw as Linha[];

export const MODALIDADES = [
  "Integrado", "Concomitante", "Subsequente", "Concomitante intercomplementar", "Integrado à EJA", "Normal/Magistério",
] as const;

export type FiltroCenso = { ufs: string[]; rede: string; eixo: string; modalidade: string };

export function filtrar(rows: Linha[], f: FiltroCenso) {
  return rows.filter(
    (r) =>
      (f.ufs.length === 0 || f.ufs.includes(r.uf)) &&
      (f.rede === "todas" || r.rede === f.rede) &&
      (f.eixo === "todos" || r.eixo === f.eixo) &&
      (f.modalidade === "todas" || r.modalidade === f.modalidade),
  );
}

export function somar(rows: Linha[]) {
  return rows.reduce((s, r) => s + r.valor, 0);
}

export function agrupar(rows: Linha[], chave: keyof Omit<Linha, "valor">) {
  const m = new Map<string, number>();
  rows.forEach((r) => m.set(r[chave], (m.get(r[chave]) ?? 0) + r.valor));
  return [...m.entries()].map(([nome, valor]) => ({ nome, valor })).sort((a, b) => b.valor - a.valor);
}

/** Tabela UF × chave, para comparar estados lado a lado. */
export function comparar(rows: Linha[], ufs: string[], chave: "rede" | "eixo" | "modalidade") {
  const cats = agrupar(rows, chave).map((c) => c.nome);
  return cats.map((c) => {
    const o: Record<string, string | number> = { nome: c };
    ufs.forEach((u) => (o[u] = somar(rows.filter((r) => r.uf === u && r[chave] === c))));
    return o;
  });
}

import ufrede from "@/data/censo2025-ufrede.json";
export type LinhaUfRede = { uf: string; rede: string; escolas: number; cursos: number; docentes: number; conc: number; subs: number; misto: number; ct: number; em: number; tec: number; escolas_em: number; turmas_em: number; turmas: number; lab: number; oficina: number; rural: number; noturno: number; ead: number };
export const UF_REDE = ufrede as LinhaUfRede[];
export function filtrarUfRede(rows: LinhaUfRede[], ufs: string[], rede: string) {
  return rows.filter((r) => (ufs.length === 0 || ufs.includes(r.uf)) && (rede === "todas" || r.rede === rede));
}
export function somarCampo(rows: LinhaUfRede[], k: Exclude<keyof LinhaUfRede, "uf" | "rede">) {
  return rows.reduce((s, r) => s + r[k], 0);
}

import histM from "@/data/censo-historico-matriculas.json";
import histU from "@/data/censo-historico-ufrede.json";
export const ANOS = [2023, 2024, 2025] as const;
export const EIXO_TIC = "Informação e comunicação";
export type LinhaAno = Linha & { ano: number };
export type UfRedeAno = { ano: number; uf: string; rede: string; em: number; tec: number; docentes: number; turmas: number; turmas_em: number; escolas: number; cursos: number };
export const HIST = histM as LinhaAno[];
export const HIST_UR = histU as UfRedeAno[];

/** Série por ano das matrículas técnicas com os filtros aplicados. */
export function serieAnual(rows: LinhaAno[], f: FiltroCenso) {
  const r = filtrar(rows, f) as LinhaAno[];
  const out = ANOS.map((ano) => ({ ano, valor: somar(r.filter((x) => x.ano === ano)) }));
  return out as [typeof out[number], typeof out[number], typeof out[number]];
}

export function serieUfRede(rows: UfRedeAno[], ufs: string[], rede: string) {
  const r = rows.filter((x) => (ufs.length === 0 || ufs.includes(x.uf)) && (rede === "todas" || x.rede === rede));
  const out = ANOS.map((ano) => {
    const a = r.filter((x) => x.ano === ano);
    const s = (k: keyof Omit<UfRedeAno, "ano" | "uf" | "rede">) => a.reduce((t, x) => t + x[k], 0);
    return { ano, em: s("em"), tec: s("tec"), docentes: s("docentes"), turmas: s("turmas"), escolas: s("escolas"), cursos: s("cursos") };
  });
  return out as [typeof out[number], typeof out[number], typeof out[number]];
}

export function variacao(de: number, para: number) {
  return de === 0 ? null : ((para - de) / de) * 100;
}
