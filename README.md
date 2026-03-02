# Calculadora de Neón

Aplicación web para estimar longitud total de trazado vectorial y tiempo de fabricación de neón a partir de archivos `.svg`, `.pdf` y `.ai` (PDF-compatible).

## Stack

- React 19 + Vite 7 + TypeScript
- TailwindCSS + componentes estilo shadcn/ui
- `@tabler/icons-react` para toda la iconografía
- Parsing en `Web Worker`
- `pdfjs-dist` para PDF/AI
- `fast-xml-parser` + `svg-pathdata` para SVG
- Vitest + Playwright + GitHub Actions CI

## Requisitos

- Node.js >= 18
- Corepack habilitado (`corepack enable`)

## Instalación

```bash
corepack pnpm install
```

## Variables de entorno

Copia `.env.example` a `.env` si quieres personalizar:

```env
VITE_APP_NAME=Calculadora de Neón
VITE_MAX_FILE_SIZE=10485760
VITE_SUPPORTED_FORMATS=.ai,.svg,.pdf
```

## Desarrollo

```bash
corepack pnpm dev
```

App disponible en `http://localhost:5173`.

## Comandos de calidad

```bash
# Lint
corepack pnpm lint

# Typecheck
corepack pnpm typecheck

# Unit + integración
corepack pnpm test

# Build producción
corepack pnpm build

# E2E smoke (Playwright)
corepack pnpm test:e2e

# Pipeline local completo
corepack pnpm check
```

## Soporte de formatos (v1)

- SVG: paths + formas básicas (`line`, `rect`, `circle`, `ellipse`, `polyline`, `polygon`) y transforms comunes.
- PDF: extracción de paths vectoriales de la página 1.
- AI: soportado solo si el archivo contiene cabecera PDF (`%PDF-`).

## Contratos de dominio

Archivo: `src/types/domain.ts`

- `SupportedFormat = "svg" | "pdf" | "ai"`
- `Segment` con `kind`, `points`, `lengthMm`
- `ParseResult` con `widthPx`, `heightPx`, `segments`, `warnings`
- `CalculationInput` y `CalculationResult`
- Contrato del worker: `ParserRequest` / `ParserResponse`

## Códigos de error funcional

- `ERR_UNSUPPORTED_FORMAT`
- `ERR_AI_NOT_PDF_COMPATIBLE`
- `ERR_PARSER_EMPTY_PATHS`
- `ERR_FILE_TOO_LARGE`
- `ERR_PDF_OPERATOR_UNSUPPORTED`

## Pruebas incluidas

- Unitarias: unidades, validación de firmas, cálculo.
- Integración: parseo real con fixtures (`simple.svg`, `curves.svg`, `sample.pdf`, `sample-pdf-compatible.ai`, `invalid.ai`).
- E2E smoke: carga válida SVG, rechazo AI inválido, responsive móvil.

## CI

Workflow: `.github/workflows/ci.yml`

Pipeline:

1. install
2. lint
3. typecheck
4. test
5. build
6. playwright smoke

Se sube `playwright-report` como artefacto.

## Troubleshooting

| Problema | Diagnóstico | Solución |
|---|---|---|
| No carga `.ai` | `ERR_AI_NOT_PDF_COMPATIBLE` | Reexportar desde Illustrator con opción PDF-compatible activada. |
| Error por tamaño | `ERR_FILE_TOO_LARGE` | Reducir archivo o subir `VITE_MAX_FILE_SIZE`. |
| Resultado vacío | `ERR_PARSER_EMPTY_PATHS` | Verificar que el archivo tenga vectores reales, no imágenes rasterizadas. |
| E2E falla por navegador | Playwright sin browser | Ejecutar `corepack pnpm exec playwright install chromium`. |

## Definition of Done actual

- Soporte funcional `SVG + PDF + AI PDF-compatible`
- UI completa con componentes estilo shadcn/ui
- Iconografía Tabler en toda la app
- Parsing en Web Worker con manejo de errores tipado
- Tests unit + integración + e2e smoke en verde
- CI bloqueante configurada
