"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { formatDate } from "@/lib/utils/format";
import { useProjectStore } from "@/store/project-store";
import type { DecisionProject } from "@/types/project";

export function VersionHistoryPanel({ project }: { project: DecisionProject }) {
  const restoreVersion = useProjectStore((state) => state.restoreVersion);

  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Versiones"
        title="Snapshots del proyecto"
        description="Cada versión conserva el estado completo del modelo y permite restaurar la configuración metodológica."
      />
      <div className="mt-6 space-y-3">
        {project.versions.length === 0 ? (
          <div
            className="rounded-[24px] border border-dashed p-5 text-sm"
            style={{
              borderColor: "color-mix(in srgb, var(--app-border) 90%, transparent)",
              backgroundColor: "var(--app-muted)",
              color: "var(--app-muted-foreground)"
            }}
          >
            Aún no hay versiones guardadas. Usa “Crear versión” antes de realizar cambios mayores o sesiones de comité.
          </div>
        ) : null}
        {project.versions.map((version) => {
          const author = project.team.find((member) => member.id === version.authorId);
          return (
            <article key={version.id} className="themed-muted-surface rounded-[24px] p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                    {version.label}
                  </p>
                  <p className="mt-1 text-sm" style={{ color: "var(--app-muted-foreground)" }}>
                    {version.summary}
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                    {author?.name} · {formatDate(version.createdAt)}
                  </p>
                </div>
                <Button variant="secondary" onClick={() => restoreVersion(project.id, version.id)}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Restaurar
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </Panel>
  );
}
