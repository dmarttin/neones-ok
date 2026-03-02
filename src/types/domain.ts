export type SupportedFormat = 'svg' | 'pdf' | 'ai'
export type Unit = 'mm' | 'cm' | 'm' | 'in'

export interface UploadFileMeta {
  name: string
  sizeBytes: number
  mime: string
  detectedFormat: SupportedFormat | 'unknown'
  isPdfCompatibleAi: boolean
}

export interface Segment {
  kind: 'line' | 'quadratic' | 'cubic' | 'arc'
  points: number[]
  lengthMm: number
}

export interface ParseResult {
  widthPx: number
  heightPx: number
  sourceUnit: Unit | 'px'
  segments: Segment[]
  warnings: string[]
}

export interface CalculationInput {
  realWidth: number
  realHeight: number
  realUnit: Unit
  speed: number
  speedUnit: 'mm/min' | 'cm/min' | 'm/min'
  setupMinutes: number
  errorMarginPct: number
}

export interface CalculationResult {
  totalLengthMm: number
  totalLengthM: number
  estimatedMinutes: number
  estimatedHours: number
  estimatedCost?: number
  warnings: string[]
}

export type ParserRequest = {
  file: ArrayBuffer
  fileName: string
  mime: string
}

export type ParserResponse =
  | { ok: true; data: ParseResult }
  | { ok: false; code: string; message: string }
