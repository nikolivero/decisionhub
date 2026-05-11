"use client";

import { useEffect, useMemo, useState } from "react";
import { Palette, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkContrast, colorDistance, createThemeDraft, isValidHexColor, normalizeHexColor } from "@/lib/themes/contrast";
import type { AppTheme } from "@/types/theme";

type ThemeEditorMode = "create" | "edit";

type ThemeEditorModalProps = {
  mode: ThemeEditorMode;
  initialTheme: AppTheme;
  onClose: () => void;
  onSave: (theme: AppTheme, applyAfterSave: boolean) => void;
  onDelete?: () => void;
};

type ColorKey = keyof AppTheme["colors"];

const colorFields: Array<{ key: ColorKey; label: string }> = [
  { key: "background", label: "Color de fondo" },
  { key: "foreground", label: "Color de texto principal" },
  { key: "sidebar", label: "Color de sidebar" },
  { key: "sidebarForeground", label: "Color de texto del sidebar" },
  { key: "primary", label: "Color primario" },
  { key: "primaryForeground", label: "Color de texto sobre primario" },
  { key: "secondary", label: "Color secundario" },
  { key: "secondaryForeground", label: "Color de texto sobre secundario" },
  { key: "accent", label: "Color de acento" },
  { key: "accentForeground", label: "Color de texto sobre acento" },
  { key: "card", label: "Color de card" },
  { key: "cardForeground", label: "Color de texto en card" },
  { key: "border", label: "Color de borde" },
  { key: "muted", label: "Color muted" },
  { key: "mutedForeground", label: "Color muted foreground" },
  { key: "success", label: "Color success" },
  { key: "warning", label: "Color warning" },
  { key: "danger", label: "Color danger" }
];

