import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ANOS, EIXO_TIC, HIST, HIST_UR, filtrar, serieAnual, serieUfRede, somar, variacao, type FiltroCenso, type LinhaAno } from "@/lib/censo";
import { EptEmDestaque } from "@/components/EptEmDestaque";

const fmt = (n: number) => n.toLocaleString("pt-BR");
const pctTxt = (v: number | null) => (v === null ? "—" : `${v > 0 ? "+" : ""}${v.toFixed(1).replace(".", ",")}%`);
const share = (a: number, b: number) => (b ? Number(((a / b) * 100).toFixed(1)) : 0);
const tip = { background: "var(--card)", border: "1px solid var(--border)" };
const CORES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--accent)"];

function Cartao({ l, v, d }: { l: string; v: string; d: string }) {
  return (
    <div className="rounded-md border p-4">
      <p className="text-sm text-muted-foreground">{l}</p>
      <p className="mt-1 font-serif text-2xl font-semibold">{v}</p>
      <p className="text-xs text-muted-foreground">{d}</p>
    </div>
  );
}

export function Historico({ f }: { f: FiltroCenso }) {
  const local = f.ufs.length ? f.ufs.join(", ") : "Brasil";
  const tec = useMemo(() => serieAnual(HIST, f), [f]);
  const integ = useMemo(() => serieAnual(HIST, { ...f, eixo: "todos", modalidade: "Integrado" }), [f]);
  const ur = useMemo(() => serieUfRede(HIST_UR, f.ufs, f.rede), [f.ufs, f.rede]);

  const evol = ANOS.map((ano, i) => ({ ano: String(ano), "Cursos técnicos": tec[i]!.valor }));
  const emComp = ANOS.map((ano, i) => ({
    ano: String(ano), "Estudantes de EM": ur[i]?.em ?? 0, "Estudantes de cursos técnicos": ur[i]?.tec ?? 0, "Estudantes do técnico integrado ao EM": integ[i]?.valor ?? 0,
  }));
  const eixosAno = useMemo(() => {
    const r = filtrar(HIST, { ...f, eixo: "todos" }) as LinhaAno[];
    const total25 = somar(r.filter((x) => x.ano === 2025));
    return [...new Set(r.map((x) => x.eixo))]
      .map((eixo) => {
        const vals = ANOS.map((ano) => somar(r.filter((x) => x.eixo === eixo && x.ano === ano)));
        return { eixo, ...Object.fromEntries(ANOS.map((a, i) => [String(a), vals[i]])), v: variacao(vals[0]!, vals[vals.length - 1]!), part: share(vals[vals.length - 1]!, total25) } as { eixo: string; v: number | null; part: number; [k: string]: number | string | null };
      })
      .sort((a, b) => (b["2025"] as number) - (a["2025"] as number));
  }, [f]);

  const v = (s: [{ valor: number }, { valor: number }, { valor: number }]) => pctTxt(variacao(s[0].valor, s[2].valor));
  const vk = (k: "docentes" | "escolas" | "turmas" | "em") => pctTxt(variacao(ur[0][k], ur[2][k]));

  return (
    <>
      <section className="rounded-lg border bg-card p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Série histórica</p>
        <h2 className="mt-1 text-xl font-semibold">Expansão da EPT, 2023 a 2025</h2>
        <p className="text-sm text-muted-foreground">{local} · {f.rede === "todas" ? "todas as redes" : `rede ${f.rede.toLowerCase()}`} · variação de 2023 para 2025</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Cartao l="Matrículas técnicas" v={v(tec)} d={`${fmt(tec[0].valor)} → ${fmt(tec[2].valor)}`} />
          <Cartao l="Escolas com curso técnico" v={vk("escolas")} d={`${fmt(ur[0].escolas)} → ${fmt(ur[2].escolas)}`} />
          <Cartao l="Professores" v={vk("docentes")} d={`${fmt(ur[0].docentes)} → ${fmt(ur[2].docentes)}`} />
          <Cartao l="Ensino médio" v={vk("em")} d={`${fmt(ur[0].em)} → ${fmt(ur[2].em)}`} />
        </div>
        <div className="mt-6 h-72">
          <ResponsiveContainer>
            <LineChart data={evol} margin={{ left: 8, right: 16 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="ano" fontSize={12} stroke="var(--muted-foreground)" />
              <YAxis fontSize={11} stroke="var(--muted-foreground)" tickFormatter={(x) => fmt(x)} width={80} />
              <Tooltip formatter={(x: number) => fmt(x)} contentStyle={tip} />
              <Legend />
              <Line dataKey="Cursos técnicos" stroke="var(--chart-1)" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">A linha segue todos os filtros acima.</p>
      </section>

      <section className="rounded-lg border bg-card p-5">
        <h2 className="text-xl font-semibold">EPT × ensino médio ao longo do tempo</h2>
        <p className="text-sm text-muted-foreground">{local} · técnico integrado como parte do ensino médio</p>
        <EptEmDestaque f={f} />
        <div className="mt-6 h-72">
          <ResponsiveContainer>
            <BarChart data={emComp} margin={{ left: 8, right: 16 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="ano" fontSize={12} stroke="var(--muted-foreground)" />
              <YAxis fontSize={11} stroke="var(--muted-foreground)" tickFormatter={(x) => fmt(x)} width={80} />
              <Tooltip formatter={(x: number) => fmt(x)} contentStyle={tip} />
              <Legend />
              <Bar dataKey="Estudantes de EM" fill="var(--chart-3)" />
              <Bar dataKey="Estudantes de cursos técnicos" fill="var(--chart-1)" />
              <Bar dataKey="Estudantes do técnico integrado ao EM" fill="var(--accent)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Unidade: matrículas, não estudantes únicos. Comparativo por estado e rede; todas as áreas e modalidades dos cursos técnicos.</p>
      </section>

      <section className="rounded-lg border bg-card p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Comparativo</p>
        <h2 className="mt-1 text-xl font-semibold">Eixos tecnológicos por ano</h2>
        <p className="text-sm text-muted-foreground">{local} · {f.rede === "todas" ? "todas as redes" : `rede ${f.rede.toLowerCase()}`} · matrículas técnicas</p>
        <div className="mt-4 h-[28rem]">
          <ResponsiveContainer>
            <BarChart data={eixosAno} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid stroke="var(--border)" horizontal={false} />
              <XAxis type="number" fontSize={11} stroke="var(--muted-foreground)" tickFormatter={(x) => fmt(x)} />
              <YAxis type="category" dataKey="eixo" fontSize={11} stroke="var(--muted-foreground)" width={180} />
              <Tooltip formatter={(x: number) => fmt(x)} contentStyle={tip} />
              <Legend />
              {ANOS.map((a, i) => <Bar key={a} dataKey={String(a)} fill={CORES[i]} />)}
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr><th className="py-1.5 pr-2">Eixo</th>{ANOS.map((a) => <th key={a} className="px-2 text-right">{a}</th>)}<th className="px-2 text-right">Var. 2023→2025</th><th className="pl-2 text-right">Part. 2025</th></tr>
            </thead>
            <tbody className="divide-y">
              {eixosAno.map((r) => (
                <tr key={r.eixo}>
                  <td className="py-1.5 pr-2">{r.eixo}</td>
                  {ANOS.map((a) => <td key={a} className="px-2 text-right">{fmt(r[String(a)] as number)}</td>)}
                  <td className="px-2 text-right font-semibold">{pctTxt(r.v)}</td>
                  <td className="pl-2 text-right text-muted-foreground">{r.part.toFixed(1).replace(".", ",")}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
