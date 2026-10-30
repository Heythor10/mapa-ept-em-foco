import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ANOS, EIXO_TIC, HIST, HIST_UR, filtrar, serieAnual, serieUfRede, somar, variacao, type FiltroCenso, type LinhaAno } from "@/lib/censo";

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
  const tic = useMemo(() => serieAnual(HIST, { ...f, eixo: EIXO_TIC }), [f]);
  const todosEixos = useMemo(() => serieAnual(HIST, { ...f, eixo: "todos" }), [f]);
  const integ = useMemo(() => serieAnual(HIST, { ...f, eixo: "todos", modalidade: "Integrado" }), [f]);
  const ur = useMemo(() => serieUfRede(HIST_UR, f.ufs, f.rede), [f.ufs, f.rede]);

  const evol = ANOS.map((ano, i) => ({ ano: String(ano), "Cursos técnicos": tec[i]!.valor, "Informação e comunicação": tic[i]!.valor }));
  const emComp = ANOS.map((ano, i) => ({
    ano: String(ano), "Ensino médio": ur[i]!.em, "Cursos técnicos": ur[i]!.tec, "Técnico integrado": integ[i]!.valor,
  }));
  const ticShare = ANOS.map((ano, i) => ({ ano: String(ano), valor: share(tic[i]?.valor ?? 0, todosEixos[i]?.valor ?? 0) }));

  const ticMod = useMemo(() => {
    const r = filtrar(HIST, { ...f, eixo: EIXO_TIC, modalidade: "todas" }) as LinhaAno[];
    const mods = [...new Set(r.map((x) => x.modalidade))];
    return { mods, data: ANOS.map((ano) => Object.fromEntries([["ano", String(ano)], ...mods.map((m) => [m, somar(r.filter((x) => x.ano === ano && x.modalidade === m))])])) };
  }, [f]);

  const ticUf = useMemo(() => {
    const r = filtrar(HIST, { ...f, ufs: [], eixo: EIXO_TIC }) as LinhaAno[];
    const ufs = [...new Set(r.map((x) => x.uf))];
    return ufs
      .map((uf) => {
        const a = somar(r.filter((x) => x.uf === uf && x.ano === 2023));
        const b = somar(r.filter((x) => x.uf === uf && x.ano === 2025));
        return { uf, a, b, v: variacao(a, b) };
      })
      .sort((x, y) => (y.v ?? -1e9) - (x.v ?? -1e9));
  }, [f]);

  const v = (s: [{ valor: number }, { valor: number }, { valor: number }]) => pctTxt(variacao(s[0].valor, s[2].valor));
  const vk = (k: "docentes" | "escolas" | "turmas" | "em") => pctTxt(variacao(ur[0][k], ur[2][k]));

  return (
    <>
      <section className="rounded-lg border bg-card p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Série histórica</p>
        <h2 className="mt-1 text-xl font-semibold">Expansão da EPT, 2023 a 2025</h2>
        <p className="text-sm text-muted-foreground">{local} · {f.rede === "todas" ? "todas as redes" : `rede ${f.rede.toLowerCase()}`} · variação de 2023 para 2025</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Cartao l="Matrículas técnicas" v={v(tec)} d={`${fmt(tec[0].valor)} → ${fmt(tec[2].valor)}`} />
          <Cartao l="Informação e comunicação" v={v(tic)} d={`${fmt(tic[0].valor)} → ${fmt(tic[2].valor)}`} />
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
              <Line dataKey="Informação e comunicação" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">As linhas seguem todos os filtros acima. A de Informação e comunicação ignora o filtro de eixo.</p>
      </section>

      <section className="rounded-lg border bg-card p-5">
        <h2 className="text-xl font-semibold">EPT × ensino médio ao longo do tempo</h2>
        <p className="text-sm text-muted-foreground">{local} · técnico integrado como parte do ensino médio</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {ANOS.map((ano, i) => (
            <Cartao key={ano} l={`Técnico integrado no ensino médio · ${ano}`} v={`${share(integ[i]!.valor, ur[i]!.em).toFixed(1).replace(".", ",")}%`} d={`${fmt(integ[i]!.valor)} de ${fmt(ur[i]!.em)}`} />
          ))}
        </div>
        <div className="mt-6 h-72">
          <ResponsiveContainer>
            <BarChart data={emComp} margin={{ left: 8, right: 16 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="ano" fontSize={12} stroke="var(--muted-foreground)" />
              <YAxis fontSize={11} stroke="var(--muted-foreground)" tickFormatter={(x) => fmt(x)} width={80} />
              <Tooltip formatter={(x: number) => fmt(x)} contentStyle={tip} />
              <Legend />
              <Bar dataKey="Ensino médio" fill="var(--chart-3)" />
              <Bar dataKey="Cursos técnicos" fill="var(--chart-1)" />
              <Bar dataKey="Técnico integrado" fill="var(--accent)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-lg border border-accent/40 bg-card p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Foco</p>
        <h2 className="mt-1 text-xl font-semibold">Eixo Informação e comunicação</h2>
        <p className="text-sm text-muted-foreground">{local} · {f.rede === "todas" ? "todas as redes" : `rede ${f.rede.toLowerCase()}`}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {ticShare.map((s, i) => (
            <Cartao key={s.ano} l={`Participação no total de matrículas técnicas · ${s.ano}`} v={`${s.valor.toFixed(1).replace(".", ",")}%`} d={`${fmt(tic[i]?.valor ?? 0)} matrículas`} />
          ))}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <h3 className="font-semibold">Por modalidade, ano a ano</h3>
            <div className="mt-2 h-72">
              <ResponsiveContainer>
                <BarChart data={ticMod.data} margin={{ left: 8, right: 16 }}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="ano" fontSize={12} stroke="var(--muted-foreground)" />
                  <YAxis fontSize={11} stroke="var(--muted-foreground)" tickFormatter={(x) => fmt(x)} width={70} />
                  <Tooltip formatter={(x: number) => fmt(x)} contentStyle={tip} />
                  <Legend />
                  {ticMod.mods.map((m, i) => <Bar key={m} dataKey={m} stackId="a" fill={CORES[i % CORES.length]} />)}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="lg:col-span-2">
            <h3 className="font-semibold">Crescimento por estado, 2023 → 2025</h3>
            <ul className="mt-2 max-h-72 divide-y overflow-y-auto text-sm">
              {ticUf.map((r) => (
                <li key={r.uf} className={`flex justify-between px-2 py-1.5 ${f.ufs.includes(r.uf) ? "font-semibold text-primary" : ""}`}>
                  <span>{r.uf}</span>
                  <span className="text-muted-foreground">{fmt(r.a)} → {fmt(r.b)} <span className="ml-2 text-foreground">{pctTxt(r.v)}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">A modalidade Concomitante intercomplementar só existe no Censo a partir de 2025.</p>
      </section>
    </>
  );
}
