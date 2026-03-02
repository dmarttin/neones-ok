import { svgPathProperties } from 'svg-path-properties'

function pathLength(path: string): number {
  const properties = new svgPathProperties(path)
  return properties.getTotalLength()
}

export function lineLength(x1: number, y1: number, x2: number, y2: number): number {
  return Math.hypot(x2 - x1, y2 - y1)
}

export function quadraticLength(x0: number, y0: number, x1: number, y1: number, x: number, y: number): number {
  return pathLength(`M ${x0} ${y0} Q ${x1} ${y1} ${x} ${y}`)
}

export function cubicLength(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x: number,
  y: number,
): number {
  return pathLength(`M ${x0} ${y0} C ${x1} ${y1} ${x2} ${y2} ${x} ${y}`)
}

export function arcLength(
  x0: number,
  y0: number,
  rx: number,
  ry: number,
  xAxisRotation: number,
  largeArc: number,
  sweep: number,
  x: number,
  y: number,
): number {
  return pathLength(`M ${x0} ${y0} A ${rx} ${ry} ${xAxisRotation} ${largeArc} ${sweep} ${x} ${y}`)
}
