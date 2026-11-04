import { HIST, HIST_UR, serieAnual, serieUfRede, type FiltroCenso } from "@/lib/censo";

export function EptEmDestaque({ f }: { f: FiltroCenso }) {
  const integrado = serieAnual(HIST, { ...f, eixo: "todos", modalidade: "Integrado" })[2].valor;
  const { em, tec } = serieUfRede(HIST_UR, f.ufs, f.rede)[2];
  if (!em || !tec) return null;
  const numero = (v: number) => v.toFixed(1).replace(".", ",");
  const local = f.ufs.length ? f.ufs.join(", ") : "Brasil";

  return (
    <p className="mt-4 border-l-2 border-primary pl-3 text-sm text-muted-foreground">
      Em {local}, em 2025, os cursos técnicos representaram <strong className="text-foreground">{numero((tec / em) * 100)}% das matrículas do ensino médio</strong>,
      e o técnico integrado, <strong className="text-foreground">{numero((integrado / tec) * 100)}% das matrículas técnicas</strong>.
      {" "}Apenas o técnico integrado compõe o ensino médio regular. Recorte por estado e rede; todas as áreas.
    </p>
  );
}
