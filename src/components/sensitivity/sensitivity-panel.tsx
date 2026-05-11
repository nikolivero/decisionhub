"use client";

import { useMemo, useState } from "react";
import { calculateProjectResults } from "@/lib/ahp/aggregation";
import { formatPercent } from "@/lib/utils/format";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import type { DecisionProject } from "@/types/project";

export function SensitivityPanel({ project }: { project: DecisionProject }) {
  const roots = project.criteria;
  const [adjustments, setAdjustments] = useState<Record<string, number>>(
    Object.fromEntries(roots.map((criterion) => [criterion.id, 1]))
  );

  const adjustedResults = useMemo(() => {
    const clone = structuredClone(project);
    const scaled = roots.map((criterion, index) => {
      const baseRow = project.evaluations.criteriaPairwise.root[index];
      return { criterion, baseRow, factor: adjustments[criterion.id] ?? 1 };
    });

    clone.evaluations.criteriaPairwise.root = scaled.map((left) =>
      scaled.map((right) => {
        const base = project.evaluations.criteriaPairwise.root[roots.indexOf(left.criterion)][roots.indexOf(right.criterion)] ?? 1;
        return Math.max(1 / 9, Math.min(9, base * (left.factor / right.factor)));
      })
    );

    return calculateProjectResults(clone);
  }, [adjustments, project, roots]);

  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Sensibilidad"
        title="Stress test de pesos principales"
        description="Explora cuánto cambia el ranking si el comité ajusta la importancia relativa de los criterios de primer nivel."
      />
      <div className="mt-6 grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <div className="space-y-4">
          {roots.map((criterion) => (
            <div key={criterion.id} className="themed-muted-surface rounded-[24px] p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                  {criterion.name}
                </p>
                <p className="text-sm" style={{ color: "var(--app-success)" }}>
                  {adjustments[criterion.id].toFixed(2)}x
                </p>
              </div>
              <input
                className="themed-range mt-4 w-full"
                type="range"
                min="0.4"
                max="1.8"
                step="0.05"
                value={adjustments[criterion.id]}
                onChange={(event) =>
                  setAdjustments((current) => ({
                    ...current,
                    [criterion.id]: Number(event.target.value)
                  }))
                }
              />
            </div>
          ))}
        </div>
        <div className="space-y-3">
          {adjustedResults.alternativeScores.map((score, index) => (
            <article
              key={score.alternativeId}
              className="rounded-[24px] px-5 py-4"
              style={
                index === 0
                  ? { backgroundColor: "var(--app-success)", color: "white" }
                  : { backgroundColor: "var(--app-card)", color: "var(--app-card-foreground)", border: "1px solid var(--app-border)" }
              }
            >
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className="text-[11px] uppercase tracking-[0.24em]"
                    style={{
                      color:
                        index === 0
                          ? "color-mix(in srgb, white 62%, transparent)"
                          : "var(--app-muted-foreground)"
                    }}
                  >
                    Escenario ajustado
                  </p>
                  <h3 className="mt-1 text-xl">{score.alternativeName}</h3>
                </div>
                <p className="text-2xl">{formatPercent(score.total, 1)}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Panel>
  );
}
