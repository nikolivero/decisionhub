import { LaIslitaRiskDashboard } from "@/components/analysis/la-islita-risk-dashboard";
import { WorkspaceShell } from "@/components/layout/workspace-shell";

export default function RiesgoLaIslitaPage() {
  return (
    <WorkspaceShell
      title="Riesgo La Islita"
      subtitle="Visualización interactiva del archivo de análisis territorial, integrada al workspace para revisión técnica y conversación metodológica."
    >
      <LaIslitaRiskDashboard />
    </WorkspaceShell>
  );
}
