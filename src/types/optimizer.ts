export interface PortfolioConstraints {
  budget: number;
  mandatoryIds: string[];
  excludedIds: string[];
}

export interface PortfolioResult {
  alternativeIds: string[];
  totalCost: number;
  totalScore: number;
  budgetUse: number;
}
