import { useMemo, useState } from 'react'

import type { CalculationInput, ParseResult } from '@/types/domain'
import { calculateFromParseResult } from '@/utils/calculation'

const initialInput: CalculationInput = {
  realWidth: 100,
  realHeight: 100,
  realUnit: 'cm',
  speed: 120,
  speedUnit: 'mm/min',
  setupMinutes: 5,
  errorMarginPct: 5,
}

interface CostConfig {
  costPerMeter: number
  laborCostPerHour: number
}

const initialCostConfig: CostConfig = {
  costPerMeter: 0,
  laborCostPerHour: 0,
}

export function useCalculation(parseResult: ParseResult | null) {
  const [input, setInput] = useState<CalculationInput>(initialInput)
  const [costConfig, setCostConfig] = useState<CostConfig>(initialCostConfig)

  const result = useMemo(() => {
    if (!parseResult) {
      return null
    }

    if (input.realWidth <= 0 || input.realHeight <= 0 || input.speed <= 0) {
      return null
    }

    return calculateFromParseResult(parseResult, input, {
      costPerMeter: costConfig.costPerMeter,
      laborCostPerHour: costConfig.laborCostPerHour,
    })
  }, [costConfig.costPerMeter, costConfig.laborCostPerHour, input, parseResult])

  return {
    input,
    setInput,
    costConfig,
    setCostConfig,
    result,
  }
}
