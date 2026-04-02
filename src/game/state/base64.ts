const BASE64_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

function bytesToBase64(bytes: Uint8Array): string {
  let output = ''
  let i = 0

  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2]
    output +=
      BASE64_ALPHABET[(n >> 18) & 63] +
      BASE64_ALPHABET[(n >> 12) & 63] +
      BASE64_ALPHABET[(n >> 6) & 63] +
      BASE64_ALPHABET[n & 63]
  }

  const remaining = bytes.length - i
  if (remaining === 1) {
    const n = bytes[i] << 16
    output +=
      BASE64_ALPHABET[(n >> 18) & 63] +
      BASE64_ALPHABET[(n >> 12) & 63] +
      '=='
  } else if (remaining === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8)
    output +=
      BASE64_ALPHABET[(n >> 18) & 63] +
      BASE64_ALPHABET[(n >> 12) & 63] +
      BASE64_ALPHABET[(n >> 6) & 63] +
      '='
  }

  return output
}

function base64CharToValue(ch: string): number {
  const idx = BASE64_ALPHABET.indexOf(ch)
  return idx
}

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[^A-Za-z0-9+/=]/g, '')
  if (clean.length % 4 !== 0) {
    throw new Error('Invalid base64 length')
  }

  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0
  const byteLen = (clean.length * 3) / 4 - padding
  const out = new Uint8Array(byteLen)

  let outIndex = 0

  for (let i = 0; i < clean.length; i += 4) {
    const c1 = clean[i]
    const c2 = clean[i + 1]
    const c3 = clean[i + 2]
    const c4 = clean[i + 3]

    const v1 = base64CharToValue(c1)
    const v2 = base64CharToValue(c2)
    const v3 = c3 === '=' ? 0 : base64CharToValue(c3)
    const v4 = c4 === '=' ? 0 : base64CharToValue(c4)

    const n = (v1 << 18) | (v2 << 12) | (v3 << 6) | v4

    if (outIndex < byteLen) out[outIndex++] = (n >> 16) & 255
    if (outIndex < byteLen) out[outIndex++] = (n >> 8) & 255
    if (outIndex < byteLen) out[outIndex++] = n & 255
  }

  return out
}

export function encodeBase64Utf8(input: string): string {
  const bytes = new TextEncoder().encode(input)
  return bytesToBase64(bytes).replace(/\s/g, '')
}

export function decodeBase64Utf8(b64: string): string {
  const bytes = base64ToBytes(b64)
  return new TextDecoder().decode(bytes)
}

