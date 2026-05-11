import { greedyPortfolio } from "@/lib/optimizer/greedy";
import { respectsConstraints } from "@/lib/optimizer/constraints";
import type { Alternative } from "@/types/alternative";
import type { AlternativeScore } from "@/lib/ahp/aggregation";
import type { PortfolioConstraints, PortfolioResult } from "@/types/optimizer";

export function optimizePortfolio(
  alternatives: Alternative[],
  scores: AlternativeScore[],
  constraints: PortfolioConstraints
): PortfolioResult {
  const fallback = greedyPortfolio(alternatives, scores, constraints);

  if (alternatives.length > 15) {
    return fallback;
  }

  const scoreMap = new Map(scores.map((score) => [score.alternativeId, score.total]));
  let best = fallback;
  const ids = alternatives.map((alternative) => alternative.id);

  for (let mask = 0; mask < 2 ** ids.length; mask += 1) {
    const selectedIds = ids.filter((_, index) => (mask & (1 << index)) !== 0);

    if (!respectsConstraints(alternatives, constraints, selectedIds)) {
      continue;
    }

    const totalCost = alternatives
      .filter((alternative) => selectedIds.includes(alternative.id))
      .reduce((acc, alternative) => acc + alternative.cost, 0);
    const totalScore = selectedIds.reduce((acc, id) => acc + (scoreMap.get(id) ?? 0), 0);

    if (totalScore > best.totalScore) {
      best = {
        alternativeIds: selectedIds,
        totalCost,
        totalScore,
        budgetUse: totalCost / Math.max(constraints.budget, 1)
      };
    }
  }

  return best;
}
