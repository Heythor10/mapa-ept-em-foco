import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { EIXOS, REDES, UFS } from "@/data/schema";
import { demoObservations, INDICADORES } from "@/data/demo";
import { applyFilters, pctChange, seriesByYear, totalsByEixo, totalsByUf, type Filters } from "@/lib/indicators";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Observatório de Indicadores da EPT" },
      { name: "description", content: "Indicadores da Educação Profissional e Tecnológica brasileira: evolução histórica, territórios e redes de ensino." },
      { property: "og:title", content: "Observatório de Indicadores da EPT" },
      { property: "og:description", content: "Consulta transparente a indicadores da Educação Profissional e Tecnológica." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ANOS = Array.from({ length: 11 }, (_, i) => 2015 + i);
const fmt = (n: number) => n.toLocaleString("pt-BR");

const SECOES = [
  ["Matrículas e evolução histórica", "Censo Escolar / Inep"],
  ["Oferta de cursos e instituições", "Censo Escolar, SISTEC"],
  ["Perfil dos estudantes", "Variáveis publicadas pelo Inep"],
  ["Territórios", "Comparação entre UFs e municípios"],
  ["Comparação de períodos e redes", "Séries de mesma fonte"],
  ["Metodologia, glossário e fontes", "Datas de atualização"],
];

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

function Index() {
  const [f, setF] = useState<Filters>({ anoInicio: 2015, anoFim: 2025, uf: "todas", rede: "todas", eixo: "todos", indicador: "matriculas_ept" });
  const set = (k: keyof Filters) => (v: string) =>
    setF((p) => {
      const n = { ...p, [k]: k.startsWith("ano") ? Number(v) : v };
      if (n.anoInicio > n.anoFim) [n.anoInicio, n.anoFim] = [n.anoFim, n.anoInicio];
      return n;
    });

  const meta = INDICADORES.find((i) => i.id === f.indicador) ?? INDICADORES[0]!;
  const rotulo = meta.id === "docentes_ept" ? "Docentes" : "Matrículas";
  const eixoRows = useMemo(
    () => totalsByEixo(applyFilters(demoObservations, { ...f, eixo: "todos" }), f.anoFim),
    [f],
  );
  const rows = useMemo(() => applyFilters(demoObservations, f), [f]);
  const serie = useMemo(() => seriesByYear(rows), [rows]);
  const ufRows = useMemo(
    () => totalsByUf(applyFilters(demoObservations, { ...f, uf: "todas" }), f.anoFim).slice(0, 10),
    [f],
  );
  const ultimo = serie.at(-1)?.valor ?? 0;
  const primeiro = serie[0]?.valor ?? 0;
  const varPct = pctChange(primeiro, ultimo);
  const federal = rows.filter((r) => r.ano === f.anoFim && r.rede === "Federal").reduce((s, r) => s + r.valor, 0);
  const anoOpts = ANOS.map((a) => [String(a), String(a)] as [string, string]);

  return (
    <div className="min-h-screen">
      <header className="border-b bg-card/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <span className="font-serif text-lg font-semibold">Observatório EPT</span>
          <span className="text-xs text-muted-foreground">Indicadores da Educação Profissional</span>
        </div>
      </header>

      <div className="bg-warning text-warning-foreground">
        <p className="mx-auto max-w-6xl px-4 py-2 text-sm">
          <strong>Dados fictícios.</strong> Todos os valores desta versão são demonstrativos, criados apenas para testar o layout. Não são estatísticas oficiais.
        </p>
      </div>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 md:py-14">
        <section className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Transparência · Dados abertos</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl">
            Observatório de Indicadores da Educação Profissional e Tecnológica
          </h1>
          <p className="mt-4 text-base text-muted-foreground md:text-lg">
            Indicadores oficiais da EPT brasileira reunidos em um só lugar, para acompanhar a evolução histórica e comparar territórios, redes de ensino e modalidades — sempre com fonte, definição e limitações à vista.
          </p>
        </section>

        <section className="sticky top-0 z-10 -mx-4 border-y bg-background/95 px-4 py-4 backdrop-blur md:static md:mx-0 md:rounded-lg md:border">
          <div className="mb-3 flex gap-2">
            {INDICADORES.map((i) => (
              <button key={i.id} onClick={() => set("indicador")(i.id)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${f.indicador === i.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}>
                {i.id === "docentes_ept" ? "Docentes" : "Matrículas"}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <Field label="De"><Pick value={String(f.anoInicio)} onChange={set("anoInicio")} options={anoOpts} /></Field>
            <Field label="Até"><Pick value={String(f.anoFim)} onChange={set("anoFim")} options={anoOpts} /></Field>
            <Field label="Estado"><Pick value={f.uf} onChange={set("uf")} options={[["todas", "Brasil"], ...UFS.map((u) => [u, u] as [string, string])]} /></Field>
            <Field label="Rede"><Pick value={f.rede} onChange={set("rede")} options={[["todas", "Todas"], ...REDES.map((r) => [r, r] as [string, string])]} /></Field>
            <div className="col-span-2 md:col-span-1"><Field label="Eixo tecnológico"><Pick value={f.eixo} onChange={set("eixo")} options={[["todos", "Todos os eixos"], ...EIXOS.map((e) => [e, e] as [string, string])]} /></Field></div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            [`${rotulo} em ${f.anoFim}`, fmt(ultimo)],
            [`Variação ${f.anoInicio}–${f.anoFim}`, varPct === null ? "—" : `${varPct > 0 ? "+" : ""}${varPct.toFixed(1).replace(".", ",")}%`],
            [`Rede Federal em ${f.anoFim}`, fmt(federal)],
          ].map(([l, v]) => (
            <div key={l} className="rounded-lg border bg-card p-5">
              <p className="text-sm text-muted-foreground">{l}</p>
              <p className="mt-2 font-serif text-3xl font-semibold">{v}</p>
              <p className="mt-2 text-xs text-accent">Valor fictício</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-lg border bg-card p-5 lg:col-span-3">
            <h2 className="text-xl font-semibold">Evolução — {rotulo.toLowerCase()}</h2>
            <p className="text-sm text-muted-foreground">{f.uf === "todas" ? "Brasil" : f.uf} · {f.rede === "todas" ? "todas as redes" : `rede ${f.rede.toLowerCase()}`}</p>
            <div className="mt-4 h-64">
              <ResponsiveContainer>
                <LineChart data={serie} margin={{ left: 0, right: 8 }}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="ano" stroke="var(--muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={11} width={50} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)" }} />
                  <Line type="monotone" dataKey="valor" name={rotulo} stroke="var(--chart-1)" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-lg border bg-card p-5 lg:col-span-2">
            <h2 className="text-xl font-semibold">Maiores estados em {f.anoFim}</h2>
            <p className="text-sm text-muted-foreground">Top 10 UFs · {f.rede === "todas" ? "todas as redes" : f.rede}</p>
            <div className="mt-4 h-64">
              <ResponsiveContainer>
                <BarChart data={ufRows} layout="vertical" margin={{ left: 0, right: 8 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="uf" width={32} fontSize={12} stroke="var(--muted-foreground)" />
                  <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)" }} />
                  <Bar dataKey="valor" name={rotulo} radius={[0, 3, 3, 0]} fill="var(--chart-2)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="rounded-lg border bg-card p-5">
          <h2 className="text-xl font-semibold">{rotulo} por eixo tecnológico em {f.anoFim}</h2>
          <p className="text-sm text-muted-foreground">{f.uf === "todas" ? "Brasil" : f.uf} · eixos do Catálogo Nacional de Cursos Técnicos</p>
          <div className="mt-4 h-[420px]">
            <ResponsiveContainer>
              <BarChart data={eixoRows} layout="vertical" margin={{ left: 0, right: 8 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="eixo" width={130} fontSize={11} stroke="var(--muted-foreground)" interval={0} />
                <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)" }} />
                <Bar dataKey="valor" name={rotulo} radius={[0, 3, 3, 0]} fill="var(--chart-3)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-lg border bg-card p-5 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Ficha do indicador</p>
          <h2 className="mt-2 text-2xl font-semibold">{meta.nome}</h2>
          <dl className="mt-6 grid gap-5 md:grid-cols-2">
            {([
              ["Definição", meta.definicao],
              ["Fonte", meta.fonte],
              ["Universo", meta.universo],
              ["Unidade de medida", meta.unidade],
              ["Ano de referência", meta.anoReferencia],
              ["Atualizado em", meta.atualizadoEm],
              ["Limitações", meta.limitacoes],
            ] as const).map(([k, v]) => (
              <div key={k} className={k === "Limitações" || k === "Definição" ? "md:col-span-2" : ""}>
                <dt className="text-sm font-semibold">{k}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="text-2xl font-semibold">Próximas seções</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SECOES.map(([t, d]) => (
              <div key={t} className="rounded-lg border border-dashed p-4">
                <p className="font-medium">{t}</p>
                <p className="text-sm text-muted-foreground">{d} · em breve</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        Observatório EPT · versão de demonstração com dados fictícios
      </footer>
    </div>
  );
}
