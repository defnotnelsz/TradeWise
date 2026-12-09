import { describe, expect, it, vi } from 'vitest'
import { appendEvent, archiveAccount, availableShares, previewOrder, replayAccount, virtualSummary } from './engine'
import { drawdowns, performance } from './analytics'
import { defaultSettings, makeAccount, type Account, type OrderInput } from './model'
import { commitBook, loadBook, parseBook, paperKey } from './storage'
import { parseLearningBackup, parsePaperBackup } from './backup'
import { emptyLearning } from '@/features/learning/storage'

const at = '2026-12-09T00:00:00.000Z'
const fees = { ...defaultSettings.fees, commissionPercent: 0, vatPercent: 0, minimumCommission: 0,
  exchangeFeePercent: 0, clearingFeePercent: 0, transactionTaxPercent: 0, additionalBuyingCharges: 30, additionalSellingCharges: 20 }
const fresh = (capital = 10000) => makeAccount('main', at, capital, { ...defaultSettings, fees })
const market = (account: Account, price: number, id: string) => appendEvent(account, { type: 'price', symbol: 'TEST', price, id, at, recordedAt: at })
const input = (custom: Partial<OrderInput> = {}): OrderInput => ({
  symbol: 'TEST', company: '', side: 'buy', kind: 'market', quantity: 20, trigger: null,
  fees, feeKind: 'custom', lot: 1, tick: 0, slippage: 0, ...custom,
})
const order = (account: Account, id: string, custom?: Partial<OrderInput>) => appendEvent(account, { type: 'order', id, order: input(custom), recordedAt: at })
const cancel = (account: Account, orderId: string) => appendEvent(account, { type: 'cancel', id: 'cancel-' + orderId, orderId, recordedAt: at })

describe('paper account reconciliation', () => {
  it('reconciles initial capital, purchase, marking to price, partial sale and complete closure', () => {
    let account = fresh()
    expect(virtualSummary(replayAccount(account))).toMatchObject({ buyingPower: 10000, holdingsValue: 0, equity: 10000, realized: 0, unrealized: 0, returnPercent: 0 })
    account = order(market(account, 100, 'price-1'), 'buy')
    let state = replayAccount(account)
    expect(state.cash).toBe(7970)
    expect(state.holdings[0]).toMatchObject({ quantity: 20, averageCost: 101.5, costBasis: 2030 })
    expect(virtualSummary(state)).toMatchObject({ holdingsValue: 2000, unrealized: -30, equity: 9970 })
    account = market(account, 110, 'price-2')
    expect(virtualSummary(replayAccount(account))).toMatchObject({ holdingsValue: 2200, unrealized: 170, equity: 10170, returnPercent: 1.7 })
    account = order(account, 'sell-1', { side: 'sell', quantity: 10 })
    state = replayAccount(account)
    expect(state.cash).toBe(9050)
    expect(state.executions.at(-1)).toMatchObject({ gross: 1100, fees: 20, cashEffect: 1080, realized: 65 })
    expect(state.holdings[0]).toMatchObject({ quantity: 10, costBasis: 1015 })
    expect(virtualSummary(state)).toMatchObject({ unrealized: 85, equity: 10150 })
    const totals = virtualSummary(state)
    expect(totals.equity! - state.account.startingCapital).toBe(totals.realized + totals.unrealized!)
    expect(performance(state).count).toBe(0)
    account = order(market(account, 95, 'price-3'), 'sell-2', { side: 'sell', quantity: 10 })
    state = replayAccount(account)
    expect(state.executions.at(-1)).toMatchObject({ gross: 950, cashEffect: 930, realized: -85 })
    expect(state.holdings[0]).toMatchObject({ quantity: 0, costBasis: 0 })
    expect(virtualSummary(state)).toMatchObject({ realized: -20, equity: 9980, holdingsValue: 0, returnPercent: -0.2, fees: 70 })
    expect(performance(state)).toMatchObject({ count: 1, losses: 1, averageOutcome: -20 })
  })
  it('marks missing prices as incomplete', () => {
    const state = replayAccount(order(market(fresh(), 100, 'price'), 'buy'))
    state.latest.clear()
    expect(virtualSummary(state)).toMatchObject({ holdingsValue: null, equity: null, returnPercent: null })
  })
  it('models slippage as part of the price exactly once', () => {
    const state = replayAccount(order(market(fresh(), 100, 'price'), 'buy', {
      quantity: 10, slippage: 1, fees: { ...fees, additionalBuyingCharges: 0 },
    }))
    expect(state.executions[0]).toMatchObject({ price: 101, gross: 1010, fees: 0, slippageCost: 10, cashEffect: -1010 })
    expect(state.cash).toBe(8990)
  })
  it('calculates observed drawdown from valid peaks', () => {
    const values = [10000, 11000, null, 9900, 10500]
    const points = drawdowns(values.map((equity, sequence) => ({ accountId: 'a', at, sequence, cash: 0, holdingsValue: equity, equity })))
    expect(Math.max(...points.map(item => item.drawdown))).toBe(10)
    expect(points).toHaveLength(4)
  })
})

