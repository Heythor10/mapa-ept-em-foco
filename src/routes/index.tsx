import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { REDES, UFS } from "@/data/schema";
import { LINHAS, MODALIDADES, UF_REDE, filtrarUfRede, somarCampo, agrupar, comparar, filtrar, somar, type FiltroCenso } from "@/lib/censo";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Historico } from "@/components/Historico";
import { IdebEpt } from "@/components/IdebEpt";
import { EptEmDestaque } from "@/components/EptEmDestaque";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Indicadores da EPT — Censo Escolar e IDEB" },
      { name: "description", content: "Indicadores da EPT com Censo Escolar 2023–2025 e IDEB 2023/2025: matrículas, eixos, modalidades e IDEB de escolas com e sem EPT." },
      { property: "og:title", content: "Indicadores da EPT — Censo Escolar e IDEB" },
      { property: "og:description", content: "Matrículas da Educação Profissional Técnica no Censo Escolar 2025, por estado, rede, eixo e modalidade." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const fmt = (n: number) => n.toLocaleString("pt-BR");
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1).replace(".", ",")}%` : "—");
const EIXOS = agrupar(LINHAS, "eixo").map((e) => e.nome).sort();
const CORES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--accent)"];
const tip = { background: "var(--card)", border: "1px solid var(--border)" };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {label}
      {children}
    </label>
  );
}

function Pick({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="bg-card normal-case tracking-normal text-foreground"><SelectValue /></SelectTrigger>
      <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
    </Select>
  );
}

function Barras({ data, alt = 260, larg = 140 }: { data: { nome: string; valor: number }[]; alt?: number; larg?: number }) {
  return (
    <div style={{ height: alt }} className="mt-4">
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 8 }}>
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="nome" width={larg} fontSize={11} stroke="var(--muted-foreground)" interval={0} />
          <Tooltip formatter={(v: number) => fmt(v)} contentStyle={tip} />
          <Bar dataKey="valor" name="Matrículas" radius={[0, 3, 3, 0]} fill="var(--chart-1)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Index() {
  const [f, setF] = useState<FiltroCenso>({ ufs: [], rede: "todas", eixo: "todos", modalidade: "todas" });
  const [quebra, setQuebra] = useState<"modalidade" | "rede" | "eixo">("modalidade");
  const set = (k: "rede" | "eixo" | "modalidade") => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const toggleUf = (u: string) =>
    setF((p) => ({ ...p, ufs: p.ufs.includes(u) ? p.ufs.filter((x) => x !== u) : [...p.ufs, u] }));

  const rows = useMemo(() => filtrar(LINHAS, f), [f]);
  const total = somar(rows);
  const brasil = somar(filtrar(LINHAS, { ...f, ufs: [] }));
  const porUf = useMemo(() => agrupar(filtrar(LINHAS, { ...f, ufs: [] }), "uf"), [f]);
  const porMod = useMemo(() => agrupar(rows, "modalidade"), [rows]);
  const porEixo = useMemo(() => agrupar(rows, "eixo"), [rows]);
  const porRede = useMemo(() => agrupar(rows, "rede"), [rows]);
  const ur = useMemo(() => filtrarUfRede(UF_REDE, f.ufs, f.rede), [f.ufs, f.rede]);
  const docMod = [["Concomitante", somarCampo(ur, "conc")], ["Subsequente", somarCampo(ur, "subs")], ["Concomitante e subsequente", somarCampo(ur, "misto")], ["Concomitante intercomplementar", somarCampo(ur, "ct")]].map(([nome, valor]) => ({ nome: nome as string, valor: valor as number }));
  const comp = useMemo(() => (f.ufs.length >= 2 ? comparar(rows, f.ufs, quebra) : []), [rows, f.ufs, quebra]);

  return (
    <div className="min-h-screen">
      <header className="border-b bg-card/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <span className="font-serif text-lg font-semibold">Observatório EPT</span>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground sm:inline">Censo Escolar 2023–2025 · Inep</span>
            <Link to="/github" className="text-xs font-medium text-primary underline-offset-4 hover:underline">GitHub</Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 md:py-14">
        <section className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Transparência · Dados abertos</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl">
            Indicadores da Educação Profissional e Tecnológica
          </h1>
          <p className="mt-4 text-base text-muted-foreground md:text-lg">
            Censo Escolar 2023, 2024 e 2025 e IDEB 2023 e 2025 (Inep): matrículas, escolas, professores e turmas da EPT por estado, rede, eixo tecnológico e modalidade, comparadas ao ensino médio, e o IDEB das escolas com e sem cursos técnicos.
          </p>
        </section>

        <section className="space-y-4 rounded-lg border bg-card/40 p-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Estados {f.ufs.length ? `(${f.ufs.length} selecionados)` : "— Brasil"}
              </span>
              {f.ufs.length > 0 && (
                <button onClick={() => setF((p) => ({ ...p, ufs: [] }))} className="text-xs text-accent underline">Limpar</button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {UFS.map((u) => (
                <button key={u} onClick={() => toggleUf(u)} aria-pressed={f.ufs.includes(u)}
                  className={`w-11 rounded border py-1 text-xs font-medium transition-colors ${f.ufs.includes(u) ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}>
                  {u}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Selecione dois ou mais estados para compará-los.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Rede"><Pick value={f.rede} onChange={set("rede")} options={[["todas", "Todas"], ...REDES.map((r) => [r, r] as [string, string])]} /></Field>
            <Field label="Eixo tecnológico"><Pick value={f.eixo} onChange={set("eixo")} options={[["todos", "Todos os eixos"], ...EIXOS.map((e) => [e, e] as [string, string])]} /></Field>
            <Field label="Modalidade"><Pick value={f.modalidade} onChange={set("modalidade")} options={[["todas", "Todas"], ...MODALIDADES.map((m) => [m, m] as [string, string])]} /></Field>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            [`Matrículas — ${f.ufs.length ? f.ufs.join(", ") : "Brasil"}`, fmt(total)],
            ["Participação no Brasil", pct(total, brasil)],
            ["Rede Federal", fmt(somar(rows.filter((r) => r.rede === "Federal")))],
          ].map(([l, v]) => (
            <div key={l} className="rounded-lg border bg-card p-5">
              <p className="text-sm text-muted-foreground">{l}</p>
              <p className="mt-2 font-serif text-3xl font-semibold">{v}</p>
              <p className="mt-2 text-xs text-muted-foreground">Censo Escolar 2025</p>
            </div>
          ))}
        </section>

        <Historico f={f} />
        <IdebEpt f={f} />

        <section className="rounded-lg border bg-card p-5">
          <h2 className="text-xl font-semibold">Escolas e professores</h2>
          <p className="text-sm text-muted-foreground">{f.ufs.length ? f.ufs.join(", ") : "Brasil"} · {f.rede === "todas" ? "todas as redes" : `rede ${f.rede.toLowerCase()}`} · não muda com os filtros de eixo e modalidade</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[["Escolas com curso técnico", somarCampo(ur, "escolas")], ["Cursos técnicos ofertados", somarCampo(ur, "cursos")], ["Turmas de curso técnico", somarCampo(ur, "turmas")], ["Professores da educação profissional técnica", somarCampo(ur, "docentes")]].map(([l, v]) => (
              <div key={l as string} className="rounded-md border p-4">
                <p className="text-sm text-muted-foreground">{l}</p>
                <p className="mt-1 font-serif text-2xl font-semibold">{fmt(v as number)}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-md border p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-semibold">Professores por forma de oferta</h3>
              <p className="text-xs text-muted-foreground">quantidade e participação no total</p>
            </div>
            <ul className="mt-4 space-y-3">
              {(() => {
                const tot = docMod.reduce((s, d) => s + d.valor, 0);
                return docMod.map((d) => (
                  <li key={d.nome}>
                    <div className="flex justify-between gap-2 text-sm">
                      <span>{d.nome}</span>
                      <span className="tabular-nums"><strong>{fmt(d.valor)}</strong> <span className="text-muted-foreground">· {pct(d.valor, tot)}</span></span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-muted">
                      <div className="h-2 rounded-full bg-primary" style={{ width: `${tot ? (d.valor / tot) * 100 : 0}%` }} />
                    </div>
                  </li>
                ));
              })()}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">Professores contados por escola: quem dá aula em mais de uma entra uma vez em cada. Professores do técnico integrado não são separados nesta base.</p>
          </div>
        </section>

        <section className="rounded-lg border bg-card p-5">
          <h2 className="text-xl font-semibold">Infraestrutura e oferta</h2>
          <p className="text-sm text-muted-foreground">Escolas com curso técnico e forma de oferta · {f.ufs.length ? f.ufs.join(", ") : "Brasil"}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Escolas técnicas com laboratório de educação profissional", pct(somarCampo(ur, "lab"), somarCampo(ur, "escolas")), `${fmt(somarCampo(ur, "lab"))} escolas`],
              ["Escolas técnicas com sala de oficinas", pct(somarCampo(ur, "oficina"), somarCampo(ur, "escolas")), `${fmt(somarCampo(ur, "oficina"))} escolas`],
              ["Escolas técnicas na zona rural", pct(somarCampo(ur, "rural"), somarCampo(ur, "escolas")), `${fmt(somarCampo(ur, "rural"))} escolas`],
              ["Matrículas técnicas no período noturno", pct(somarCampo(ur, "noturno"), somarCampo(ur, "tec")), `${fmt(somarCampo(ur, "noturno"))} matrículas`],
              ["Matrículas técnicas a distância (EaD)", pct(somarCampo(ur, "ead"), somarCampo(ur, "tec")), `${fmt(somarCampo(ur, "ead"))} matrículas`],
              ["Alunos por turma técnica (média)", somarCampo(ur, "turmas") ? (somarCampo(ur, "tec") / somarCampo(ur, "turmas")).toFixed(1).replace(".", ",") : "—", "matrículas ÷ turmas"],
            ].map(([l, v, d]) => (
              <div key={l} className="rounded-md border p-4">
                <p className="text-sm text-muted-foreground">{l}</p>
                <p className="mt-1 font-serif text-2xl font-semibold">{v}</p>
                <p className="text-xs text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border bg-card p-5">
          <h2 className="text-xl font-semibold">EPT técnica × ensino médio</h2>
          <p className="text-sm text-muted-foreground">{f.ufs.length ? f.ufs.join(", ") : "Brasil"} · {f.rede === "todas" ? "todas as redes" : `rede ${f.rede.toLowerCase()}`}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {(() => {
              const em = somarCampo(ur, "em");
              const integ = somar(filtrar(LINHAS, { ...f, eixo: "todos", modalidade: "Integrado" }));
              return [
                ["Estudantes de EM", fmt(em)],
                ["Estudantes de cursos técnicos", fmt(somarCampo(ur, "tec"))],
                ["Estudantes do técnico integrado ao EM", fmt(integ)],
              ];
            })().map(([l, v]) => (
              <div key={l} className="rounded-md border p-4">
                <p className="text-sm text-muted-foreground">{l}</p>
                <p className="mt-1 font-serif text-2xl font-semibold">{v}</p>
              </div>
            ))}
          </div>
          <EptEmDestaque f={f} />
          <p className="mt-2 text-xs text-muted-foreground">Valores de 2025 em matrículas, não estudantes únicos. Comparativo por estado e rede; todas as áreas e modalidades dos cursos técnicos.</p>
        </section>

        {comp.length > 0 && (
          <section className="rounded-lg border bg-card p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">Comparação entre estados</h2>
                <p className="text-sm text-muted-foreground">{f.ufs.join(" × ")}</p>
              </div>
              <div className="w-48"><Field label="Comparar por"><Pick value={quebra} onChange={(v) => setQuebra(v as typeof quebra)} options={[["modalidade", "Modalidade"], ["rede", "Rede"], ["eixo", "Eixo tecnológico"]]} /></Field></div>
            </div>
            <div className="mt-4" style={{ height: Math.max(260, comp.length * 34) }}>
              <ResponsiveContainer>
                <BarChart data={comp} layout="vertical" margin={{ left: 0, right: 8 }}>
                  <CartesianGrid stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" fontSize={11} stroke="var(--muted-foreground)" tickFormatter={(v) => fmt(v)} />
                  <YAxis type="category" dataKey="nome" width={150} fontSize={11} stroke="var(--muted-foreground)" interval={0} />
                  <Tooltip formatter={(v: number) => fmt(v)} contentStyle={tip} />
                  <Legend />
                  {f.ufs.map((u, i) => <Bar key={u} dataKey={u} fill={CORES[i % CORES.length]} />)}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border bg-card p-5">
            <h2 className="text-xl font-semibold">Por modalidade</h2>
            <p className="text-sm text-muted-foreground">Forma de articulação com o ensino médio</p>
            <Barras data={porMod} larg={160} />
          </div>
          <div className="rounded-lg border bg-card p-5">
            <h2 className="text-xl font-semibold">Por rede</h2>
            <p className="text-sm text-muted-foreground">Dependência administrativa da escola</p>
            <Barras data={porRede} larg={80} alt={200} />
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-lg border bg-card p-5 lg:col-span-3">
            <h2 className="text-xl font-semibold">Por eixo tecnológico</h2>
            <p className="text-sm text-muted-foreground">Catálogo Nacional de Cursos Técnicos</p>
            <Barras data={porEixo} alt={440} larg={170} />
          </div>
          <div className="rounded-lg border bg-card p-5 lg:col-span-2">
            <h2 className="text-xl font-semibold">Todos os estados</h2>
            <p className="text-sm text-muted-foreground">Clique para incluir na comparação</p>
            <ul className="mt-4 max-h-[440px] divide-y overflow-y-auto text-sm">
              {porUf.map((r) => (
                <li key={r.nome}>
                  <button onClick={() => toggleUf(r.nome)} className={`flex w-full justify-between px-2 py-1.5 hover:bg-muted ${f.ufs.includes(r.nome) ? "font-semibold text-primary" : ""}`}>
                    <span>{r.nome}</span><span>{fmt(r.valor)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-lg border bg-card p-5 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Ficha do indicador</p>
          <h2 className="mt-2 text-2xl font-semibold">Matrículas em cursos técnicos</h2>
          <dl className="mt-6 grid gap-5 md:grid-cols-2">
            {([
              ["Definição", "Matrículas em cursos técnicos por escola, curso e forma de oferta, na data de referência do Censo Escolar."],
              ["Fonte", "Inep — Censo Escolar: suplementos de cursos técnicos e microdados da Educação Básica 2023 e 2024; Tabelas do Censo 2025."],
              ["Universo", "Todas as redes (federal, estadual, municipal e privada), 27 UFs."],
              ["Anos de referência", "2023, 2024 e 2025 (série histórica); demais quadros em 2025"],
              ["Modalidades", "Integrado ao ensino médio; Concomitante; Subsequente; Concomitante intercomplementar; Integrado à EJA; Curso Normal/Magistério."],
              ["Limitações", "Professores são contados por escola: quem dá aula em mais de uma escola entra mais de uma vez. A base de professores não informa eixo nem a modalidade integrada. Em 2023 e 2024 os totais de escolas, professores e turmas vêm dos microdados da Educação Básica; em 2025, das tabelas do Censo 2025, o que pode explicar parte das diferenças entre anos. O Curso Normal/Magistério aparece como área própria, fora dos eixos do CNCT."],
            ] as const).map(([k, v]) => (
              <div key={k} className={k === "Limitações" || k === "Definição" ? "md:col-span-2" : ""}>
                <dt className="text-sm font-semibold">{k}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        Observatório EPT · Fonte: Inep, Censo Escolar 2023, 2024 e 2025
      </footer>
    </div>
  );
}
