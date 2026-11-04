import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { UFS } from "@/data/schema";
import { GRUPOS, destaques, resumo } from "@/lib/ideb";
import { UF_REDE, filtrarUfRede, somarCampo, type FiltroCenso } from "@/lib/censo";

const n1 = (v: number | null, sinal = false) => {
  if (v === null) return "—";
  const arredondado = Math.abs(v) < 0.005 ? 0 : v;
  return `${sinal && arredondado > 0 ? "+" : ""}${arredondado.toFixed(2).replace(".", ",")}`;
};
const tip = { background: "var(--card)", border: "1px solid var(--border)" };

export function IdebEpt({ f }: { f: FiltroCenso }) {
  const [por, setPor] = useState<"avanco" | "nota">("avanco");
  const local = f.ufs.length ? f.ufs.join(", ") : "Brasil";
  const com = resumo(GRUPOS, f.ufs, f.rede, true);
  const sem = resumo(GRUPOS, f.ufs, f.rede, false);
  const porUf = useMemo(() => UFS.filter((u) => !f.ufs.length || f.ufs.includes(u)).map((u) => {
    const c = resumo(GRUPOS, [u], f.rede, true), s = resumo(GRUPOS, [u], f.rede, false);
    const d = (a: number | null, b: number | null) => (a !== null && b !== null ? a - b : null);
    return { uf: u, "Com EPT": c.m25 && Number(c.m25.toFixed(2)), "Sem EPT": s.m25 && Number(s.m25.toFixed(2)), c, s, vC: d(c.m25, c.m23), vS: d(s.m25, s.m23) };
  }), [f.ufs, f.rede]);
  const top = destaques(f.ufs, f.rede, por);
  const privada = f.rede === "Privada";
  const cor = (v: number | null) => (v === null || Math.abs(v) < 0.005 ? "" : v > 0 ? "text-primary" : "text-destructive");
  const seta = (v: number | null) => (v === null || Math.abs(v) < 0.005 ? "" : v > 0 ? "▲ " : "▼ ");

  return (
    <section className="space-y-6 rounded-lg border bg-card p-5 md:p-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">IDEB · Ensino médio · 2023 × 2025</p>
        <h2 className="mt-2 text-2xl font-semibold md:text-3xl">IDEB das escolas com e sem EPT — {local}</h2>
        <p className="mt-2 text-sm text-muted-foreground">Escolas públicas de ensino médio regular com IDEB divulgado. "Com EPT" = escola que oferta curso técnico no Censo 2025. Compara-se sempre dentro do mesmo estado.</p>
      </div>

      {privada ? <p className="text-sm text-muted-foreground">O Inep não divulga IDEB por escola da rede privada.</p> : <>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["IDEB — com EPT", `${n1(com.m23)} → ${n1(com.m25)}`, `2023: ${com.n23.toLocaleString("pt-BR")} escolas · 2025: ${com.n25.toLocaleString("pt-BR")} escolas`],
            ["IDEB — sem EPT", `${n1(sem.m23)} → ${n1(sem.m25)}`, `2023: ${sem.n23.toLocaleString("pt-BR")} escolas · 2025: ${sem.n25.toLocaleString("pt-BR")} escolas`],
            ["Avanço 2023→2025 nas mesmas escolas", `${n1(com.avanco, true)} × ${n1(sem.avanco, true)}`, `com EPT (${com.nd.toLocaleString("pt-BR")}) × sem EPT (${sem.nd.toLocaleString("pt-BR")})`],
          ].map(([l, v, d]) => (
            <div key={l} className="rounded-md border p-4">
              <p className="text-sm text-muted-foreground">{l}</p>
              <p className="mt-1 font-serif text-2xl font-semibold">{v}</p>
              <p className="text-xs text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>

        {(() => {
          const ur = filtrarUfRede(UF_REDE, f.ufs, f.rede).filter((r) => r.rede !== "Privada");
          const total = somarCampo(ur, "escolas_em");
          const comIdeb = com.n25 + sem.n25;
          return (
            <div className="rounded-md border-l-4 border-primary bg-muted/40 p-4 text-sm">
              <p><strong>{comIdeb.toLocaleString("pt-BR")}</strong> escolas públicas tiveram IDEB 2025 divulgado, de <strong>{total.toLocaleString("pt-BR")}</strong> escolas públicas com ensino médio no Censo Escolar 2025{total ? ` (${((comIdeb / total) * 100).toFixed(1).replace(".", ",")}%)` : ""}.</p>
              <p className="mt-1 text-xs text-muted-foreground">Por que a diferença: o Inep só calcula o IDEB da escola que atinge o mínimo de alunos participantes no Saeb (em geral 10 estudantes e 80% de participação). Escolas pequenas, novas ou com baixa adesão aparecem no Censo, mas ficam sem IDEB.</p>
            </div>
          );
        })()}

        <div>
          <h3 className="font-semibold">IDEB 2025 por estado: com EPT × sem EPT</h3>
          <div style={{ height: Math.max(240, porUf.length * 26) }} className="mt-3">
            <ResponsiveContainer>
              <BarChart data={porUf} layout="vertical" margin={{ left: 0, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" domain={[0, 7]} fontSize={11} stroke="var(--muted-foreground)" />
                <YAxis type="category" dataKey="uf" width={32} fontSize={11} stroke="var(--muted-foreground)" interval={0} />
                <Tooltip contentStyle={tip} />
                <Legend />
                <Bar dataKey="Com EPT" fill="var(--chart-1)" radius={[0, 3, 3, 0]} />
                <Bar dataKey="Sem EPT" fill="var(--chart-3)" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <h3 className="mt-6 font-semibold">IDEB 2025: escolas com EPT × sem EPT</h3>
          <p className="text-xs text-muted-foreground">Diferença em pontos de IDEB (com EPT − sem EPT). ▲ com EPT acima · ▼ com EPT abaixo.</p>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="py-2 pr-3">UF</th><th className="px-3 text-right">Com EPT (2025)</th><th className="px-3 text-right">Sem EPT (2025)</th><th className="pl-3 text-right">Diferença (com − sem)</th></tr>
              </thead>
              <tbody>{porUf.map((r) => {
                const diferenca = r.c.m25 !== null && r.s.m25 !== null ? r.c.m25 - r.s.m25 : null;
                return (
                <tr key={r.uf} className="border-t">
                  <td className="py-2 pr-3 font-medium">{r.uf}</td>
                  <td className="px-3 text-right tabular-nums">{n1(r.c.m25)}</td>
                  <td className="px-3 text-right tabular-nums">{n1(r.s.m25)}</td>
                  <td className={`pl-3 text-right font-medium tabular-nums ${cor(diferenca)}`}>{seta(diferenca)}{n1(diferenca, true)}</td>
                </tr>
              );})}</tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">Escolas com EPT em destaque</h3>
            <div className="flex gap-1">
              {([["avanco", "Maior avanço"], ["nota", "Maior IDEB 2025"]] as const).map(([k, l]) => (
                <button key={k} onClick={() => setPor(k)} aria-pressed={por === k} className={`rounded border px-3 py-1 text-xs ${por === k ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}>{l}</button>
              ))}
            </div>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground"><tr><th className="py-1">Escola</th><th>Município/UF</th><th>Rede</th><th>2023</th><th>2025</th><th>Avanço</th></tr></thead>
              <tbody>{top.map((e) => (
                <tr key={e.id} className="border-t"><td className="py-1 pr-2">{e.nome}</td><td>{e.mun}/{e.uf}</td><td>{e.rede}</td><td>{n1(e.i23)}</td><td>{n1(e.i25)}</td><td className="font-medium">{n1(e.i25 - e.i23, true)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </>}

      <p className="text-xs text-muted-foreground">Fonte: Inep — IDEB 2025 por escola (ensino médio) cruzado pelo código da escola com o Censo Escolar 2025 (cursos técnicos). Limitações: médias simples entre escolas (não ponderadas por alunos); o avanço considera só escolas com IDEB nos dois anos; o filtro de eixo e modalidade não se aplica; a comparação mostra associação, não efeito causal da EPT.</p>
    </section>
  );
}
