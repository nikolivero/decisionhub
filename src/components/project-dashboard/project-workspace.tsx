"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Layers3, Pencil, Save } from "lucide-react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { AlternativesPanel } from "@/components/alternatives/alternatives-panel";
import { AuditLogPanel } from "@/components/audit-log/audit-log-panel";
import { CollaborationPanel } from "@/components/collaboration/collaboration-panel";
import { DirectEvaluationPanel } from "@/components/direct-evaluation/direct-evaluation-panel";
import { ExportPanel } from "@/components/export/export-panel";
import { MonteCarloPanel } from "@/components/monte-carlo/monte-carlo-panel";
import { ModelTreePanel } from "@/components/model-tree/model-tree-panel";
import { OptimizerPanel } from "@/components/optimizer/optimizer-panel";
import { PairwiseMatrixPanel } from "@/components/pairwise-matrix/pairwise-matrix-panel";
import { RatingScalePanel } from "@/components/rating-scales/rating-scale-panel";
import { ResultsPanel } from "@/components/results/results-panel";
import { SensitivityPanel } from "@/components/sensitivity/sensitivity-panel";
import { VersionHistoryPanel } from "@/components/version-history/version-history-panel";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { calculateProjectResults } from "@/lib/ahp/aggregation";
import { useProjectStore } from "@/store/project-store";
import { ProjectEditorModal } from "@/components/projects/project-editor-modal";

const sections = [
  { id: "overview", label: "Resumen" },
  { id: "model", label: "Modelo" },
  { id: "ahp", label: "Ponderación AHP" },
  { id: "evaluations", label: "Evaluaciones" },
  { id: "results", label: "Resultados" },
  { id: "exports", label: "Exportes" },
  { id: "sensitivity", label: "Sensibilidad" },
  { id: "simulation", label: "Monte Carlo" },
  { id: "portfolio", label: "Portafolio" },
  { id: "collaboration", label: "Colaboración" },
  { id: "history", label: "Historial" }
] as const;

export function ProjectWorkspace({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<(typeof sections)[number]["id"]>("overview");
  const projects = useProjectStore((state) => state.projects);
  const setActiveProjectId = useProjectStore((state) => state.setActiveProjectId);
  const createVersion = useProjectStore((state) => state.createVersion);
  const updateProjectMeta = useProjectStore((state) => state.updateProjectMeta);
  const currentUser = useProjectStore((state) => state.currentUser);
  const [editingProject, setEditingProject] = useState(false);

  const project = projects.find((item) => item.id === projectId) ?? null;

  const results = useMemo(() => (project ? calculateProjectResults(project) : null), [project]);

  if (!project || !results) {
    return (
      <WorkspaceShell
        title="Proyecto no encontrado"
        subtitle="El identificador no coincide con un proyecto activo del workspace local."
      >
        <Panel className="p-8">
          <p className="text-sm" style={{ color: "var(--app-muted-foreground)" }}>
            Revisa el dashboard o crea un proyecto nuevo para continuar.
          </p>
          <Button className="mt-4" onClick={() => router.push("/dashboard")}>
            Volver al dashboard
          </Button>
        </Panel>
      </WorkspaceShell>
    );
  }
  return (
    <>
      <WorkspaceShell
        title={project.name}
        subtitle={project.objective}
        actions={
          <Button variant="outline" onClick={() => setEditingProject(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Editar proyecto
          </Button>
        }
      >
      <div className="grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="panel sticky top-4 h-fit p-3">
          <div className="space-y-1">
            {sections.map((section) => (
              <button
                key={section.id}
                className={`w-full rounded-2xl px-4 py-3 text-left text-sm transition ${
                  activeSection === section.id ? "themed-section-link-active" : "themed-section-link"
                }`}
                onClick={() => setActiveSection(section.id)}
              >
                {section.label}
              </button>
            ))}
          </div>
          <div className="themed-muted-surface mt-4 space-y-2 rounded-[22px] p-3">
            <Button
              variant="secondary"
              className="w-full justify-center"
              onClick={() => {
                setActiveProjectId(project.id);
                createVersion(project.id, "Checkpoint manual", "Snapshot manual antes de cambios mayores.");
              }}
            >
              <Save className="mr-2 h-4 w-4" />
              Crear versión
            </Button>
          </div>
        </nav>

        <div className="space-y-4">
          {activeSection === "overview" ? (
            <>
              <ResultsPanel project={project} results={results} compact />
              <Panel className="grid gap-4 p-6 md:grid-cols-2">
                <ModelTreePanel project={project} />
                <AlternativesPanel project={project} compact />
              </Panel>
            </>
          ) : null}
          {activeSection === "model" ? (
            <div className="space-y-4">
              <ModelTreePanel project={project} editable />
              <AlternativesPanel project={project} />
            </div>
          ) : null}
          {activeSection === "ahp" ? <PairwiseMatrixPanel project={project} /> : null}
          {activeSection === "evaluations" ? (
            <div className="space-y-4">
              <RatingScalePanel project={project} />
              <DirectEvaluationPanel project={project} />
            </div>
          ) : null}
          {activeSection === "results" ? <ResultsPanel project={project} results={results} /> : null}
          {activeSection === "exports" ? <ExportPanel project={project} /> : null}
          {activeSection === "sensitivity" ? <SensitivityPanel project={project} /> : null}
          {activeSection === "simulation" ? <MonteCarloPanel project={project} /> : null}
          {activeSection === "portfolio" ? <OptimizerPanel project={project} results={results} /> : null}
          {activeSection === "collaboration" ? <CollaborationPanel project={project} /> : null}
          {activeSection === "history" ? (
            <div className="space-y-4">
              <VersionHistoryPanel project={project} />
              <AuditLogPanel project={project} />
            </div>
          ) : null}
          <Panel
            className="flex items-center justify-between px-6 py-5"
            style={{ backgroundColor: "var(--app-primary)", color: "var(--app-primary-foreground)" }}
          >
            <div>
              <p
                className="text-[11px] uppercase tracking-[0.24em]"
                style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 60%, transparent)" }}
              >
                Trazabilidad metodológica
              </p>
              <p
                className="mt-2 text-sm leading-7"
                style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 78%, transparent)" }}
              >
                {project.methodologyNotes.join(" · ")}
              </p>
            </div>
            <Layers3
              className="h-6 w-6"
              style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 66%, transparent)" }}
            />
          </Panel>
        </div>
      </div>
      </WorkspaceShell>
      {editingProject ? (
        <ProjectEditorModal
          mode="edit"
          currentUser={currentUser}
          ownerId={project.ownerId}
          initialValue={{
            name: project.name,
            description: project.description,
            objective: project.objective,
            team: project.team
          }}
          onClose={() => setEditingProject(false)}
          onSubmit={(input) => {
            updateProjectMeta(project.id, input);
            setEditingProject(false);
          }}
        />
      ) : null}
    </>
  );
}
