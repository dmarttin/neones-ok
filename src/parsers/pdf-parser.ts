import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs'

import type { ParseResult, Segment } from '@/types/domain'
import { cubicLength, lineLength } from '@/utils/geometry'
import { MM_PER_PDF_POINT } from '@/utils/units'

const PDF_TO_CSS_PX = 96 / 72

const PATH_OPS = {
  MOVE_TO: 0,
  LINE_TO: 1,
  CURVE_TO: 2,
  CURVE_TO_2: 3,
  CURVE_TO_3: 4,
  CLOSE_PATH: 5,
  RECT: 6,
} as const

function pushLineSegment(
  segments: Segment[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  segments.push({
    kind: 'line',
    points: [x1, y1, x2, y2],
    lengthMm: lineLength(x1, y1, x2, y2) * MM_PER_PDF_POINT,
  })
}

function pushCubicSegment(
  segments: Segment[],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
): void {
  segments.push({
    kind: 'cubic',
    points: [x0, y0, x1, y1, x2, y2, x3, y3],
    lengthMm: cubicLength(x0, y0, x1, y1, x2, y2, x3, y3) * MM_PER_PDF_POINT,
  })
}

function parsePathChunk(values: Float32Array, segments: Segment[], warnings: string[]): void {
  let index = 0
  let x = 0
  let y = 0
  let startX = 0
  let startY = 0

  while (index < values.length) {
    const op = values[index++]

    switch (op) {
      case PATH_OPS.MOVE_TO: {
        x = values[index++]
        y = values[index++]
        startX = x
        startY = y
        break
      }
      case PATH_OPS.LINE_TO: {
        const nextX = values[index++]
        const nextY = values[index++]
        pushLineSegment(segments, x, y, nextX, nextY)
        x = nextX
        y = nextY
        break
      }
      case PATH_OPS.CURVE_TO: {
        const x1 = values[index++]
        const y1 = values[index++]
        const x2 = values[index++]
        const y2 = values[index++]
        const x3 = values[index++]
        const y3 = values[index++]
        pushCubicSegment(segments, x, y, x1, y1, x2, y2, x3, y3)
        x = x3
        y = y3
        break
      }
      case PATH_OPS.CURVE_TO_2: {
        const x2 = values[index++]
        const y2 = values[index++]
        const x3 = values[index++]
        const y3 = values[index++]
        pushCubicSegment(segments, x, y, x, y, x2, y2, x3, y3)
        x = x3
        y = y3
        break
      }
      case PATH_OPS.CURVE_TO_3: {
        const x1 = values[index++]
        const y1 = values[index++]
        const x3 = values[index++]
        const y3 = values[index++]
        pushCubicSegment(segments, x, y, x1, y1, x3, y3, x3, y3)
        x = x3
        y = y3
        break
      }
      case PATH_OPS.CLOSE_PATH: {
        if (x !== startX || y !== startY) {
          pushLineSegment(segments, x, y, startX, startY)
          x = startX
          y = startY
        }
        break
      }
      case PATH_OPS.RECT: {
        const rectX = values[index++]
        const rectY = values[index++]
        const width = values[index++]
        const height = values[index++]

        const x2 = rectX + width
        const y2 = rectY + height

        pushLineSegment(segments, rectX, rectY, x2, rectY)
        pushLineSegment(segments, x2, rectY, x2, y2)
        pushLineSegment(segments, x2, y2, rectX, y2)
        pushLineSegment(segments, rectX, y2, rectX, rectY)

        x = rectX
        y = rectY
        startX = rectX
        startY = rectY
        break
      }
      default: {
        warnings.push(`Operador de path PDF no soportado (${String(op)}).`)
        return
      }
    }
  }
}

export async function parsePdfContent(bytes: Uint8Array): Promise<ParseResult> {
  const loadingTask = pdfjsLib.getDocument({ data: bytes })
  const pdf = await loadingTask.promise

  try {
    const page = await pdf.getPage(1)
    const viewport = page.getViewport({ scale: 1 })
    const opList = await page.getOperatorList()

    const segments: Segment[] = []
    const warnings: string[] = []

    for (let index = 0; index < opList.fnArray.length; index += 1) {
      if (opList.fnArray[index] !== pdfjsLib.OPS.constructPath) {
        continue
      }

      const args = opList.argsArray[index] as [number, Float32Array[], Float32Array] | undefined
      if (!args || !Array.isArray(args[1])) {
        continue
      }

      for (const chunk of args[1]) {
        if (!ArrayBuffer.isView(chunk)) {
          continue
        }
        const values =
          chunk instanceof Float32Array ? chunk : Float32Array.from(chunk as ArrayLike<number>)
        parsePathChunk(values, segments, warnings)
      }
    }

    return {
      widthPx: viewport.width * PDF_TO_CSS_PX,
      heightPx: viewport.height * PDF_TO_CSS_PX,
      sourceUnit: 'px',
      segments,
      warnings,
    }
  } finally {
    await pdf.destroy()
  }
}
