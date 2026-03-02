import { IconSettings } from '@tabler/icons-react'

import { machinePresets } from '@/config/machinePresets'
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

interface MachineConfigProps {
  input: CalculationInput
  costConfig: { costPerMeter: number; laborCostPerHour: number }
  onInputChange: (next: CalculationInput) => void
  onCostConfigChange: (next: { costPerMeter: number; laborCostPerHour: number }) => void
}

export function MachineConfig({
  input,
  costConfig,
  onInputChange,
  onCostConfigChange,
}: MachineConfigProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <IconSettings className="h-5 w-5 text-primary" />
          Configuración de máquina
        </CardTitle>
        <CardDescription>Define velocidad, setup y margen de seguridad.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <Label>Preset</Label>
          <Select
            onValueChange={(value) => {
              const preset = machinePresets.find((item) => item.name === value)
              if (!preset) {
                return
              }
              onInputChange({
                ...input,
                speed: preset.speed,
                speedUnit: preset.unit,
              })
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecciona preset" />
            </SelectTrigger>
            <SelectContent>
              {machinePresets.map((preset) => (
                <SelectItem key={preset.name} value={preset.name}>
                  {preset.name} - {preset.speed} {preset.unit}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="speed">Velocidad</Label>
          <Input
            id="speed"
            type="number"
            min={0}
            step={0.1}
            value={input.speed}
            onChange={(event) =>
              onInputChange({
                ...input,
                speed: Number.parseFloat(event.target.value) || 0,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Unidad de velocidad</Label>
          <Select
            value={input.speedUnit}
            onValueChange={(value: CalculationInput['speedUnit']) =>
              onInputChange({
                ...input,
                speedUnit: value,
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mm/min">mm/min</SelectItem>
              <SelectItem value="cm/min">cm/min</SelectItem>
              <SelectItem value="m/min">m/min</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="setup">Tiempo de setup (min)</Label>
          <Input
            id="setup"
            type="number"
            min={0}
            step={0.1}
            value={input.setupMinutes}
            onChange={(event) =>
              onInputChange({
                ...input,
                setupMinutes: Number.parseFloat(event.target.value) || 0,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="margin">Margen de error (%)</Label>
          <Input
            id="margin"
            type="number"
            min={0}
            step={0.1}
            value={input.errorMarginPct}
            onChange={(event) =>
              onInputChange({
                ...input,
                errorMarginPct: Number.parseFloat(event.target.value) || 0,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cost-meter">Costo por metro (opcional)</Label>
          <Input
            id="cost-meter"
            type="number"
            min={0}
            step={0.1}
            value={costConfig.costPerMeter}
            onChange={(event) =>
              onCostConfigChange({
                ...costConfig,
                costPerMeter: Number.parseFloat(event.target.value) || 0,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cost-hour">Costo mano de obra/h (opcional)</Label>
          <Input
            id="cost-hour"
            type="number"
            min={0}
            step={0.1}
            value={costConfig.laborCostPerHour}
            onChange={(event) =>
              onCostConfigChange({
                ...costConfig,
                laborCostPerHour: Number.parseFloat(event.target.value) || 0,
              })
            }
          />
        </div>
      </CardContent>
    </Card>
  )
}
