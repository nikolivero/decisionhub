export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function jitter(base: number, spread: number) {
  const delta = (Math.random() * 2 - 1) * spread;
  return clamp(base + delta, 0, 1.5);
}
