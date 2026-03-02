import { IconClockHour4, IconRulerMeasure, IconAlertTriangle } from '@tabler/icons-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { CalculationResult, ParseResult } from '@/types/domain'

interface ResultsDisplayProps {
  parseResult: ParseResult | null
  result: CalculationResult | null
}

function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = Math.round(minutes % 60)
  return `${hours}h ${mins}m`
}

export function ResultsDisplay({ parseResult, result }: ResultsDisplayProps) {
  if (!parseResult || !result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Resultados</CardTitle>
          <CardDescription>Configura dimensiones y máquina para ver estimaciones.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const segmentRows = parseResult.segments.slice(0, 20)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Resultados de fabricación</CardTitle>
        <CardDescription>Estimación calculada en tiempo real.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="bg-secondary/40">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <IconRulerMeasure className="h-4 w-4" />
                Longitud total
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{result.totalLengthM.toFixed(2)} m</p>
              <p className="text-xs text-muted-foreground">{result.totalLengthMm.toFixed(1)} mm</p>
            </CardContent>
          </Card>

          <Card className="bg-secondary/40">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <IconClockHour4 className="h-4 w-4" />
                Tiempo estimado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{formatMinutes(result.estimatedMinutes)}</p>
              <p className="text-xs text-muted-foreground">{result.estimatedMinutes.toFixed(1)} minutos</p>
            </CardContent>
          </Card>

          <Card className="bg-secondary/40">
            <CardHeader className="pb-2">
              <CardDescription>Costo estimado</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">
                {result.estimatedCost !== undefined ? `€ ${result.estimatedCost.toFixed(2)}` : 'No configurado'}
              </p>
              <p className="text-xs text-muted-foreground">Opcional en v1</p>
            </CardContent>
          </Card>
        </div>

        {result.warnings.length > 0 && (
          <Alert>
            <IconAlertTriangle className="h-4 w-4" />
            <AlertTitle>Advertencias del cálculo</AlertTitle>
            <AlertDescription>
              <ul className="list-disc pl-4">
                {result.warnings.slice(0, 3).map((warning, index) => (
                  <li key={`warning-${index}`}>{warning}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="segments" className="w-full">
          <TabsList>
            <TabsTrigger value="segments">Desglose de segmentos</TabsTrigger>
            <TabsTrigger value="metadata">Metadatos</TabsTrigger>
          </TabsList>
          <TabsContent value="segments" className="space-y-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Longitud (mm)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {segmentRows.map((segment, index) => (
                  <TableRow key={`${segment.kind}-${index}`}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{segment.kind}</Badge>
                    </TableCell>
                    <TableCell>{segment.lengthMm.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
          <TabsContent value="metadata" className="space-y-1 text-sm text-muted-foreground">
            <p>
              Segmentos totales: <strong className="text-foreground">{parseResult.segments.length}</strong>
            </p>
            <p>
              Canvas origen: <strong className="text-foreground">{parseResult.widthPx.toFixed(2)} × {parseResult.heightPx.toFixed(2)} px</strong>
            </p>
            <p>
              Unidad origen: <strong className="text-foreground">{parseResult.sourceUnit}</strong>
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
