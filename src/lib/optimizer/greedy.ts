import type { Alternative } from "@/types/alternative";
import type { AlternativeScore } from "@/lib/ahp/aggregation";
import type { PortfolioConstraints, PortfolioResult } from "@/types/optimizer";

export function greedyPortfolio(
  alternatives: Alternative[],
  scores: AlternativeScore[],
  constraints: PortfolioConstraints
): PortfolioResult {
  const scoreMap = new Map(scores.map((score) => [score.alternativeId, score.total]));
  const ranked = [...alternatives].sort((left, right) => {
    const leftValue = (scoreMap.get(left.id) ?? 0) / Math.max(left.cost, 1);
    const rightValue = (scoreMap.get(right.id) ?? 0) / Math.max(right.cost, 1);
    return rightValue - leftValue;
  });

  const selected = new Set<string>(constraints.mandatoryIds);
  let totalCost = alternatives
    .filter((alternative) => selected.has(alternative.id))
    .reduce((acc, alternative) => acc + alternative.cost, 0);

  ranked.forEach((alternative) => {
    if (selected.has(alternative.id) || constraints.excludedIds.includes(alternative.id)) {
      return;
    }

    if (totalCost + alternative.cost <= constraints.budget) {
      selected.add(alternative.id);
      totalCost += alternative.cost;
    }
  });

  const totalScore = [...selected].reduce((acc, id) => acc + (scoreMap.get(id) ?? 0), 0);

  return {
    alternativeIds: [...selected],
    totalCost,
    totalScore,
    budgetUse: totalCost / Math.max(constraints.budget, 1)
  };
}
