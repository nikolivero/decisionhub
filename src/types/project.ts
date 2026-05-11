import type { Alternative } from "@/types/alternative";
import type { AuditEntry } from "@/types/audit";
import type { CriterionNode } from "@/types/criterion";
import type { ProjectEvaluations } from "@/types/evaluation";
import type { RatingScale } from "@/types/rating";
import type { UserProfile } from "@/types/user";
import type { VersionEntry } from "@/types/version";
import type { ProjectComment } from "@/types/comment";
import type { UserRole } from "@/types/user";

export interface DecisionProject {
  id: string;
  name: string;
  description: string;
  objective: string;
  status: "draft" | "in_review" | "approved";
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  team: UserProfile[];
  alternatives: Alternative[];
  criteria: CriterionNode[];
  evaluations: ProjectEvaluations;
  ratingScales: Record<string, RatingScale>;
  comments: ProjectComment[];
  versions: VersionEntry[];
  auditLog: AuditEntry[];
  methodologyNotes: string[];
}

export interface AppSnapshot {
  projects: DecisionProject[];
  currentUser: UserProfile;
  activeProjectId: string | null;
  lastSavedAt: string | null;
}

export interface ProjectInviteInput {
  name?: string;
  email: string;
  role: UserRole;
}

export interface ProjectSetupInput {
  name: string;
  description: string;
  objective: string;
  team: UserProfile[];
}
