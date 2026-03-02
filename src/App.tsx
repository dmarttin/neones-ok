import {
  IconBolt,
  IconBrandTabler,
  IconCalculator,
  IconInfoCircle,
  IconSettings,
} from '@tabler/icons-react'

import { DimensionInput } from '@/components/DimensionInput'
import { FileUploader } from '@/components/FileUploader'
import { MachineConfig } from '@/components/MachineConfig'
import { ResultsDisplay } from '@/components/ResultsDisplay'
import { VectorPreview } from '@/components/VectorPreview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { env } from '@/config/env'
import { useCalculation } from '@/hooks/useCalculation'
import { useFileUpload } from '@/hooks/useFileUpload'

function App() {
  const upload = useFileUpload()
  const calculation = useCalculation(upload.parseResult)

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-[radial-gradient(circle_at_10%_20%,hsl(var(--secondary))_0%,transparent_40%),radial-gradient(circle_at_90%_10%,hsl(var(--primary)/0.2)_0%,transparent_35%),linear-gradient(180deg,hsl(var(--background))_0%,hsl(var(--muted))_100%)] pb-16">
        <header className="border-b bg-background/70 backdrop-blur">
          <div className="container flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-primary/10 p-2 text-primary">
                <IconBolt className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-semibold leading-tight">{env.appName}</h1>
                <p className="text-xs text-muted-foreground">Cálculo vectorial para fabricación de neón</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="hidden sm:inline-flex">
                React + Vite + Worker
              </Badge>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <IconInfoCircle className="mr-2 h-4 w-4" />
                    Método
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Cómo se calcula</DialogTitle>
                    <DialogDescription>
                      Se parsea el archivo, se extraen paths, se calcula longitud por segmento y se aplica
                      escala real + velocidad de máquina.
                    </DialogDescription>
                  </DialogHeader>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>

        <main className="container space-y-6 pt-8">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-6">
              <FileUploader
                isLoading={upload.isLoading}
                fileMeta={upload.fileMeta}
                error={upload.error}
                onFileSelected={upload.uploadFile}
                onReset={upload.reset}
              />

              <DimensionInput input={calculation.input} onChange={calculation.setInput} />

              <MachineConfig
                input={calculation.input}
                costConfig={calculation.costConfig}
                onInputChange={calculation.setInput}
                onCostConfigChange={calculation.setCostConfig}
              />
            </div>

            <div className="space-y-6">
              <VectorPreview isLoading={upload.isLoading} parseResult={upload.parseResult} />
              <ResultsDisplay parseResult={upload.parseResult} result={calculation.result} />
            </div>
          </div>

          <footer className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-4 text-xs text-muted-foreground">
            <IconBrandTabler className="h-4 w-4" />
            <span>Iconografía: Tabler Icons</span>
            <IconCalculator className="h-4 w-4" />
            <span>Pipeline con validación de firmas y parser en Web Worker.</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex cursor-help items-center gap-1 rounded bg-secondary px-2 py-1 text-foreground">
                  <IconSettings className="h-3.5 w-3.5" />
                  límite archivo
                </span>
              </TooltipTrigger>
              <TooltipContent>{Math.round(env.maxFileSize / (1024 * 1024))}MB por defecto</TooltipContent>
            </Tooltip>
          </footer>
        </main>
      </div>
    </TooltipProvider>
  )
}

export default App
