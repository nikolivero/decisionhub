import type { AlternativeScore } from "@/lib/ahp/aggregation";

export function exportRankingCsv(scores: AlternativeScore[]) {
  const rows = ["ranking,alternative,score"];
  scores.forEach((score, index) => {
    rows.push(`${index + 1},${score.alternativeName},${score.total.toFixed(4)}`);
  });
  return rows.join("\n");
}
