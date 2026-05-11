import { calculateWeights } from "@/lib/ahp/weights";
import { ensureMatrixSize } from "@/lib/ahp/pairwise";
import type { Alternative } from "@/types/alternative";
import type { CriterionNode, WeightedCriterion } from "@/types/criterion";
import type { DecisionProject } from "@/types/project";
import type { RatingScale } from "@/types/rating";

export interface AlternativeScore {
  alternativeId: string;
  alternativeName: string;
  total: number;
  weightedBreakdown: Record<string, number>;
}

export interface AggregatedProjectResult {
  criteria: WeightedCriterion[];
  alternativeScores: AlternativeScore[];
}

function flattenCriteria(
  nodes: CriterionNode[],
  matrices: Record<string, number[][]>,
  parentId: string | null,
  parentWeight: number,
  depth: number,
  path: string[]
): WeightedCriterion[] {
  if (nodes.length === 0) {
    return [];
  }

  const matrix = ensureMatrixSize(matrices[parentId ?? "root"], nodes.length);
  const weights = calculateWeights(matrix);

  return nodes.flatMap((node, index) => {
    const localWeight = weights[index] ?? 0;
    const globalWeight = parentWeight * localWeight;
    const currentPath = [...path, node.name];

    if (node.children.length > 0) {
      return flattenCriteria(
        node.children,
        matrices,
        node.id,
        globalWeight,
        depth + 1,
        currentPath
      );
    }

    return [
      {
        id: node.id,
        name: node.name,
        parentId: node.parentId,
        localWeight,
        globalWeight,
        depth,
        path: currentPath,
        evaluationMethod: node.evaluationMethod,
        direction: node.direction,
        uncertainty: node.uncertainty ?? 0.08
      }
    ];
  });
}

function normalizeDirectValues(
  criterionId: string,
  alternatives: Alternative[],
  direct: Record<string, Record<string, number>>,
  direction: "maximize" | "minimize" = "maximize"
) {
  const entries = alternatives.map((alternative) => direct[criterionId]?.[alternative.id] ?? 0);
  const min = Math.min(...entries);
  const max = Math.max(...entries);

  return Object.fromEntries(
    alternatives.map((alternative) => {
      const raw = direct[criterionId]?.[alternative.id] ?? 0;

      if (max === min) {
        return [alternative.id, 1 / alternatives.length];
      }

      const normalized =
        direction === "maximize" ? (raw - min) / (max - min) : (max - raw) / (max - min);
      return [alternative.id, normalized];
    })
  );
}

function normalizeRatingValues(
  criterionId: string,
  alternatives: Alternative[],
  ratingValues: Record<string, Record<string, string>>,
  scale: RatingScale | undefined
) {
  const optionMap = new Map(scale?.options.map((option) => [option.id, option.value]) ?? []);
  const raw = alternatives.map((alternative) => optionMap.get(ratingValues[criterionId]?.[alternative.id] ?? "") ?? 0);
  const max = Math.max(...raw, 1);

  return Object.fromEntries(
    alternatives.map((alternative) => {
      const optionId = ratingValues[criterionId]?.[alternative.id] ?? "";
      return [alternative.id, (optionMap.get(optionId) ?? 0) / max];
    })
  );
}

function normalizePairwiseAlternativeValues(
  criterionId: string,
  alternatives: Alternative[],
  matrices: Record<string, number[][]>
) {
  const matrix = ensureMatrixSize(matrices[criterionId], alternatives.length);
  const weights = calculateWeights(matrix);
  return Object.fromEntries(alternatives.map((alternative, index) => [alternative.id, weights[index] ?? 0]));
}

export function calculateProjectResults(project: DecisionProject): AggregatedProjectResult {
  const weightedCriteria = flattenCriteria(project.criteria, project.evaluations.criteriaPairwise, null, 1, 0, []);

  const scores = project.alternatives.map((alternative) => ({
    alternativeId: alternative.id,
    alternativeName: alternative.name,
    total: 0,
    weightedBreakdown: {} as Record<string, number>
  }));

  weightedCriteria.forEach((criterion) => {
    let normalized: Record<string, number>;

    if (criterion.evaluationMethod === "pairwise") {
      normalized = normalizePairwiseAlternativeValues(
        criterion.id,
        project.alternatives,
        project.evaluations.alternativePairwise
      );
    } else if (criterion.evaluationMethod === "rating") {
      normalized = normalizeRatingValues(
        criterion.id,
        project.alternatives,
        project.evaluations.rating,
        project.ratingScales[criterion.id]
      );
    } else {
      normalized = normalizeDirectValues(
        criterion.id,
        project.alternatives,
        project.evaluations.direct,
        criterion.direction
      );
    }

    scores.forEach((score) => {
      const value = normalized[score.alternativeId] ?? 0;
      const weighted = value * criterion.globalWeight;
      score.weightedBreakdown[criterion.id] = weighted;
      score.total += weighted;
    });
  });

  scores.sort((a, b) => b.total - a.total);

  return {
    criteria: weightedCriteria,
    alternativeScores: scores
  };
}
