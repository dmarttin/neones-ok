import { SVGPathData, type SVGCommand } from 'svg-pathdata'

import type { Segment } from '@/types/domain'
import { arcLength, cubicLength, lineLength, quadraticLength } from '@/utils/geometry'

export function applyMatrixToPath(pathData: string, matrix: [number, number, number, number, number, number]): string {
  return new SVGPathData(pathData).toAbs().matrix(...matrix).encode()
}

export function pathDataToSegments(pathData: string, mmPerInputUnit: number): Segment[] {
  const commands = new SVGPathData(pathData).toAbs().commands
  return commandsToSegments(commands, mmPerInputUnit)
}

export function commandsToSegments(commands: SVGCommand[], mmPerInputUnit: number): Segment[] {
  const segments: Segment[] = []
  let x = 0
  let y = 0
  let startX = 0
  let startY = 0

  for (const command of commands) {
    switch (command.type) {
      case SVGPathData.MOVE_TO: {
        x = command.x
        y = command.y
        startX = x
        startY = y
        break
      }
      case SVGPathData.LINE_TO: {
        const nextX = command.x
        const nextY = command.y
        segments.push({
          kind: 'line',
          points: [x, y, nextX, nextY],
          lengthMm: lineLength(x, y, nextX, nextY) * mmPerInputUnit,
        })
        x = nextX
        y = nextY
        break
      }
      case SVGPathData.QUAD_TO: {
        const nextX = command.x
        const nextY = command.y
        segments.push({
          kind: 'quadratic',
          points: [x, y, command.x1, command.y1, nextX, nextY],
          lengthMm:
            quadraticLength(x, y, command.x1, command.y1, nextX, nextY) * mmPerInputUnit,
        })
        x = nextX
        y = nextY
        break
      }
      case SVGPathData.CURVE_TO: {
        const nextX = command.x
        const nextY = command.y
        segments.push({
          kind: 'cubic',
          points: [x, y, command.x1, command.y1, command.x2, command.y2, nextX, nextY],
          lengthMm:
            cubicLength(x, y, command.x1, command.y1, command.x2, command.y2, nextX, nextY) *
            mmPerInputUnit,
        })
        x = nextX
        y = nextY
        break
      }
      case SVGPathData.ARC: {
        const nextX = command.x
        const nextY = command.y
        const largeArc = command.lArcFlag ? 1 : 0
        const sweep = command.sweepFlag ? 1 : 0
        segments.push({
          kind: 'arc',
          points: [
            x,
            y,
            command.rX,
            command.rY,
            command.xRot,
            largeArc,
            sweep,
            nextX,
            nextY,
          ],
          lengthMm:
            arcLength(
              x,
              y,
              command.rX,
              command.rY,
              command.xRot,
              largeArc,
              sweep,
              nextX,
              nextY,
            ) * mmPerInputUnit,
        })
        x = nextX
        y = nextY
        break
      }
      case SVGPathData.CLOSE_PATH: {
        if (x !== startX || y !== startY) {
          segments.push({
            kind: 'line',
            points: [x, y, startX, startY],
            lengthMm: lineLength(x, y, startX, startY) * mmPerInputUnit,
          })
          x = startX
          y = startY
        }
        break
      }
      default:
        break
    }
  }

  return segments
}
