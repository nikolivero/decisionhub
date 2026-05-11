import type { Alternative } from "@/types/alternative";
import type { PortfolioConstraints } from "@/types/optimizer";

export function respectsConstraints(
  alternatives: Alternative[],
  constraints: PortfolioConstraints,
  selectedIds: string[]
) {
  const totalCost = alternatives
    .filter((alternative) => selectedIds.includes(alternative.id))
    .reduce((acc, alternative) => acc + alternative.cost, 0);

  const hasMandatory = constraints.mandatoryIds.every((id) => selectedIds.includes(id));
  const hasExcluded = constraints.excludedIds.some((id) => selectedIds.includes(id));

  return totalCost <= constraints.budget && hasMandatory && !hasExcluded;
}
