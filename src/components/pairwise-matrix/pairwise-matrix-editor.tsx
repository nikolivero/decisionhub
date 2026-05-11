"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { calculateConsistency } from "@/lib/ahp/consistency";
import { ensureMatrixSize, setPairwiseValue } from "@/lib/ahp/pairwise";
import { calculateWeights } from "@/lib/ahp/weights";
import { formatPercent } from "@/lib/utils/format";

function formatPairwiseLabel(value: number) {
  if (Math.abs(value - 1) < 0.001) {
    return "1.0";
  }

  if (value >= 1) {
    return value.toFixed(1);
  }

  return `1/${(1 / value).toFixed(1)}`;
}

function getEditorState(value: number) {
  if (value >= 1) {
    return {
      direction: "row" as const,
      magnitude: value
    };
  }

  return {
    direction: "column" as const,
    magnitude: 1 / value
  };
}

function strengthCopy(magnitude: number) {
  if (magnitude < 1.5) return "equivalente";
  if (magnitude < 3) return "ligera";
  if (magnitude < 5) return "moderada";
  if (magnitude < 7) return "fuerte";
  if (magnitude < 8.5) return "muy fuerte";
  return "extrema";
}

export function PairwiseMatrixEditor({
  labels,
  itemKeys,
  matrix,
  onChange
}: {
  labels: string[];
  itemKeys?: string[];
  matrix?: number[][];
  onChange: (next: number[][]) => void;
}) {
  const [activeCell, setActiveCell] = useState<{ rowIndex: number; colIndex: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  const resolvedKeys = itemKeys && itemKeys.length === labels.length
    ? itemKeys
    : labels.map((_, index) => `item-${index}`);
  const resolvedMatrix = ensureMatrixSize(matrix, labels.length);
  const weights = calculateWeights(resolvedMatrix);
  const consistency = calculateConsistency(resolvedMatrix);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!activeCell) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveCell(null);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [activeCell]);

  const activeValue =
    activeCell === null ? 1 : (resolvedMatrix[activeCell.rowIndex]?.[activeCell.colIndex] ?? 1);
  const activeEditor = getEditorState(activeValue);
  const activeRowLabel = activeCell ? labels[activeCell.rowIndex] : "";
  const activeColumnLabel = activeCell ? labels[activeCell.colIndex] : "";

  return (
    <>
      <div className="themed-card overflow-x-auto rounded-[24px]">
        <table className="themed-table min-w-full text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left font-medium">Comparación</th>
              {labels.map((label, index) => (
                <th key={resolvedKeys[index]} className="px-4 py-3 text-left font-medium">
                  {label}
                </th>
              ))}
              <th className="px-4 py-3 text-left font-medium">Peso</th>
            </tr>
          </thead>
          <tbody>
            {labels.map((label, rowIndex) => (
              <tr key={resolvedKeys[rowIndex]} className="last:border-none">
                <td className="px-4 py-3 font-medium" style={{ color: "var(--app-card-foreground)" }}>
                  {label}
                </td>
                {labels.map((columnLabel, colIndex) => {
                  const value = resolvedMatrix[rowIndex]?.[colIndex] ?? 1;

                  return (
                    <td key={`${resolvedKeys[rowIndex]}-${resolvedKeys[colIndex]}`} className="px-4 py-3">
                      {rowIndex === colIndex ? (
                        <span
                          className="inline-flex h-10 w-20 items-center justify-center rounded-2xl"
                          style={{
                            backgroundColor: "var(--app-muted)",
                            color: "var(--app-muted-foreground)"
                          }}
                        >
                          1
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="inline-flex h-10 min-w-24 items-center justify-center rounded-2xl border px-3 text-sm transition"
                          style={{
                            borderColor: "color-mix(in srgb, var(--app-border) 92%, transparent)",
                            backgroundColor: "color-mix(in srgb, var(--app-card) 96%, transparent)",
                            color: "var(--app-card-foreground)"
                          }}
                          onClick={() => setActiveCell({ rowIndex, colIndex })}
                        >
                          {formatPairwiseLabel(value)}
                        </button>
                      )}
                    </td>
                  );
                })}
                <td className="px-4 py-3 font-medium" style={{ color: "var(--app-success)" }}>
                  {formatPercent(weights[rowIndex] ?? 0, 1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div
          className="flex items-center justify-between border-t px-4 py-3 text-xs uppercase tracking-[0.18em]"
          style={{
            borderColor: "color-mix(in srgb, var(--app-border) 86%, transparent)",
            backgroundColor: "var(--app-muted)",
            color: "var(--app-muted-foreground)"
          }}
        >
          <span>CR {consistency.consistencyRatio.toFixed(3)}</span>
          <span>{consistency.consistencyRatio <= 0.1 ? "Consistencia aceptable" : "Revisar juicios"}</span>
        </div>
      </div>
      {mounted && activeCell
        ? createPortal(
            <div className="themed-overlay fixed inset-0 z-[120] flex items-center justify-center px-4 py-6">
              <button
                type="button"
                className="absolute inset-0 cursor-default"
                aria-label="Cerrar editor de juicio"
                onClick={() => setActiveCell(null)}
              />
              <div className="themed-modal relative z-[121] w-full max-w-md p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                      Juicio AHP
                    </p>
                    <p className="mt-2 text-base leading-7" style={{ color: "var(--app-card-foreground)" }}>
                      <span className="font-medium">
                        {activeEditor.direction === "row" ? activeRowLabel : activeColumnLabel}
                      </span>{" "}
                      domina a{" "}
                      <span className="font-medium">
                        {activeEditor.direction === "row" ? activeColumnLabel : activeRowLabel}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    className="rounded-full px-3 py-1.5 text-xs"
                    style={{ backgroundColor: "var(--app-muted)", color: "var(--app-muted-foreground)" }}
                    onClick={() => setActiveCell(null)}
                  >
                    Cerrar
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className={`rounded-2xl px-3 py-3 text-sm transition ${
                      activeEditor.direction === "row"
                        ? ""
                        : ""
                    }`}
                    style={
                      activeEditor.direction === "row"
                        ? { backgroundColor: "var(--app-primary)", color: "var(--app-primary-foreground)" }
                        : { backgroundColor: "var(--app-muted)", color: "var(--app-muted-foreground)" }
                    }
                    onClick={() =>
                      onChange(
                        setPairwiseValue(
                          resolvedMatrix,
                          activeCell.rowIndex,
                          activeCell.colIndex,
                          activeEditor.magnitude
                        )
                      )
                    }
                  >
                    Favorece {activeRowLabel}
                  </button>
                  <button
                    type="button"
                    className={`rounded-2xl px-3 py-3 text-sm transition ${
                      activeEditor.direction === "column"
                        ? ""
                        : ""
                    }`}
                    style={
                      activeEditor.direction === "column"
                        ? { backgroundColor: "var(--app-primary)", color: "var(--app-primary-foreground)" }
                        : { backgroundColor: "var(--app-muted)", color: "var(--app-muted-foreground)" }
                    }
                    onClick={() =>
                      onChange(
                        setPairwiseValue(
                          resolvedMatrix,
                          activeCell.rowIndex,
                          activeCell.colIndex,
                          1 / activeEditor.magnitude
                        )
                      )
                    }
                  >
                    Favorece {activeColumnLabel}
                  </button>
                </div>

                <div className="mt-5">
                  <div
                    className="flex items-center justify-between text-xs uppercase tracking-[0.18em]"
                    style={{ color: "var(--app-muted-foreground)" }}
                  >
                    <span>Intensidad</span>
                    <span>{activeEditor.magnitude.toFixed(1)}</span>
                  </div>
                  <input
                    className="themed-range mt-3 w-full"
                    type="range"
                    min="1"
                    max="9"
                    step="0.1"
                    value={activeEditor.magnitude}
                    onChange={(event) => {
                      const nextMagnitude = Number(event.target.value);
                      const nextValue = activeEditor.direction === "row" ? nextMagnitude : 1 / nextMagnitude;
                      onChange(
                        setPairwiseValue(resolvedMatrix, activeCell.rowIndex, activeCell.colIndex, nextValue)
                      );
                    }}
                  />
                  <div
                    className="mt-2 flex justify-between text-[10px] tracking-[0.18em]"
                    style={{ color: "color-mix(in srgb, var(--app-muted-foreground) 75%, transparent)" }}
                  >
                    <span>1</span>
                    <span>3</span>
                    <span>5</span>
                    <span>7</span>
                    <span>9</span>
                  </div>
                  <div
                    className="mt-3 rounded-2xl px-3 py-3 text-sm"
                    style={{ backgroundColor: "var(--app-muted)", color: "var(--app-muted-foreground)" }}
                  >
                    Preferencia {strengthCopy(activeEditor.magnitude)} · valor actual{" "}
                    {formatPairwiseLabel(activeValue)}
                  </div>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
