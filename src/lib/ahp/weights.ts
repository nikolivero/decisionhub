export function calculateWeights(matrix: number[][]) {
  const geometricMeans = matrix.map((row) => {
    const product = row.reduce((acc, value) => acc * value, 1);
    return Math.pow(product, 1 / row.length);
  });

  const sum = geometricMeans.reduce((acc, value) => acc + value, 0);
  return geometricMeans.map((value) => (sum === 0 ? 0 : value / sum));
}
