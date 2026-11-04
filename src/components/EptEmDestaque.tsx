import { HIST, HIST_UR, serieAnual, serieUfRede, type FiltroCenso } from "@/lib/censo";

export function EptEmDestaque({ f }: { f: FiltroCenso }) {
  const integrado = serieAnual(HIST, { ...f, eixo: "todos", modalidade: "Integrado" });
  const em = serieUfRede(HIST_UR, f.ufs, f.rede);
  if (!em[0].em || !em[2].em) return null;
  const inicio = integrado[0].valor / em[0].em * 100;
  const fim = integrado[2].valor / em[2].em * 100;
  const diferenca = fim - inicio;
  const numero = (v: number) => v.toFixed(1).replace(".", ",");
  const local = f.ufs.length ? f.ufs.join(", ") : "Brasil";

  return (
    <p className="mt-4 border-l-2 border-primary pl-3 text-sm text-muted-foreground">
      Em {local}, o técnico integrado representou <strong className="text-foreground">{numero(fim)}% das matrículas do ensino médio em 2025</strong>,
      {Math.abs(diferenca) < 0.05
        ? ` mantendo a participação de 2023 (${numero(inicio)}%).`
        : ` ${diferenca > 0 ? "aumento" : "queda"} de ${numero(Math.abs(diferenca))} pontos percentuais em relação a 2023 (${numero(inicio)}%).`}
      {" "}Apenas o técnico integrado compõe o ensino médio regular. Recorte por estado e rede; todas as áreas do integrado.
    </p>
  );
}