import { IconVector } from '@tabler/icons-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { ParseResult } from '@/types/domain'
import { getPreviewBounds, segmentToPath } from '@/utils/preview'

interface VectorPreviewProps {
  isLoading: boolean
  parseResult: ParseResult | null
}

export function VectorPreview({ isLoading, parseResult }: VectorPreviewProps) {
  const segments = parseResult?.segments.slice(0, 600) ?? []
  const bounds = getPreviewBounds(segments)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <IconVector className="h-5 w-5 text-primary" />
          Vista previa
        </CardTitle>
        <CardDescription>Se renderizan hasta 600 segmentos para mantener fluidez.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && <Skeleton className="h-[320px] w-full" />}

        {!isLoading && !parseResult && (
          <div className="flex h-[320px] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
            Carga un archivo para visualizar el trazado.
          </div>
        )}

        {!isLoading && parseResult && (
          <div className="overflow-hidden rounded-md border bg-muted/20">
            <svg
              viewBox={`${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`}
              className="h-[320px] w-full"
              role="img"
              aria-label="Vista previa vectorial"
            >
              <rect
                x={bounds.minX}
                y={bounds.minY}
                width={bounds.width}
                height={bounds.height}
                fill="transparent"
              />
              <g stroke="hsl(var(--primary))" strokeWidth="1.4" fill="none" strokeLinecap="round">
                {segments.map((segment, index) => (
                  <path key={`${segment.kind}-${index}`} d={segmentToPath(segment)} />
                ))}
              </g>
            </svg>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
