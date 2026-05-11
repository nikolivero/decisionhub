"use client";

import { create } from "zustand";
import { baseThemes, defaultThemeId, getThemeById } from "@/lib/themes/themes";
import type { AppTheme } from "@/types/theme";

const storageKey = "decision-hub:theme-state";

type PersistedThemeState = {
  activeThemeId: string;
  customThemes: AppTheme[];
};

interface ThemeStoreState {
  builtInThemes: AppTheme[];
  customThemes: AppTheme[];
  activeThemeId: string;
  initialized: boolean;
  getAllThemes: () => AppTheme[];
  getActiveTheme: () => AppTheme;
  initializeTheme: () => void;
  setActiveTheme: (themeId: string) => void;
  createCustomTheme: (theme: AppTheme) => void;
  updateCustomTheme: (themeId: string, changes: Partial<AppTheme>) => void;
  deleteCustomTheme: (themeId: string) => void;
  resetTheme: () => void;
  applyTheme: (theme: AppTheme) => void;
}

function writeThemeState(activeThemeId: string, customThemes: AppTheme[]) {
  if (typeof window === "undefined") {
    return;
  }

  const payload: PersistedThemeState = {
    activeThemeId,
    customThemes
  };

  window.localStorage.setItem(storageKey, JSON.stringify(payload));
}

function readThemeState() {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(storageKey);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as PersistedThemeState;
  } catch (error) {
    console.error(error);
    return null;
  }
}

function shadowValue(shadow: AppTheme["shadow"]) {
  if (shadow === "none") return "none";
  if (shadow === "sm") return "0 12px 30px rgba(15, 23, 42, 0.08)";
  if (shadow === "md") return "0 18px 48px rgba(15, 23, 42, 0.12)";
  if (shadow === "lg") return "0 24px 64px rgba(15, 23, 42, 0.16)";
  return "0 28px 80px rgba(15, 23, 42, 0.2)";
}

function densityValue(density: AppTheme["density"]) {
  if (density === "compact") return "0.88";
  if (density === "spacious") return "1.12";
  return "1";
}

function mergeTheme(baseTheme: AppTheme, changes: Partial<AppTheme>) {
  return {
    ...baseTheme,
    ...changes,
    colors: {
      ...baseTheme.colors,
      ...changes.colors
    },
    chartPalette: changes.chartPalette ?? baseTheme.chartPalette
  };
}

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  builtInThemes: baseThemes,
  customThemes: [],
  activeThemeId: defaultThemeId,
  initialized: false,
  getAllThemes() {
    return [...get().builtInThemes, ...get().customThemes];
  },
  getActiveTheme() {
    return getThemeById(get().activeThemeId, get().customThemes);
  },
  initializeTheme() {
    const persisted = readThemeState();
    const customThemes = persisted?.customThemes ?? [];
    const activeThemeId = persisted?.activeThemeId ?? defaultThemeId;
    const theme = getThemeById(activeThemeId, customThemes);

    set({
      customThemes,
      activeThemeId: theme.id,
      initialized: true
    });

    get().applyTheme(theme);
  },
  setActiveTheme(themeId) {
    const theme = getThemeById(themeId, get().customThemes);
    set({ activeThemeId: theme.id });
    writeThemeState(theme.id, get().customThemes);
    get().applyTheme(theme);
  },
  createCustomTheme(theme) {
    const timestamp = new Date().toISOString();
    const nextTheme: AppTheme = {
      ...theme,
      isCustom: true,
      createdAt: theme.createdAt ?? timestamp,
      updatedAt: timestamp
    };
    const nextCustomThemes = [...get().customThemes, nextTheme];
    set({ customThemes: nextCustomThemes });
    writeThemeState(get().activeThemeId, nextCustomThemes);
  },
  updateCustomTheme(themeId, changes) {
    const nextCustomThemes = get().customThemes.map((theme) =>
      theme.id === themeId
        ? {
            ...mergeTheme(theme, changes),
            isCustom: true,
            updatedAt: new Date().toISOString()
          }
        : theme
    );

    set({ customThemes: nextCustomThemes });
    writeThemeState(get().activeThemeId, nextCustomThemes);

    if (get().activeThemeId === themeId) {
      get().applyTheme(getThemeById(themeId, nextCustomThemes));
    }
  },
  deleteCustomTheme(themeId) {
    const nextCustomThemes = get().customThemes.filter((theme) => theme.id !== themeId);
    const activeThemeId = get().activeThemeId === themeId ? defaultThemeId : get().activeThemeId;
    const activeTheme = getThemeById(activeThemeId, nextCustomThemes);

    set({
      customThemes: nextCustomThemes,
      activeThemeId: activeTheme.id
    });

    writeThemeState(activeTheme.id, nextCustomThemes);
    get().applyTheme(activeTheme);
  },
  resetTheme() {
    const theme = getThemeById(defaultThemeId, get().customThemes);
    set({ activeThemeId: theme.id });
    writeThemeState(theme.id, get().customThemes);
    get().applyTheme(theme);
  },
  applyTheme(theme) {
    if (typeof document === "undefined") {
      return;
    }

    const root = document.documentElement;

    root.style.setProperty("--app-background", theme.colors.background);
    root.style.setProperty("--app-foreground", theme.colors.foreground);
    root.style.setProperty("--app-sidebar", theme.colors.sidebar);
    root.style.setProperty("--app-sidebar-foreground", theme.colors.sidebarForeground);
    root.style.setProperty("--app-primary", theme.colors.primary);
    root.style.setProperty("--app-primary-foreground", theme.colors.primaryForeground);
    root.style.setProperty("--app-secondary", theme.colors.secondary);
    root.style.setProperty("--app-secondary-foreground", theme.colors.secondaryForeground);
    root.style.setProperty("--app-accent", theme.colors.accent);
    root.style.setProperty("--app-accent-foreground", theme.colors.accentForeground);
    root.style.setProperty("--app-card", theme.colors.card);
    root.style.setProperty("--app-card-foreground", theme.colors.cardForeground);
    root.style.setProperty("--app-border", theme.colors.border);
    root.style.setProperty("--app-muted", theme.colors.muted);
    root.style.setProperty("--app-muted-foreground", theme.colors.mutedForeground);
    root.style.setProperty("--app-success", theme.colors.success);
    root.style.setProperty("--app-warning", theme.colors.warning);
    root.style.setProperty("--app-danger", theme.colors.danger);
    root.style.setProperty("--app-radius", theme.radius);
    root.style.setProperty("--app-shadow", shadowValue(theme.shadow));
    root.style.setProperty("--app-density-scale", densityValue(theme.density));

    theme.chartPalette.slice(0, 8).forEach((color, index) => {
      root.style.setProperty(`--app-chart-${index + 1}`, color);
    });

    root.dataset.themeId = theme.id;
    root.dataset.themeDensity = theme.density;
    root.dataset.themeShadow = theme.shadow;
  }
}));
