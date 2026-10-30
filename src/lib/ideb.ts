import dados from "@/data/ideb-escolas.json";

export type GrupoIdeb = { uf: string; rede: string; ept: boolean; s23: number; n23: number; s25: number; n25: number; sd: number; nd: number };
export type EscolaIdeb = { id: number; uf: string; mun: string; nome: string; rede: string; i23: number; i25: number };

export const GRUPOS = dados.grupos as GrupoIdeb[];
export const ESCOLAS = dados.escolas as EscolaIdeb[];

/** Rede do Censo -> rede do IDEB ("todas" mantém tudo; Privada não tem IDEB por escola). */
const redeIdeb = (rede: string) => (rede === "todas" ? null : rede);

export type ResumoIdeb = { m23: number | null; m25: number | null; avanco: number | null; n23: number; n25: number; nd: number };

export function resumo(g: GrupoIdeb[], ufs: string[], rede: string, ept: boolean): ResumoIdeb {
  const r = redeIdeb(rede);
  const sel = g.filter((x) => x.ept === ept && (!ufs.length || ufs.includes(x.uf)) && (!r || x.rede === r));
  const t = sel.reduce((a, x) => ({ s23: a.s23 + x.s23, n23: a.n23 + x.n23, s25: a.s25 + x.s25, n25: a.n25 + x.n25, sd: a.sd + x.sd, nd: a.nd + x.nd }), { s23: 0, n23: 0, s25: 0, n25: 0, sd: 0, nd: 0 });
  const m = (s: number, n: number) => (n ? s / n : null);
  return { m23: m(t.s23, t.n23), m25: m(t.s25, t.n25), avanco: m(t.sd, t.nd), n23: t.n23, n25: t.n25, nd: t.nd };
}

export function destaques(ufs: string[], rede: string, por: "avanco" | "nota", n = 10) {
  const r = redeIdeb(rede);
  return ESCOLAS.filter((e) => (!ufs.length || ufs.includes(e.uf)) && (!r || e.rede === r))
    .sort((a, b) => (por === "avanco" ? b.i25 - b.i23 - (a.i25 - a.i23) : b.i25 - a.i25))
    .slice(0, n);
}
