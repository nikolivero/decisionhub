"use client";

import { PairwiseMatrixEditor } from "@/components/pairwise-matrix/pairwise-matrix-editor";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { findCriterion, getLeafCriteria, useProjectStore } from "@/store/project-store";
import type { CriterionNode } from "@/types/criterion";
import type { DecisionProject } from "@/types/project";

export function DirectEvaluationPanel({ project }: { project: DecisionProject }) {
  const setDirectEvaluation = useProjectStore((state) => state.setDirectEvaluation);
  const setRatingEvaluation = useProjectStore((state) => state.setRatingEvaluation);
  const setAlternativeMatrix = useProjectStore((state) => state.setAlternativeMatrix);
  const leaves = getLeafCriteria(project.criteria);

  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Evaluaciones"
        title="Mix de métodos por criterio hoja"
        description="Cada subcriterio terminal puede valorar alternativas mediante comparación por pares, rating o entrada directa."
      />
      <div className="mt-6 space-y-6">
        {leaves.map((criterion: CriterionNode) => {
          const source = findCriterion(project.criteria, criterion.id);
          if (!source) {
            return null;
          }

          return (
            <div key={criterion.id} className="themed-muted-surface rounded-[28px] p-5">
              <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                    {source.evaluationMethod}
                  </p>
                  <h3 className="mt-1 text-2xl" style={{ color: "var(--app-card-foreground)" }}>
                    {source.name}
                  </h3>
                </div>
                <p className="text-sm" style={{ color: "var(--app-muted-foreground)" }}>
                  Sentido: {source.direction === "minimize" ? "menor es mejor" : "mayor es mejor"}
                </p>
              </div>

              {source.evaluationMethod === "direct" ? (
                <div className="mt-4 grid gap-3">
                  {project.alternatives.map((alternative) => (
                    <div key={alternative.id} className="grid gap-3 md:grid-cols-[1fr_160px]">
                      <div className="themed-card rounded-2xl px-4 py-3 text-sm">{alternative.name}</div>
                      <input
                        className="themed-field rounded-2xl px-4 py-3 text-sm"
                        type="number"
                        value={project.evaluations.direct[source.id]?.[alternative.id] ?? 0}
                        onChange={(event) =>
                          setDirectEvaluation(project.id, source.id, alternative.id, Number(event.target.value))
                        }
                      />
                    </div>
                  ))}
                </div>
              ) : null}

              {source.evaluationMethod === "rating" ? (
                <div className="mt-4 grid gap-3">
                  {project.alternatives.map((alternative) => (
                    <div key={alternative.id} className="grid gap-3 md:grid-cols-[1fr_220px]">
                      <div className="themed-card rounded-2xl px-4 py-3 text-sm">{alternative.name}</div>
                      <select
                        className="themed-select rounded-2xl px-4 py-3 text-sm"
                        value={project.evaluations.rating[source.id]?.[alternative.id] ?? ""}
                        onChange={(event) => setRatingEvaluation(project.id, source.id, alternative.id, event.target.value)}
                      >
                        <option value="">Seleccionar</option>
                        {project.ratingScales[source.id]?.options.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label} ({option.value})
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              ) : null}

              {source.evaluationMethod === "pairwise" ? (
                <div className="mt-4">
                  <PairwiseMatrixEditor
                    labels={project.alternatives.map((alternative) => alternative.name)}
                    itemKeys={project.alternatives.map((alternative) => alternative.id)}
                    matrix={project.evaluations.alternativePairwise[source.id]}
                    onChange={(matrix) => setAlternativeMatrix(project.id, source.id, matrix)}
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
