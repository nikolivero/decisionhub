import type { DecisionProject } from "@/types/project";

export function exportProjectJson(project: DecisionProject) {
  return JSON.stringify(project, null, 2);
}
