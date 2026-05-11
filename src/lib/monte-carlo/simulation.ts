import { calculateProjectResults } from "@/lib/ahp/aggregation";
import { jitter } from "@/lib/monte-carlo/distributions";
import { average, percentile } from "@/lib/monte-carlo/statistics";
import type { DecisionProject } from "@/types/project";
import type { MonteCarloSummary } from "@/types/monte-carlo";

function cloneProject(project: DecisionProject): DecisionProject {
  return JSON.parse(JSON.stringify(project)) as DecisionProject;
}

export function runMonteCarlo(project: DecisionProject, iterations = 300): MonteCarloSummary[] {
  const scoreMap = new Map<string, number[]>();
  const winMap = new Map<string, number>();

  project.alternatives.forEach((alternative) => {
    scoreMap.set(alternative.id, []);
    winMap.set(alternative.id, 0);
  });

  for (let index = 0; index < iterations; index += 1) {
    const scenario = cloneProject(project);

    Object.entries(scenario.evaluations.direct).forEach(([criterionId, values]) => {
      Object.entries(values).forEach(([alternativeId, value]) => {
        const uncertainty =
          calculateProjectResults(project).criteria.find((criterion) => criterion.id === criterionId)
            ?.uncertainty ?? 0.08;
        scenario.evaluations.direct[criterionId][alternativeId] = Math.max(0, value * jitter(1, uncertainty));
      });
    });

    const result = calculateProjectResults(scenario);

    result.alternativeScores.forEach((score, rankingIndex) => {
      scoreMap.get(score.alternativeId)?.push(score.total);
      if (rankingIndex === 0) {
        winMap.set(score.alternativeId, (winMap.get(score.alternativeId) ?? 0) + 1);
      }
    });
  }

  return project.alternatives.map((alternative) => {
    const values = scoreMap.get(alternative.id) ?? [];
    return {
      alternativeId: alternative.id,
      mean: average(values),
      min: Math.min(...values),
      max: Math.max(...values),
      p10: percentile(values, 0.1),
      p50: percentile(values, 0.5),
      p90: percentile(values, 0.9),
      winRate: (winMap.get(alternative.id) ?? 0) / Math.max(iterations, 1)
    };
  });
}
