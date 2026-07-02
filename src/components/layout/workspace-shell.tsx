"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { FolderKanban, History, LayoutPanelLeft, Map, Palette, Sparkles, Users2 } from "lucide-react";
import { selectActiveProject, useProjectStore } from "@/store/project-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProjectEditorModal } from "@/components/projects/project-editor-modal";

const mainLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutPanelLeft },
  { href: "/analysis/riesgo-la-islita", label: "Riesgo La Islita", icon: Map },
  { href: "/settings", label: "Centro de Estilos", icon: Palette }
];

export function WorkspaceShell({
  children,
  title,
  subtitle,
  actions
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const createProject = useProjectStore((state) => state.createProject);
  const projects = useProjectStore((state) => state.projects);
  const currentUser = useProjectStore((state) => state.currentUser);
  const saveState = useProjectStore((state) => state.saveState);
  const lastSavedAt = useProjectStore((state) => state.lastSavedAt);
  const activeProject = useProjectStore(selectActiveProject);
  const [creatingProject, setCreatingProject] = useState(false);

  return (
    <>
      <div className="min-h-screen">
        <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 gap-4 px-4 py-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside
            className="panel subtle-grid sticky top-4 flex h-[calc(100vh-2rem)] flex-col overflow-hidden px-5 py-5"
            style={{ backgroundColor: "var(--app-sidebar)", color: "var(--app-sidebar-foreground)" }}
          >
            <div className="border-b pb-5" style={{ borderColor: "color-mix(in srgb, var(--app-sidebar-foreground) 12%, transparent)" }}>
              <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: "color-mix(in srgb, var(--app-sidebar-foreground) 55%, transparent)" }}>
                Decision Hub
              </p>
              <h1 className="mt-3 font-display text-3xl">Total Decision, rehecho para web.</h1>
              <p className="mt-3 text-sm leading-6" style={{ color: "color-mix(in srgb, var(--app-sidebar-foreground) 72%, transparent)" }}>
                Flujo multicriterio, trazabilidad metodológica y persistencia offline en un mismo workspace.
              </p>
            </div>

            <nav className="mt-6 space-y-2">
              {mainLinks.map((link) => {
                const Icon = link.icon;
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm transition ${
                      active ? "themed-nav-link-active" : "themed-nav-link"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </span>
                    {link.href === "/dashboard" ? <span className="text-xs">{projects.length}</span> : null}
                  </Link>
                );
              })}
            </nav>

            <div
              className="mt-6 rounded-[24px] border p-4"
              style={{
                borderColor: "color-mix(in srgb, var(--app-sidebar-foreground) 12%, transparent)",
                backgroundColor: "color-mix(in srgb, var(--app-sidebar-foreground) 4%, transparent)"
              }}
            >
              <div className="flex items-center justify-between text-sm" style={{ color: "color-mix(in srgb, var(--app-sidebar-foreground) 80%, transparent)" }}>
                <span className="flex items-center gap-2">
                  <Users2 className="h-4 w-4" />
                  Equipo activo
                </span>
                <Badge
                  className="text-xs"
                  style={{
                    borderColor: "color-mix(in srgb, var(--app-sidebar-foreground) 12%, transparent)",
                    backgroundColor: "color-mix(in srgb, var(--app-sidebar-foreground) 10%, transparent)",
                    color: "var(--app-sidebar-foreground)"
                  }}
                >
                  {activeProject?.team.length ?? 0} usuarios
                </Badge>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white ${currentUser.color}`}>
                  {currentUser.initials}
                </span>
                <div>
                  <p className="text-sm">{currentUser.name}</p>
                  <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "color-mix(in srgb, var(--app-sidebar-foreground) 45%, transparent)" }}>
                    {currentUser.role}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-auto space-y-4">
              <Button className="w-full justify-center" variant="accent" onClick={() => setCreatingProject(true)}>
                <FolderKanban className="mr-2 h-4 w-4" />
                Nuevo proyecto
              </Button>
              <div
                className="rounded-[22px] border px-4 py-3 text-xs leading-6"
                style={{
                  borderColor: "color-mix(in srgb, var(--app-sidebar-foreground) 12%, transparent)",
                  backgroundColor: "color-mix(in srgb, var(--app-sidebar-foreground) 6%, transparent)",
                  color: "color-mix(in srgb, var(--app-sidebar-foreground) 60%, transparent)"
                }}
              >
                <div className="flex items-center gap-2" style={{ color: "color-mix(in srgb, var(--app-sidebar-foreground) 80%, transparent)" }}>
                  <History className="h-4 w-4" />
                  Autosave {saveState}
                </div>
                <p className="mt-2">Último respaldo: {lastSavedAt ? new Date(lastSavedAt).toLocaleString("es-CL") : "pendiente"}</p>
                <p className="mt-2 flex items-center gap-2" style={{ color: "color-mix(in srgb, var(--app-sidebar-foreground) 70%, transparent)" }}>
                  <Sparkles className="h-4 w-4" />
                  Arquitectura lista para sync y colaboración en tiempo real.
                </p>
              </div>
            </div>
          </aside>

          <div className="flex min-h-[calc(100vh-2rem)] flex-col gap-4">
            <header className="panel relative overflow-hidden px-6 py-6">
              <div
                className="absolute inset-x-0 top-0 h-px animate-pulseLine"
                style={{ background: "linear-gradient(to right, transparent, color-mix(in srgb, var(--app-primary) 70%, transparent), transparent)" }}
              />
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                    Workspace analítico
                  </p>
                  <h2 className="mt-1 font-display text-4xl" style={{ color: "var(--app-card-foreground)" }}>
                    {title}
                  </h2>
                  <p className="mt-2 max-w-3xl text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
                    {subtitle}
                  </p>
                </div>
                {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
              </div>
            </header>
            <div
              className="rounded-[20px] border px-4 py-3 text-sm"
              style={{
                borderColor: "color-mix(in srgb, var(--app-warning) 35%, transparent)",
                backgroundColor: "color-mix(in srgb, var(--app-warning) 10%, var(--app-card))",
                color: "var(--app-card-foreground)"
              }}
            >
              Versión de prueba. No ingresar información confidencial.
            </div>
            {children}
          </div>
        </div>
      </div>
      {creatingProject ? (
        <ProjectEditorModal
          mode="create"
          currentUser={currentUser}
          onClose={() => setCreatingProject(false)}
          onSubmit={(input) => {
            const projectId = createProject(input);
            setCreatingProject(false);
            router.push(`/projects/${projectId}`);
          }}
        />
      ) : null}
    </>
  );
}
