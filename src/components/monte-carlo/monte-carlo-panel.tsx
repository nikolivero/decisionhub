"use client";

import { useMemo, useState } from "react";
import { runMonteCarlo } from "@/lib/monte-carlo/simulation";
import { formatPercent } from "@/lib/utils/format";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import type { DecisionProject } from "@/types/project";

export function MonteCarloPanel({ project }: { project: DecisionProject }) {
  const [iterations, setIterations] = useState(400);
  const summary = useMemo(() => runMonteCarlo(project, iterations), [iterations, project]);

  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Monte Carlo"
        title="Robustez del ranking bajo incertidumbre"
        description="La simulación perturba evaluaciones directas según la incertidumbre definida por criterio y estima estabilidad del resultado."
      />
      <div className="themed-muted-surface mt-6 flex max-w-sm items-center gap-3 rounded-[24px] px-4 py-3">
        <span className="text-sm" style={{ color: "var(--app-muted-foreground)" }}>
          Iteraciones
        </span>
        <input
          className="themed-range w-full"
          type="range"
          min="100"
          max="1200"
          step="100"
          value={iterations}
          onChange={(event) => setIterations(Number(event.target.value))}
        />
        <span className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
          {iterations}
        </span>
      </div>
      <div className="mt-6 grid gap-3">
        {summary
          .sort((left, right) => right.winRate - left.winRate)
          .map((item) => {
            const alternative = project.alternatives.find((entry) => entry.id === item.alternativeId);
            return (
              <article key={item.alternativeId} className="themed-card rounded-[24px] p-5">
                <div className="grid gap-3 md:grid-cols-5">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                      Alternativa
                    </p>
                    <h3 className="mt-2 text-xl" style={{ color: "var(--app-card-foreground)" }}>
                      {alternative?.name}
                    </h3>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                      Win rate
                    </p>
                    <p className="mt-2 text-2xl" style={{ color: "var(--app-success)" }}>
                      {formatPercent(item.winRate, 1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                      Media
                    </p>
                    <p className="mt-2 text-2xl" style={{ color: "var(--app-card-foreground)" }}>
                      {formatPercent(item.mean, 1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                      P10 - P90
                    </p>
                    <p className="mt-2 text-sm" style={{ color: "var(--app-muted-foreground)" }}>
                      {formatPercent(item.p10, 1)} a {formatPercent(item.p90, 1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                      Rango
                    </p>
                    <p className="mt-2 text-sm" style={{ color: "var(--app-muted-foreground)" }}>
                      {formatPercent(item.min, 1)} - {formatPercent(item.max, 1)}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
      </div>
    </Panel>
  );
}
