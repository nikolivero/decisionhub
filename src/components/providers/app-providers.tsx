"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { readSnapshot } from "@/lib/persistence/indexeddb";
import { queueAutosave } from "@/lib/persistence/autosave";
import { useProjectStore } from "@/store/project-store";
import { useThemeStore } from "@/store/theme-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const queryClient = useMemo(() => new QueryClient(), []);
  const initialize = useProjectStore((state) => state.initialize);
  const hydrated = useProjectStore((state) => state.hydrated);
  const projects = useProjectStore((state) => state.projects);
  const currentUser = useProjectStore((state) => state.currentUser);
  const activeProjectId = useProjectStore((state) => state.activeProjectId);
  const setSaveState = useProjectStore((state) => state.setSaveState);
  const initializeTheme = useThemeStore((state) => state.initializeTheme);

  useEffect(() => {
    let mounted = true;

    async function hydrate() {
      const snapshot = await readSnapshot();
      if (mounted) {
        initialize(snapshot);
      }
    }

    hydrate();

    return () => {
      mounted = false;
    };
  }, [initialize]);

  useEffect(() => {
    initializeTheme();
  }, [initializeTheme]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    setSaveState("saving");
    queueAutosave(
      {
        projects,
        currentUser,
        activeProjectId,
        lastSavedAt: null
      },
      (timestamp) => setSaveState("saved", timestamp),
      () => setSaveState("error")
    );
  }, [activeProjectId, currentUser, hydrated, projects, setSaveState]);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
