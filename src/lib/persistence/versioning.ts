import type { DecisionProject } from "@/types/project";
import type { VersionEntry } from "@/types/version";

export function createVersionEntry(
  project: DecisionProject,
  authorId: string,
  label: string,
  summary: string
): VersionEntry {
  return {
    id: `version-${crypto.randomUUID()}`,
    label,
    createdAt: new Date().toISOString(),
    authorId,
    summary,
    snapshot: JSON.stringify(project)
  };
}