describe('order processing', () => {
  it('rejects insufficient buying power, unpriced market orders, and oversells', () => {
    const unpriced = order(fresh(1000), 'no-price')
    const state = replayAccount(order(order(market(unpriced, 100, 'price'), 'buy', {
      quantity: 10, fees: { ...fees, additionalBuyingCharges: 20 },
    }), 'sell', { side: 'sell', quantity: 1 }))
    expect(state.orders.map(item => item.status)).toEqual(['rejected', 'rejected', 'rejected'])
    expect(state.cash).toBe(1000)
    expect(state.executions).toEqual([])
  })
  it('reserves buy cash, rejects competing orders, and releases reservations on cancellation', () => {
    let account = order(fresh(), 'limit', { kind: 'limit', trigger: 100 })
    expect(virtualSummary(replayAccount(account))).toMatchObject({ reserved: 2030, buyingPower: 7970, equity: 10000 })
    account = order(account, 'competing', { kind: 'limit', trigger: 100, quantity: 80 })
    expect(replayAccount(account).orders[1].status).toBe('rejected')
    account = cancel(account, 'limit')
    account = market(account, 95, 'trigger')
    expect(virtualSummary(replayAccount(account))).toMatchObject({ reserved: 0, buyingPower: 10000, positions: 0 })
    expect(replayAccount(account).executions).toHaveLength(0)
  })
  it('fills once at an eligible buying limit and replays the same balance after refresh', () => {
    let account = order(fresh(), 'limit', { kind: 'limit', trigger: 100 })
    account = market(market(account, 105, 'high-1'), 102, 'high-2')
    expect(replayAccount(account).orders[0].status).toBe('pending')
    account = market(account, 98, 'eligible')
    expect(market(account, 98, 'eligible')).toBe(account)
    const state = replayAccount(parseBook(JSON.parse(JSON.stringify({ version: 1, activeId: account.id, accounts: [account] }))).accounts[0])
    expect(state.executions).toHaveLength(1)
    expect(state.executions[0]).toMatchObject({ price: 98, cashEffect: -1990 })
    expect(state.cash).toBe(8010)
    expect(virtualSummary(state).reserved).toBe(0)
    expect(() => cancel(account, 'limit')).toThrow('Only a pending order')
  })
  it('prevents adverse slippage from crossing buy and sell limits', () => {
    let account = order(fresh(), 'buy', { kind: 'limit', trigger: 100, slippage: 1 })
    account = market(account, 100, 'blocked-buy')
    expect(replayAccount(account).orders[0].status).toBe('pending')
    account = market(account, 99, 'eligible-buy')
    account = order(account, 'sell', { side: 'sell', kind: 'limit', trigger: 105, slippage: 1 })
    account = market(account, 105, 'blocked-sell')
    expect(replayAccount(account).orders[1].status).toBe('pending')
    account = market(account, 107, 'eligible-sell')
    expect(replayAccount(account).executions.at(-1)?.price).toBe(105.93)
  })
  it('reserves shares once and applies a stop-market price gap', () => {
    let account = order(market(fresh(), 100, 'price'), 'buy')
    account = order(account, 'stop', { kind: 'stop', side: 'sell', trigger: 95 })
    expect(availableShares(replayAccount(account), 'TEST')).toMatchObject({ reserved: 20, available: 0 })
    account = order(account, 'target', { kind: 'limit', side: 'sell', trigger: 110 })
    expect(replayAccount(account).orders[2].status).toBe('rejected')
    account = market(account, 90, 'gap')
    expect(replayAccount(account).executions.at(-1)).toMatchObject({ price: 90, gross: 1800, cashEffect: 1780, realized: -250 })
  })
  it('retains pending order fee snapshots when account defaults change', () => {
    const account = order(fresh(), 'buy', { kind: 'limit', trigger: 100, fees: { ...fees, minimumCommission: 20 } })
    const changed = { ...account, settings: { ...defaultSettings, fees: { ...fees, additionalBuyingCharges: 77 } } }
    const execution = replayAccount(market(changed, 98, 'fill')).executions[0]
    expect(execution.fees).toBe(50)
    expect(execution.feeSnapshot.minimumCommission).toBe(20)
  })
  it('rejects invalid quantities, tick and lot assumptions, fees, and observation prices', () => {
    const state = replayAccount(fresh())
    expect(() => previewOrder(state, input({ quantity: -1 }))).toThrow()
    expect(() => previewOrder(state, input({ lot: 3 }))).toThrow('board lot')
    expect(() => previewOrder(state, input({ kind: 'limit', trigger: 98.25, tick: 0.5 }))).toThrow('tick')
    expect(() => previewOrder(state, input({ fees: { ...fees, vatPercent: -1 } }))).toThrow()
    expect(() => market(fresh(), 0, 'zero')).toThrow()
  })
})

