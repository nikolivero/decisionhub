"use client";

import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";
import { RankingChart } from "@/components/charts/ranking-chart";
import type { AggregatedProjectResult } from "@/lib/ahp/aggregation";
import { formatPercent } from "@/lib/utils/format";
import type { DecisionProject } from "@/types/project";

export function ResultsPanel({
  project,
  results,
  compact = false
}: {
  project: DecisionProject;
  results: AggregatedProjectResult;
  compact?: boolean;
}) {
  return (
    <Panel className="p-6">
      <SectionTitle
        eyebrow="Resultados"
        title="Ranking agregado de alternativas"
        description="La síntesis combina pesos globales de criterios hoja y valoraciones normalizadas por método."
      />
      <div className={`mt-6 grid gap-4 ${compact ? "xl:grid-cols-[minmax(0,1fr)_360px]" : "xl:grid-cols-[minmax(0,1fr)_420px]"}`}>
        <div className="themed-card overflow-hidden rounded-[28px] px-4 py-5">
          <RankingChart scores={results.alternativeScores} />
        </div>
        <div className="space-y-3">
          {results.alternativeScores.map((score, index) => (
            <article
              key={score.alternativeId}
              className="rounded-[24px] px-5 py-4"
              style={
                index === 0
                  ? { backgroundColor: "var(--app-primary)", color: "var(--app-primary-foreground)" }
                  : { backgroundColor: "var(--app-muted)", color: "var(--app-card-foreground)" }
              }
            >
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className="text-[11px] uppercase tracking-[0.24em]"
                    style={{
                      color:
                        index === 0
                          ? "color-mix(in srgb, var(--app-primary-foreground) 62%, transparent)"
                          : "var(--app-muted-foreground)"
                    }}
                  >
                    Posición {index + 1}
                  </p>
                  <h3 className="mt-1 text-xl">{score.alternativeName}</h3>
                </div>
                <p className="text-2xl">{formatPercent(score.total, 1)}</p>
              </div>
              {!compact ? (
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs leading-6">
                  {results.criteria.map((criterion) => (
                    <div
                      key={`${score.alternativeId}-${criterion.id}`}
                      style={{
                        color:
                          index === 0
                            ? "color-mix(in srgb, var(--app-primary-foreground) 78%, transparent)"
                            : "var(--app-muted-foreground)"
                      }}
                    >
                      {criterion.name}: {formatPercent(score.weightedBreakdown[criterion.id] ?? 0, 1)}
                    </div>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
      {!compact ? (
        <div className="themed-muted-surface mt-6 rounded-[28px] p-5">
          <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
            Pesos globales de criterios hoja
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {results.criteria.map((criterion) => (
              <div key={criterion.id} className="themed-card rounded-[22px] px-4 py-4">
                <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                  {criterion.path.join(" / ")}
                </p>
                <p className="mt-2 text-2xl" style={{ color: "var(--app-success)" }}>
                  {formatPercent(criterion.globalWeight, 1)}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Panel>
  );
}
