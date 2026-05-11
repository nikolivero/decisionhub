"use client";

import { useMemo, useState } from "react";
import { optimizePortfolio } from "@/lib/optimizer/solver-adapter";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import type { AggregatedProjectResult } from "@/lib/ahp/aggregation";
import type { DecisionProject } from "@/types/project";

export function OptimizerPanel({
  project,
  results
}: {
  project: DecisionProject;
  results: AggregatedProjectResult;
}) {
  const [budget, setBudget] = useState(() =>
    Math.round(project.alternatives.reduce((acc, alternative) => acc + alternative.cost, 0) * 0.65)
  );
  const [mandatoryIds, setMandatoryIds] = useState<string[]>([]);
  const [excludedIds, setExcludedIds] = useState<string[]>([]);

  const portfolio = useMemo(
    () =>
      optimizePortfolio(project.alternatives, results.alternativeScores, {
        budget,
        mandatoryIds,
        excludedIds
      }),
    [budget, excludedIds, mandatoryIds, project.alternatives, results.alternativeScores]
  );

  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Portafolio"
        title="Optimización bajo restricciones"
        description="La combinación sugerida maximiza el score agregado respetando presupuesto y restricciones manuales."
      />
      <div className="mt-6 grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <div className="space-y-4">
          <div className="themed-muted-surface rounded-[24px] p-4">
            <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
              Presupuesto disponible
            </p>
            <input
              className="themed-field mt-3 rounded-2xl px-4 py-3 text-sm"
              type="number"
              value={budget}
              onChange={(event) => setBudget(Number(event.target.value))}
            />
          </div>
          {project.alternatives.map((alternative) => {
            const mandatory = mandatoryIds.includes(alternative.id);
            const excluded = excludedIds.includes(alternative.id);
            return (
              <div key={alternative.id} className="themed-card rounded-[24px] p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base" style={{ color: "var(--app-card-foreground)" }}>
                      {alternative.name}
                    </h3>
                    <p className="mt-1 text-sm" style={{ color: "var(--app-muted-foreground)" }}>
                      {formatCurrency(alternative.cost)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className={`rounded-full px-3 py-2 text-xs ${mandatory ? "status-success" : "status-muted"}`}
                      onClick={() =>
                        setMandatoryIds((current) =>
                          mandatory ? current.filter((id) => id !== alternative.id) : [...current, alternative.id]
                        )
                      }
                    >
                      Obligatoria
                    </button>
                    <button
                      className={`rounded-full px-3 py-2 text-xs ${excluded ? "status-danger" : "status-muted"}`}
                      onClick={() =>
                        setExcludedIds((current) =>
                          excluded ? current.filter((id) => id !== alternative.id) : [...current, alternative.id]
                        )
                      }
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div
          className="rounded-[28px] p-6"
          style={{ backgroundColor: "var(--app-primary)", color: "var(--app-primary-foreground)" }}
        >
          <p
            className="text-[11px] uppercase tracking-[0.24em]"
            style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 58%, transparent)" }}
          >
            Solución óptima
          </p>
          <h3 className="mt-2 font-display text-3xl">Cartera recomendada</h3>
          <div className="mt-6 grid gap-3">
            {portfolio.alternativeIds.map((id) => {
              const alternative = project.alternatives.find((item) => item.id === id);
              return (
                <div
                  key={id}
                  className="rounded-[22px] px-4 py-4"
                  style={{ backgroundColor: "color-mix(in srgb, var(--app-primary-foreground) 12%, transparent)" }}
                >
                  <p className="text-lg">{alternative?.name}</p>
                  <p
                    className="mt-1 text-sm"
                    style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 72%, transparent)" }}
                  >
                    {formatCurrency(alternative?.cost ?? 0)}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div
              className="rounded-[22px] px-4 py-4"
              style={{ backgroundColor: "color-mix(in srgb, var(--app-primary-foreground) 12%, transparent)" }}
            >
              <p
                className="text-xs uppercase tracking-[0.18em]"
                style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 58%, transparent)" }}
              >
                Score total
              </p>
              <p className="mt-2 text-2xl">{formatPercent(portfolio.totalScore, 1)}</p>
            </div>
            <div
              className="rounded-[22px] px-4 py-4"
              style={{ backgroundColor: "color-mix(in srgb, var(--app-primary-foreground) 12%, transparent)" }}
            >
              <p
                className="text-xs uppercase tracking-[0.18em]"
                style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 58%, transparent)" }}
              >
                Costo
              </p>
              <p className="mt-2 text-2xl">{formatCurrency(portfolio.totalCost)}</p>
            </div>
            <div
              className="rounded-[22px] px-4 py-4"
              style={{ backgroundColor: "color-mix(in srgb, var(--app-primary-foreground) 12%, transparent)" }}
            >
              <p
                className="text-xs uppercase tracking-[0.18em]"
                style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 58%, transparent)" }}
              >
                Uso de presupuesto
              </p>
              <p className="mt-2 text-2xl">{formatPercent(portfolio.budgetUse, 1)}</p>
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}
