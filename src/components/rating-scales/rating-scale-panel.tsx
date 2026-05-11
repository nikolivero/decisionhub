"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { getLeafCriteria, useProjectStore } from "@/store/project-store";
import type { RatingOption, RatingScaleType } from "@/types/rating";
import type { DecisionProject } from "@/types/project";

const levelChoices = [2, 3, 4, 5, 6, 7];
const scaleTypes: Array<{ value: RatingScaleType; label: string }> = [
  { value: "binary", label: "Binaria" },
  { value: "ternary_status", label: "Estado ternario" },
  { value: "custom", label: "Personalizada" }
];

function findCriterionName(project: DecisionProject, criterionId: string) {
  const visit = (items: DecisionProject["criteria"]): string | null => {
    for (const item of items) {
      if (item.id === criterionId) {
        return item.name;
      }

      const nested = visit(item.children);
      if (nested) {
        return nested;
      }
    }

    return null;
  };

  return visit(project.criteria);
}

function rebalanceValues(values: number[], index: number, nextValue: number) {
  const next = [...values];
  next[index] = Math.round(nextValue);

  for (let current = index + 1; current < next.length; current += 1) {
    next[current] = Math.max(next[current], next[current - 1] + 1);
  }

  for (let current = index - 1; current >= 0; current -= 1) {
    next[current] = Math.min(next[current], next[current + 1] - 1);
  }

  if (next[next.length - 1] > 100) {
    next[next.length - 1] = 100;
    for (let current = next.length - 2; current >= 0; current -= 1) {
      next[current] = Math.min(next[current], next[current + 1] - 1);
    }
  }

  if (next[0] < 1) {
    next[0] = 1;
    for (let current = 1; current < next.length; current += 1) {
      next[current] = Math.max(next[current], next[current - 1] + 1);
    }
  }

  return next.map((value) => Math.max(1, Math.min(100, value)));
}

function strengthCopy(value: number) {
  if (value <= 20) return "muy bajo";
  if (value <= 40) return "bajo";
  if (value <= 60) return "medio";
  if (value <= 80) return "alto";
  return "muy alto";
}

