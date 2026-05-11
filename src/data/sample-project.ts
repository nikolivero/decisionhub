import { dedupeTeamMembers } from "@/lib/projects/team";
import { createDefaultMatrix } from "@/lib/ahp/pairwise";
import type { DecisionProject, ProjectSetupInput } from "@/types/project";
import type { UserProfile } from "@/types/user";

const team: UserProfile[] = [
  {
    id: "user-1",
    name: "Nicolás Olivero",
    email: "nicolas@example.com",
    role: "admin",
    color: "bg-moss-500",
    initials: "NO"
  },
  {
    id: "user-2",
    name: "Daniela Paredes",
    email: "daniela@example.com",
    role: "expert",
    color: "bg-clay-500",
    initials: "DP"
  },
  {
    id: "user-3",
    name: "Tomás Vega",
    email: "tomas@example.com",
    role: "reviewer",
    color: "bg-ink-500",
    initials: "TV"
  }
];

export const sampleProject: DecisionProject = {
  id: "project-urban-resilience",
  name: "Cartera de resiliencia urbana 2027",
  description: "Priorización multicriterio de iniciativas urbanas con balance entre impacto, viabilidad y retorno.",
  objective: "Seleccionar la mejor cartera de iniciativas urbanas para financiar durante el próximo ciclo presupuestario.",
  status: "in_review",
  createdAt: "2026-05-01T14:00:00.000Z",
  updatedAt: "2026-05-09T11:00:00.000Z",
  ownerId: "user-1",
  team,
  alternatives: [
    {
      id: "alt-grid",
      name: "Microred solar barrial",
      description: "Generación distribuida y respaldo energético para equipamientos críticos.",
      owner: "Dirección de Energía",
      cost: 950000,
      risk: "medium",
      tags: ["energía", "resiliencia"]
    },
    {
      id: "alt-fleet",
      name: "Electrificación de flota municipal",
      description: "Recambio progresivo de vehículos con infraestructura de carga.",
      owner: "Movilidad",
      cost: 780000,
      risk: "low",
      tags: ["movilidad", "descarbonización"]
    },
    {
      id: "alt-water",
      name: "Red inteligente de agua",
      description: "Sensores IoT para pérdidas, presión y alertas tempranas.",
      owner: "Infraestructura hídrica",
      cost: 620000,
      risk: "medium",
      tags: ["agua", "datos"]
    },
    {
      id: "alt-cooling",
      name: "Cooling distrital piloto",
      description: "Planta compartida para reducir demanda térmica en edificios públicos.",
      owner: "Infraestructura sostenible",
      cost: 1200000,
      risk: "high",
      tags: ["energía", "edificios"]
    }
  ],
  criteria: [
    {
      id: "crit-impact",
      name: "Impacto estratégico",
      parentId: null,
      uncertainty: 0.05,
      children: [
        {
          id: "crit-align",
          name: "Alineación con plan urbano",
          parentId: "crit-impact",
          evaluationMethod: "rating",
          direction: "maximize",
          uncertainty: 0.04,
          children: []
        },
        {
          id: "crit-social",
          name: "Beneficio social",
          parentId: "crit-impact",
          evaluationMethod: "pairwise",
          direction: "maximize",
          uncertainty: 0.06,
          children: []
        }
      ]
    },
    {
      id: "crit-feasibility",
      name: "Viabilidad",
      parentId: null,
      uncertainty: 0.08,
      children: [
        {
          id: "crit-maturity",
          name: "Madurez técnica",
          parentId: "crit-feasibility",
          evaluationMethod: "direct",
          direction: "maximize",
          uncertainty: 0.09,
          children: []
        },
        {
          id: "crit-risk",
          name: "Riesgo de implementación",
          parentId: "crit-feasibility",
          evaluationMethod: "direct",
          direction: "minimize",
          uncertainty: 0.1,
          children: []
        }
      ]
    },
    {
      id: "crit-finance",
      name: "Valor financiero",
      parentId: null,
      uncertainty: 0.07,
      children: [
        {
          id: "crit-capex",
          name: "Eficiencia CAPEX",
          parentId: "crit-finance",
          evaluationMethod: "rating",
          direction: "maximize",
          uncertainty: 0.07,
          children: []
        },
        {
          id: "crit-roi",
          name: "Retorno esperado",
          parentId: "crit-finance",
          evaluationMethod: "direct",
          direction: "maximize",
          uncertainty: 0.12,
          children: []
        }
      ]
    }
  ],
  evaluations: {
    criteriaPairwise: {
      root: [
        [1, 3, 2],
        [1 / 3, 1, 1 / 2],
        [1 / 2, 2, 1]
      ],
      "crit-impact": [
        [1, 2],
        [1 / 2, 1]
      ],
      "crit-feasibility": [
        [1, 1 / 3],
        [3, 1]
      ],
      "crit-finance": [
        [1, 1 / 2],
        [2, 1]
      ]
    },
    alternativePairwise: {
      "crit-social": [
        [1, 2, 1 / 2, 3],
        [1 / 2, 1, 1 / 3, 2],
        [2, 3, 1, 4],
        [1 / 3, 1 / 2, 1 / 4, 1]
      ]
    },
    direct: {
      "crit-maturity": {
        "alt-grid": 76,
        "alt-fleet": 88,
        "alt-water": 82,
        "alt-cooling": 58
      },
      "crit-risk": {
        "alt-grid": 48,
        "alt-fleet": 32,
        "alt-water": 44,
        "alt-cooling": 71
      },
      "crit-roi": {
        "alt-grid": 19,
        "alt-fleet": 15,
        "alt-water": 22,
        "alt-cooling": 17
      }
    },
    rating: {
      "crit-align": {
        "alt-grid": "very-high",
        "alt-fleet": "high",
        "alt-water": "very-high",
        "alt-cooling": "medium"
      },
      "crit-capex": {
        "alt-grid": "medium",
        "alt-fleet": "high",
        "alt-water": "very-high",
        "alt-cooling": "low"
      }
    }
  },
  ratingScales: {
    "crit-align": {
      criterionId: "crit-align",
      name: "Alineación estratégica",
      scaleType: "custom",
      options: [
        { id: "low", label: "Baja", value: 30 },
        { id: "medium", label: "Media", value: 55 },
        { id: "high", label: "Alta", value: 80 },
        { id: "very-high", label: "Muy alta", value: 100 }
      ]
    },
    "crit-capex": {
      criterionId: "crit-capex",
      name: "Eficiencia de inversión",
      scaleType: "custom",
      options: [
        { id: "low", label: "Baja", value: 25 },
        { id: "medium", label: "Media", value: 50 },
        { id: "high", label: "Alta", value: 75 },
        { id: "very-high", label: "Muy alta", value: 100 }
      ]
    }
  },
  comments: [
    {
      id: "comment-1",
      authorId: "user-2",
      createdAt: "2026-05-08T16:12:00.000Z",
      section: "Evaluaciones",
      message: "Conviene revisar el riesgo de implementación de cooling distrital con infraestructura."
    },
    {
      id: "comment-2",
      authorId: "user-3",
      createdAt: "2026-05-09T09:40:00.000Z",
      section: "Sensibilidad",
      message: "La microred pierde la primera posición cuando finanzas supera 40%."
    }
  ],
  versions: [],
  auditLog: [
    {
      id: "audit-seed-1",
      actorId: "user-1",
      createdAt: "2026-05-07T11:00:00.000Z",
      action: "create",
      entity: "project",
      detail: "Proyecto inicial creado con estructura jerárquica base."
    },
    {
      id: "audit-seed-2",
      actorId: "user-2",
      createdAt: "2026-05-08T13:20:00.000Z",
      action: "update",
      entity: "evaluations",
      detail: "Se cargaron las comparaciones por pares para beneficio social."
    }
  ],
  methodologyNotes: [
    "AHP para ponderación de criterios y subcriterios.",
    "Método mixto de evaluación: pairwise, rating y directo.",
    "Portafolio optimizado con restricción presupuestaria."
  ]
};

