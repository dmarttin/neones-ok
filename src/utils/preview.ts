import type { Segment } from '@/types/domain'

export function segmentToPath(segment: Segment): string {
  switch (segment.kind) {
    case 'line': {
      const [x1, y1, x2, y2] = segment.points
      return `M ${x1} ${y1} L ${x2} ${y2}`
    }
    case 'quadratic': {
      const [x0, y0, x1, y1, x, y] = segment.points
      return `M ${x0} ${y0} Q ${x1} ${y1} ${x} ${y}`
    }
    case 'cubic': {
      const [x0, y0, x1, y1, x2, y2, x, y] = segment.points
      return `M ${x0} ${y0} C ${x1} ${y1} ${x2} ${y2} ${x} ${y}`
    }
    case 'arc': {
      const [x0, y0, rx, ry, rotation, largeArc, sweep, x, y] = segment.points
      return `M ${x0} ${y0} A ${rx} ${ry} ${rotation} ${largeArc} ${sweep} ${x} ${y}`
    }
    default:
      return ''
  }
}

export function getPreviewBounds(segments: Segment[]): {
  minX: number
  minY: number
  width: number
  height: number
} {
  let minX = Number.POSITIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY

  for (const segment of segments) {
    for (let index = 0; index < segment.points.length; index += 2) {
      const x = segment.points[index]
      const y = segment.points[index + 1]
      if (x === undefined || y === undefined) {
        continue
      }
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return { minX: 0, minY: 0, width: 1000, height: 1000 }
  }

  return {
    minX,
    minY,
    width: Math.max(maxX - minX, 1),
    height: Math.max(maxY - minY, 1),
  }
}
