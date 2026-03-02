import type { Unit } from '@/types/domain'

export const MM_PER_INCH = 25.4
export const MM_PER_PX = MM_PER_INCH / 96
export const MM_PER_PDF_POINT = MM_PER_INCH / 72

export function toMillimeters(value: number, unit: Unit): number {
  switch (unit) {
    case 'mm':
      return value
    case 'cm':
      return value * 10
    case 'm':
      return value * 1000
    case 'in':
      return value * MM_PER_INCH
    default:
      return value
  }
}

export function fromMillimeters(valueMm: number, unit: Unit): number {
  switch (unit) {
    case 'mm':
      return valueMm
    case 'cm':
      return valueMm / 10
    case 'm':
      return valueMm / 1000
    case 'in':
      return valueMm / MM_PER_INCH
    default:
      return valueMm
  }
}

export function speedToMmPerMinute(value: number, unit: 'mm/min' | 'cm/min' | 'm/min'): number {
  switch (unit) {
    case 'mm/min':
      return value
    case 'cm/min':
      return value * 10
    case 'm/min':
      return value * 1000
    default:
      return value
  }
}
