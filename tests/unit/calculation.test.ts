import { describe, expect, it } from 'vitest'

import { calculateFromParseResult } from '@/utils/calculation'
import type { ParseResult } from '@/types/domain'

const baseParseResult: ParseResult = {
  widthPx: 100,
  heightPx: 100,
  sourceUnit: 'px',
  warnings: [],
  segments: [
    { kind: 'line', points: [0, 0, 100, 0], lengthMm: 26.4583333333 },
    { kind: 'line', points: [100, 0, 100, 100], lengthMm: 26.4583333333 },
  ],
}

describe('calculation', () => {
  it('computes time and length with scaling', () => {
    const result = calculateFromParseResult(baseParseResult, {
      realWidth: 20,
      realHeight: 20,
      realUnit: 'cm',
      speed: 100,
      speedUnit: 'mm/min',
      setupMinutes: 5,
      errorMarginPct: 10,
    })

    expect(result.totalLengthM).toBeGreaterThan(0)
    expect(result.estimatedMinutes).toBeGreaterThan(5)
    expect(result.estimatedHours).toBeCloseTo(result.estimatedMinutes / 60)
  })

  it('includes optional cost when configured', () => {
    const result = calculateFromParseResult(
      baseParseResult,
      {
        realWidth: 20,
        realHeight: 20,
        realUnit: 'cm',
        speed: 100,
        speedUnit: 'mm/min',
        setupMinutes: 5,
        errorMarginPct: 0,
      },
      {
        costPerMeter: 50,
        laborCostPerHour: 15,
      },
    )

    expect(result.estimatedCost).toBeDefined()
    expect(result.estimatedCost).toBeGreaterThan(0)
  })
})