describe('ledger persistence and isolation', () => {
  it('blocks competing writers and surfaces storage write failures', () => {
    let raw: string | null = null
    const backend = { getItem: () => raw, setItem: vi.fn((_key, value) => { raw = value }) }
    const book = { version: 1 as const, activeId: 'main', accounts: [fresh()] }
    const encoded = commitBook(null, book, backend)
    expect(backend.setItem).toHaveBeenCalledWith(paperKey, encoded)
    expect(loadBook(backend).book).toEqual(book)
    expect(() => commitBook(null, book, backend)).toThrow('another tab')
    backend.setItem.mockImplementationOnce(() => { throw new Error('quota') })
    expect(() => commitBook(encoded, book, backend)).toThrow('was not saved')
    expect(loadBook(backend).book).toEqual(book)
  })
  it('rejects corrupt records, duplicate IDs, dangling references and impossible transitions', () => {
    const account = order(market(fresh(), 100, 'price'), 'filled')
    expect(loadBook({ getItem: () => 'broken', setItem: vi.fn() }).book).toBeNull()
    expect(() => parseBook({ version: 1, activeId: 'missing', accounts: [account] })).toThrow('missing')
    expect(() => parseBook({ version: 1, activeId: account.id, accounts: [account, account] })).toThrow('Duplicate')
    expect(() => replayAccount({ ...account, events: [...account.events, ...account.events] })).toThrow('Duplicate')
    expect(() => cancel(account, 'filled')).toThrow()
    expect(() => appendEvent(account, { type: 'cancel', id: 'invalid', orderId: 'missing', recordedAt: at })).toThrow()
  })
  it('keeps archived and isolated scenario accounts out of standard performance', () => {
    const account = order(market(fresh(), 100, 'price'), 'buy')
    const scenario = makeAccount('scenario', at, 10000, { ...defaultSettings, fees }, 'gap')
    const opened = order(scenario, 'buy', { symbol: 'SIM-GAP' })
    const advanced = appendEvent(opened, { type: 'advance', id: 'advance', recordedAt: at })
    expect(replayAccount(advanced).latest.get('SIM-GAP')?.price).toBe(98)
    expect(replayAccount(account).latest.has('SIM-GAP')).toBe(false)
    expect(replayAccount(account).executions[0].accountId).toBe('main')
    expect(replayAccount(advanced).executions[0].accountId).toBe('scenario')
    expect(() => market({ ...account, archived: true }, 100, 'archive-check')).toThrow('read-only')
    expect(replayAccount(makeAccount('new', at, 5000, defaultSettings)).cash).toBe(5000)
  })
  it('archives without filling pending orders and releases reservations for review', () => {
    const pending = order(fresh(), 'limit', { kind: 'limit', trigger: 90 })
    const archived = replayAccount(archiveAccount(pending, at, () => 'archive-cancellation'))
    expect(archived.account.archived).toBe(true)
    expect(archived.orders[0].status).toBe('cancelled')
    expect(archived.executions).toHaveLength(0)
    expect(virtualSummary(archived)).toMatchObject({ reserved: 0, equity: 10000 })
  })
  it('validates both sections of the shared learning and paper backup before extracting either', () => {
    const account = order(fresh(), 'limit', { kind: 'limit', trigger: 90 })
    const paperTrading = { version: 1 as const, activeId: 'main', accounts: [account] }
    const learning = { ...emptyLearning(), completed: ['day-1'] }
    const bundle = { format: 'tradewise-backup', version: 1, paperTrading, learning }
    expect(parsePaperBackup(JSON.stringify(bundle))).toEqual(paperTrading)
    expect(parseLearningBackup(JSON.stringify(bundle))).toEqual(learning)
    expect(() => parseLearningBackup(JSON.stringify({ ...bundle, paperTrading: { ...paperTrading, activeId: 'unknown' } }))).toThrow()
    expect(() => parsePaperBackup(JSON.stringify({ ...bundle, learning: { version: 3 } }))).toThrow()
  })
})
