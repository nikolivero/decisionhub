export function createDefaultMatrix(size: number) {
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => (row === col ? 1 : 1))
  );
}

export function ensureMatrixSize(matrix: number[][] | undefined, size: number) {
  const base = matrix ?? [];
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => {
      if (row === col) {
        return 1;
      }

      return base[row]?.[col] ?? (base[col]?.[row] ? 1 / base[col][row] : 1);
    })
  );
}

export function removeMatrixIndex(matrix: number[][] | undefined, index: number) {
  if (!matrix) {
    return [];
  }

  return matrix
    .filter((_, rowIndex) => rowIndex !== index)
    .map((row) => row.filter((_, colIndex) => colIndex !== index));
}

export function setPairwiseValue(matrix: number[][], row: number, col: number, value: number) {
  const safeValue = Number.isFinite(value) && value > 0 ? value : 1;
  const next = matrix.map((matrixRow) => [...matrixRow]);
  next[row][col] = safeValue;
  next[col][row] = 1 / safeValue;
  return next;
}
