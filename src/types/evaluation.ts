export interface ProjectEvaluations {
  criteriaPairwise: Record<string, number[][]>;
  alternativePairwise: Record<string, number[][]>;
  direct: Record<string, Record<string, number>>;
  rating: Record<string, Record<string, string>>;
}
