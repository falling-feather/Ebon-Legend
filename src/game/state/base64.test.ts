import { describe, expect, it } from 'vitest'
import { decodeBase64Utf8, encodeBase64Utf8 } from './base64'

describe('base64 utf8', () => {
  it('roundtrips unicode safely', () => {
    const input = '黑屋 A Dark Room ✅ 你好'
    const b64 = encodeBase64Utf8(input)
    const out = decodeBase64Utf8(b64)
    expect(out).toBe(input)
  })
})

