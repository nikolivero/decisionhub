"use client";

import { create } from "zustand";
import { buildEmptyProject, defaultSnapshot } from "@/data/sample-project";
import { ensureMatrixSize, removeMatrixIndex } from "@/lib/ahp/pairwise";
import { createAuditEntry } from "@/lib/persistence/audit";
import { createVersionEntry } from "@/lib/persistence/versioning";
import type { Alternative } from "@/types/alternative";
import type { CriterionNode } from "@/types/criterion";
import type { DecisionProject, AppSnapshot, ProjectSetupInput } from "@/types/project";
import type { ProjectComment } from "@/types/comment";
import type { RatingOption, RatingScale, RatingScaleType } from "@/types/rating";

interface AppStoreState extends AppSnapshot {
  hydrated: boolean;
  saveState: "idle" | "saving" | "saved" | "error";
  initialize: (snapshot?: AppSnapshot) => void;
  setSaveState: (state: AppStoreState["saveState"], lastSavedAt?: string | null) => void;
  setActiveProjectId: (projectId: string) => void;
  createProject: (input?: Partial<ProjectSetupInput>) => string;
  updateProjectMeta: (projectId: string, patch: Partial<DecisionProject>) => void;
  addAlternative: (projectId: string) => void;
  updateAlternative: (projectId: string, alternativeId: string, patch: Partial<Alternative>) => void;
  removeAlternative: (projectId: string, alternativeId: string) => void;
  addCriterion: (projectId: string, parentId: string | null) => void;
  updateCriterion: (projectId: string, criterionId: string, patch: Partial<CriterionNode>) => void;
  removeCriterion: (projectId: string, criterionId: string) => void;
  setCriteriaMatrix: (projectId: string, groupId: string, matrix: number[][]) => void;
  setAlternativeMatrix: (projectId: string, criterionId: string, matrix: number[][]) => void;
  setDirectEvaluation: (projectId: string, criterionId: string, alternativeId: string, value: number) => void;
  setRatingEvaluation: (projectId: string, criterionId: string, alternativeId: string, optionId: string) => void;
  updateRatingScaleOption: (
    projectId: string,
    criterionId: string,
    optionId: string,
    patch: Partial<RatingOption>
  ) => void;
  setRatingScaleOptions: (projectId: string, criterionId: string, options: RatingOption[]) => void;
  setRatingScaleLevelCount: (projectId: string, criterionId: string, count: number) => void;
  setRatingScaleType: (projectId: string, criterionId: string, scaleType: RatingScaleType) => void;
  addComment: (projectId: string, section: string, message: string) => void;
  addMethodologyNote: (projectId: string, note: string) => void;
  createVersion: (projectId: string, label: string, summary: string) => void;
  restoreVersion: (projectId: string, versionId: string) => void;
}

function stampProject(project: DecisionProject) {
  return {
    ...project,
    updatedAt: new Date().toISOString()
  };
}

function mapCriteria(
  criteria: CriterionNode[],
  criterionId: string,
  updater: (criterion: CriterionNode) => CriterionNode | null
): CriterionNode[] {
  return criteria.flatMap((criterion) => {
    if (criterion.id === criterionId) {
      const updated = updater(criterion);
      return updated ? [updated] : [];
    }

    return [
      {
        ...criterion,
        children: mapCriteria(criterion.children, criterionId, updater)
      }
    ];
  });
}

function appendCriterion(criteria: CriterionNode[], parentId: string | null, nextNode: CriterionNode): CriterionNode[] {
  if (parentId === null) {
    return [...criteria, nextNode];
  }

  return criteria.map((criterion) => {
    if (criterion.id === parentId) {
      return {
        ...criterion,
        children: [...criterion.children, nextNode]
      };
    }

    return {
      ...criterion,
      children: appendCriterion(criterion.children, parentId, nextNode)
    };
  });
}

function removeNestedMatrices(
  criteriaPairwise: Record<string, number[][]>,
  alternativePairwise: Record<string, number[][]>,
  criterionId: string
) {
  const nextCriteriaPairwise = { ...criteriaPairwise };
  const nextAlternativePairwise = { ...alternativePairwise };
  delete nextCriteriaPairwise[criterionId];
  delete nextAlternativePairwise[criterionId];
  return {
    nextCriteriaPairwise,
    nextAlternativePairwise
  };
}

