import fs from 'node:fs/promises'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { parsePdfContent } from '@/parsers/pdf-parser'
import { parseSvgContent } from '@/parsers/svg-parser'
import { detectFormat } from '@/utils/file-sniff'

const fixturesDir = path.resolve(process.cwd(), 'tests/fixtures')

async function readFixture(name: string): Promise<Uint8Array> {
  const buffer = await fs.readFile(path.join(fixturesDir, name))
  return new Uint8Array(buffer)
}

describe('parser integration', () => {
  it('parses simple svg fixture', async () => {
    const bytes = await readFixture('simple.svg')
    const content = new TextDecoder().decode(bytes)
    const result = parseSvgContent(content)

    expect(result.segments.length).toBeGreaterThan(0)
    expect(result.widthPx).toBeGreaterThan(0)
    expect(result.heightPx).toBeGreaterThan(0)
  })

  it('parses curves svg fixture', async () => {
    const bytes = await readFixture('curves.svg')
    const content = new TextDecoder().decode(bytes)
    const result = parseSvgContent(content)

    expect(result.segments.some((segment) => segment.kind === 'cubic' || segment.kind === 'quadratic')).toBe(
      true,
    )
  })

  it('parses pdf fixture', async () => {
    const bytes = await readFixture('sample.pdf')
    const result = await parsePdfContent(bytes)

    expect(result.segments.length).toBeGreaterThan(0)
    expect(result.widthPx).toBeGreaterThan(0)
  })

  it('parses ai pdf-compatible fixture as pdf', async () => {
    const bytes = await readFixture('sample-pdf-compatible.ai')
    const meta = detectFormat('sample-pdf-compatible.ai', 'application/octet-stream', bytes)

    expect(meta.detectedFormat).toBe('ai')
    expect(meta.isPdfCompatibleAi).toBe(true)

    const result = await parsePdfContent(bytes)
    expect(result.segments.length).toBeGreaterThan(0)
  })

  it('detects invalid ai fixture', async () => {
    const bytes = await readFixture('invalid.ai')
    const meta = detectFormat('invalid.ai', 'application/postscript', bytes)

    expect(meta.detectedFormat).toBe('ai')
    expect(meta.isPdfCompatibleAi).toBe(false)
  })
})