export const defaultSnapshot = {
  projects: [sampleProject],
  currentUser: team[0],
  activeProjectId: sampleProject.id,
  lastSavedAt: null
};

export function buildEmptyProject(owner: UserProfile, input?: Partial<ProjectSetupInput>): DecisionProject {
  const projectId = `project-${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();
  const rootCriterionId = `crit-${crypto.randomUUID()}`;
  const leafCriterionId = `crit-${crypto.randomUUID()}`;
  const team = dedupeTeamMembers(input?.team?.length ? input.team : [owner]);

  return {
    id: projectId,
    name: input?.name?.trim() || "Nuevo proyecto de decisión",
    description: input?.description?.trim() || "Proyecto listo para estructurar objetivo, criterios y alternativas.",
    objective: input?.objective?.trim() || "Definir el objetivo principal de la decisión.",
    status: "draft",
    createdAt,
    updatedAt: createdAt,
    ownerId: owner.id,
    team,
    alternatives: [
      {
        id: `alt-${crypto.randomUUID()}`,
        name: "Alternativa A",
        description: "Descripción de la alternativa.",
        owner: owner.name,
        cost: 100000,
        risk: "medium",
        tags: ["nueva"]
      }
    ],
    criteria: [
      {
        id: rootCriterionId,
        name: "Criterio principal",
        parentId: null,
        uncertainty: 0.08,
        children: [
          {
            id: leafCriterionId,
            name: "Subcriterio",
            parentId: rootCriterionId,
            evaluationMethod: "direct",
            direction: "maximize",
            uncertainty: 0.08,
            children: []
          }
        ]
      }
    ],
    evaluations: {
      criteriaPairwise: {
        root: createDefaultMatrix(1)
      },
      alternativePairwise: {},
      direct: {},
      rating: {}
    },
    ratingScales: {},
    comments: [],
    versions: [],
    auditLog: [],
    methodologyNotes: ["Proyecto inicial listo para modelado."]
  };
}
