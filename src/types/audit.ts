export interface AuditEntry {
  id: string;
  createdAt: string;
  actorId: string;
  action: string;
  entity: string;
  detail: string;
}
