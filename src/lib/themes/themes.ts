import type { AppTheme } from "@/types/theme";

export const defaultThemeId = "academic-clean";

export const baseThemes: AppTheme[] = [
  {
    id: "academic-clean",
    name: "Academico Limpio",
    description: "Estilo claro, institucional y ordenado para trabajo academico y analisis tecnico.",
    colors: {
      background: "#F8FAFC",
      foreground: "#0F172A",
      sidebar: "#FFFFFF",
      sidebarForeground: "#1E293B",
      primary: "#2563EB",
      primaryForeground: "#FFFFFF",
      secondary: "#EFF6FF",
      secondaryForeground: "#1D4ED8",
      accent: "#DBEAFE",
      accentForeground: "#1E40AF",
      card: "#FFFFFF",
      cardForeground: "#0F172A",
      border: "#E2E8F0",
      muted: "#F1F5F9",
      mutedForeground: "#64748B",
      success: "#16A34A",
      warning: "#F59E0B",
      danger: "#DC2626"
    },
    radius: "0.75rem",
    shadow: "sm",
    density: "comfortable",
    chartPalette: ["#2563EB", "#0EA5E9", "#22C55E", "#F59E0B", "#EF4444"]
  },
  {
    id: "financial-professional",
    name: "Financiero Profesional",
    description: "Estilo sobrio y ejecutivo para analisis de proyectos, resultados y portafolios.",
    colors: {
      background: "#F3F4F1",
      foreground: "#111827",
      sidebar: "#FFFFFF",
      sidebarForeground: "#1F2937",
      primary: "#064E3B",
      primaryForeground: "#FFFFFF",
      secondary: "#E7F3EF",
      secondaryForeground: "#064E3B",
      accent: "#0F766E",
      accentForeground: "#FFFFFF",
      card: "#FFFFFF",
      cardForeground: "#111827",
      border: "#D1D5DB",
      muted: "#F3F4F6",
      mutedForeground: "#6B7280",
      success: "#047857",
      warning: "#D97706",
      danger: "#B91C1C"
    },
    radius: "1rem",
    shadow: "md",
    density: "compact",
    chartPalette: ["#064E3B", "#0F766E", "#14B8A6", "#84CC16", "#D97706"]
  },
  {
    id: "soft-contemporary",
    name: "Suave Contemporaneo",
    description: "Estilo moderno, amable y visual para una experiencia menos tecnica y mas accesible.",
    colors: {
      background: "#F4F0FA",
      foreground: "#1E1B2E",
      sidebar: "#F8F5FF",
      sidebarForeground: "#312E45",
      primary: "#6D5BD0",
      primaryForeground: "#FFFFFF",
      secondary: "#EEE8FF",
      secondaryForeground: "#5B4BC4",
      accent: "#FF7A59",
      accentForeground: "#FFFFFF",
      card: "#FFFFFF",
      cardForeground: "#1E1B2E",
      border: "#DDD6FE",
      muted: "#F1ECFA",
      mutedForeground: "#7C728F",
      success: "#22A06B",
      warning: "#F59E0B",
      danger: "#E11D48"
    },
    radius: "1.5rem",
    shadow: "lg",
    density: "comfortable",
    chartPalette: ["#6D5BD0", "#8B5CF6", "#FF7A59", "#FBBF24", "#22C55E"]
  }
];

export function getThemeById(themeId: string, customThemes: AppTheme[] = []) {
  return [...baseThemes, ...customThemes].find((theme) => theme.id === themeId) ?? baseThemes[0];
}
