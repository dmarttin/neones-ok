import { XMLParser } from 'fast-xml-parser'

import { applyMatrixToPath, pathDataToSegments } from '@/parsers/path-segments'
import {
  IDENTITY_MATRIX,
  combineTransforms,
  parseTransform,
  type Matrix,
} from '@/parsers/transform'
import type { ParseResult, Segment } from '@/types/domain'
import { MM_PER_PX, toMillimeters } from '@/utils/units'

interface SvgNode {
  [key: string]: unknown
}

const SHAPE_KEYS = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon'])

function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number') {
    return value
  }

  if (typeof value !== 'string') {
    return fallback
  }

  const numeric = Number.parseFloat(value)
  return Number.isFinite(numeric) ? numeric : fallback
}

function parseLengthPx(value: unknown): number {
  if (typeof value === 'number') {
    return value
  }

  if (typeof value !== 'string') {
    return 0
  }

  const match = value.trim().match(/^([+-]?\d+(?:\.\d+)?)([a-z%]*)$/i)
  if (!match) {
    return 0
  }

  const amount = Number.parseFloat(match[1])
  const unit = match[2].toLowerCase()

  if (!unit || unit === 'px') {
    return amount
  }

  if (unit === 'mm' || unit === 'cm' || unit === 'm' || unit === 'in') {
    return toMillimeters(amount, unit as 'mm' | 'cm' | 'm' | 'in') / MM_PER_PX
  }

  if (unit === 'pt') {
    return amount * (96 / 72)
  }

  return amount
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (!value) {
    return []
  }

  return Array.isArray(value) ? value : [value]
}

function lineToPath(node: SvgNode): string {
  const x1 = toNumber(node.x1)
  const y1 = toNumber(node.y1)
  const x2 = toNumber(node.x2)
  const y2 = toNumber(node.y2)
  return `M ${x1} ${y1} L ${x2} ${y2}`
}

function rectToPath(node: SvgNode): string {
  const x = toNumber(node.x)
  const y = toNumber(node.y)
  const width = toNumber(node.width)
  const height = toNumber(node.height)
  const x2 = x + width
  const y2 = y + height
  return `M ${x} ${y} L ${x2} ${y} L ${x2} ${y2} L ${x} ${y2} Z`
}

function circleToPath(node: SvgNode): string {
  const cx = toNumber(node.cx)
  const cy = toNumber(node.cy)
  const r = toNumber(node.r)

  if (r <= 0) {
    return ''
  }

  return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy}`
}

function ellipseToPath(node: SvgNode): string {
  const cx = toNumber(node.cx)
  const cy = toNumber(node.cy)
  const rx = toNumber(node.rx)
  const ry = toNumber(node.ry)

  if (rx <= 0 || ry <= 0) {
    return ''
  }

  return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy}`
}

function pointsToPath(points: string, closePath: boolean): string {
  const coordinates = points
    .trim()
    .split(/\s+/)
    .flatMap((pair) => pair.split(','))
    .map((value) => Number.parseFloat(value))
    .filter((value) => Number.isFinite(value))

  if (coordinates.length < 4) {
    return ''
  }

  const chunks: string[] = []
  for (let index = 0; index < coordinates.length; index += 2) {
    const x = coordinates[index]
    const y = coordinates[index + 1]
    if (y === undefined) {
      continue
    }
    chunks.push(`${index === 0 ? 'M' : 'L'} ${x} ${y}`)
  }

  if (closePath) {
    chunks.push('Z')
  }

  return chunks.join(' ')
}

function nodeToPath(nodeName: string, node: SvgNode): string {
  switch (nodeName) {
    case 'path':
      return typeof node.d === 'string' ? node.d : ''
    case 'line':
      return lineToPath(node)
    case 'rect':
      return rectToPath(node)
    case 'circle':
      return circleToPath(node)
    case 'ellipse':
      return ellipseToPath(node)
    case 'polyline':
      return typeof node.points === 'string' ? pointsToPath(node.points, false) : ''
    case 'polygon':
      return typeof node.points === 'string' ? pointsToPath(node.points, true) : ''
    default:
      return ''
  }
}

function walkSvg(node: SvgNode, inheritedTransform: Matrix, segments: Segment[], warnings: string[]): void {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('@_') || key.startsWith(':')) {
      continue
    }

    if (SHAPE_KEYS.has(key)) {
      for (const item of toArray(value as SvgNode | SvgNode[])) {
        const localTransform = parseTransform(
          typeof item.transform === 'string' ? item.transform : undefined,
        )
        const effectiveTransform = combineTransforms(inheritedTransform, localTransform)
        const path = nodeToPath(key, item)

        if (!path) {
          continue
        }

        try {
          const transformedPath = applyMatrixToPath(path, effectiveTransform)
          segments.push(...pathDataToSegments(transformedPath, MM_PER_PX))
        } catch {
          warnings.push(`No se pudo procesar un elemento <${key}>.`)
        }
      }

      continue
    }

    if (key === 'g' || key === 'svg') {
      for (const item of toArray(value as SvgNode | SvgNode[])) {
        const localTransform = parseTransform(
          typeof item.transform === 'string' ? item.transform : undefined,
        )
        walkSvg(item, combineTransforms(inheritedTransform, localTransform), segments, warnings)
      }
    }
  }
}

function getRootNode(parsed: Record<string, unknown>): SvgNode {
  if ('svg' in parsed && typeof parsed.svg === 'object' && parsed.svg !== null) {
    return parsed.svg as SvgNode
  }

  const firstKey = Object.keys(parsed)[0]
  if (!firstKey || typeof parsed[firstKey] !== 'object' || parsed[firstKey] === null) {
    return {}
  }

  return parsed[firstKey] as SvgNode
}

function readSvgDimensions(root: SvgNode): { widthPx: number; heightPx: number } {
  const viewBox = typeof root.viewBox === 'string' ? root.viewBox.trim().split(/[\s,]+/) : []
  if (viewBox.length === 4) {
    const width = Number.parseFloat(viewBox[2])
    const height = Number.parseFloat(viewBox[3])
    if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
      return { widthPx: width, heightPx: height }
    }
  }

  const widthPx = parseLengthPx(root.width)
  const heightPx = parseLengthPx(root.height)

  return {
    widthPx: widthPx > 0 ? widthPx : 1000,
    heightPx: heightPx > 0 ? heightPx : 1000,
  }
}

export function parseSvgContent(content: string): ParseResult {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    parseAttributeValue: true,
    parseTagValue: false,
    trimValues: true,
  })

  const parsed = parser.parse(content) as Record<string, unknown>
  const root = getRootNode(parsed)

  const segments: Segment[] = []
  const warnings: string[] = []

  walkSvg(root, IDENTITY_MATRIX, segments, warnings)

  const { widthPx, heightPx } = readSvgDimensions(root)

  return {
    widthPx,
    heightPx,
    sourceUnit: 'px',
    segments,
    warnings,
  }
}
