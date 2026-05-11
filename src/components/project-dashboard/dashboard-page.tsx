"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, DatabaseZap, GitBranch, Pencil, ShieldCheck } from "lucide-react";
import { ProjectEditorModal } from "@/components/projects/project-editor-modal";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { calculateProjectResults } from "@/lib/ahp/aggregation";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { useProjectStore } from "@/store/project-store";

export function DashboardPage() {
  const projects = useProjectStore((state) => state.projects);
  const setActiveProjectId = useProjectStore((state) => state.setActiveProjectId);
  const updateProjectMeta = useProjectStore((state) => state.updateProjectMeta);
  const currentUser = useProjectStore((state) => state.currentUser);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  const summary = projects.map((project) => {
    const results = calculateProjectResults(project);
    const first = results.alternativeScores[0];
    return {
      ...project,
      leadAlternative: first?.alternativeName ?? "Pendiente",
      leadScore: first?.total ?? 0,
      budget: project.alternatives.reduce((acc, alternative) => acc + alternative.cost, 0)
    };
  });
  const editingProject = summary.find((project) => project.id === editingProjectId) ?? null;

  return (
    <>
      <WorkspaceShell
        title="Dashboard de decisiones"
        subtitle="Portafolio de proyectos, consistencia metodológica y trazabilidad reunidos en una consola de trabajo única."
      >
        <main className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(340px,0.8fr)]">
        <div className="space-y-4">
          <Panel className="p-6">
            <SectionTitle
              eyebrow="Portafolio"
              title="Proyectos activos"
              description="Cada proyecto conserva modelo jerárquico, evaluaciones mixtas, resultados y rastro metodológico completo."
            />
            <div className="mt-6 grid gap-4">
              {summary.map((project, index) => (
                <article
                  key={project.id}
                  className="themed-card grid gap-4 rounded-[28px] p-5 transition hover:-translate-y-0.5"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <Badge>{project.status.replace("_", " ")}</Badge>
                        <Badge tone={project.team.length > 1 ? "primary" : "muted"}>
                          {project.team.length > 1 ? `${project.team.length} personas` : "Unipersonal"}
                        </Badge>
                        <span
                          className="text-xs uppercase tracking-[0.18em]"
                          style={{ color: "var(--app-muted-foreground)" }}
                        >
                          Proyecto {index + 1}
                        </span>
                      </div>
                      <h3 className="mt-3 text-2xl" style={{ color: "var(--app-card-foreground)" }}>
                        {project.name}
                      </h3>
                      <p className="mt-2 max-w-3xl text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
                        {project.description}
                      </p>
                    </div>
                    <Link
                      href={`/projects/${project.id}`}
                      onClick={() => setActiveProjectId(project.id)}
                      className="inline-flex self-start rounded-full px-4 py-2 text-sm font-medium transition"
                      style={{
                        backgroundColor: "var(--app-muted)",
                        color: "var(--app-card-foreground)"
                      }}
                    >
                      <span className="flex items-center gap-2">
                        Abrir workspace
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </Link>
                    <Button variant="outline" onClick={() => setEditingProjectId(project.id)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Editar
                    </Button>
                  </div>

                  <div className="grid gap-3 md:grid-cols-4">
                    <div
                      className="rounded-[22px] px-4 py-4"
                      style={{ backgroundColor: "var(--app-primary)", color: "var(--app-primary-foreground)" }}
                    >
                      <p
                        className="text-xs uppercase tracking-[0.18em]"
                        style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 58%, transparent)" }}
                      >
                        Líder actual
                      </p>
                      <p className="mt-2 text-lg">{project.leadAlternative}</p>
                      <p
                        className="mt-1 text-sm"
                        style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 74%, transparent)" }}
                      >
                        {formatPercent(project.leadScore, 1)} del score agregado
                      </p>
                    </div>
                    <div className="themed-muted-surface rounded-[22px] px-4 py-4">
                      <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                        Alternativas
                      </p>
                      <p className="mt-2 text-3xl" style={{ color: "var(--app-card-foreground)" }}>
                        {project.alternatives.length}
                      </p>
                    </div>
                    <div className="themed-muted-surface rounded-[22px] px-4 py-4">
                      <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                        Versiones
                      </p>
                      <p className="mt-2 text-3xl" style={{ color: "var(--app-card-foreground)" }}>
                        {project.versions.length}
                      </p>
                    </div>
                    <div className="themed-muted-surface rounded-[22px] px-4 py-4">
                      <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                        Costo evaluado
                      </p>
                      <p className="mt-2 text-2xl" style={{ color: "var(--app-card-foreground)" }}>
                        {formatCurrency(project.budget)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel className="p-6">
            <SectionTitle
              eyebrow="Capacidades"
              title="Arquitectura preparada"
              description="La primera versión ya separa motor analítico, persistencia local y módulos listos para integrarse con backend."
            />
            <div className="mt-6 space-y-3 text-sm" style={{ color: "var(--app-muted-foreground)" }}>
              <div className="themed-muted-surface flex items-start gap-3 rounded-[22px] p-4">
                <DatabaseZap className="mt-1 h-4 w-4" style={{ color: "var(--app-success)" }} />
                <div>
                  <p style={{ color: "var(--app-card-foreground)" }}>Persistencia híbrida</p>
                  <p className="mt-1 leading-6">Autosave con IndexedDB y estado local reactivo para trabajo offline.</p>
                </div>
              </div>
              <div className="themed-muted-surface flex items-start gap-3 rounded-[22px] p-4">
                <GitBranch className="mt-1 h-4 w-4" style={{ color: "var(--app-warning)" }} />
                <div>
                  <p style={{ color: "var(--app-card-foreground)" }}>Versionado metodológico</p>
                  <p className="mt-1 leading-6">Snapshots del proyecto, bitácora y restauración de versiones desde el frontend.</p>
                </div>
              </div>
              <div className="themed-muted-surface flex items-start gap-3 rounded-[22px] p-4">
                <ShieldCheck className="mt-1 h-4 w-4" style={{ color: "var(--app-primary)" }} />
                <div>
                  <p style={{ color: "var(--app-card-foreground)" }}>Preparado para multiusuario</p>
                  <p className="mt-1 leading-6">Roles, comentarios, rastro de cambios y espacio para realtime en una siguiente iteración.</p>
                </div>
              </div>
            </div>
          </Panel>
        </div>
        </main>
      </WorkspaceShell>
      {editingProject ? (
        <ProjectEditorModal
          mode="edit"
          currentUser={currentUser}
          ownerId={editingProject.ownerId}
          initialValue={{
            name: editingProject.name,
            description: editingProject.description,
            objective: editingProject.objective,
            team: editingProject.team
          }}
          onClose={() => setEditingProjectId(null)}
          onSubmit={(input) => {
            updateProjectMeta(editingProject.id, input);
            setEditingProjectId(null);
          }}
        />
      ) : null}
    </>
  );
}
