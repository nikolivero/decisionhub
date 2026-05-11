import { calculateWeights } from "@/lib/ahp/weights";
import type { ConsistencyResult } from "@/types/ahp";

const RI: Record<number, number> = {
  1: 0,
  2: 0,
  3: 0.58,
  4: 0.9,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49
};

export function calculateConsistency(matrix: number[][]): ConsistencyResult {
  const weights = calculateWeights(matrix);
  const weightedSums = matrix.map((row) =>
    row.reduce((acc, value, index) => acc + value * weights[index], 0)
  );
  const lambdaMax =
    weights.reduce((acc, weight, index) => acc + weightedSums[index] / weight, 0) / weights.length;
  const consistencyIndex = (lambdaMax - weights.length) / Math.max(weights.length - 1, 1);
  const randomIndex = RI[weights.length] ?? 1.49;
  const consistencyRatio = randomIndex === 0 ? 0 : consistencyIndex / randomIndex;

  return {
    lambdaMax,
    consistencyIndex,
    consistencyRatio
  };
}
