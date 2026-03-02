export type Matrix = [number, number, number, number, number, number]

export const IDENTITY_MATRIX: Matrix = [1, 0, 0, 1, 0, 0]

function multiply(a: Matrix, b: Matrix): Matrix {
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ]
}

function parseNumbers(input: string): number[] {
  return input
    .trim()
    .split(/[\s,]+/)
    .map((value) => Number.parseFloat(value))
    .filter((value) => Number.isFinite(value))
}

function parseSingleTransform(kind: string, values: number[]): Matrix {
  switch (kind) {
    case 'matrix': {
      if (values.length === 6) {
        return [values[0], values[1], values[2], values[3], values[4], values[5]]
      }
      return IDENTITY_MATRIX
    }
    case 'translate': {
      const tx = values[0] ?? 0
      const ty = values[1] ?? 0
      return [1, 0, 0, 1, tx, ty]
    }
    case 'scale': {
      const sx = values[0] ?? 1
      const sy = values[1] ?? sx
      return [sx, 0, 0, sy, 0, 0]
    }
    case 'rotate': {
      const deg = values[0] ?? 0
      const rad = (deg * Math.PI) / 180
      const cos = Math.cos(rad)
      const sin = Math.sin(rad)
      if (values.length < 3) {
        return [cos, sin, -sin, cos, 0, 0]
      }

      const cx = values[1]
      const cy = values[2]
      return multiply(multiply([1, 0, 0, 1, cx, cy], [cos, sin, -sin, cos, 0, 0]), [1, 0, 0, 1, -cx, -cy])
    }
    default:
      return IDENTITY_MATRIX
  }
}

export function parseTransform(transform: string | undefined): Matrix {
  if (!transform) {
    return IDENTITY_MATRIX
  }

  const tokens = Array.from(transform.matchAll(/([a-zA-Z]+)\(([^)]+)\)/g))
  if (!tokens.length) {
    return IDENTITY_MATRIX
  }

  let matrix = IDENTITY_MATRIX
  for (const token of tokens) {
    const kind = token[1].toLowerCase()
    const values = parseNumbers(token[2])
    matrix = multiply(matrix, parseSingleTransform(kind, values))
  }

  return matrix
}

export function combineTransforms(parent: Matrix, child: Matrix): Matrix {
  return multiply(parent, child)
}
