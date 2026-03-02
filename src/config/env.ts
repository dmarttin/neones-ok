const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024

function parseNumber(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback
  }

  const numeric = Number(value)
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return fallback
  }

  return numeric
}

function parseFormats(value: string | undefined): string[] {
  if (!value) {
    return ['.ai', '.svg', '.pdf']
  }

  return value
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)
}

export const env = {
  appName: import.meta.env.VITE_APP_NAME ?? 'Calculadora de Neón',
  maxFileSize: parseNumber(import.meta.env.VITE_MAX_FILE_SIZE, DEFAULT_MAX_FILE_SIZE),
  supportedFormats: parseFormats(import.meta.env.VITE_SUPPORTED_FORMATS),
} as const
