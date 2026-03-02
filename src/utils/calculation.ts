import type { CalculationInput, CalculationResult, ParseResult } from '@/types/domain'
import { MM_PER_PX, speedToMmPerMinute, toMillimeters } from '@/utils/units'

export function calculateFromParseResult(
  parseResult: ParseResult,
  input: CalculationInput,
  options?: { costPerMeter?: number; laborCostPerHour?: number },
): CalculationResult {
  const baseLengthMm = parseResult.segments.reduce((acc, segment) => acc + segment.lengthMm, 0)
  const parsedWidthMm = parseResult.widthPx * MM_PER_PX
  const parsedHeightMm = parseResult.heightPx * MM_PER_PX

  const targetWidthMm = toMillimeters(input.realWidth, input.realUnit)
  const targetHeightMm = toMillimeters(input.realHeight, input.realUnit)

  const scaleX = parsedWidthMm > 0 ? targetWidthMm / parsedWidthMm : 1
  const scaleY = parsedHeightMm > 0 ? targetHeightMm / parsedHeightMm : 1
  const lengthScale = (scaleX + scaleY) / 2
  const totalLengthMm = baseLengthMm * lengthScale

  const speedMmMin = speedToMmPerMinute(input.speed, input.speedUnit)
  const rawMinutes = totalLengthMm / speedMmMin + input.setupMinutes
  const estimatedMinutes = rawMinutes * (1 + input.errorMarginPct / 100)

  const warnings = [...parseResult.warnings]
  if (Math.abs(scaleX - scaleY) > 0.05) {
    warnings.push(
      'Se detectó escalado no uniforme entre ancho y alto. La longitud se aproximó usando escala media.',
    )
  }

  let estimatedCost: number | undefined
  const costPerMeter = options?.costPerMeter ?? 0
  const laborCostPerHour = options?.laborCostPerHour ?? 0

  if (costPerMeter > 0 || laborCostPerHour > 0) {
    estimatedCost = (totalLengthMm / 1000) * costPerMeter + (estimatedMinutes / 60) * laborCostPerHour
  }

  return {
    totalLengthMm,
    totalLengthM: totalLengthMm / 1000,
    estimatedMinutes,
    estimatedHours: estimatedMinutes / 60,
    estimatedCost,
    warnings,
  }
}