function ThemeLivePreview({ theme }: { theme: AppTheme }) {
  return (
    <div
      className="overflow-hidden rounded-[24px] border"
      style={{
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.background,
        color: theme.colors.foreground
      }}
    >
      <div className="grid grid-cols-[120px_minmax(0,1fr)]">
        <aside
          className="p-4"
          style={{
            backgroundColor: theme.colors.sidebar,
            color: theme.colors.sidebarForeground
          }}
        >
          <div className="flex items-center gap-2">
            <span className="h-8 w-8 rounded-full" style={{ backgroundColor: theme.colors.primary }} />
            <div>
              <div className="h-2 w-14 rounded-full" style={{ backgroundColor: theme.colors.sidebarForeground }} />
              <div className="mt-2 h-2 w-10 rounded-full" style={{ backgroundColor: theme.colors.muted }} />
            </div>
          </div>
          <div className="mt-5 space-y-2">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-8 rounded-full" style={{ backgroundColor: item === 0 ? theme.colors.primary : theme.colors.muted }} />
            ))}
          </div>
        </aside>

        <div className="p-4">
          <div className="flex items-center justify-between rounded-[18px] border p-3" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.card }}>
            <div>
              <div className="h-3 w-24 rounded-full" style={{ backgroundColor: theme.colors.cardForeground }} />
              <div className="mt-2 h-2 w-36 rounded-full" style={{ backgroundColor: theme.colors.muted }} />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-full px-3 py-2 text-xs"
                style={{ backgroundColor: theme.colors.primary, color: theme.colors.primaryForeground }}
              >
                Primario
              </button>
              <button
                type="button"
                className="rounded-full px-3 py-2 text-xs"
                style={{ backgroundColor: theme.colors.secondary, color: theme.colors.secondaryForeground }}
              >
                Secundario
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_220px]">
            <div
              className="rounded-[18px] border p-4"
              style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.card, color: theme.colors.cardForeground }}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm">Card de ejemplo</p>
                <div className="flex gap-2">
                  <span className="inline-flex rounded-full px-3 py-1 text-xs" style={{ backgroundColor: theme.colors.success, color: "#FFFFFF" }}>
                    Éxito
                  </span>
                  <span className="inline-flex rounded-full px-3 py-1 text-xs" style={{ backgroundColor: theme.colors.warning, color: "#111827" }}>
                    Warning
                  </span>
                </div>
              </div>
              <div className="mt-4 rounded-[14px] border" style={{ borderColor: theme.colors.border }}>
                <div className="grid grid-cols-[1.4fr_1fr_1fr] border-b px-3 py-2 text-xs" style={{ borderColor: theme.colors.border, color: theme.colors.mutedForeground }}>
                  <span>Criterio</span>
                  <span>Score</span>
                  <span>Estado</span>
                </div>
                <div className="grid grid-cols-[1.4fr_1fr_1fr] px-3 py-3 text-sm">
                  <span>Impacto estratégico</span>
                  <span>0.84</span>
                  <span style={{ color: theme.colors.success }}>Válido</span>
                </div>
              </div>
              <input
                className="mt-4 w-full rounded-[14px] border px-4 py-3 text-sm outline-none"
                style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.background, color: theme.colors.foreground }}
                value="Input de ejemplo"
                readOnly
              />
            </div>

            <div className="rounded-[18px] border p-4" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.card }}>
              <p className="text-sm" style={{ color: theme.colors.cardForeground }}>Gráfico simple</p>
              <div className="mt-4 flex h-40 items-end gap-3">
                {theme.chartPalette.slice(0, 5).map((color, index) => (
                  <div key={`${color}-${index}`} className="flex flex-1 flex-col items-center gap-2">
                    <div
                      className="w-full rounded-t-[12px]"
                      style={{
                        backgroundColor: color,
                        height: `${40 + index * 18}px`
                      }}
                    />
                    <span className="text-[10px]" style={{ color: theme.colors.mutedForeground }}>
                      {index + 1}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ColorControl({
  label,
  value,
  onChange,
  invalid
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
}) {
  const safeValue = isValidHexColor(normalizeHexColor(value)) ? normalizeHexColor(value) : "#000000";

  return (
    <div className="grid gap-2">
      <label className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
        {label}
      </label>
      <div className="grid grid-cols-[56px_minmax(0,1fr)] gap-3">
        <input
          type="color"
          value={safeValue}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="h-12 w-14 rounded-2xl border border-[var(--app-border)] bg-transparent p-1"
        />
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="rounded-2xl border px-4 py-3 text-sm outline-none"
          style={{
            borderColor: invalid ? "var(--app-danger)" : "var(--app-border)",
            backgroundColor: "var(--app-card)",
            color: "var(--app-card-foreground)"
          }}
          placeholder="#FFFFFF"
        />
      </div>
      {invalid ? (
        <p className="text-xs" style={{ color: "var(--app-danger)" }}>
          HEX inválido. Usa formato `#RRGGBB`.
        </p>
      ) : null}
    </div>
  );
}

export function ThemeEditorModal({
  mode,
  initialTheme,
  onClose,
  onSave,
  onDelete
}: ThemeEditorModalProps) {
  const [draft, setDraft] = useState<AppTheme>(() => createThemeDraft(initialTheme));

  useEffect(() => {
    setDraft(createThemeDraft(initialTheme));
  }, [initialTheme]);

  const invalidColors = colorFields.filter((field) => !isValidHexColor(normalizeHexColor(draft.colors[field.key]))).map((field) => field.key);

  const contrastWarnings = [
    {
      label: "Texto principal / Fondo",
      result: checkContrast(draft.colors.foreground, draft.colors.background)
    },
    {
      label: "Texto sidebar / Sidebar",
      result: checkContrast(draft.colors.sidebarForeground, draft.colors.sidebar)
    },
    {
      label: "Texto card / Card",
      result: checkContrast(draft.colors.cardForeground, draft.colors.card)
    },
    {
      label: "Texto primario / Primario",
      result: checkContrast(draft.colors.primaryForeground, draft.colors.primary)
    }
  ].filter((item) => item.result.warning);

  const similarityWarning =
    colorDistance(draft.colors.primary, draft.colors.background) < 70
      ? "El color primario y el fondo son demasiado similares."
      : undefined;

  const canSave = invalidColors.length === 0 && draft.name.trim().length > 0;

  const updateColor = (key: ColorKey, value: string) => {
    setDraft((current) => ({
      ...current,
      colors: {
        ...current.colors,
        [key]: value
      }
    }));
  };

  const updateChartColor = (index: number, value: string) => {
    setDraft((current) => ({
      ...current,
      chartPalette: current.chartPalette.map((color, currentIndex) => (currentIndex === index ? value : color))
    }));
  };

  const saveTheme = (applyAfterSave: boolean) => {
    if (!canSave) {
      return;
    }

    const timestamp = new Date().toISOString();
    onSave(
      {
        ...draft,
        name: draft.name.trim(),
        description: draft.description.trim(),
        colors: Object.fromEntries(
          Object.entries(draft.colors).map(([key, value]) => [key, normalizeHexColor(value)])
        ) as AppTheme["colors"],
        chartPalette: draft.chartPalette.map((color) => normalizeHexColor(color)),
        isCustom: true,
        updatedAt: timestamp,
        createdAt: draft.createdAt ?? timestamp
      },
      applyAfterSave
    );
  };

  return (
    <div className="themed-overlay fixed inset-0 z-[140] flex justify-end">
      <button type="button" className="absolute inset-0" onClick={onClose} aria-label="Cerrar editor de estilo" />
      <div
        className="relative z-[141] flex h-full w-full max-w-[920px] flex-col overflow-hidden border-l"
        style={{
          borderColor: "var(--app-border)",
          backgroundColor: "var(--app-background)"
        }}
      >
        <div className="flex items-start justify-between border-b px-6 py-5" style={{ borderColor: "var(--app-border)" }}>
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
              {mode === "create" ? "Crear estilo personalizado" : "Editar estilo personalizado"}
            </p>
            <h2 className="mt-2 font-display text-3xl" style={{ color: "var(--app-card-foreground)" }}>
              {mode === "create" ? "Crear estilo personalizado" : draft.name}
            </h2>
          </div>
          <Button variant="ghost" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid min-h-0 flex-1 gap-0 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-h-0 overflow-y-auto px-6 py-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2 md:col-span-2">
                <label className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                  Nombre del estilo
                </label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                  className="themed-field rounded-2xl px-4 py-3 text-sm"
                />
              </div>

              <div className="grid gap-2 md:col-span-2">
                <label className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                  Descripción
                </label>
                <textarea
                  value={draft.description}
                  onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
                  className="themed-textarea min-h-24 rounded-2xl px-4 py-3 text-sm"
                />
              </div>

              {colorFields.map((field) => (
                <ColorControl
                  key={field.key}
                  label={field.label}
                  value={draft.colors[field.key]}
                  onChange={(value) => updateColor(field.key, value)}
                  invalid={invalidColors.includes(field.key)}
                />
              ))}

              <div className="grid gap-2">
                <label className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                  Radio de bordes
                </label>
                <input
                  type="text"
                  value={draft.radius}
                  onChange={(event) => setDraft((current) => ({ ...current, radius: event.target.value }))}
                  className="themed-field rounded-2xl px-4 py-3 text-sm"
                  placeholder="1rem"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                  Intensidad de sombra
                </label>
                <select
                  value={draft.shadow}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, shadow: event.target.value as AppTheme["shadow"] }))
                  }
                  className="themed-select rounded-2xl px-4 py-3 text-sm"
                >
                  {["none", "sm", "md", "lg", "xl"].map((shadow) => (
                    <option key={shadow} value={shadow}>
                      {shadow}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-2 md:col-span-2">
                <label className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                  Densidad de interfaz
                </label>
                <select
                  value={draft.density}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, density: event.target.value as AppTheme["density"] }))
                  }
                  className="themed-select rounded-2xl px-4 py-3 text-sm"
                >
                  <option value="compact">compact</option>
                  <option value="comfortable">comfortable</option>
                  <option value="spacious">spacious</option>
                </select>
              </div>

              <div className="grid gap-3 md:col-span-2">
                <div>
                  <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                    Paleta de gráficos
                  </p>
                  <p className="mt-1 text-xs" style={{ color: "var(--app-muted-foreground)" }}>
                    Ajusta los cinco colores principales para series y barras.
                  </p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {draft.chartPalette.map((color, index) => (
                    <ColorControl
                      key={`chart-${index}`}
                      label={`Color gráfico ${index + 1}`}
                      value={color}
                      onChange={(value) => updateChartColor(index, value)}
                      invalid={!isValidHexColor(normalizeHexColor(color))}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            className="min-h-0 overflow-y-auto border-l px-6 py-6"
            style={{
              borderColor: "var(--app-border)",
              backgroundColor: "color-mix(in srgb, var(--app-card) 72%, var(--app-background))"
            }}
          >
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                Preview en vivo
              </p>
            </div>

            <div className="mt-4">
              <ThemeLivePreview theme={draft} />
            </div>

            <div className="mt-5 space-y-3">
              {contrastWarnings.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[18px] border px-4 py-3 text-sm"
                  style={{
                    borderColor: "var(--app-warning)",
                    backgroundColor: "color-mix(in srgb, var(--app-warning) 10%, var(--app-card))",
                    color: "var(--app-card-foreground)"
                  }}
                >
                  <p className="font-medium">{item.label}</p>
                  <p className="mt-1 text-xs">
                    Ratio {item.result.ratio} · {item.result.warning}
                  </p>
                </div>
              ))}

              {similarityWarning ? (
                <div
                  className="rounded-[18px] border px-4 py-3 text-sm"
                  style={{
                    borderColor: "var(--app-warning)",
                    backgroundColor: "color-mix(in srgb, var(--app-warning) 10%, var(--app-card))",
                    color: "var(--app-card-foreground)"
                  }}
                >
                  {similarityWarning}
                </div>
              ) : null}

              {invalidColors.length > 0 ? (
                <div
                  className="rounded-[18px] border px-4 py-3 text-sm"
                  style={{
                    borderColor: "var(--app-danger)",
                    backgroundColor: "color-mix(in srgb, var(--app-danger) 10%, var(--app-card))",
                    color: "var(--app-card-foreground)"
                  }}
                >
                  Hay colores HEX inválidos. Corrígelos antes de guardar.
                </div>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => saveTheme(false)} disabled={!canSave}>
                Guardar
              </Button>
              <Button variant="primary" onClick={() => saveTheme(true)} disabled={!canSave}>
                Guardar y aplicar
              </Button>
              {mode === "edit" && onDelete ? (
                <Button variant="ghost" onClick={onDelete}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
