import type { AppSnapshot } from "@/types/project";
import { saveSnapshot } from "@/lib/persistence/indexeddb";

let timer: ReturnType<typeof setTimeout> | null = null;

export function queueAutosave(snapshot: AppSnapshot, onComplete: (timestamp: string) => void, onError: () => void) {
  if (typeof window === "undefined") {
    return;
  }

  if (timer) {
    clearTimeout(timer);
  }

  timer = setTimeout(async () => {
    try {
      await saveSnapshot(snapshot);
      const timestamp = new Date().toISOString();
      window.localStorage.setItem("multicriterio:lastSavedAt", timestamp);
      onComplete(timestamp);
    } catch (error) {
      console.error(error);
      onError();
    }
  }, 900);
}
