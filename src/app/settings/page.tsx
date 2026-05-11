import { ThemeCenterPanel } from "@/components/theme/theme-center-panel";
import { WorkspaceShell } from "@/components/layout/workspace-shell";

export default function SettingsPage() {
  return (
    <WorkspaceShell
      title="Centro de Estilos"
      subtitle="Personaliza la apariencia visual de la aplicación sin modificar la lógica del modelo de decisión."
    >
      <ThemeCenterPanel />
    </WorkspaceShell>
  );
}
