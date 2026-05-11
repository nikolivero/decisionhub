"use client";

import { useState } from "react";
import { FileJson, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { exportProjectJson } from "@/lib/export/json";
import { downloadProjectExcel } from "@/lib/export/excel";
import type { DecisionProject } from "@/types/project";

export function ExportPanel({ project }: { project: DecisionProject }) {
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">("idle");

  const exportJson = () => {
    const blob = new Blob([exportProjectJson(project)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${project.name.toLowerCase().replace(/\s+/g, "-")}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Exportes"
        title="Workbook Excel operativo"
        description="Descarga un archivo .xlsx con hojas enlazadas por fórmulas: modelo, matrices AHP, evaluaciones por criterio y ranking recalculable en Excel."
      />
      <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="themed-muted-surface rounded-[28px] p-5">
          <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
            Incluye
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="themed-card rounded-[22px] px-4 py-4 text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
              Hojas de matrices AHP con medias geométricas, pesos, lambda, CI y CR en fórmulas.
            </div>
            <div className="themed-card rounded-[22px] px-4 py-4 text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
              Hojas de evaluación por criterio para pairwise, rating y valores directos con normalización automática.
            </div>
            <div className="themed-card rounded-[22px] px-4 py-4 text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
              Resumen del modelo, jerarquía de criterios, alternativas y ponderaciones globales.
            </div>
            <div className="themed-card rounded-[22px] px-4 py-4 text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
              Hoja de resultados con ranking recalculable si el usuario ajusta ponderaciones o evaluaciones.
            </div>
          </div>
        </div>

        <div
          className="rounded-[28px] p-5"
          style={{ backgroundColor: "var(--app-primary)", color: "var(--app-primary-foreground)" }}
        >
          <p
            className="text-[11px] uppercase tracking-[0.24em]"
            style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 58%, transparent)" }}
          >
            Descarga
          </p>
          <h3 className="mt-2 font-display text-3xl">Llévalo a Excel</h3>
          <p
            className="mt-3 text-sm leading-7"
            style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 74%, transparent)" }}
          >
            Ideal para comités, revisión externa o trabajo sin conexión fuera de la aplicación.
          </p>
          <div className="mt-6 space-y-3">
            <Button
              variant="accent"
              className="w-full justify-center"
              disabled={status === "working"}
              onClick={async () => {
                try {
                  setStatus("working");
                  await downloadProjectExcel(project);
                  setStatus("done");
                } catch (error) {
                  console.error(error);
                  setStatus("error");
                }
              }}
            >
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              {status === "working" ? "Generando Excel..." : "Descargar Excel"}
            </Button>
            <Button variant="secondary" className="w-full justify-center" onClick={exportJson}>
              <FileJson className="mr-2 h-4 w-4" />
              Exportar JSON
            </Button>
          </div>
          <p
            className="mt-4 text-xs leading-6"
            style={{ color: "color-mix(in srgb, var(--app-primary-foreground) 58%, transparent)" }}
          >
            Estado actual: {status === "done" ? "archivo generado" : status === "error" ? "error de exportación" : "listo"}
          </p>
        </div>
      </div>
    </Panel>
  );
}
