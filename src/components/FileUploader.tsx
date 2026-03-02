import { useRef, useState } from 'react'
import {
  IconAlertTriangle,
  IconCheck,
  IconFileTypePdf,
  IconPhoto,
  IconUpload,
  IconVector,
} from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import type { UploadFileMeta } from '@/types/domain'

interface FileUploaderProps {
  isLoading: boolean
  fileMeta: UploadFileMeta | null
  error: { code: string; message: string } | null
  onFileSelected: (file: File) => Promise<void>
  onReset: () => void
}

export function FileUploader({
  isLoading,
  fileMeta,
  error,
  onFileSelected,
  onReset,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)

  const chooseFile = () => {
    inputRef.current?.click()
  }

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) {
      return
    }
    await onFileSelected(file)
  }

  return (
    <Card className="border-2 border-dashed border-primary/20 bg-gradient-to-br from-card to-secondary/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <IconUpload className="h-6 w-6 text-primary" />
          Cargar diseño vectorial
        </CardTitle>
        <CardDescription>
          Soporte para <code>.svg</code>, <code>.pdf</code> y <code>.ai</code> PDF-compatible.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={async (event) => {
            event.preventDefault()
            setDragging(false)
            await handleFiles(event.dataTransfer.files)
          }}
          className={
            dragging
              ? 'rounded-md border-2 border-primary bg-primary/10 p-8 text-center transition-colors'
              : 'rounded-md border-2 border-dashed border-muted-foreground/20 p-8 text-center transition-colors'
          }
        >
          <div className="mb-4 flex justify-center">
            <IconVector className="h-10 w-10 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">
            Arrastra y suelta tu archivo aquí o selecciónalo manualmente.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button onClick={chooseFile} disabled={isLoading}>
              <IconUpload className="mr-2 h-4 w-4" />
              Seleccionar archivo
            </Button>
            {(fileMeta || error) && (
              <Button variant="outline" onClick={onReset} disabled={isLoading}>
                Limpiar
              </Button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept=".svg,.pdf,.ai"
            onChange={(event) => {
              void handleFiles(event.target.files)
            }}
          />
        </div>

        {isLoading && (
          <div className="space-y-2">
            <Progress value={70} />
            <p className="text-xs text-muted-foreground">Procesando archivo en Web Worker...</p>
          </div>
        )}

        {fileMeta && !error && (
          <Alert>
            <IconCheck className="h-4 w-4" />
            <AlertTitle>Archivo validado</AlertTitle>
            <AlertDescription>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="secondary">{fileMeta.name}</Badge>
                <Badge variant="outline">{Math.round(fileMeta.sizeBytes / 1024)} KB</Badge>
                <Badge>{fileMeta.detectedFormat.toUpperCase()}</Badge>
                {fileMeta.detectedFormat === 'ai' && (
                  <Badge variant={fileMeta.isPdfCompatibleAi ? 'secondary' : 'destructive'}>
                    {fileMeta.isPdfCompatibleAi ? 'PDF-compatible' : 'No compatible'}
                  </Badge>
                )}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive">
            <IconAlertTriangle className="h-4 w-4" />
            <AlertTitle>{error.code}</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <IconPhoto className="h-4 w-4" />
          <span>Las imágenes rasterizadas se ignoran.</span>
          <IconFileTypePdf className="h-4 w-4" />
          <span>PDF/AI: se procesa la página 1 en v1.</span>
        </div>
      </CardContent>
    </Card>
  )
}
