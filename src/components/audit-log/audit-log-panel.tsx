"use client";

import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { formatDate } from "@/lib/utils/format";
import type { DecisionProject } from "@/types/project";

export function AuditLogPanel({ project }: { project: DecisionProject }) {
  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Auditoría"
        title="Bitácora de cambios"
        description="Toda modificación relevante deja rastro de actor, acción, entidad y detalle para revisión posterior."
      />
      <div className="mt-6 space-y-3">
        {project.auditLog.map((entry) => {
          const author = project.team.find((member) => member.id === entry.actorId);
          return (
            <article key={entry.id} className="themed-card rounded-[24px] px-5 py-4">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                    {entry.action} · {entry.entity}
                  </p>
                  <p className="mt-1 text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
                    {entry.detail}
                  </p>
                </div>
                <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                  {author?.name ?? "Sistema"} · {formatDate(entry.createdAt)}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </Panel>
  );
}
