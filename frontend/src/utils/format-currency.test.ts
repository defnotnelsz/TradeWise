import { describe, expect, it } from 'vitest'
import { formatPHP } from '@/utils/format-currency'

describe('formatPHP', () => {
  it('formats peso amounts to two decimal places', () => {
    expect(formatPHP(1234.5)).toContain('1,234.50')
  })

  it('rejects non-finite values', () => {
    expect(() => formatPHP(Number.POSITIVE_INFINITY)).toThrow(RangeError)
  })
})
