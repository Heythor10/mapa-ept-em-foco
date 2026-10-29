import { z } from "zod";

export const REDES = ["Federal", "Estadual", "Municipal", "Privada"] as const;
export type Rede = (typeof REDES)[number];

/** Eixos tecnológicos do Catálogo Nacional de Cursos Técnicos (CNCT). */
export const EIXOS = [
  "Ambiente e Saúde","Controle e Processos Industriais","Desenvolvimento Educacional e Social",
  "Gestão e Negócios","Informação e Comunicação","Infraestrutura","Militar","Produção Alimentícia",
  "Produção Cultural e Design","Produção Industrial","Recursos Naturais","Segurança",
  "Turismo, Hospitalidade e Lazer",
] as const;

export const UFS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA",
  "PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
] as const;

/** Metadados obrigatórios de todo indicador exibido. */
export const indicatorMetaSchema = z.object({
  id: z.string(),
  nome: z.string(),
  definicao: z.string(),
  fonte: z.string(),
  universo: z.string(),
  unidade: z.string(),
  anoReferencia: z.string(),
  limitacoes: z.string(),
  atualizadoEm: z.string(),
  demonstrativo: z.boolean(),
});
export type IndicatorMeta = z.infer<typeof indicatorMetaSchema>;

/** Uma linha de observação (formato "longo"), igual para CSV ou JSON. */
export const observationSchema = z.object({
  indicador: z.string(),
  ano: z.coerce.number().int(),
  uf: z.enum(UFS),
  municipio: z.string().optional(),
  rede: z.enum(REDES),
  modalidade: z.string().optional(),
  eixo: z.enum(EIXOS).optional(),
  valor: z.coerce.number(),
});
export type Observation = z.infer<typeof observationSchema>;

export function parseObservationsJSON(json: unknown): Observation[] {
  return z.array(observationSchema).parse(json);
}

/** CSV simples com cabeçalho: indicador,ano,uf,rede,valor[,municipio,modalidade] */
export function parseObservationsCSV(csv: string): Observation[] {
  const [head, ...lines] = csv.trim().split(/\r?\n/);
  const cols = (head ?? "").split(/[;,]/).map((c) => c.trim());
  return lines.filter(Boolean).map((line) => {
    const vals = line.split(/[;,]/);
    const obj: Record<string, string> = {};
    cols.forEach((c, i) => {
      if (vals[i] !== undefined && vals[i] !== "") obj[c] = vals[i].trim();
    });
    return observationSchema.parse(obj);
  });
}
