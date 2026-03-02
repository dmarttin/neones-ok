import path from 'node:path'

import { expect, test } from '@playwright/test'

const fixture = (name: string) => path.resolve(process.cwd(), 'tests/fixtures', name)

test('processes valid SVG and shows results', async ({ page }) => {
  await page.goto('/')

  await page.locator('input[type="file"]').setInputFiles(fixture('simple.svg'))

  await expect(page.getByText('Archivo validado')).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText('Resultados de fabricación')).toBeVisible()
  await expect(page.getByText('Longitud total')).toBeVisible()
  await expect(page.getByText('Tiempo estimado')).toBeVisible()
})

test('rejects invalid AI file', async ({ page }) => {
  await page.goto('/')

  await page.locator('input[type="file"]').setInputFiles(fixture('invalid.ai'))

  await expect(page.getByText('ERR_AI_NOT_PDF_COMPATIBLE')).toBeVisible()
})

test('renders correctly on mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await expect(page.getByText('Calculadora de Neón')).toBeVisible()
  await expect(page.getByText('Cargar diseño vectorial')).toBeVisible()
})
