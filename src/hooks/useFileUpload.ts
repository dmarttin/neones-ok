import { useCallback, useState } from 'react'

import { env } from '@/config/env'
import { ERROR_CODES, FunctionalError, type FunctionalErrorCode, toUserMessage } from '@/lib/errors'
import type { ParseResult, ParserRequest, ParserResponse, UploadFileMeta } from '@/types/domain'
import { detectFormat } from '@/utils/file-sniff'

interface FileUploadState {
  isLoading: boolean
  fileMeta: UploadFileMeta | null
  parseResult: ParseResult | null
  error: { code: string; message: string } | null
}

const initialState: FileUploadState = {
  isLoading: false,
  fileMeta: null,
  parseResult: null,
  error: null,
}

async function parseInWorker(request: ParserRequest): Promise<ParserResponse> {
  const worker = new Worker(new URL('../workers/parser.worker.ts', import.meta.url), {
    type: 'module',
  })

  return new Promise((resolve, reject) => {
    worker.onmessage = (event: MessageEvent<ParserResponse>) => {
      resolve(event.data)
      worker.terminate()
    }

    worker.onerror = (event: ErrorEvent) => {
      reject(new Error(event.message))
      worker.terminate()
    }

    worker.postMessage(request, [request.file])
  })
}

export function useFileUpload() {
  const [state, setState] = useState<FileUploadState>(initialState)

  const reset = useCallback(() => {
    setState(initialState)
  }, [])

  const uploadFile = useCallback(async (file: File) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (file.size > env.maxFileSize) {
        throw new FunctionalError(ERROR_CODES.FILE_TOO_LARGE, 'El archivo supera el límite permitido.')
      }

      const buffer = await file.arrayBuffer()
      const bytes = new Uint8Array(buffer)
      const detected = detectFormat(file.name, file.type, bytes)

      if (detected.detectedFormat === 'unknown') {
        throw new FunctionalError(
          ERROR_CODES.UNSUPPORTED_FORMAT,
          'No se pudo detectar un formato soportado para el archivo.',
        )
      }

      if (detected.detectedFormat === 'ai' && !detected.isPdfCompatibleAi) {
        throw new FunctionalError(
          ERROR_CODES.AI_NOT_PDF_COMPATIBLE,
          'El archivo AI no está guardado como PDF compatible.',
        )
      }

      const response = await parseInWorker({
        file: buffer,
        fileName: file.name,
        mime: file.type,
      })

      if (!response.ok) {
        throw new FunctionalError(response.code as FunctionalErrorCode, response.message)
      }

      setState({
        isLoading: false,
        fileMeta: detected,
        parseResult: response.data,
        error: null,
      })
      return
    } catch (error) {
      if (error instanceof FunctionalError) {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: {
            code: error.code,
            message: toUserMessage(error.code, error.message),
          },
        }))
        return
      }

      const fallback = error instanceof Error ? error.message : 'Error inesperado al cargar archivo.'
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: {
          code: 'ERR_UPLOAD_UNKNOWN',
          message: fallback,
        },
      }))
    }
  }, [])

  return {
    ...state,
    uploadFile,
    reset,
  }
}
