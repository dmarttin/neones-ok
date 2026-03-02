/// <reference lib="webworker" />

import { FunctionalError, ERROR_CODES } from '@/lib/errors'
import { parsePdfContent } from '@/parsers/pdf-parser'
import { parseSvgContent } from '@/parsers/svg-parser'
import type { ParserRequest, ParserResponse } from '@/types/domain'
import { detectFormat } from '@/utils/file-sniff'

function toUint8Array(buffer: ArrayBuffer): Uint8Array {
  return new Uint8Array(buffer)
}

async function parseFile(request: ParserRequest): Promise<ParserResponse> {
  const bytes = toUint8Array(request.file)
  const meta = detectFormat(request.fileName, request.mime, bytes)

  if (meta.detectedFormat === 'unknown') {
    throw new FunctionalError(
      ERROR_CODES.UNSUPPORTED_FORMAT,
      'No fue posible detectar el formato del archivo.',
    )
  }

  if (meta.detectedFormat === 'ai' && !meta.isPdfCompatibleAi) {
    throw new FunctionalError(
      ERROR_CODES.AI_NOT_PDF_COMPATIBLE,
      'El archivo .ai no está guardado como PDF compatible.',
    )
  }

  if (meta.detectedFormat === 'svg') {
    const content = new TextDecoder('utf-8').decode(bytes)
    const data = parseSvgContent(content)

    if (!data.segments.length) {
      throw new FunctionalError(
        ERROR_CODES.PARSER_EMPTY_PATHS,
        'No se encontraron trazados válidos en el SVG.',
      )
    }

    return { ok: true, data }
  }

  const data = await parsePdfContent(bytes)

  if (!data.segments.length) {
    throw new FunctionalError(
      ERROR_CODES.PARSER_EMPTY_PATHS,
      'No se encontraron trazados válidos en el PDF/AI.',
    )
  }

  if (data.warnings.length > 0) {
    data.warnings.push('Revisa el resultado si el PDF tiene operadores avanzados.')
  }

  return { ok: true, data }
}

self.onmessage = async (event: MessageEvent<ParserRequest>) => {
  try {
    const response = await parseFile(event.data)
    self.postMessage(response satisfies ParserResponse)
  } catch (error) {
    const fallback = {
      ok: false,
      code: ERROR_CODES.PARSER_RUNTIME,
      message: 'Error no controlado procesando el archivo.',
    } satisfies ParserResponse

    if (error instanceof FunctionalError) {
      self.postMessage({ ok: false, code: error.code, message: error.message } satisfies ParserResponse)
      return
    }

    if (error instanceof Error) {
      self.postMessage({ ok: false, code: ERROR_CODES.PARSER_RUNTIME, message: error.message } satisfies ParserResponse)
      return
    }

    self.postMessage(fallback)
  }
}

export {}
