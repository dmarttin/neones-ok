import { describe, expect, it } from 'vitest'

import { fromMillimeters, speedToMmPerMinute, toMillimeters } from '@/utils/units'

describe('units helpers', () => {
  it('converts to millimeters', () => {
    expect(toMillimeters(1, 'cm')).toBe(10)
    expect(toMillimeters(1, 'm')).toBe(1000)
    expect(toMillimeters(1, 'in')).toBeCloseTo(25.4)
  })

  it('converts from millimeters', () => {
    expect(fromMillimeters(1000, 'm')).toBe(1)
    expect(fromMillimeters(25.4, 'in')).toBeCloseTo(1)
  })

  it('normalizes speed to mm/min', () => {
    expect(speedToMmPerMinute(10, 'mm/min')).toBe(10)
    expect(speedToMmPerMinute(10, 'cm/min')).toBe(100)
    expect(speedToMmPerMinute(0.5, 'm/min')).toBe(500)
  })
})
