import Decimal from 'decimal.js'
import { calculateExecutionFee } from '@/features/calculators/utils/calculations'
import { accountPortfolio } from '@/features/records/service'
import type { Holding, Transaction } from '@/features/records/types'
import { accountSchema, eventSchema, orderSchema, type Account, type Event, type Journal, type OrderInput } from './model'
import { scenarios, scenarioSymbol } from './scenarios'

const d = (value: number) => new Decimal(value)
const add = (first: number, second: number) => d(first).plus(second).toNumber()
const amount = (value: Decimal) => value.toNumber()
const assetId = (symbol: string) => 'PSE:' + symbol + ':PHP'

export type Observation = {
  id: string; accountId: string; assetId: string; symbol: string; price: number; currency: 'PHP'; source: 'manual' | 'scenario'
  label: string; at: string; recordedAt: string; sequence: number
}

export type Order = OrderInput & {
  id: string; accountId: string; schemaVersion: 1; assetId: string; status: 'pending' | 'filled' | 'cancelled' | 'rejected'
  createdAt: string; closedAt?: string; executionIds: string[]; lastMarketEvent?: string
  reservedCash: number; reservedShares: number; filledQuantity: number; remainingQuantity: number; reason?: string
}
export type Execution = {
  id: string; orderId: string; accountId: string; observationId: string; assetId: string; symbol: string; company: string
  side: OrderInput['side']; kind: OrderInput['kind']; quantity: number; observed: number; price: number; gross: number
  fees: number; cashEffect: number; slippage: number; slippageCost: number; feeSnapshot: OrderInput['fees']; feeKind: OrderInput['feeKind']
  feeParts: Record<'commission' | 'vat' | 'exchangeFee' | 'clearingFee' | 'transactionTax' | 'additionalCharges' | 'total', number>
  at: string; recordedAt: string; sequence: number; realized: number
}
export type Equity = { accountId: string; at: string; sequence: number; cash: number; holdingsValue: number | null; equity: number | null }
export type CompletedTrade = { symbol: string; openedAt: string; closedAt: string; outcome: number; executionIds: string[] }
export type Simulation = {
  account: Account; orders: Order[]; executions: Execution[]; observations: Observation[]
  equityHistory: Equity[]; journal: Journal[]; latest: Map<string, Observation>
  holdings: Holding[]; completed: CompletedTrade[]; cash: number; lastAt: string
  scenarioState: 'running' | 'paused' | 'completed'; scenarioIndex: number
}

export function virtualSummary(state: Simulation) {
  const reserved = state.orders.reduce((sum, order) => order.status === 'pending' ? sum.plus(order.reservedCash) : sum, d(0))
  const held = state.holdings.filter(holding => holding.quantity > 0)
  const valued = held.every(holding => state.latest.has(holding.symbol))
  const holdingsValue = valued ? amount(held.reduce((sum, holding) => sum.plus(d(state.latest.get(holding.symbol)!.price).mul(holding.quantity)), d(0))) : null
  const equity = holdingsValue === null ? null : add(state.cash, holdingsValue)
  const basis = held.reduce((sum, holding) => sum.plus(holding.costBasis), d(0))
  const realized = state.holdings.reduce((sum, holding) => sum.plus(holding.realized), d(0))
  return {
    reserved: amount(reserved), buyingPower: amount(d(state.cash).minus(reserved)), holdingsValue, equity,
    realized: amount(realized), unrealized: holdingsValue === null ? null : amount(d(holdingsValue).minus(basis)),
    returnPercent: equity === null ? null : amount(d(equity).minus(state.account.startingCapital).div(state.account.startingCapital).mul(100)),
    fees: amount(state.executions.reduce((sum, execution) => sum.plus(execution.fees), d(0))),
    pending: state.orders.filter(order => order.status === 'pending').length,
    positions: held.length,
  }
}

export function availableShares(state: Simulation, symbol: string, except?: string) {
  const owned = state.holdings.find(holding => holding.symbol === symbol)?.quantity ?? 0
  const reserved = state.orders.reduce((sum, order) =>
    order.symbol === symbol && order.id !== except && order.status === 'pending' ? sum + order.reservedShares : sum, 0)
  return { owned, reserved, available: owned - reserved }
}

