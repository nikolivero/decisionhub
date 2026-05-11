export function average(values: number[]) {
  return values.reduce((acc, value) => acc + value, 0) / Math.max(values.length, 1);
}

export function percentile(values: number[], quantile: number) {
  if (values.length === 0) {
    return 0;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * quantile)));
  return sorted[index];
}
