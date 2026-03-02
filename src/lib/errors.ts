export const ERROR_CODES = {
  UNSUPPORTED_FORMAT: 'ERR_UNSUPPORTED_FORMAT',
  AI_NOT_PDF_COMPATIBLE: 'ERR_AI_NOT_PDF_COMPATIBLE',
  PARSER_EMPTY_PATHS: 'ERR_PARSER_EMPTY_PATHS',
  FILE_TOO_LARGE: 'ERR_FILE_TOO_LARGE',
  PDF_OPERATOR_UNSUPPORTED: 'ERR_PDF_OPERATOR_UNSUPPORTED',
  PARSER_RUNTIME: 'ERR_PARSER_RUNTIME',
} as const

export type FunctionalErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES]

export class FunctionalError extends Error {
  code: FunctionalErrorCode

  constructor(code: FunctionalErrorCode, message: string) {
    super(message)
    this.name = 'FunctionalError'
    this.code = code
  }
}

export function toUserMessage(code: string, fallback: string): string {
  switch (code) {
    case ERROR_CODES.UNSUPPORTED_FORMAT:
      return 'Formato no soportado. Usa SVG, PDF o AI compatible con PDF.'
    case ERROR_CODES.AI_NOT_PDF_COMPATIBLE:
      return 'El archivo AI no está guardado como PDF compatible.'
    case ERROR_CODES.PARSER_EMPTY_PATHS:
      return 'No se encontraron trazados vectoriales válidos en el archivo.'
    case ERROR_CODES.FILE_TOO_LARGE:
      return 'El archivo supera el tamaño máximo permitido.'
    case ERROR_CODES.PDF_OPERATOR_UNSUPPORTED:
      return 'El PDF contiene operadores no soportados para este cálculo.'
    default:
      return fallback
  }
}