export function valueOrder(input: OrderInput, observed: number, applySlippage = true) {
  const rate = applySlippage ? d(input.slippage).div(100) : d(0)
  const executed = d(observed).mul(input.side === 'buy' ? rate.plus(1) : d(1).minus(rate))
  const gross = executed.mul(input.quantity)
  const fee = calculateExecutionFee(gross, input.fees, input.side)
  return {
    observed, price: amount(executed), gross: amount(gross), fees: amount(fee.total),
    cashEffect: amount(input.side === 'buy' ? gross.plus(fee.total).neg() : gross.minus(fee.total)),
    slippageCost: amount(executed.minus(observed).abs().mul(input.quantity)),
    feeParts: Object.fromEntries(Object.entries(fee).map(([key, value]) => [key, amount(value)])) as Record<keyof typeof fee, number>,
  }
}

export function previewOrder(state: Simulation, raw: OrderInput) {
  const checked = orderSchema.safeParse(raw)
  if (!checked.success) throw new Error(checked.error.issues[0]?.message ?? 'Invalid order.')
  const input = checked.data
  const reference = state.latest.get(input.symbol)
  const summary = virtualSummary(state)
  const shares = availableShares(state, input.symbol)
  if (state.account.archived || state.scenarioState !== 'running') throw new Error('This account is read-only or paused.')
  if (state.account.scenarioId && input.symbol !== scenarioSymbol(state.account.scenarioId)) throw new Error('Use the fictional asset assigned to this scenario.')
  if (input.trigger && input.tick && !d(input.trigger).mod(input.tick).isZero()) throw new Error('The order price must follow the assumed tick increment.')
  const quote = input.kind === 'market'
    ? reference ? valueOrder(input, reference.price) : null
    : valueOrder(input, input.trigger!, input.kind === 'stop')
  const reserveCash = input.kind === 'limit' && input.side === 'buy' ? -quote!.cashEffect : 0
  const reserveShares = input.kind !== 'market' && input.side === 'sell' ? input.quantity : 0
  let rejection: string | null = null
  if (!quote) rejection = 'Enter a simulated price before submitting a market order.'
  else if (input.side === 'buy' && (reserveCash || -quote.cashEffect) > summary.buyingPower) rejection = 'Insufficient available virtual buying power including fees.'
  else if (input.side === 'sell' && input.quantity > shares.available) rejection = 'Insufficient unreserved virtual shares.'
  else if (input.kind === 'market' && input.side === 'sell' && quote.cashEffect < 0) rejection = 'Estimated selling fees exceed gross proceeds.'
  return { input, reference, summary, shares, quote, reserveCash, reserveShares, rejection }
}

function transactions(executions: Execution[]): Transaction[] {
  return executions.map(execution => ({
    id: String(execution.sequence).padStart(10, '0'), schemaVersion: 1,
    type: execution.side, category: 'practice', symbol: execution.symbol, company: execution.company,
    market: 'PSE', currency: 'PHP', date: execution.at, quantity: execution.quantity, price: execution.price,
    fees: execution.fees, feeSource: 'estimated', notes: '', createdAt: execution.at, updatedAt: execution.at,
  }))
}

function snapshot(state: Simulation) {
  const { equity, holdingsValue } = virtualSummary(state)
  state.equityHistory.push({ accountId: state.account.id, at: state.lastAt, sequence: state.equityHistory.length,
    cash: state.cash, holdingsValue, equity })
}

function finish(order: Order, status: 'filled' | 'cancelled' | 'rejected', at: string) {
  order.status = status
  order.closedAt = at
  order.reservedCash = 0
  order.reservedShares = 0
  order.filledQuantity = status === 'filled' ? order.quantity : 0
  order.remainingQuantity = 0
}

