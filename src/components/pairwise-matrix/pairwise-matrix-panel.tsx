"use client";

import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { PairwiseMatrixEditor } from "@/components/pairwise-matrix/pairwise-matrix-editor";
import { getCriterionGroups, useProjectStore } from "@/store/project-store";
import type { DecisionProject } from "@/types/project";

export function PairwiseMatrixPanel({ project }: { project: DecisionProject }) {
  const setCriteriaMatrix = useProjectStore((state) => state.setCriteriaMatrix);
  const groups = getCriterionGroups(project.criteria).filter((group) => group.items.length > 1);

  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Ponderación"
        title="Matrices AHP por grupo"
        description="Cada grupo de criterios hermanos se pondera con comparación por pares y control de consistencia."
      />
      <div className="mt-6 space-y-6">
        {groups.map((group) => (
          <div key={group.groupId} className="space-y-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                {group.groupId === "root" ? "Nivel 1" : "Subárbol"}
              </p>
              <h3 className="mt-1 text-xl" style={{ color: "var(--app-card-foreground)" }}>
                {group.label}
              </h3>
            </div>
            <PairwiseMatrixEditor
              labels={group.items.map((item) => item.name)}
              itemKeys={group.items.map((item) => item.id)}
              matrix={project.evaluations.criteriaPairwise[group.groupId]}
              onChange={(matrix) => setCriteriaMatrix(project.id, group.groupId, matrix)}
            />
          </div>
        ))}
      </div>
    </Panel>
  );
}
