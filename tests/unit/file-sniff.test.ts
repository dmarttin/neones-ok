import { describe, expect, it } from 'vitest'

import { detectFormat, isPdfSignature } from '@/utils/file-sniff'

describe('file sniff', () => {
  it('detects svg by content', () => {
    const bytes = new TextEncoder().encode('<svg viewBox="0 0 10 10"></svg>')
    const meta = detectFormat('shape.unknown', 'text/plain', bytes)
    expect(meta.detectedFormat).toBe('svg')
  })

  it('detects pdf signature', () => {
    const bytes = new TextEncoder().encode('%PDF-1.7')
    expect(isPdfSignature(bytes)).toBe(true)
  })

  it('marks ai non compatible without pdf signature', () => {
    const bytes = new TextEncoder().encode('%!PS-Adobe')
    const meta = detectFormat('file.ai', 'application/postscript', bytes)
    expect(meta.detectedFormat).toBe('ai')
    expect(meta.isPdfCompatibleAi).toBe(false)
  })
})