function execute(state: Simulation, order: Order, observation: Observation, recordedAt: string) {
  const quote = valueOrder(order, observation.price)
  if (order.kind === 'limit' && (order.side === 'buy'
    ? Math.max(observation.price, quote.price) > order.trigger!
    : Math.min(observation.price, quote.price) < order.trigger!)) return
  if (order.kind === 'stop' && observation.price > order.trigger!) return

  const otherCash = state.orders.reduce((sum, item) =>
    item.id !== order.id && item.status === 'pending' ? sum.plus(item.reservedCash) : sum, d(0))
  const shares = availableShares(state, order.symbol, order.id)
  if ((order.side === 'buy' && d(state.cash).minus(otherCash).plus(quote.cashEffect).isNeg()) ||
      (order.side === 'sell' && (shares.available < order.quantity || quote.cashEffect < 0))) {
    finish(order, 'rejected', recordedAt)
    order.reason = 'Execution could not settle with available virtual cash or shares after fees.'
    return
  }

  const previous = state.holdings.find(holding => holding.symbol === order.symbol)
  const execution: Execution = {
    ...quote, id: order.id + ':fill', orderId: order.id, accountId: state.account.id,
    observationId: observation.id, assetId: order.assetId, symbol: order.symbol, company: order.company,
    side: order.side, kind: order.kind, quantity: order.quantity, slippage: order.slippage,
    feeSnapshot: order.fees, feeKind: order.feeKind, at: state.lastAt, recordedAt,
    sequence: state.executions.length + 1, realized: 0,
  }
  state.executions.push(execution)
  state.holdings = accountPortfolio(transactions(state.executions))
  const updated = state.holdings.find(holding => holding.symbol === order.symbol)!
  execution.realized = amount(d(updated.realized).minus(previous?.realized ?? 0))
  state.cash = add(state.cash, quote.cashEffect)
  order.executionIds.push(execution.id)
  finish(order, 'filled', recordedAt)
  if (!updated.quantity && order.side === 'sell') {
    const closed = state.completed.filter(trade => trade.symbol === order.symbol).at(-1)
    const start = closed ? state.executions.findIndex(item => item.id === closed.executionIds.at(-1)) + 1 : 0
    const group = state.executions.slice(start).filter(item => item.symbol === order.symbol)
    state.completed.push({
      symbol: order.symbol, openedAt: group[0].at, closedAt: execution.at,
      outcome: amount(group.reduce((sum, item) => sum.plus(item.cashEffect), d(0))),
      executionIds: group.map(item => item.id),
    })
  }
  snapshot(state)
}

function observe(state: Simulation, event: Pick<Event, 'id' | 'recordedAt'>, symbol: string, price: number, at: string, source: Observation['source'], label: string) {
  if (at < state.lastAt) throw new Error('Use a simulation timestamp at or after the current simulation time.')
  state.lastAt = at
  const observation: Observation = { ...event, at, source, label, price, symbol, assetId: assetId(symbol),
    accountId: state.account.id, currency: 'PHP', sequence: state.observations.length + 1 }
  state.latest.set(symbol, observation)
  state.observations.push(observation)
  snapshot(state)
  for (const order of state.orders) {
    if (order.status !== 'pending' || order.symbol !== symbol || order.lastMarketEvent === observation.id) continue
    order.lastMarketEvent = observation.id
    execute(state, order, observation, event.recordedAt)
  }
}

