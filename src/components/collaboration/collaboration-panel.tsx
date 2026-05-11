"use client";

import { collaborationSeed } from "@/store/collaboration-store";
import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { CommentsPanel } from "@/components/comments/comments-panel";
import type { DecisionProject } from "@/types/project";

export function CollaborationPanel({ project }: { project: DecisionProject }) {
  return (
    <div className="space-y-4">
      <Panel className="p-6">
        <SectionTitle
          eyebrow="Colaboración"
          title="Equipo, roles y presencia"
          description="La interfaz ya contempla administradores, expertos, revisores y espacio para sincronización futura en tiempo real."
        />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {project.team.map((member) => {
            const presence = collaborationSeed.find((entry) => entry.userId === member.id);
            return (
              <article key={member.id} className="themed-muted-surface rounded-[24px] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={`${member.color} flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white`}>
                      {member.initials}
                    </span>
                    <div>
                      <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                        {member.name}
                      </p>
                      <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <Badge tone="success">{presence?.status ?? "activo"}</Badge>
                </div>
                <p className="mt-3 text-sm leading-6" style={{ color: "var(--app-muted-foreground)" }}>
                  {presence ? `Trabajando en ${presence.section}.` : "Disponible para revisar o editar."}
                </p>
              </article>
            );
          })}
        </div>
      </Panel>
      <CommentsPanel project={project} />
    </div>
  );
}