function countSiblings(criteria: CriterionNode[], parentId: string | null) {
  if (parentId === null) {
    return criteria.length;
  }

  const parent = findCriterion(criteria, parentId);
  return parent?.children.length ?? 0;
}

function resizeAlternativeMatrices(project: DecisionProject, size: number) {
  return Object.fromEntries(
    Object.entries(project.evaluations.alternativePairwise).map(([criterionId, matrix]) => [
      criterionId,
      ensureMatrixSize(matrix, size)
    ])
  );
}

function removeAlternativeIndexFromMatrices(project: DecisionProject, index: number) {
  return Object.fromEntries(
    Object.entries(project.evaluations.alternativePairwise).map(([criterionId, matrix]) => [
      criterionId,
      removeMatrixIndex(matrix, index)
    ])
  );
}

function buildDefaultRatingScale(criterionId: string): RatingScale {
  return {
    criterionId,
    name: "Escala ordinal",
    scaleType: "custom",
    options: [
      { id: "low", label: "Baja", value: 25 },
      { id: "medium", label: "Media", value: 50 },
      { id: "high", label: "Alta", value: 75 },
      { id: "very-high", label: "Muy alta", value: 100 }
    ]
  };
}

function buildTemplateRatingScale(criterionId: string, scaleType: RatingScaleType): RatingScale {
  if (scaleType === "binary") {
    return {
      criterionId,
      name: "Escala binaria",
      scaleType,
      options: [
        { id: "no", label: "No", value: 0 },
        { id: "yes", label: "Sí", value: 100 }
      ]
    };
  }

  if (scaleType === "ternary_status") {
    return {
      criterionId,
      name: "Estado de avance",
      scaleType,
      options: [
        { id: "no", label: "No", value: 0 },
        { id: "in-progress", label: "En elaboración", value: 50 },
        { id: "yes", label: "Sí", value: 100 }
      ]
    };
  }

  return buildDefaultRatingScale(criterionId);
}

function ratingLabelsByCount(count: number) {
  const presets: Record<number, string[]> = {
    2: ["Bajo", "Alto"],
    3: ["Bajo", "Medio", "Alto"],
    4: ["Muy bajo", "Bajo", "Alto", "Muy alto"],
    5: ["Muy bajo", "Bajo", "Medio", "Alto", "Muy alto"],
    6: ["Muy bajo", "Bajo", "Medio bajo", "Medio alto", "Alto", "Muy alto"],
    7: ["Muy bajo", "Bajo", "Medio bajo", "Medio", "Medio alto", "Alto", "Muy alto"]
  };

  return presets[count] ?? Array.from({ length: count }, (_, index) => `Nivel ${index + 1}`);
}

function evenRatingValues(count: number) {
  return Array.from({ length: count }, (_, index) => Math.round(((index + 1) * 100) / count));
}

function buildRatingOptionsFromCount(existing: RatingOption[], count: number) {
  const labels = ratingLabelsByCount(count);
  const values = evenRatingValues(count);

  return Array.from({ length: count }, (_, index) => ({
    id: existing[index]?.id ?? `level-${index + 1}`,
    label: existing[index]?.label ?? labels[index],
    value: values[index]
  }));
}

function mutateProject(
  projects: DecisionProject[],
  projectId: string,
  actorId: string,
  action: string,
  entity: string,
  detail: string,
  updater: (project: DecisionProject) => DecisionProject
) {
  return projects.map((project) => {
    if (project.id !== projectId) {
      return project;
    }

    const updated = stampProject(updater(project));
    return {
      ...updated,
      auditLog: [createAuditEntry(actorId, action, entity, detail), ...updated.auditLog]
    };
  });
}