export function replayAccount(account: Account): Simulation {
  const scenario = scenarios.find(item => item.id === account.scenarioId)
  if (account.scenarioId && !scenario) throw new Error('Unknown scenario.')
  if (account.updatedAt < account.createdAt) throw new Error('Invalid account timestamps.')
  const state: Simulation = { account: { ...account, archived: false }, orders: [], executions: [], observations: [],
    equityHistory: [], journal: [], latest: new Map(), holdings: [], completed: [], cash: account.startingCapital,
    lastAt: account.createdAt, scenarioState: 'running', scenarioIndex: 0 }
  snapshot(state)
  if (scenario) observe(state, { id: account.id + ':initial', recordedAt: account.createdAt }, scenarioSymbol(scenario.id),
    scenario.prices[0], state.lastAt, 'scenario', scenario.name)
  const eventIds = new Set<string>()
  let recordedAt = account.createdAt
  for (const event of account.events) {
    if (eventIds.has(event.id)) throw new Error('Duplicate ledger event.')
    if (event.recordedAt < recordedAt || event.recordedAt > account.updatedAt) throw new Error('Invalid recorded event order.')
    eventIds.add(event.id)
    recordedAt = event.recordedAt
    switch (event.type) {
      case 'price':
        if (scenario) throw new Error('Scenario prices can only advance through the scenario player.')
        observe(state, event, event.symbol, event.price, event.at, 'manual', 'Manually entered hypothesis')
        break
      case 'advance': {
        if (!scenario || state.scenarioState !== 'running' || state.scenarioIndex >= scenario.prices.length - 1) throw new Error('This scenario cannot advance.')
        state.scenarioIndex += 1
        const nextTime = new Date(Date.parse(state.lastAt) + 60_000).toISOString()
        observe(state, event, scenarioSymbol(scenario.id), scenario.prices[state.scenarioIndex], nextTime, 'scenario', scenario.name)
        break
      }
      case 'order': {
        const preview = previewOrder(state, event.order)
        const order: Order = { ...preview.input, id: event.id, accountId: account.id, schemaVersion: 1,
          assetId: assetId(event.order.symbol), status: 'pending', createdAt: event.recordedAt, executionIds: [],
          reservedCash: preview.reserveCash, reservedShares: preview.reserveShares, filledQuantity: 0, remainingQuantity: event.order.quantity }
        state.orders.push(order)
        if (preview.rejection) {
          finish(order, 'rejected', event.recordedAt)
          order.reason = preview.rejection
        } else if (order.kind === 'market' && preview.reference) {
          order.lastMarketEvent = preview.reference.id
          execute(state, order, preview.reference, event.recordedAt)
        }
        break
      }
      case 'cancel': {
        const order = state.orders.find(item => item.id === event.orderId)
        if (!order || order.status !== 'pending') throw new Error('Only a pending order can be cancelled.')
        finish(order, 'cancelled', event.recordedAt)
        break
      }
      case 'scenario-state':
        if (!scenario || state.scenarioState === 'completed' || state.scenarioState === event.state ||
            (event.state === 'completed' && state.scenarioIndex < scenario.prices.length - 1)) throw new Error('Invalid scenario transition.')
        state.scenarioState = event.state
        if (event.state === 'completed') {
          for (const order of state.orders) if (order.status === 'pending') finish(order, 'cancelled', event.recordedAt)
        }
        break
      case 'journal':
        if (new Set(event.orderIds).size !== event.orderIds.length ||
            event.orderIds.some(id => !state.orders.some(order => order.id === id))) throw new Error('Invalid journal order link.')
        state.journal.push(event)
        break
    }
  }
  state.account = account
  return state
}

export function appendEvent(account: Account, input: Event): Account {
  if (account.archived) throw new Error('Archived accounts are read-only.')
  const event = eventSchema.parse(input)
  const existing = account.events.find(item => item.id === event.id)
  if (existing) {
    if (JSON.stringify(existing) === JSON.stringify(event)) return account
    throw new Error('An event with this ID already exists.')
  }
  const parsed = accountSchema.parse({ ...account, updatedAt: event.recordedAt, events: [...account.events, event] })
  replayAccount(parsed)
  return parsed
}

export function archiveAccount(account: Account, recordedAt: string, newId: () => string): Account {
  if (account.archived) return account
  const pending = replayAccount(account).orders.filter(order => order.status === 'pending')
  const cancellations = pending.map(order => ({ id: newId(), recordedAt, type: 'cancel', orderId: order.id }))
  const archived = accountSchema.parse({ ...account, archived: true, updatedAt: recordedAt, events: [...account.events, ...cancellations] })
  replayAccount(archived)
  return archived
}

export function quoteChange(state: Simulation, rawSymbol: string, next: number) {
  const previous = state.latest.get(rawSymbol)?.price ?? null
  const shares = availableShares(state, rawSymbol).owned
  return {
    previous, change: previous === null ? null : amount(d(next).minus(previous)),
    percentage: previous === null ? null : amount(d(next).minus(previous).div(previous).mul(100)),
    value: amount(d(next).mul(shares)), impact: previous === null ? null : amount(d(next).minus(previous).mul(shares)),
    affected: state.orders.filter(order => order.status === 'pending' && order.symbol === rawSymbol).map(order => order.id),
  }
}
