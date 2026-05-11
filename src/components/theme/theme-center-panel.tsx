"use client";

import { useMemo, useState } from "react";
import { Check, Eye, Palette, Pencil, RotateCcw, Sparkles, SwatchBook, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { createThemeDraft } from "@/lib/themes/contrast";
import { useThemeStore } from "@/store/theme-store";
import type { AppTheme } from "@/types/theme";
import { ThemeEditorModal } from "@/components/theme/theme-editor-modal";

const recommendations: Record<string, string> = {
  "academic-clean": "Trabajo académico",
  "financial-professional": "Portafolios y comités",
  "soft-contemporary": "Experiencia accesible"
};

function ThemeMiniPreview({ theme }: { theme: AppTheme }) {
  return (
    <div
      className="overflow-hidden rounded-[22px] border"
      style={{
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.background
      }}
    >
      <div className="grid grid-cols-[92px_minmax(0,1fr)]">
        <div
          className="min-h-32 p-3"
          style={{ backgroundColor: theme.colors.sidebar, color: theme.colors.sidebarForeground }}
        >
          <div className="space-y-2">
            <div className="h-2.5 w-12 rounded-full" style={{ backgroundColor: theme.colors.primary }} />
            <div className="h-2 w-16 rounded-full" style={{ backgroundColor: theme.colors.muted }} />
            <div className="h-2 w-11 rounded-full" style={{ backgroundColor: theme.colors.muted }} />
          </div>
        </div>
        <div className="space-y-3 p-3">
          <div className="flex items-center justify-between">
            <div className="h-3 w-24 rounded-full" style={{ backgroundColor: theme.colors.foreground }} />
            <div className="h-7 w-20 rounded-full" style={{ backgroundColor: theme.colors.primary }} />
          </div>
          <div
            className="rounded-[18px] border p-3"
            style={{
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.card,
              color: theme.colors.cardForeground
            }}
          >
            <div className="h-2.5 w-20 rounded-full" style={{ backgroundColor: theme.colors.cardForeground }} />
            <div className="mt-2 h-2 w-28 rounded-full" style={{ backgroundColor: theme.colors.muted }} />
            <div className="mt-3 flex gap-2">
              <span
                className="inline-flex rounded-full px-3 py-1 text-[10px]"
                style={{ backgroundColor: theme.colors.secondary, color: theme.colors.secondaryForeground }}
              >
                Card
              </span>
              <span
                className="inline-flex rounded-full px-3 py-1 text-[10px]"
                style={{ backgroundColor: theme.colors.accent, color: theme.colors.accentForeground }}
              >
                Botón
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function buildCustomSeed(sourceTheme: AppTheme): AppTheme {
  const timestamp = new Date().toISOString();
  return {
    ...createThemeDraft(sourceTheme),
    id: `custom-${crypto.randomUUID()}`,
    name: "Nuevo estilo personalizado",
    description: "Estilo creado a partir del tema activo.",
    isCustom: true,
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

export function ThemeCenterPanel() {
  const builtInThemes = useThemeStore((state) => state.builtInThemes);
  const customThemes = useThemeStore((state) => state.customThemes);
  const activeThemeId = useThemeStore((state) => state.activeThemeId);
  const setActiveTheme = useThemeStore((state) => state.setActiveTheme);
  const resetTheme = useThemeStore((state) => state.resetTheme);
  const applyTheme = useThemeStore((state) => state.applyTheme);
  const getAllThemes = useThemeStore((state) => state.getAllThemes);
  const getActiveTheme = useThemeStore((state) => state.getActiveTheme);
  const createCustomTheme = useThemeStore((state) => state.createCustomTheme);
  const updateCustomTheme = useThemeStore((state) => state.updateCustomTheme);
  const deleteCustomTheme = useThemeStore((state) => state.deleteCustomTheme);

  const [previewThemeId, setPreviewThemeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [editorMode, setEditorMode] = useState<"create" | "edit" | null>(null);
  const [editorTheme, setEditorTheme] = useState<AppTheme | null>(null);

  const allThemes = getAllThemes();
  const activeTheme = getActiveTheme();
  const previewTheme = useMemo(
    () => allThemes.find((theme) => theme.id === previewThemeId) ?? null,
    [allThemes, previewThemeId]
  );

  const startPreview = (theme: AppTheme) => {
    applyTheme(theme);
    setPreviewThemeId(theme.id);
    setFeedback("");
  };

  const cancelPreview = () => {
    applyTheme(activeTheme);
    setPreviewThemeId(null);
    setFeedback("Vista previa cancelada.");
  };

  const commitTheme = (themeId: string) => {
    const theme = allThemes.find((item) => item.id === themeId);
    setActiveTheme(themeId);
    setPreviewThemeId(null);
    setFeedback(`Estilo aplicado: ${theme?.name ?? themeId}.`);
  };

  const openCreate = () => {
    setEditorMode("create");
    setEditorTheme(buildCustomSeed(activeTheme));
  };

  const openEdit = (theme: AppTheme) => {
    setEditorMode("edit");
    setEditorTheme(createThemeDraft(theme));
  };

  const closeEditor = () => {
    setEditorMode(null);
    setEditorTheme(null);
  };

  const saveEditorTheme = (theme: AppTheme, applyAfterSave: boolean) => {
    if (editorMode === "create") {
      createCustomTheme(theme);
      if (applyAfterSave) {
        setActiveTheme(theme.id);
      }
      setFeedback(applyAfterSave ? `Estilo personalizado creado y aplicado: ${theme.name}.` : `Estilo personalizado creado: ${theme.name}.`);
    } else {
      updateCustomTheme(theme.id, theme);
      if (applyAfterSave) {
        setActiveTheme(theme.id);
      }
      setFeedback(applyAfterSave ? `Estilo personalizado actualizado y aplicado: ${theme.name}.` : `Estilo personalizado actualizado: ${theme.name}.`);
    }
    closeEditor();
  };

  const removeEditorTheme = () => {
    if (!editorTheme) {
      return;
    }

    deleteCustomTheme(editorTheme.id);
    setFeedback(`Estilo personalizado eliminado: ${editorTheme.name}.`);
    closeEditor();
  };

  const renderThemeCard = (theme: AppTheme) => {
    const isActive = activeThemeId === theme.id;
    const isPreview = previewThemeId === theme.id;
    const recommended = theme.isCustom ? "Personalizado" : recommendations[theme.id] ?? "Uso general";

    return (
      <article
        key={theme.id}
        className="rounded-[24px] border p-5 text-[var(--app-card-foreground)] transition"
        style={{
          borderColor: isActive || isPreview ? "var(--app-primary)" : "var(--app-border)",
          backgroundColor: "var(--app-card)",
          boxShadow:
            isActive || isPreview
              ? "0 0 0 1px color-mix(in srgb, var(--app-primary) 30%, transparent)"
              : undefined
        }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xl">{theme.name}</p>
              {isActive ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--app-primary)] px-3 py-1 text-xs text-[var(--app-primary-foreground)]">
                  <Check className="h-3.5 w-3.5" />
                  Activo
                </span>
              ) : null}
              {!isActive && isPreview ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--app-secondary)] px-3 py-1 text-xs text-[var(--app-secondary-foreground)]">
                  <Eye className="h-3.5 w-3.5" />
                  Vista previa
                </span>
              ) : null}
              {theme.isCustom ? (
                <span
                  className="inline-flex items-center rounded-full px-3 py-1 text-xs"
                  style={{ backgroundColor: "var(--app-muted)", color: "var(--app-muted-foreground)" }}
                >
                  Personalizado
                </span>
              ) : null}
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--app-muted-foreground)]">
              {theme.description}
            </p>
          </div>
          <span
            className="inline-flex items-center rounded-full px-3 py-2 text-xs"
            style={{ backgroundColor: "var(--app-muted)", color: "var(--app-muted-foreground)" }}
          >
            {recommended}
          </span>
        </div>

        <div className="mt-5">
          <ThemeMiniPreview theme={theme} />
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {theme.chartPalette.map((color) => (
            <span
              key={color}
              className="h-10 w-10 rounded-full border"
              style={{ backgroundColor: color, borderColor: "color-mix(in srgb, var(--app-border) 90%, transparent)" }}
            />
          ))}
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
          <div
            className="rounded-[22px] border p-4"
            style={{
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.card,
              color: theme.colors.cardForeground
            }}
          >
            <p className="text-sm">Ejemplo de card</p>
            <p className="mt-2 text-xs leading-6" style={{ color: theme.colors.mutedForeground }}>
              Vista breve de superficie, contraste y legibilidad del estilo.
            </p>
            <div className="mt-4 flex gap-2">
              <span
                className="inline-flex rounded-full px-3 py-2 text-xs"
                style={{ backgroundColor: theme.colors.secondary, color: theme.colors.secondaryForeground }}
              >
                Card
              </span>
              <span
                className="inline-flex rounded-full px-3 py-2 text-xs"
                style={{ backgroundColor: theme.colors.primary, color: theme.colors.primaryForeground }}
              >
                Acción
              </span>
            </div>
          </div>
          <div className="grid gap-3">
            <div className="rounded-[20px] bg-[var(--app-muted)] px-4 py-3 text-sm text-[var(--app-card-foreground)]">
              Radio {theme.radius}
            </div>
            <div className="rounded-[20px] bg-[var(--app-muted)] px-4 py-3 text-sm text-[var(--app-card-foreground)]">
              Sombra {theme.shadow}
            </div>
            <div className="rounded-[20px] bg-[var(--app-muted)] px-4 py-3 text-sm text-[var(--app-card-foreground)]">
              Densidad {theme.density}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => startPreview(theme)}>
            <Eye className="mr-2 h-4 w-4" />
            Vista previa
          </Button>
          <Button variant={isActive ? "primary" : "accent"} onClick={() => commitTheme(theme.id)}>
            {isActive ? "Aplicado" : "Aplicar"}
          </Button>
          {theme.isCustom ? (
            <>
              <Button variant="ghost" onClick={() => openEdit(theme)}>
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  deleteCustomTheme(theme.id);
                  setFeedback(`Estilo personalizado eliminado: ${theme.name}.`);
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </Button>
            </>
          ) : null}
        </div>
      </article>
    );
  };

  return (
    <>
      <Panel className="p-6">
        <SectionTitle
          eyebrow="Centro de Estilos"
          title="Centro de Estilos"
          description="Personaliza la apariencia visual de la aplicación sin modificar la lógica del modelo de decisión."
          action={
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  resetTheme();
                  setPreviewThemeId(null);
                  setFeedback("Estilo restablecido al tema por defecto.");
                }}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Restablecer estilo
              </Button>
              <Button variant="primary" onClick={openCreate}>
                <Sparkles className="mr-2 h-4 w-4" />
                Crear estilo personalizado
              </Button>
            </div>
          }
        />

        {previewTheme ? (
          <div
            className="mt-6 flex flex-col gap-4 rounded-[24px] border p-5 md:flex-row md:items-center md:justify-between"
            style={{
              borderColor: "var(--app-primary)",
              backgroundColor: "color-mix(in srgb, var(--app-primary) 8%, var(--app-card))"
            }}
          >
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                Vista previa temporal
              </p>
              <p className="mt-2 text-lg" style={{ color: "var(--app-card-foreground)" }}>
                Estás previsualizando <span className="font-medium">{previewTheme.name}</span>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" onClick={() => commitTheme(previewTheme.id)}>
                Aplicar definitivamente
              </Button>
              <Button variant="secondary" onClick={cancelPreview}>
                Cancelar vista previa
              </Button>
            </div>
          </div>
        ) : null}

        {feedback ? (
          <div
            className="mt-4 rounded-[20px] border px-4 py-3 text-sm"
            style={{
              borderColor: "var(--app-border)",
              backgroundColor: "var(--app-muted)",
              color: "var(--app-card-foreground)"
            }}
          >
            {feedback}
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="grid gap-5">
            {builtInThemes.map(renderThemeCard)}
            {customThemes.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  <p className="text-sm uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
                    Estilos personalizados
                  </p>
                </div>
                {customThemes.map(renderThemeCard)}
              </div>
            ) : null}
          </div>

          <div className="rounded-[28px] border border-[var(--app-border)] bg-[var(--app-sidebar)] p-5 text-[var(--app-sidebar-foreground)]">
            <div className="flex items-center gap-3">
              <SwatchBook className="h-5 w-5" />
              <p className="text-lg">Estado del sistema</p>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--app-muted-foreground)]">
              <p>El tema activo se guarda en LocalStorage y se reaplica automáticamente al iniciar la app.</p>
              <p>La vista previa temporal no persiste: solo aplica el tema mientras evalúas la estética.</p>
              <p>Puedes crear, editar, aplicar y eliminar estilos personalizados desde este mismo centro.</p>
              <p>Temas personalizados actuales: {customThemes.length}</p>
            </div>

            <div className="mt-6 rounded-[22px] border border-[var(--app-border)] bg-[var(--app-card)] p-4 text-[var(--app-card-foreground)]">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4" />
                <p className="text-sm">Ejemplo de botón</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-full px-4 py-2 text-sm"
                  style={{ backgroundColor: "var(--app-primary)", color: "var(--app-primary-foreground)" }}
                >
                  Acción primaria
                </button>
                <button
                  type="button"
                  className="rounded-full px-4 py-2 text-sm"
                  style={{ backgroundColor: "var(--app-secondary)", color: "var(--app-secondary-foreground)" }}
                >
                  Acción secundaria
                </button>
              </div>
            </div>
          </div>
        </div>
      </Panel>

      {editorMode && editorTheme ? (
        <ThemeEditorModal
          mode={editorMode}
          initialTheme={editorTheme}
          onClose={closeEditor}
          onSave={saveEditorTheme}
          onDelete={editorMode === "edit" ? removeEditorTheme : undefined}
        />
      ) : null}
    </>
  );
}
