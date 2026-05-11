import { existsSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const nextDir = join(process.cwd(), ".next");

if (existsSync(nextDir)) {
  const parkedDir = join(process.cwd(), `.next-stale-${Date.now()}`);

  try {
    renameSync(nextDir, parkedDir);
    try {
      rmSync(parkedDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
    } catch (cleanupError) {
      console.warn("Moved .next cache but could not delete it immediately.", cleanupError);
    }
    console.log("Cleaned .next cache");
  } catch (renameError) {
    rmSync(nextDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
    console.log("Cleaned .next cache");
  }
} else {
  console.log("No .next cache to clean");
}
