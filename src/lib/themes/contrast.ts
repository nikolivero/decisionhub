import type { AppTheme } from "@/types/theme";

const hexPattern = /^#([0-9a-fA-F]{6})$/;

export function isValidHexColor(value: string) {
  return hexPattern.test(value.trim());
}

export function normalizeHexColor(value: string) {
  const trimmed = value.trim();
  if (!trimmed.startsWith("#")) {
    return `#${trimmed.toUpperCase()}`;
  }
  return trimmed.toUpperCase();
}

function channelToLinear(channel: number) {
  const normalized = channel / 255;
  if (normalized <= 0.03928) {
    return normalized / 12.92;
  }
  return ((normalized + 0.055) / 1.055) ** 2.4;
}

function hexToRgb(value: string) {
  const normalized = normalizeHexColor(value);
  if (!isValidHexColor(normalized)) {
    return null;
  }

  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16)
  };
}

function relativeLuminance(value: string) {
  const rgb = hexToRgb(value);
  if (!rgb) {
    return null;
  }

  return 0.2126 * channelToLinear(rgb.r) + 0.7152 * channelToLinear(rgb.g) + 0.0722 * channelToLinear(rgb.b);
}

export function colorDistance(first: string, second: string) {
  const left = hexToRgb(first);
  const right = hexToRgb(second);
  if (!left || !right) {
    return 0;
  }

  return Math.sqrt(
    (left.r - right.r) ** 2 +
      (left.g - right.g) ** 2 +
      (left.b - right.b) ** 2
  );
}

export function checkContrast(foreground: string, background: string): {
  ratio: number;
  passesAA: boolean;
  warning?: string;
} {
  const fg = relativeLuminance(foreground);
  const bg = relativeLuminance(background);

  if (fg === null || bg === null) {
    return {
      ratio: 0,
      passesAA: false,
      warning: "Color HEX inválido."
    };
  }

  const lighter = Math.max(fg, bg);
  const darker = Math.min(fg, bg);
  const ratio = Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
  const passesAA = ratio >= 4.5;

  return {
    ratio,
    passesAA,
    warning: passesAA ? undefined : "Contraste bajo para texto normal (WCAG AA)."
  };
}

export function createThemeDraft(source: AppTheme): AppTheme {
  return {
    ...source,
    colors: { ...source.colors },
    chartPalette: [...source.chartPalette]
  };
}
