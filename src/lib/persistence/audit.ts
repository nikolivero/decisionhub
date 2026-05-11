import type { AuditEntry } from "@/types/audit";

export function createAuditEntry(actorId: string, action: string, entity: string, detail: string): AuditEntry {
  return {
    id: `audit-${crypto.randomUUID()}`,
    createdAt: new Date().toISOString(),
    actorId,
    action,
    entity,
    detail
  };
}
