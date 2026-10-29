import { REDES, UFS, type IndicatorMeta, type Observation } from "./schema";

/**
 * DADOS FICTÍCIOS — gerados por função determinística apenas para testar o layout.
 * Substitua por arquivos reais (CSV/JSON) via parseObservationsCSV/JSON.
 */
export const matriculasMeta: IndicatorMeta = {
  id: "matriculas_ept",
  nome: "Matrículas na Educação Profissional Técnica de Nível Médio",
  definicao:
    "Número de matrículas em cursos técnicos de nível médio (integrado, concomitante e subsequente), contadas na data de referência do Censo Escolar.",
  fonte: "Previsto: Censo Escolar da Educação Básica / Inep (microdados). Valores atuais são fictícios.",
  universo: "Todas as redes (federal, estadual, municipal e privada), por UF.",
  unidade: "Matrículas (contagem)",
  anoReferencia: "2015–2024 (série demonstrativa)",
  limitacoes:
    "Série fictícia, sem valor estatístico. Ao usar dados reais: não somar com dados do SISTEC ou da Plataforma Nilo Peçanha, que têm universos e datas de referência distintos.",
  atualizadoEm: "Não se aplica (demonstrativo)",
  demonstrativo: true,
};

function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}
const redeBase: Record<string, number> = { Federal: 0.6, Estadual: 2.2, Municipal: 0.25, Privada: 1.4 };

export const demoObservations: Observation[] = (() => {
  const rows: Observation[] = [];
  UFS.forEach((uf, ui) => {
    const size = 2000 + rand(ui + 1) * 30000;
    REDES.forEach((rede, ri) => {
      for (let ano = 2015; ano <= 2024; ano++) {
        const trend = 1 + (ano - 2015) * (0.02 + rand(ui * 7 + ri) * 0.04);
        const noise = 0.92 + rand(ui * 100 + ri * 10 + ano) * 0.16;
        rows.push({
          indicador: matriculasMeta.id,
          ano,
          uf,
          rede,
          valor: Math.round(size * (redeBase[rede] ?? 1) * trend * noise),
        });
      }
    });
  });
  return rows;
})();
