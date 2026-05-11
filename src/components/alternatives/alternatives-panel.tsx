"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { formatCurrency } from "@/lib/utils/format";
import { useProjectStore } from "@/store/project-store";
import type { DecisionProject } from "@/types/project";

export function AlternativesPanel({
  project,
  compact = false
}: {
  project: DecisionProject;
  compact?: boolean;
}) {
  const addAlternative = useProjectStore((state) => state.addAlternative);
  const updateAlternative = useProjectStore((state) => state.updateAlternative);
  const removeAlternative = useProjectStore((state) => state.removeAlternative);

  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Alternativas"
        title="Opciones en competencia"
        description="Cada alternativa incorpora costo, responsable y datos base para ranking, sensibilidad y portafolio."
        action={
          compact ? null : (
            <Button variant="secondary" onClick={() => addAlternative(project.id)}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar alternativa
            </Button>
          )
        }
      />
      <div className="mt-6 grid gap-3">
        {project.alternatives.map((alternative) => (
          <article key={alternative.id} className="themed-muted-surface rounded-[24px] p-4">
            <div className="grid gap-3 md:grid-cols-[1.1fr_1.1fr_160px_140px_auto]">
              <input
                className="themed-field rounded-2xl px-4 py-3 text-sm"
                value={alternative.name}
                onChange={(event) => updateAlternative(project.id, alternative.id, { name: event.target.value })}
              />
              <input
                className="themed-field rounded-2xl px-4 py-3 text-sm"
                value={alternative.owner}
                onChange={(event) => updateAlternative(project.id, alternative.id, { owner: event.target.value })}
              />
              <input
                className="themed-field rounded-2xl px-4 py-3 text-sm"
                type="number"
                value={alternative.cost}
                onChange={(event) => updateAlternative(project.id, alternative.id, { cost: Number(event.target.value) })}
              />
              <select
                className="themed-select rounded-2xl px-4 py-3 text-sm"
                value={alternative.risk}
                onChange={(event) =>
                  updateAlternative(project.id, alternative.id, {
                    risk: event.target.value as typeof alternative.risk
                  })
                }
              >
                <option value="low">Riesgo bajo</option>
                <option value="medium">Riesgo medio</option>
                <option value="high">Riesgo alto</option>
              </select>
              {!compact ? (
                <Button variant="ghost" onClick={() => removeAlternative(project.id, alternative.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : null}
            </div>
            <textarea
              className="themed-textarea mt-3 min-h-20 rounded-2xl px-4 py-3 text-sm"
              value={alternative.description}
              onChange={(event) =>
                updateAlternative(project.id, alternative.id, { description: event.target.value })
              }
            />
            <p className="mt-3 text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
              Costo actual {formatCurrency(alternative.cost)}
            </p>
          </article>
        ))}
      </div>
    </Panel>
  );
}