export function RatingScalePanel({ project }: { project: DecisionProject }) {
  const updateRatingScaleOption = useProjectStore((state) => state.updateRatingScaleOption);
  const setRatingScaleOptions = useProjectStore((state) => state.setRatingScaleOptions);
  const setRatingScaleLevelCount = useProjectStore((state) => state.setRatingScaleLevelCount);
  const setRatingScaleType = useProjectStore((state) => state.setRatingScaleType);
  const ratingLeaves = getLeafCriteria(project.criteria).filter((criterion) => criterion.evaluationMethod === "rating");
  const [activeCriterionId, setActiveCriterionId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [draftValues, setDraftValues] = useState<number[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeScale = useMemo(() => {
    if (!activeCriterionId) {
      return null;
    }

    return project.ratingScales[activeCriterionId] ?? null;
  }, [activeCriterionId, project.ratingScales]);

  useEffect(() => {
    if (!activeScale) {
      setDraftValues([]);
      return;
    }

    setDraftValues(activeScale.options.map((option) => option.value));
  }, [activeScale]);

  const activeCriterionName =
    activeCriterionId && activeScale ? findCriterionName(project, activeCriterionId) ?? activeScale.name : "";

  if (ratingLeaves.length === 0) {
    return null;
  }

  return (
    <>
      <Panel className="p-6">
        <SectionTitle
          eyebrow="Escalas de rating"
          title="Definición ordinal por criterio"
          description="Cada criterio puede usar una plantilla binaria, una ternaria de estado o una escala ordinal personalizada con niveles y valores ajustables."
        />
        <div className="mt-6 space-y-6">
          {ratingLeaves.map((criterion) => {
            const scale = project.ratingScales[criterion.id];
            if (!scale) {
              return null;
            }

            return (
              <div key={criterion.id} className="themed-muted-surface rounded-[28px] p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                      {scale.name}
                    </p>
                    <h3 className="mt-1 text-2xl" style={{ color: "var(--app-card-foreground)" }}>
                      {criterion.name}
                    </h3>
                    <p className="mt-2 text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
                      Define el tipo de respuesta que verán los evaluadores para este criterio.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="themed-label text-sm">Tipo de escala</label>
                    <select
                      className="themed-select rounded-2xl px-4 py-3 text-sm"
                      value={scale.scaleType}
                      onChange={(event) =>
                        setRatingScaleType(project.id, criterion.id, event.target.value as RatingScaleType)
                      }
                    >
                      {scaleTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                    {scale.scaleType === "custom" ? (
                      <>
                        <label className="themed-label text-sm">Niveles</label>
                        <select
                          className="themed-select rounded-2xl px-4 py-3 text-sm"
                          value={scale.options.length}
                          onChange={(event) =>
                            setRatingScaleLevelCount(project.id, criterion.id, Number(event.target.value))
                          }
                        >
                          {levelChoices.map((choice) => (
                            <option key={choice} value={choice}>
                              {choice}
                            </option>
                          ))}
                        </select>
                      </>
                    ) : null}
                    <Button variant="secondary" onClick={() => setActiveCriterionId(criterion.id)}>
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Ajustar valores
                    </Button>
                  </div>
                </div>

                <div className="mt-5 grid gap-3">
                  {scale.options.map((option) => (
                    <div key={option.id} className="grid gap-3 md:grid-cols-[1.3fr_180px]">
                      <input
                        className="themed-field rounded-2xl px-4 py-3 text-sm"
                        value={option.label}
                        onChange={(event) =>
                          updateRatingScaleOption(project.id, criterion.id, option.id, { label: event.target.value })
                        }
                        disabled={scale.scaleType !== "custom"}
                      />
                      <button
                        type="button"
                        className="themed-field rounded-2xl px-4 py-3 text-left text-sm"
                        onClick={() => setActiveCriterionId(criterion.id)}
                      >
                        {option.value}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      {mounted && activeScale
        ? createPortal(
            <div className="themed-overlay fixed inset-0 z-[120] flex items-center justify-center px-4 py-6">
              <button
                type="button"
                className="absolute inset-0 cursor-default"
                aria-label="Cerrar editor ordinal"
                onClick={() => setActiveCriterionId(null)}
              />
              <div className="themed-modal relative z-[121] w-full max-w-2xl p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                      Configuración de escala
                    </p>
                    <h3 className="mt-1 text-2xl" style={{ color: "var(--app-card-foreground)" }}>
                      {activeCriterionName}
                    </h3>
                    <p className="mt-2 text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
                      Mueve una barra y las demás se reacomodan para mantener el orden creciente de la escala.
                    </p>
                  </div>
                  <Button variant="ghost" onClick={() => setActiveCriterionId(null)}>
                    Cerrar
                  </Button>
                </div>

                <div className="mt-6 space-y-5">
                  {activeScale.options.map((option, index) => (
                    <div key={option.id} className="themed-muted-surface rounded-[24px] p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                            {option.label}
                          </p>
                          <p className="mt-1 text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                            Intensidad {strengthCopy(draftValues[index] ?? option.value)}
                          </p>
                        </div>
                        <div className="themed-card rounded-full px-3 py-1 text-sm">
                          {draftValues[index] ?? option.value}
                        </div>
                      </div>
                      <input
                        className="themed-range mt-4 w-full"
                        type="range"
                        min="1"
                        max="100"
                        step="1"
                        value={draftValues[index] ?? option.value}
                        onChange={(event) =>
                          setDraftValues((current) =>
                            rebalanceValues(
                              current.length > 0 ? current : activeScale.options.map((entry) => entry.value),
                              index,
                              Number(event.target.value)
                            )
                          )
                        }
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-col gap-3 md:flex-row md:justify-end">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setDraftValues(activeScale.options.map((option) => option.value));
                      setActiveCriterionId(null);
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="accent"
                    onClick={() => {
                      const nextOptions: RatingOption[] = activeScale.options.map((option, index) => ({
                        ...option,
                        value: draftValues[index] ?? option.value
                      }));
                      setRatingScaleOptions(project.id, activeScale.criterionId, nextOptions);
                      setActiveCriterionId(null);
                    }}
                  >
                    Guardar escala
                  </Button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
