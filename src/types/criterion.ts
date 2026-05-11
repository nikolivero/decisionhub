export type EvaluationMethod = "pairwise" | "rating" | "direct";
export type CriterionDirection = "maximize" | "minimize";

export interface CriterionNode {
  id: string;
  name: string;
  description?: string;
  parentId: string | null;
  children: CriterionNode[];
  evaluationMethod?: EvaluationMethod;
  direction?: CriterionDirection;
  uncertainty?: number;
}

export interface WeightedCriterion {
  id: string;
  name: string;
  parentId: string | null;
  localWeight: number;
  globalWeight: number;
  depth: number;
  path: string[];
  evaluationMethod?: EvaluationMethod;
  direction?: CriterionDirection;
  uncertainty: number;
}
