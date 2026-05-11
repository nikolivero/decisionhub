export interface MonteCarloRun {
  alternativeId: string;
  score: number;
}

export interface MonteCarloSummary {
  alternativeId: string;
  mean: number;
  min: number;
  max: number;
  p10: number;
  p50: number;
  p90: number;
  winRate: number;
}