export const useProjectStore = create<AppStoreState>((set, get) => ({
  ...defaultSnapshot,
  hydrated: false,
  saveState: "idle",
  initialize(snapshot) {
    set({
      ...(snapshot ?? defaultSnapshot),
      hydrated: true,
      saveState: "idle"
    });
  },
  setSaveState(state, lastSavedAt) {
    set((current) => ({
      saveState: state,
      lastSavedAt: lastSavedAt ?? current.lastSavedAt
    }));
  },
  setActiveProjectId(projectId) {
    set({ activeProjectId: projectId });
  },
  createProject(input) {
    const currentUser = get().currentUser;
    const project = buildEmptyProject(currentUser, input);
    set((state) => ({
      projects: [project, ...state.projects],
      activeProjectId: project.id
    }));
    return project.id;
  },
  updateProjectMeta(projectId, patch) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "project",
        "Metadatos del proyecto actualizados.",
        (project) => ({ ...project, ...patch })
      )
    }));
  },
  addAlternative(projectId) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "create",
        "alternative",
        "Nueva alternativa agregada al proyecto.",
        (project) => ({
          ...project,
          alternatives: [
            ...project.alternatives,
            {
              id: `alt-${crypto.randomUUID()}`,
              name: `Alternativa ${String.fromCharCode(65 + project.alternatives.length)}`,
              description: "Nueva alternativa por evaluar.",
              owner: state.currentUser.name,
              cost: 100000,
              risk: "medium",
              tags: ["nuevo"]
            }
          ],
          evaluations: {
            ...project.evaluations,
            alternativePairwise: resizeAlternativeMatrices(project, project.alternatives.length + 1)
          }
        })
      )
    }));
  },
  updateAlternative(projectId, alternativeId, patch) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "alternative",
        "Alternativa actualizada.",
        (project) => ({
          ...project,
          alternatives: project.alternatives.map((alternative) =>
            alternative.id === alternativeId ? { ...alternative, ...patch } : alternative
          )
        })
      )
    }));
  },
  removeAlternative(projectId, alternativeId) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "delete",
        "alternative",
        "Alternativa eliminada.",
        (project) => {
          const removedIndex = project.alternatives.findIndex((alternative) => alternative.id === alternativeId);
          return {
            ...project,
            alternatives: project.alternatives.filter((alternative) => alternative.id !== alternativeId),
            evaluations: {
              ...project.evaluations,
              alternativePairwise:
                removedIndex >= 0
                  ? removeAlternativeIndexFromMatrices(project, removedIndex)
                  : resizeAlternativeMatrices(project, project.alternatives.length)
            }
          };
        }
      )
    }));
  },
  addCriterion(projectId, parentId) {
    set((state) => {
      const nextCriterion: CriterionNode = {
        id: `crit-${crypto.randomUUID()}`,
        name: parentId ? "Nuevo subcriterio" : "Nuevo criterio",
        parentId,
        evaluationMethod: parentId ? "direct" : undefined,
        direction: "maximize",
        uncertainty: 0.08,
        children: []
      };

      return {
        projects: mutateProject(
          state.projects,
          projectId,
          state.currentUser.id,
          "create",
          "criterion",
          "Se agregó un criterio a la jerarquía.",
          (project) => {
            const criteria = appendCriterion(project.criteria, parentId, nextCriterion);
            const groupId = parentId ?? "root";
            const siblingCount = countSiblings(criteria, parentId);

            return {
              ...project,
              criteria,
              evaluations: {
                ...project.evaluations,
                criteriaPairwise: {
                  ...project.evaluations.criteriaPairwise,
                  [groupId]: ensureMatrixSize(project.evaluations.criteriaPairwise[groupId], siblingCount)
                }
              }
            };
          }
        )
      };
    });
  },
  updateCriterion(projectId, criterionId, patch) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "criterion",
        "Criterio actualizado.",
        (project) => {
          const criteria = mapCriteria(project.criteria, criterionId, (criterion) => ({
            ...criterion,
            ...patch,
            evaluationMethod:
              criterion.children.length > 0 ? undefined : (patch.evaluationMethod ?? criterion.evaluationMethod),
            direction: criterion.children.length > 0 ? undefined : patch.direction ?? criterion.direction
          }));

          const ratingScales =
            patch.evaluationMethod === "rating" && !project.ratingScales[criterionId]
              ? {
                  ...project.ratingScales,
                  [criterionId]: buildDefaultRatingScale(criterionId)
                }
              : project.ratingScales;

          return {
            ...project,
            criteria,
            ratingScales
          };
        }
      )
    }));
  },
  removeCriterion(projectId, criterionId) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "delete",
        "criterion",
        "Criterio eliminado de la jerarquía.",
        (project) => {
          const target = findCriterion(project.criteria, criterionId);
          const parentId = target?.parentId ?? null;
          const siblings = parentId === null ? project.criteria : findCriterion(project.criteria, parentId)?.children ?? [];
          const removedIndex = siblings.findIndex((criterion) => criterion.id === criterionId);
          const criteria = mapCriteria(project.criteria, criterionId, () => null);
          const groupId = parentId ?? "root";
          const siblingCount = countSiblings(criteria, parentId);
          const cleanedMatrices = removeNestedMatrices(
            project.evaluations.criteriaPairwise,
            project.evaluations.alternativePairwise,
            criterionId
          );
          const nextRatingScales = { ...project.ratingScales };
          delete nextRatingScales[criterionId];

          return {
            ...project,
            criteria,
            ratingScales: nextRatingScales,
            evaluations: {
              ...project.evaluations,
              criteriaPairwise: {
                ...cleanedMatrices.nextCriteriaPairwise,
                [groupId]:
                  removedIndex >= 0
                    ? removeMatrixIndex(cleanedMatrices.nextCriteriaPairwise[groupId], removedIndex)
                    : ensureMatrixSize(cleanedMatrices.nextCriteriaPairwise[groupId], siblingCount)
              },
              alternativePairwise: cleanedMatrices.nextAlternativePairwise
            }
          };
        }
      )
    }));
  },
  setCriteriaMatrix(projectId, groupId, matrix) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "ahp",
        `Matriz AHP actualizada para el grupo ${groupId}.`,
        (project) => ({
          ...project,
          evaluations: {
            ...project.evaluations,
            criteriaPairwise: {
              ...project.evaluations.criteriaPairwise,
              [groupId]: matrix
            }
          }
        })
      )
    }));
  },
  setAlternativeMatrix(projectId, criterionId, matrix) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "pairwise-evaluation",
        `Matriz de alternativas actualizada para ${criterionId}.`,
        (project) => ({
          ...project,
          evaluations: {
            ...project.evaluations,
            alternativePairwise: {
              ...project.evaluations.alternativePairwise,
              [criterionId]: matrix
            }
          }
        })
      )
    }));
  },
  setDirectEvaluation(projectId, criterionId, alternativeId, value) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "direct-evaluation",
        `Valor directo actualizado para ${criterionId}.`,
        (project) => ({
          ...project,
          evaluations: {
            ...project.evaluations,
            direct: {
              ...project.evaluations.direct,
              [criterionId]: {
                ...project.evaluations.direct[criterionId],
                [alternativeId]: value
              }
            }
          }
        })
      )
    }));
  },
  setRatingEvaluation(projectId, criterionId, alternativeId, optionId) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "rating-evaluation",
        `Rating actualizado para ${criterionId}.`,
        (project) => ({
          ...project,
          evaluations: {
            ...project.evaluations,
            rating: {
              ...project.evaluations.rating,
              [criterionId]: {
                ...project.evaluations.rating[criterionId],
                [alternativeId]: optionId
              }
            }
          }
        })
      )
    }));
  },
  updateRatingScaleOption(projectId, criterionId, optionId, patch) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "rating-scale",
        `Escala de rating actualizada para ${criterionId}.`,
        (project) => ({
          ...project,
          ratingScales: {
            ...project.ratingScales,
            [criterionId]: {
              ...project.ratingScales[criterionId],
              options: (project.ratingScales[criterionId]?.options ?? []).map((option) =>
                option.id === optionId ? { ...option, ...patch } : option
              )
            }
          }
        })
      )
    }));
  },
  setRatingScaleOptions(projectId, criterionId, options) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "rating-scale",
        `Escala ordinal reconfigurada para ${criterionId}.`,
        (project) => ({
          ...project,
          ratingScales: {
            ...project.ratingScales,
            [criterionId]: {
              ...project.ratingScales[criterionId],
              options
            }
          }
        })
      )
    }));
  },
  setRatingScaleLevelCount(projectId, criterionId, count) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "rating-scale",
        `Cantidad de niveles ajustada a ${count} para ${criterionId}.`,
        (project) => {
          const scale = project.ratingScales[criterionId] ?? buildDefaultRatingScale(criterionId);
          const nextOptions = buildRatingOptionsFromCount(scale.options, count);
          const allowedIds = new Set(nextOptions.map((option) => option.id));
          const fallbackId = nextOptions[nextOptions.length - 1]?.id ?? "";

          return {
            ...project,
            ratingScales: {
              ...project.ratingScales,
              [criterionId]: {
                ...scale,
                scaleType: "custom",
                options: nextOptions
              }
            },
            evaluations: {
              ...project.evaluations,
              rating: {
                ...project.evaluations.rating,
                [criterionId]: Object.fromEntries(
                  Object.entries(project.evaluations.rating[criterionId] ?? {}).map(([alternativeId, optionId]) => [
                    alternativeId,
                    allowedIds.has(optionId) ? optionId : fallbackId
                  ])
                )
              }
            }
          };
        }
      )
    }));
  },
  setRatingScaleType(projectId, criterionId, scaleType) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "rating-scale",
        `Tipo de escala cambiado a ${scaleType} para ${criterionId}.`,
        (project) => {
          const nextScale = buildTemplateRatingScale(criterionId, scaleType);
          const allowedIds = new Set(nextScale.options.map((option) => option.id));
          const fallbackId = nextScale.options[nextScale.options.length - 1]?.id ?? "";

          return {
            ...project,
            ratingScales: {
              ...project.ratingScales,
              [criterionId]: nextScale
            },
            evaluations: {
              ...project.evaluations,
              rating: {
                ...project.evaluations.rating,
                [criterionId]: Object.fromEntries(
                  Object.entries(project.evaluations.rating[criterionId] ?? {}).map(([alternativeId, optionId]) => [
                    alternativeId,
                    allowedIds.has(optionId) ? optionId : fallbackId
                  ])
                )
              }
            }
          };
        }
      )
    }));
  },
  addComment(projectId, section, message) {
    set((state) => {
      const comment: ProjectComment = {
        id: `comment-${crypto.randomUUID()}`,
        authorId: state.currentUser.id,
        createdAt: new Date().toISOString(),
        section,
        message
      };

      return {
        projects: mutateProject(
          state.projects,
          projectId,
          state.currentUser.id,
          "create",
          "comment",
          `Nuevo comentario agregado en ${section}.`,
          (project) => ({
            ...project,
            comments: [comment, ...project.comments]
          })
        )
      };
    });
  },
  addMethodologyNote(projectId, note) {
    set((state) => ({
      projects: mutateProject(
        state.projects,
        projectId,
        state.currentUser.id,
        "update",
        "methodology",
        "Bitácora metodológica actualizada.",
        (project) => ({
          ...project,
          methodologyNotes: [note, ...project.methodologyNotes]
        })
      )
    }));
  },
  createVersion(projectId, label, summary) {
    set((state) => ({
      projects: state.projects.map((project) => {
        if (project.id !== projectId) {
          return project;
        }

        const version = createVersionEntry(project, state.currentUser.id, label, summary);
        return {
          ...project,
          versions: [version, ...project.versions],
          auditLog: [
            createAuditEntry(state.currentUser.id, "snapshot", "version", `Versión ${label} creada.`),
            ...project.auditLog
          ],
          updatedAt: new Date().toISOString()
        };
      })
    }));
  },
  restoreVersion(projectId, versionId) {
    set((state) => ({
      projects: state.projects.map((project) => {
        if (project.id !== projectId) {
          return project;
        }

        const version = project.versions.find((entry) => entry.id === versionId);
        if (!version) {
          return project;
        }

        const restored = JSON.parse(version.snapshot) as DecisionProject;
        return {
          ...restored,
          versions: project.versions,
          auditLog: [
            createAuditEntry(state.currentUser.id, "restore", "version", `Proyecto restaurado desde ${version.label}.`),
            ...project.auditLog
          ],
          updatedAt: new Date().toISOString()
        };
      })
    }));
  }
}));

