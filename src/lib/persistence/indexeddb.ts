import { openDB } from "idb";
import type { AppSnapshot } from "@/types/project";

const DB_NAME = "multicriterio-workspace";
const STORE_NAME = "snapshots";
const KEY = "latest";

async function getDb() {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB is only available in the browser.");
  }

  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    }
  });
}

export async function saveSnapshot(snapshot: AppSnapshot) {
  const db = await getDb();
  await db.put(STORE_NAME, snapshot, KEY);
}

export async function readSnapshot() {
  const db = await getDb();
  return (await db.get(STORE_NAME, KEY)) as AppSnapshot | undefined;
}
