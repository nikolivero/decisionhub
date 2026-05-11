import { calculateProjectResults } from "@/lib/ahp/aggregation";
import { ensureMatrixSize } from "@/lib/ahp/pairwise";
import type { Alternative } from "@/types/alternative";
import type { CriterionNode } from "@/types/criterion";
import type { DecisionProject } from "@/types/project";
import type { RatingScale } from "@/types/rating";
import type { CellObject, WorkBook, WorkSheet } from "xlsx";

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

type SheetState = {
  ws: WorkSheet;
  maxRow: number;
  maxCol: number;
};

type CriterionRecord = {
  node: CriterionNode;
  parentName: string | null;
  depth: number;
  path: string[];
};

type GroupRecord = {
  groupId: string;
  label: string;
  items: CriterionNode[];
  path: string[];
};

function columnLetter(columnNumber: number) {
  let current = columnNumber;
  let label = "";

  while (current > 0) {
    const remainder = (current - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    current = Math.floor((current - 1) / 26);
  }

  return label;
}

function cellAddress(row: number, column: number) {
  return `${columnLetter(column)}${row}`;
}

function quoteSheetName(name: string) {
  return /[^A-Za-z0-9_]/.test(name) ? `'${name.replace(/'/g, "''")}'` : name;
}

function crossSheetRef(sheetName: string, address: string) {
  return `${quoteSheetName(sheetName)}!${address}`;
}

function createSheetState(): SheetState {
  return {
    ws: {},
    maxRow: 1,
    maxCol: 1
  };
}

function normalizeCell(value: string | number | CellObject): CellObject {
  if (typeof value === "string") {
    return { t: "s", v: value };
  }

  if (typeof value === "number") {
    return { t: "n", v: value };
  }

  return value;
}

function setCell(sheet: SheetState, row: number, column: number, value: string | number | CellObject) {
  sheet.ws[cellAddress(row, column)] = normalizeCell(value);
  sheet.maxRow = Math.max(sheet.maxRow, row);
  sheet.maxCol = Math.max(sheet.maxCol, column);
}

function finalizeSheet(sheet: SheetState, widths?: number[]) {
  sheet.ws["!ref"] = `${cellAddress(1, 1)}:${cellAddress(sheet.maxRow, sheet.maxCol)}`;
  if (widths) {
    sheet.ws["!cols"] = widths.map((width) => ({ wch: width }));
  }
  return sheet.ws;
}

function createSheetNamer() {
  const used = new Set<string>();

  return (base: string) => {
    const cleaned = base
      .replace(/[\[\]\*\/\\\?:]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const truncated = (cleaned || "Hoja").slice(0, 31);
    let candidate = truncated;
    let suffix = 2;

    while (used.has(candidate)) {
      const nextSuffix = ` ${suffix}`;
      candidate = `${truncated.slice(0, 31 - nextSuffix.length)}${nextSuffix}`;
      suffix += 1;
    }

    used.add(candidate);
    return candidate;
  };
}

function flattenCriteria(
  criteria: CriterionNode[],
  parentName: string | null = null,
  depth = 0,
  path: string[] = []
): CriterionRecord[] {
  return criteria.flatMap((criterion) => {
    const nextPath = [...path, criterion.name];
    const current: CriterionRecord = {
      node: criterion,
      parentName,
      depth,
      path: nextPath
    };

    return [current, ...flattenCriteria(criterion.children, criterion.name, depth + 1, nextPath)];
  });
}

function collectGroups(criteria: CriterionNode[]): GroupRecord[] {
  const groups: GroupRecord[] = [
    {
      groupId: "root",
      label: "Criterios principales",
      items: criteria,
      path: ["Criterios principales"]
    }
  ];

  const visit = (nodes: CriterionNode[], path: string[]) => {
    nodes.forEach((node) => {
      if (node.children.length > 0) {
        groups.push({
          groupId: node.id,
          label: node.name,
          items: node.children,
          path: [...path, node.name]
        });
        visit(node.children, [...path, node.name]);
      }
    });
  };

  visit(criteria, []);
  return groups;
}

function buildGlobalFormulaMap(
  criteria: CriterionNode[],
  localWeightRefs: Map<string, string>,
  path: string[] = [],
  parentFormula = "1",
  map = new Map<string, string>()
) {
  criteria.forEach((criterion) => {
    const localFormula = localWeightRefs.get(criterion.id) ?? "1";
    const globalFormula = parentFormula === "1" ? localFormula : `(${parentFormula})*(${localFormula})`;
    map.set(criterion.id, globalFormula);
    buildGlobalFormulaMap(criterion.children, localWeightRefs, [...path, criterion.name], globalFormula, map);
  });

  return map;
}

function createMatrixSheet(
  workbook: WorkBook,
  sheetName: string,
  title: string,
  subtitle: string,
  itemIds: string[],
  labels: string[],
  matrix: number[][]
) {
  const sheet = createSheetState();
  const size = labels.length;
  const startRow = 5;
  const startColumn = 2;
  const geometricMeanColumn = startColumn + size;
  const weightColumn = geometricMeanColumn + 1;
  const weightedSumColumn = geometricMeanColumn + 2;
  const lambdaColumn = geometricMeanColumn + 3;
  const matrixEndColumn = startColumn + size - 1;
  const lastDataRow = startRow + size - 1;

  setCell(sheet, 1, 1, title);
  setCell(sheet, 2, 1, subtitle);
  setCell(sheet, 3, 1, "Edita preferentemente sobre la diagonal superior. La diagonal inferior se recalcula sola.");
  setCell(sheet, 4, 1, "Comparación");

  labels.forEach((label, index) => {
    setCell(sheet, 4, startColumn + index, label);
  });

  setCell(sheet, 4, geometricMeanColumn, "Media geométrica");
  setCell(sheet, 4, weightColumn, "Peso");
  setCell(sheet, 4, weightedSumColumn, "Suma ponderada");
  setCell(sheet, 4, lambdaColumn, "Lambda");

  const weightRefs = new Map<string, string>();

  labels.forEach((label, rowIndex) => {
    const row = startRow + rowIndex;
    setCell(sheet, row, 1, label);

    labels.forEach((_, columnIndex) => {
      const column = startColumn + columnIndex;

      if (rowIndex === columnIndex) {
        setCell(sheet, row, column, { t: "n", f: "1" });
      } else if (columnIndex > rowIndex) {
        setCell(sheet, row, column, matrix[rowIndex]?.[columnIndex] ?? 1);
      } else {
        setCell(sheet, row, column, {
          t: "n",
          f: `1/${cellAddress(startRow + columnIndex, startColumn + rowIndex)}`
        });
      }
    });

    setCell(sheet, row, geometricMeanColumn, {
      t: "n",
      f: `POWER(PRODUCT(${cellAddress(row, startColumn)}:${cellAddress(row, matrixEndColumn)}),1/${Math.max(size, 1)})`
    });
    setCell(sheet, row, weightColumn, {
      t: "n",
      f: `${cellAddress(row, geometricMeanColumn)}/SUM(${cellAddress(startRow, geometricMeanColumn)}:${cellAddress(lastDataRow, geometricMeanColumn)})`
    });
    setCell(sheet, row, weightedSumColumn, {
      t: "n",
      f: `SUMPRODUCT(${cellAddress(row, startColumn)}:${cellAddress(row, matrixEndColumn)},$${columnLetter(weightColumn)}$${startRow}:$${columnLetter(weightColumn)}$${lastDataRow})`
    });
    setCell(sheet, row, lambdaColumn, {
      t: "n",
      f: `IF(${cellAddress(row, weightColumn)}=0,0,${cellAddress(row, weightedSumColumn)}/${cellAddress(row, weightColumn)})`
    });

    weightRefs.set(itemIds[rowIndex], crossSheetRef(sheetName, cellAddress(row, weightColumn)));
  });

  const summaryRow = lastDataRow + 2;
  const lambdaMaxCell = cellAddress(summaryRow, 2);
  const ciCell = cellAddress(summaryRow + 1, 2);
  const riCell = cellAddress(summaryRow + 2, 2);
  const crCell = cellAddress(summaryRow + 3, 2);

  setCell(sheet, summaryRow, 1, "Lambda max");
  setCell(sheet, summaryRow, 2, {
    t: "n",
    f: `AVERAGE(${cellAddress(startRow, lambdaColumn)}:${cellAddress(lastDataRow, lambdaColumn)})`
  });
  setCell(sheet, summaryRow + 1, 1, "Índice de consistencia");
  setCell(sheet, summaryRow + 1, 2, {
    t: "n",
    f: `IF(${size}<=1,0,(${lambdaMaxCell}-${size})/${Math.max(size - 1, 1)})`
  });
  setCell(sheet, summaryRow + 2, 1, "RI");
  setCell(sheet, summaryRow + 2, 2, RI[size] ?? 1.49);
  setCell(sheet, summaryRow + 3, 1, "CR");
  setCell(sheet, summaryRow + 3, 2, {
    t: "n",
    f: `IF(${riCell}=0,0,${ciCell}/${riCell})`
  });

  workbook.SheetNames.push(sheetName);
  workbook.Sheets[sheetName] = finalizeSheet(sheet, [
    28,
    ...labels.map(() => 16),
    18,
    12,
    18,
    12
  ]);

  return {
    weightRefs,
    consistencyRef: crossSheetRef(sheetName, crCell)
  };
}

function createDirectEvaluationSheet(
  workbook: WorkBook,
  sheetName: string,
  criterion: CriterionNode,
  alternatives: Alternative[],
  values: Record<string, number>
) {
  const sheet = createSheetState();
  const startRow = 6;
  const endRow = startRow + alternatives.length - 1;
  const range = `$B$${startRow}:$B$${endRow}`;

  setCell(sheet, 1, 1, `Evaluación directa · ${criterion.name}`);
  setCell(sheet, 2, 1, `Sentido: ${criterion.direction === "minimize" ? "minimizar" : "maximizar"}`);
  setCell(sheet, 3, 1, "Edita los valores brutos. La normalización se recalcula automáticamente.");
  setCell(sheet, 5, 1, "Alternativa");
  setCell(sheet, 5, 2, "Valor bruto");
  setCell(sheet, 5, 3, "Valor normalizado");

  const normalizedRefs = new Map<string, string>();

  alternatives.forEach((alternative, index) => {
    const row = startRow + index;
    setCell(sheet, row, 1, alternative.name);
    setCell(sheet, row, 2, values[alternative.id] ?? 0);

    const formula =
      criterion.direction === "minimize"
        ? `IF(MAX(${range})=MIN(${range}),1/${alternatives.length},(MAX(${range})-B${row})/(MAX(${range})-MIN(${range})))`
        : `IF(MAX(${range})=MIN(${range}),1/${alternatives.length},(B${row}-MIN(${range}))/(MAX(${range})-MIN(${range})))`;

    setCell(sheet, row, 3, { t: "n", f: formula });
    normalizedRefs.set(alternative.id, crossSheetRef(sheetName, cellAddress(row, 3)));
  });

  workbook.SheetNames.push(sheetName);
  workbook.Sheets[sheetName] = finalizeSheet(sheet, [28, 16, 18]);

  return normalizedRefs;
}

function createRatingEvaluationSheet(
  workbook: WorkBook,
  sheetName: string,
  criterion: CriterionNode,
  alternatives: Alternative[],
  values: Record<string, string>,
  scale: RatingScale | undefined
) {
  const sheet = createSheetState();
  const options = scale?.options ?? [];
  const scaleStartRow = 6;
  const scaleEndRow = scaleStartRow + Math.max(options.length - 1, 0);
  const dataStartRow = 6;
  const dataEndRow = dataStartRow + alternatives.length - 1;
  const optionMap = new Map(options.map((option) => [option.id, option.label]));

  setCell(sheet, 1, 1, `Evaluación por rating · ${criterion.name}`);
  setCell(sheet, 2, 1, "Edita la selección textual de cada alternativa con una etiqueta existente de la escala.");
  setCell(sheet, 4, 1, "Escala");
  setCell(sheet, 5, 1, "Etiqueta");
  setCell(sheet, 5, 2, "Valor");

  options.forEach((option, index) => {
    const row = scaleStartRow + index;
    setCell(sheet, row, 1, option.label);
    setCell(sheet, row, 2, option.value);
  });

  setCell(sheet, 4, 4, "Alternativas");
  setCell(sheet, 5, 4, "Alternativa");
  setCell(sheet, 5, 5, "Selección");
  setCell(sheet, 5, 6, "Valor");
  setCell(sheet, 5, 7, "Normalizado");

  const normalizedRefs = new Map<string, string>();

  alternatives.forEach((alternative, index) => {
    const row = dataStartRow + index;
    const selectedLabel = optionMap.get(values[alternative.id] ?? "") ?? "";

    setCell(sheet, row, 4, alternative.name);
    setCell(sheet, row, 5, selectedLabel);
    setCell(sheet, row, 6, {
      t: "n",
      f: `IFERROR(VLOOKUP(E${row},$A$${scaleStartRow}:$B$${scaleEndRow},2,FALSE),0)`
    });
    setCell(sheet, row, 7, {
      t: "n",
      f: `IF(MAX($F$${dataStartRow}:$F$${dataEndRow})=0,0,F${row}/MAX($F$${dataStartRow}:$F$${dataEndRow}))`
    });
    normalizedRefs.set(alternative.id, crossSheetRef(sheetName, cellAddress(row, 7)));
  });

  workbook.SheetNames.push(sheetName);
  workbook.Sheets[sheetName] = finalizeSheet(sheet, [18, 12, 4, 28, 24, 12, 16]);

  return normalizedRefs;
}

function createSummarySheet(
  workbook: WorkBook,
  sheetName: string,
  project: DecisionProject,
  detailSheetNames: string[]
) {
  const sheet = createSheetState();
  const results = calculateProjectResults(project);

  setCell(sheet, 1, 1, "Resumen del workbook");
  setCell(sheet, 2, 1, project.name);
  setCell(sheet, 3, 1, project.objective);
  setCell(sheet, 5, 1, "Proyecto");
  setCell(sheet, 5, 2, project.name);
  setCell(sheet, 6, 1, "Estado");
  setCell(sheet, 6, 2, project.status);
  setCell(sheet, 7, 1, "Alternativas");
  setCell(sheet, 7, 2, project.alternatives.length);
  setCell(sheet, 8, 1, "Criterios hoja");
  setCell(sheet, 8, 2, results.criteria.length);
  setCell(sheet, 9, 1, "Líder actual");
  setCell(sheet, 9, 2, results.alternativeScores[0]?.alternativeName ?? "Pendiente");
  setCell(sheet, 11, 1, "Hojas exportadas");

  detailSheetNames.forEach((name, index) => {
    setCell(sheet, 12 + index, 1, name);
  });

  workbook.SheetNames.push(sheetName);
  workbook.Sheets[sheetName] = finalizeSheet(sheet, [24, 48]);
}

function createModelSheet(
  workbook: WorkBook,
  sheetName: string,
  project: DecisionProject,
  allCriteria: CriterionRecord[]
) {
  const sheet = createSheetState();

  setCell(sheet, 1, 1, "Modelo de decisión");
  setCell(sheet, 2, 1, project.objective);
  setCell(sheet, 4, 1, "Jerarquía");
  setCell(sheet, 5, 1, "Nivel");
  setCell(sheet, 5, 2, "Nombre");
  setCell(sheet, 5, 3, "Padre");
  setCell(sheet, 5, 4, "Ruta");
  setCell(sheet, 5, 5, "Método");
  setCell(sheet, 5, 6, "Dirección");
  setCell(sheet, 5, 7, "Incertidumbre");

  allCriteria.forEach((record, index) => {
    const row = 6 + index;
    setCell(sheet, row, 1, record.depth);
    setCell(sheet, row, 2, record.node.name);
    setCell(sheet, row, 3, record.parentName ?? "");
    setCell(sheet, row, 4, record.path.join(" / "));
    setCell(sheet, row, 5, record.node.evaluationMethod ?? "agrupador");
    setCell(sheet, row, 6, record.node.direction ?? "");
    setCell(sheet, row, 7, record.node.uncertainty ?? 0.08);
  });

  const alternativesStartRow = 8 + allCriteria.length;
  setCell(sheet, alternativesStartRow, 1, "Alternativas");
  setCell(sheet, alternativesStartRow + 1, 1, "Nombre");
  setCell(sheet, alternativesStartRow + 1, 2, "Responsable");
  setCell(sheet, alternativesStartRow + 1, 3, "Costo");
  setCell(sheet, alternativesStartRow + 1, 4, "Riesgo");
  setCell(sheet, alternativesStartRow + 1, 5, "Descripción");

  project.alternatives.forEach((alternative, index) => {
    const row = alternativesStartRow + 2 + index;
    setCell(sheet, row, 1, alternative.name);
    setCell(sheet, row, 2, alternative.owner);
    setCell(sheet, row, 3, alternative.cost);
    setCell(sheet, row, 4, alternative.risk);
    setCell(sheet, row, 5, alternative.description);
  });

  workbook.SheetNames.push(sheetName);
  workbook.Sheets[sheetName] = finalizeSheet(sheet, [10, 28, 24, 54, 16, 16, 14]);
}

function createWeightsSheet(
  workbook: WorkBook,
  sheetName: string,
  allCriteria: CriterionRecord[],
  localWeightRefs: Map<string, string>,
  globalWeightFormulas: Map<string, string>,
  groupSheetByCriterionId: Map<string, string>
) {
  const sheet = createSheetState();
  const globalWeightRefs = new Map<string, string>();

  setCell(sheet, 1, 1, "Ponderaciones");
  setCell(sheet, 2, 1, "Estas celdas quedan enlazadas a las matrices AHP exportadas.");
  setCell(sheet, 4, 1, "Nivel");
  setCell(sheet, 4, 2, "Nombre");
  setCell(sheet, 4, 3, "Padre");
  setCell(sheet, 4, 4, "Ruta");
  setCell(sheet, 4, 5, "Método");
  setCell(sheet, 4, 6, "Hoja AHP");
  setCell(sheet, 4, 7, "Peso local");
  setCell(sheet, 4, 8, "Peso global");

  allCriteria.forEach((record, index) => {
    const row = 5 + index;
    const localFormula = localWeightRefs.get(record.node.id) ?? "1";
    const globalFormula = globalWeightFormulas.get(record.node.id) ?? localFormula;

    setCell(sheet, row, 1, record.depth);
    setCell(sheet, row, 2, record.node.name);
    setCell(sheet, row, 3, record.parentName ?? "");
    setCell(sheet, row, 4, record.path.join(" / "));
    setCell(sheet, row, 5, record.node.evaluationMethod ?? "agrupador");
    setCell(sheet, row, 6, groupSheetByCriterionId.get(record.node.id) ?? "");
    setCell(sheet, row, 7, { t: "n", f: localFormula });
    setCell(sheet, row, 8, { t: "n", f: globalFormula });
    globalWeightRefs.set(record.node.id, crossSheetRef(sheetName, cellAddress(row, 8)));
  });

  workbook.SheetNames.push(sheetName);
  workbook.Sheets[sheetName] = finalizeSheet(sheet, [8, 28, 24, 56, 16, 24, 14, 14]);

  return globalWeightRefs;
}

function createResultsSheet(
  workbook: WorkBook,
  sheetName: string,
  project: DecisionProject,
  leafCriteria: CriterionRecord[],
  weightRefs: Map<string, string>,
  evaluationRefs: Map<string, Map<string, string>>
) {
  const sheet = createSheetState();
  const criteriaStartColumn = 2;
  const totalColumn = criteriaStartColumn + leafCriteria.length;
  const rankColumn = totalColumn + 1;
  const weightsRow = 4;
  const dataStartRow = 6;
  const dataEndRow = dataStartRow + project.alternatives.length - 1;

  setCell(sheet, 1, 1, "Resultados operativos");
  setCell(sheet, 2, 1, "Si cambias ponderaciones o evaluaciones en las hojas fuente, este ranking se recalcula.");
  setCell(sheet, weightsRow - 1, 1, "Criterio");
  setCell(sheet, weightsRow, 1, "Peso global");

  leafCriteria.forEach((criterionRecord, index) => {
    const column = criteriaStartColumn + index;
    setCell(sheet, weightsRow - 1, column, criterionRecord.node.name);
    setCell(sheet, weightsRow, column, {
      t: "n",
      f: weightRefs.get(criterionRecord.node.id) ?? "0"
    });
  });

  setCell(sheet, weightsRow - 1, totalColumn, "Score total");
  setCell(sheet, weightsRow - 1, rankColumn, "Ranking");

  project.alternatives.forEach((alternative, altIndex) => {
    const row = dataStartRow + altIndex;
    setCell(sheet, row, 1, alternative.name);

    leafCriteria.forEach((criterionRecord, criterionIndex) => {
      const column = criteriaStartColumn + criterionIndex;
      const criterionRefs = evaluationRefs.get(criterionRecord.node.id);
      setCell(sheet, row, column, {
        t: "n",
        f: criterionRefs?.get(alternative.id) ?? "0"
      });
    });

    setCell(sheet, row, totalColumn, {
      t: "n",
      f: `SUMPRODUCT(${cellAddress(row, criteriaStartColumn)}:${cellAddress(row, totalColumn - 1)},$${columnLetter(criteriaStartColumn)}$${weightsRow}:$${columnLetter(totalColumn - 1)}$${weightsRow})`
    });
    setCell(sheet, row, rankColumn, {
      t: "n",
      f: `RANK(${cellAddress(row, totalColumn)},$${columnLetter(totalColumn)}$${dataStartRow}:$${columnLetter(totalColumn)}$${dataEndRow},0)`
    });
  });

  workbook.SheetNames.push(sheetName);
  workbook.Sheets[sheetName] = finalizeSheet(sheet, [
    28,
    ...leafCriteria.map(() => 16),
    14,
    10
  ]);
}

export async function downloadProjectExcel(project: DecisionProject) {
  const XLSX = await import("xlsx");
  const workbook = XLSX.utils.book_new();
  const createName = createSheetNamer();
  const allCriteria = flattenCriteria(project.criteria);
  const leafCriteria = allCriteria.filter((record) => record.node.children.length === 0);
  const groupSheetByCriterionId = new Map<string, string>();
  const localWeightRefs = new Map<string, string>();
  const detailSheetNames: string[] = [];

  const groups = collectGroups(project.criteria);

  groups.forEach((group, index) => {
    const matrix = ensureMatrixSize(project.evaluations.criteriaPairwise[group.groupId], group.items.length);
    const sheetName = createName(`AHP ${String(index + 1).padStart(2, "0")} ${group.label}`);
    const result = createMatrixSheet(
      workbook,
      sheetName,
      `Matriz AHP · ${group.label}`,
      `Subárbol: ${group.path.join(" / ")}`,
      group.items.map((item) => item.id),
      group.items.map((item) => item.name),
      matrix
    );

    detailSheetNames.push(sheetName);
    group.items.forEach((item) => {
      localWeightRefs.set(item.id, result.weightRefs.get(item.id) ?? "1");
      groupSheetByCriterionId.set(item.id, sheetName);
    });
  });

  const globalWeightFormulas = buildGlobalFormulaMap(project.criteria, localWeightRefs);
  const evaluationRefs = new Map<string, Map<string, string>>();

  leafCriteria.forEach((record, index) => {
    const criterion = record.node;
    const sheetName = createName(`Eval ${String(index + 1).padStart(2, "0")} ${criterion.name}`);
    let refs = new Map<string, string>();

    if (criterion.evaluationMethod === "pairwise") {
      const matrix = ensureMatrixSize(
        project.evaluations.alternativePairwise[criterion.id],
        project.alternatives.length
      );
      refs = createMatrixSheet(
        workbook,
        sheetName,
        `Evaluación pairwise · ${criterion.name}`,
        `Alternativas comparadas bajo ${record.path.join(" / ")}`,
        project.alternatives.map((alternative) => alternative.id),
        project.alternatives.map((alternative) => alternative.name),
        matrix
      ).weightRefs;
    } else if (criterion.evaluationMethod === "rating") {
      refs = createRatingEvaluationSheet(
        workbook,
        sheetName,
        criterion,
        project.alternatives,
        project.evaluations.rating[criterion.id] ?? {},
        project.ratingScales[criterion.id]
      );
    } else {
      refs = createDirectEvaluationSheet(
        workbook,
        sheetName,
        criterion,
        project.alternatives,
        project.evaluations.direct[criterion.id] ?? {}
      );
    }

    detailSheetNames.push(sheetName);
    evaluationRefs.set(criterion.id, refs);
  });

  const summarySheetName = createName("00 Resumen");
  const modelSheetName = createName("01 Modelo");
  const weightsSheetName = createName("02 Ponderaciones");
  const resultsSheetName = createName("03 Resultados");

  createSummarySheet(workbook, summarySheetName, project, [
    modelSheetName,
    weightsSheetName,
    resultsSheetName,
    ...detailSheetNames
  ]);
  createModelSheet(workbook, modelSheetName, project, allCriteria);
  const globalWeightRefs = createWeightsSheet(
    workbook,
    weightsSheetName,
    allCriteria,
    localWeightRefs,
    globalWeightFormulas,
    groupSheetByCriterionId
  );
  createResultsSheet(workbook, resultsSheetName, project, leafCriteria, globalWeightRefs, evaluationRefs);

  workbook.SheetNames = [summarySheetName, modelSheetName, weightsSheetName, resultsSheetName, ...detailSheetNames];

  workbook.Props = {
    Title: `${project.name} · Exportación Excel`,
    Subject: "Modelo multicriterio operativo",
    Author: "Decision Hub"
  };

  XLSX.writeFile(workbook, `${project.name.toLowerCase().replace(/\s+/g, "-")}.xlsx`, {
    compression: true
  });
}
