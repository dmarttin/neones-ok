import type { SupportedFormat, UploadFileMeta } from '@/types/domain'

const PDF_SIGNATURE = '%PDF-'

function decodeAscii(bytes: Uint8Array): string {
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes)
}

function looksLikeSvg(bytes: Uint8Array): boolean {
  const sample = decodeAscii(bytes).trimStart().toLowerCase()
  return sample.startsWith('<svg') || sample.startsWith('<?xml') || sample.includes('<svg')
}

export function isPdfSignature(bytes: Uint8Array): boolean {
  if (bytes.length < PDF_SIGNATURE.length) {
    return false
  }

  const head = decodeAscii(bytes.subarray(0, PDF_SIGNATURE.length))
  return head === PDF_SIGNATURE
}

export function detectFormat(fileName: string, mime: string, bytes: Uint8Array): UploadFileMeta {
  const ext = fileName.toLowerCase().split('.').pop() ?? ''
  const byExt = ext === 'svg' ? 'svg' : ext === 'pdf' ? 'pdf' : ext === 'ai' ? 'ai' : 'unknown'
  const hasPdfSignature = isPdfSignature(bytes)
  const hasSvgSignature = looksLikeSvg(bytes.subarray(0, 512))

  let detectedFormat: SupportedFormat | 'unknown' = 'unknown'

  if (byExt === 'svg' || mime.includes('svg') || hasSvgSignature) {
    detectedFormat = 'svg'
  } else if (byExt === 'pdf' || mime.includes('pdf')) {
    detectedFormat = 'pdf'
  } else if (byExt === 'ai') {
    detectedFormat = 'ai'
  } else if (hasPdfSignature) {
    detectedFormat = 'pdf'
  }

  return {
    name: fileName,
    sizeBytes: bytes.byteLength,
    mime,
    detectedFormat,
    isPdfCompatibleAi: detectedFormat === 'ai' ? hasPdfSignature : false,
  }
}