export function selectActiveProject(state: AppStoreState) {
  return state.projects.find((project) => project.id === state.activeProjectId) ?? state.projects[0] ?? null;
}

export function getLeafCriteria(criteria: CriterionNode[]): CriterionNode[] {
  return criteria.flatMap((criterion) => {
    if (criterion.children.length === 0) {
      return [criterion];
    }

    return getLeafCriteria(criterion.children);
  });
}

export function getCriterionGroups(criteria: CriterionNode[], parentId: string | null = null): Array<{
  groupId: string;
  label: string;
  items: CriterionNode[];
}> {
  const source = parentId === null ? criteria : [];
  const groups = parentId === null ? [{ groupId: "root", label: "Criterios principales", items: source }] : [];

  criteria.forEach((criterion) => {
    if (criterion.children.length > 1) {
      groups.push({
        groupId: criterion.id,
        label: criterion.name,
        items: criterion.children
      });
    }

    groups.push(...getCriterionGroups(criterion.children, criterion.id));
  });

  return groups;
}

export function findCriterion(criteria: CriterionNode[], criterionId: string): CriterionNode | null {
  for (const criterion of criteria) {
    if (criterion.id === criterionId) {
      return criterion;
    }

    const nested = findCriterion(criterion.children, criterionId);
    if (nested) {
      return nested;
    }
  }

  return null;
}
