import { describe, expect, it } from 'vitest'
import { validateLedger } from './service'
import type { Transaction } from './types'

const purchase: Transaction = {
  id: 'buy', schemaVersion: 1, type: 'buy', category: 'practice',
  symbol: 'S', company: '', market: 'PSE', currency: 'PHP',
  date: '2025-01-01T00:00:00Z', quantity: 4, price: 100, fees: 0,
  feeSource: 'actual', notes: '', createdAt: '2025-01-01T00:00:00Z',
  updatedAt: '2025-01-01T00:00:00Z',
}
const sale: Transaction = { ...purchase, id: 'sell', type: 'sell', date: '2025-01-02T00:00:00Z' }

describe('transaction entry validation', () => {
  it('accepts a practice sale backed by an earlier practice purchase', () => {
    expect(validateLedger([purchase, sale])).toBeNull()
  })

  it('rejects a practice sale without practice shares even if actual shares exist', () => {
    expect(validateLedger([{ ...purchase, category: 'actual' }, sale])).toContain('The practice ledger holds 0 shares')
  })

  it('explains a missing fee source in plain language', () => {
    expect(validateLedger([{ ...purchase, feeSource: undefined } as unknown as Transaction]))
      .toBe('Select whether the fee was recorded or estimated.')
  })
})
