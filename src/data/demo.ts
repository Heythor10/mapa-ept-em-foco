import { EIXOS, REDES, UFS, type IndicatorMeta, type Observation } from "./schema";

/**
 * DADOS FICTÍCIOS — gerados por função determinística apenas para testar o layout.
 * Substitua por arquivos reais (CSV/JSON) via parseObservationsCSV/JSON.
 */
export const matriculasMeta: IndicatorMeta = {
  id: "matriculas_ept",
  nome: "Matrículas na Educação Profissional Técnica de Nível Médio",
  definicao:
    "Número de matrículas em cursos técnicos de nível médio (integrado, concomitante e subsequente), contadas na data de referência do Censo Escolar.",
  fonte: "Previsto: Censo Escolar da Educação Básica / Inep (microdados, edições até 2025). Valores atuais são fictícios.",
  universo: "Todas as redes (federal, estadual, municipal e privada), por UF e eixo tecnológico do CNCT.",
  unidade: "Matrículas (contagem)",
  anoReferencia: "2015–2025 (série demonstrativa)",
  limitacoes:
    "Série fictícia, sem valor estatístico. Ao usar dados reais: não somar com dados do SISTEC ou da Plataforma Nilo Peçanha, que têm universos e datas de referência distintos. A abertura por eixo depende da disponibilidade na base publicada.",
  atualizadoEm: "Não se aplica (demonstrativo)",
  demonstrativo: true,
};

export const docentesMeta: IndicatorMeta = {
  id: "docentes_ept",
  nome: "Docentes da Educação Profissional Técnica de Nível Médio",
  definicao:
    "Número de docentes em regência de turmas de cursos técnicos de nível médio, contados na data de referência do Censo Escolar.",
  fonte: "Previsto: Censo Escolar da Educação Básica / Inep (edições até 2025). Valores atuais são fictícios.",
  universo: "Docentes de todas as redes, por UF e eixo tecnológico do CNCT.",
  unidade: "Docentes (contagem)",
  anoReferencia: "2015–2025 (série demonstrativa)",
  limitacoes:
    "Série fictícia. Em dados reais, um mesmo docente pode atuar em mais de uma rede, escola ou eixo: a soma das aberturas pode ser maior que o total de docentes distintos.",
  atualizadoEm: "Não se aplica (demonstrativo)",
  demonstrativo: true,
};

export const INDICADORES: IndicatorMeta[] = [matriculasMeta, docentesMeta];

function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}
const redeBase: Record<string, number> = { Federal: 0.6, Estadual: 2.2, Municipal: 0.25, Privada: 1.4 };

export const demoObservations: Observation[] = (() => {
  const rows: Observation[] = [];
  INDICADORES.forEach((ind, ii) => {
    const escala = ii === 0 ? 1 : 0.06;
    UFS.forEach((uf, ui) => {
      const size = (200 + rand(ui + 1) * 2500) * escala;
      REDES.forEach((rede, ri) => {
        EIXOS.forEach((eixo, ei) => {
          const peso = 0.3 + rand(ei * 13 + 5) * 1.7;
          for (let ano = 2015; ano <= 2025; ano++) {
            const trend = 1 + (ano - 2015) * (0.02 + rand(ui * 7 + ri + ei) * 0.04);
            const noise = 0.9 + rand(ii * 7 + ui * 100 + ri * 10 + ei * 3 + ano) * 0.2;
            rows.push({
              indicador: ind.id, ano, uf, rede, eixo,
              valor: Math.round(size * peso * (redeBase[rede] ?? 1) * trend * noise),
            });
          }
        });
      });
    });
  });
  return rows;
})();
