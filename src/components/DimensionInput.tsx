import { IconDimensions } from '@tabler/icons-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { CalculationInput } from '@/types/domain'

interface DimensionInputProps {
  input: CalculationInput
  onChange: (next: CalculationInput) => void
}

export function DimensionInput({ input, onChange }: DimensionInputProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <IconDimensions className="h-5 w-5 text-primary" />
          Dimensiones reales
        </CardTitle>
        <CardDescription>Estas medidas definen la escala final del cálculo.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="real-width">Ancho</Label>
          <Input
            id="real-width"
            type="number"
            min={0}
            step={0.1}
            value={input.realWidth}
            onChange={(event) =>
              onChange({
                ...input,
                realWidth: Number.parseFloat(event.target.value) || 0,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="real-height">Alto</Label>
          <Input
            id="real-height"
            type="number"
            min={0}
            step={0.1}
            value={input.realHeight}
            onChange={(event) =>
              onChange({
                ...input,
                realHeight: Number.parseFloat(event.target.value) || 0,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Unidad</Label>
          <Select
            value={input.realUnit}
            onValueChange={(value: CalculationInput['realUnit']) => onChange({ ...input, realUnit: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Unidad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mm">Milímetros (mm)</SelectItem>
              <SelectItem value="cm">Centímetros (cm)</SelectItem>
              <SelectItem value="m">Metros (m)</SelectItem>
              <SelectItem value="in">Pulgadas (in)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  )
}
