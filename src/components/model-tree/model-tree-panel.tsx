"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import type { CriterionNode } from "@/types/criterion";
import type { DecisionProject } from "@/types/project";
import { useProjectStore } from "@/store/project-store";

function CriterionEditor({
  node,
  projectId,
  depth,
  editable
}: {
  node: CriterionNode;
  projectId: string;
  depth: number;
  editable: boolean;
}) {
  const addCriterion = useProjectStore((state) => state.addCriterion);
  const updateCriterion = useProjectStore((state) => state.updateCriterion);
  const removeCriterion = useProjectStore((state) => state.removeCriterion);

  const isLeaf = node.children.length === 0;

  return (
    <div className="themed-muted-surface space-y-3 rounded-[24px] p-4" style={{ marginLeft: depth * 16 }}>
      <div className="grid gap-3 md:grid-cols-[1.2fr_1fr_1fr_auto]">
        <input
          className="themed-field rounded-2xl px-4 py-3 text-sm"
          value={node.name}
          onChange={(event) => updateCriterion(projectId, node.id, { name: event.target.value })}
          disabled={!editable}
        />
        <select
          className="themed-select rounded-2xl px-4 py-3 text-sm"
          value={isLeaf ? node.evaluationMethod : "group"}
          onChange={(event) =>
            updateCriterion(projectId, node.id, {
              evaluationMethod: event.target.value as CriterionNode["evaluationMethod"]
            })
          }
          disabled={!editable || !isLeaf}
        >
          <option value="group">Agrupador</option>
          <option value="pairwise">Pairwise</option>
          <option value="rating">Rating</option>
          <option value="direct">Directo</option>
        </select>
        <select
          className="themed-select rounded-2xl px-4 py-3 text-sm"
          value={node.direction ?? "maximize"}
          onChange={(event) =>
            updateCriterion(projectId, node.id, {
              direction: event.target.value as CriterionNode["direction"]
            })
          }
          disabled={!editable || !isLeaf}
        >
          <option value="maximize">Maximizar</option>
          <option value="minimize">Minimizar</option>
        </select>
        {editable ? (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => addCriterion(projectId, node.id)}>
              <Plus className="h-4 w-4" />
            </Button>
            <Button variant="ghost" onClick={() => removeCriterion(projectId, node.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : null}
      </div>
      {node.children.length > 0 ? (
        <div className="space-y-3">
          {node.children.map((child) => (
            <CriterionEditor key={child.id} node={child} projectId={projectId} depth={depth + 1} editable={editable} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ModelTreePanel({
  project,
  editable = false
}: {
  project: DecisionProject;
  editable?: boolean;
}) {
  const updateProjectMeta = useProjectStore((state) => state.updateProjectMeta);
  const addCriterion = useProjectStore((state) => state.addCriterion);

  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Modelo jerárquico"
        title="Objetivo, criterios y subcriterios"
        description="La estructura del problema queda separada de la evaluación para mantener claridad metodológica y trazabilidad."
        action={
          editable ? (
            <Button variant="secondary" onClick={() => addCriterion(project.id, null)}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar criterio
            </Button>
          ) : null
        }
      />
      <textarea
        className="themed-textarea mt-6 min-h-24 rounded-[24px] px-4 py-4 text-sm leading-7"
        value={project.objective}
        onChange={(event) => updateProjectMeta(project.id, { objective: event.target.value })}
        disabled={!editable}
      />
      <div className="mt-6 space-y-3">
        {project.criteria.map((criterion) => (
          <CriterionEditor key={criterion.id} node={criterion} projectId={project.id} depth={0} editable={editable} />
        ))}
      </div>
    </Panel>
  );
}
