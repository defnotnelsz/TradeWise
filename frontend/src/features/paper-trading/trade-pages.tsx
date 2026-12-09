import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Decimal from 'decimal.js'
import { Button } from '@/components/ui/button'
import { readLocal } from '@/features/records/service'
import { loadLearning } from '@/features/learning/storage'
import type { TradePlan } from '@/features/trade-planner/types'
import { analyzeTrade, STORAGE_KEY } from '@/features/trade-planner/utils'
import { previewOrder, quoteChange, valueOrder, type Order, type Simulation } from './engine'
import { feeSchema, price, type OrderInput } from './model'
import { scenarioSymbol } from './scenarios'
import { DataTable, Field, PaperLink, Panel, Stats } from './ui'
import { count, feeLabel, gridClass, identity, inputClass, money, muted, paperPath, percent, phTime, type PageProps } from './presentation'

function savedPlan(id: string | null) {
  if (!id) return undefined
  const plans = readLocal<TradePlan[]>(STORAGE_KEY, [])
  if (!Array.isArray(plans)) return undefined
  const plan = plans.find(item => item?.id === id)
  return plan && feeSchema.safeParse(plan.fees).success ? plan : undefined
}

function initialOrder(state: Simulation, params: URLSearchParams, plan?: TradePlan): OrderInput {
  const { settings, scenarioId } = state.account
  let plannedQuantity = plan?.quantity ?? settings.defaultQuantity
  if (plan?.mode === 'automatic') {
    try { plannedQuantity = analyzeTrade(plan).quantity }
    catch { plannedQuantity = 0 }
  }
  const scenariosUseOwnAsset = scenarioId !== null
  return {
    symbol: scenariosUseOwnAsset ? scenarioSymbol(scenarioId) : (plan?.symbol || params.get('symbol') || '').toUpperCase(),
    company: scenariosUseOwnAsset ? 'Fictional scenario asset' : plan?.company ?? '',
    side: params.get('side') === 'sell' ? 'sell' : 'buy',
    kind: plan ? 'limit' : 'market', quantity: plannedQuantity, trigger: plan?.entry ?? null,
    fees: plan?.fees ?? settings.fees, lot: plan?.boardLot ?? settings.lot, tick: plan?.tickSize ?? settings.tick,
    feeKind: plan ? 'custom' : settings.feeKind, slippage: plan?.slippagePercent ?? settings.slippage,
    plan: plan ? { id: plan.id, entry: plan.entry, target: plan.target, stop: plan.stop,
      riskPercent: plan.riskPercent, allocationPercent: plan.allocationPercent, notes: plan.notes } : undefined,
  }
}

function assess(state: Simulation, preview: ReturnType<typeof previewOrder>) {
  const { input, summary, quote } = preview
  if (input.side !== 'buy' || !quote) return []
  const warnings: string[] = []
  const base = summary.equity ?? state.account.startingCapital
  const stricter = (account: number, plan = 0) => account && plan ? Math.min(account, plan) : account || plan
  const capitalLimit = stricter(state.account.settings.allocationPercent, input.plan?.allocationPercent)
  const riskLimit = stricter(state.account.settings.riskPercent, input.plan?.riskPercent)
  const stopPrice = input.riskStop ?? input.plan?.stop
  const targetPrice = input.riskTarget ?? input.plan?.target
  const commitment = state.holdings.reduce((sum, holding) => sum.plus(holding.costBasis), new Decimal(summary.reserved)).minus(quote.cashEffect)
  if (capitalLimit && commitment.gt(new Decimal(base).mul(capitalLimit).div(100))) {
    warnings.push('The buy would exceed your allocation preference after counting holdings at cost and pending buy commitments.')
  }
  if (!stopPrice) warnings.push('Enter a modeled stop or link a plan to compare downside with your risk preference.')
  else if (stopPrice >= quote.price) warnings.push('Review the modeled stop. It is at or above the modeled entry.')
  else {
    const hypotheticalExit = { ...input, side: 'sell' as const }
    const stop = valueOrder(hypotheticalExit, stopPrice)
    const loss = new Decimal(-quote.cashEffect).minus(stop.cashEffect)
    if (riskLimit && loss.gt(new Decimal(base).mul(riskLimit).div(100))) warnings.push('The linked stop scenario exceeds the configured risk preference.')
    if (targetPrice) {
      const target = valueOrder(hypotheticalExit, targetPrice)
      const reward = new Decimal(target.cashEffect).plus(quote.cashEffect)
      if (reward.lte(0) || reward.lt(loss)) warnings.push('The target’s modeled net reward is lower than the planned downside or leaves no net reward.')
    }
  }
  if (summary.pending) warnings.push('Pending orders may already hold virtual cash or shares.')
  return warnings
}

export function TradeTerminal({ state, act }: PageProps) {
  const [params] = useSearchParams()
  const [plan] = useState(() => state.account.scenarioId ? undefined : savedPlan(params.get('plan')))
  const [draft, setDraft] = useState(() => initialOrder(state, params, plan))
  const [sizing, setSizing] = useState('')
  const rules = Object.entries(loadLearning().data.rulebook).filter(([, rule]) => rule.trim())
  const update = <K extends keyof OrderInput>(key: K, value: OrderInput[K]) => setDraft(previous => ({ ...previous, [key]: value }))
  const current = state.latest.get(draft.symbol)
  let preview: ReturnType<typeof previewOrder> | undefined
  let invalid = ''
  try { preview = previewOrder(state, draft) }
  catch (error) { invalid = error instanceof Error ? error.message : 'Review the order details.' }
  const warnings = preview ? assess(state, preview) : []
  const quote = preview?.quote
  const funds = preview?.summary.buyingPower ?? 0
  const submitLabel = draft.kind === 'market' ? (draft.side === 'buy' ? 'Confirm Simulated Buy' : 'Confirm Simulated Sell') : 'Submit Simulated Order'
  return <div className="grid items-start gap-4 xl:grid-cols-2">
    <Panel title="Simulated order ticket">
      {params.get('plan') && !plan && <p className={muted}>The saved plan could not be loaded for this account.</p>}
      {plan && <p className={muted}>Linked plan: {plan.name}. Review the copied limit, shares, fees and stop assumptions. Submitting this order leaves the original plan unchanged.</p>}
      <form id="paper-order" className={gridClass} onSubmit={async event => {
        event.preventDefault()
        if (!preview || preview.rejection) return
        if (draft.kind !== 'market' && state.account.settings.confirmPending &&
          !window.confirm('Reserve virtual cash or shares for this simulated order?')) return
        await act({ ...identity(), type: 'order', order: preview.input }, draft.kind === 'market' ? 'Simulated order processed.' : 'Simulated order submitted.')
      }}>
        <Field label="Stock symbol"><input className={inputClass} value={draft.symbol} maxLength={20} required readOnly={Boolean(state.account.scenarioId)} onChange={e => update('symbol', e.target.value.trim().toUpperCase())} list="paper-symbols" /></Field>
        <datalist id="paper-symbols">{[...state.latest.keys()].map(symbol => <option key={symbol} value={symbol} />)}</datalist>
        <Field label="Company (optional)"><input className={inputClass} value={draft.company} maxLength={100} onChange={e => update('company', e.target.value)} /></Field>
        <Field label="Direction"><select className={inputClass} value={draft.side} onChange={e => setDraft({ ...draft, side: e.target.value as OrderInput['side'], kind: draft.kind === 'stop' && e.target.value === 'buy' ? 'limit' : draft.kind })}><option value="buy">Buy</option><option value="sell">Sell</option></select></Field>
        <Field label="Order type"><select className={inputClass} value={draft.kind} onChange={e => setDraft({ ...draft, kind: e.target.value as OrderInput['kind'], trigger: e.target.value === 'market' ? null : current?.price ?? draft.plan?.entry ?? null })}><option value="market">Market</option><option value="limit">Limit</option>{draft.side === 'sell' && <option value="stop">Stop-market sell</option>}</select></Field>
        <Field label="Shares"><input className={inputClass} type="number" min={1} step={1} value={draft.quantity || ''} required onChange={e => update('quantity', Number(e.target.value))} /></Field>
        {draft.kind !== 'market' && <Field label={draft.kind === 'limit' ? 'Limit price (PHP)' : 'Stop trigger (PHP)'}><input className={inputClass} type="number" step="any" min="0.000001" required value={draft.trigger ?? ''} onChange={e => update('trigger', e.target.value ? Number(e.target.value) : null)} /></Field>}
        <Field label="Adverse slippage (%)"><input className={inputClass} type="number" min={0} max={99} step="any" value={draft.slippage} onChange={e => update('slippage', Number(e.target.value))} /></Field>
        {draft.side === 'buy' && <>
          <Field label="Modeled stop (PHP, optional)"><input className={inputClass} type="number" min="0.000001" step="any" value={draft.riskStop ?? draft.plan?.stop ?? ''} onChange={e => update('riskStop', e.target.value ? Number(e.target.value) : undefined)} /></Field>
          <Field label="Modeled target (PHP, optional)"><input className={inputClass} type="number" min="0.000001" step="any" value={draft.riskTarget ?? draft.plan?.target ?? ''} onChange={e => update('riskTarget', e.target.value ? Number(e.target.value) : undefined)} /></Field>
        </>}
      </form>
      <p className={muted}>Fee model: {feeLabel(draft.feeKind)} · Board lot: {draft.lot} · Tick: {draft.tick || 'off'}. Market rules here are assumptions. Modeled stop and target fields are for review only.</p>
      <details className="text-sm"><summary className="cursor-pointer">View the order fee snapshot</summary><dl className="mt-2 grid grid-cols-2 gap-1">
        {Object.entries(draft.fees).filter(([, value]) => typeof value === 'number').map(([key, value]) => <div key={key}><dt className={muted}>{key.replace(/[A-Z]/g, letter => ' ' + letter.toLowerCase())}</dt><dd>{value}</dd></div>)}
      </dl></details>
      {plan && <div className="space-y-2">
        <p className={muted}>Plan: entry {money(plan.entry)} · target {money(plan.target)} · stop {money(plan.stop)}</p>
        {plan.notes && <p className="whitespace-pre-wrap break-words text-sm">{plan.notes}</p>}
        <Button type="button" variant="outline" onClick={() => {
          try {
            const estimate = analyzeTrade({ ...plan, mode: 'automatic', capital: funds, entry: draft.trigger ?? current?.price ?? plan.entry,
              fees: draft.fees, slippagePercent: draft.slippage, boardLot: draft.lot, tickSize: draft.tick })
            update('quantity', estimate.quantity)
            setSizing(estimate.quantity ? 'Updated the draft using available virtual buying power and the linked plan preferences.' : 'No modeled position fits the virtual funds and linked preferences.')
          } catch { setSizing('The linked prices, risk preference or buying power don’t support sizing yet.') }
        }}>Recalculate virtual size</Button>
        {sizing && <p role="status" className={muted}>{sizing}</p>}
      </div>}
      {rules.length > 0 && <details><summary className="cursor-pointer text-sm font-medium">Review your personal trading rules</summary><ul className="space-y-1 break-words text-sm">{rules.map(([name, rule]) => <li key={name}><strong>{name}</strong> · {rule}</li>)}</ul></details>}
    </Panel>
    <div className="min-w-0 space-y-4">
      <Panel title="Simulated market">
        {current ? <><p className="text-2xl font-semibold">{money(current.price)}</p><p className={muted}>{current.label} · {phTime(current.at)}</p></> : <p className={muted}>No simulated price has been entered for this symbol.</p>}
        <PaperLink to={paperPath + (state.account.scenarioId ? '/scenarios' : '/market?symbol=' + encodeURIComponent(draft.symbol))}>{state.account.scenarioId ? 'Open scenario controls' : 'Update simulated price'}</PaperLink>
      </Panel>
      <Panel title="Order preview">
        {quote && preview && <Stats values={[
          ['Reference price', money(quote.observed)], ['Modeled fill price', money(quote.price)],
          ['Price difference', money(new Decimal(quote.price).minus(quote.observed).abs().toNumber())],
          ['Modeled slippage cost', money(quote.slippageCost)], ['Gross value', money(quote.gross)],
          ['Estimated fees', money(quote.fees)], [draft.side === 'buy' ? 'Acquisition cost' : 'Net selling proceeds', money(draft.side === 'buy' ? -quote.cashEffect : quote.cashEffect)],
          ['Available buying power now', money(funds)], ['Unreserved shares now', count(preview.shares.available)],
          ['Virtual cash after modeled fill', money(new Decimal(state.cash).plus(quote.cashEffect).toNumber())],
          ['Cash to reserve', money(preview.reserveCash)], ['Shares to reserve', count(preview.reserveShares)],
          ['Shares after modeled fill', count(preview.shares.owned + (draft.side === 'buy' ? 1 : -1) * draft.quantity)],
        ]} />}
        {(invalid || preview?.rejection) && <p role="alert" className="text-sm text-destructive">{invalid || preview?.rejection}</p>}
        {draft.kind !== 'market' && <p className={muted}>Submitting reserves cash or shares. An eligible later observation can fill the order. A stop can fill below the trigger.</p>}
        {warnings.length > 0 && <ul className="list-disc space-y-1 pl-5 text-sm">{warnings.map(warning => <li key={warning}>{warning}</li>)}</ul>}
        <Button form="paper-order" type="submit" disabled={!preview || Boolean(preview.rejection)}>{submitLabel}</Button>
      </Panel>
    </div>
  </div>
}

function ObservationHistory({ state }: { state: Simulation }) {
  return state.observations.length ? <DataTable caption="Simulated price history" headers={['Asset', 'Price', 'Source', 'Simulation time', 'Recorded time']}
    rows={[...state.observations].reverse().map(item => ({ key: item.id, cells: [
      item.symbol, money(item.price), item.label, phTime(item.at), phTime(item.recordedAt),
    ] }))} /> : <p className={muted}>No simulated prices recorded yet.</p>
}

export function MarketPage({ state, act }: PageProps) {
  const [params] = useSearchParams()
  const [symbol, setSymbol] = useState(params.get('symbol')?.toUpperCase() ?? '')
  const [entered, setEntered] = useState('')
  const [time, setTime] = useState('')
  const canEdit = !state.account.archived && !state.account.scenarioId
  const validPrice = price.safeParse(Number(entered))
  const projection = validPrice.success && symbol ? quoteChange(state, symbol, validPrice.data) : null
  return <div className="space-y-4">
    <Panel title="Simulated market observations">
      <p className={muted}>Prices are hypothetical. The simulator does not model real liquidity, book depth, matching queues, halts, execution delays, exchange priority, or all venue restrictions.</p>
      {canEdit ? <form className="space-y-3" onSubmit={async event => {
        event.preventDefault()
        if (!validPrice.success) return
        const record = identity()
        const timestamp = time ? new Date(time + '+08:00') : new Date(Math.max(Date.parse(record.recordedAt), Date.parse(state.lastAt)))
        if (await act({ ...record, type: 'price', symbol, price: validPrice.data,
          at: Number.isFinite(timestamp.getTime()) ? timestamp.toISOString() : '' }, 'Simulated price saved. Eligible orders were evaluated.')) setEntered('')
      }}>
        <div className={gridClass}>
          <Field label="Stock symbol"><input className={inputClass} value={symbol} onChange={e => setSymbol(e.target.value.trim().toUpperCase())} required maxLength={20} /></Field>
          <Field label="New hypothetical price (PHP)"><input className={inputClass} type="number" min="0.000001" max="100000000" step="any" value={entered} onChange={e => setEntered(e.target.value)} required /></Field>
          <Field label="Simulation timestamp (PHT, optional)"><input className={inputClass} type="datetime-local" value={time} onChange={e => setTime(e.target.value)} /></Field>
        </div>
        <p className={muted}>Use the current simulation time or a later time. Leave the timestamp blank to use the later of the current clock and your last observation.</p>
        {projection && <Stats values={[
          ['Previous price', money(projection.previous)], ['New price', money(validPrice.data)],
          ['Price change', money(projection.change)], ['Percentage change', percent(projection.percentage)],
          ['Position value at new price', money(projection.value)], ['Change in unrealized P/L', money(projection.impact)],
          ['Potentially affected pending orders', projection.affected.length],
        ]} />}
        <Button type="submit">Confirm Simulated Price Update</Button>
        {symbol && <span className="ml-2 inline-block"><PaperLink to={paperPath + '/trade?symbol=' + encodeURIComponent(symbol)}>Open order ticket</PaperLink></span>}
      </form> : <p className={muted}>{state.account.scenarioId ? 'Use scenario controls to advance observations.' : 'This archived account is read-only.'}</p>}
    </Panel>
    <Panel title="Price history"><ObservationHistory state={state} /></Panel>
  </div>
}

export function OrderDetails({ order }: { order: Order }) {
  return <details className="max-w-prose text-sm"><summary className="cursor-pointer">Order details</summary>
    <dl className="space-y-1 break-words">
      <div>Order ID · {order.id}</div><div>Requested · {order.quantity} · Filled · {order.filledQuantity} · Remaining · {order.remainingQuantity}</div>
      <div>Fee snapshot · {feeLabel(order.feeKind)} · Slippage · {order.slippage}%</div>
      {order.plan && <div>Linked trade plan · {order.plan.id}</div>}
      {order.closedAt && <div>Closed · {phTime(order.closedAt)}</div>}
      {order.reason && <div>{order.reason}</div>}
    </dl>
  </details>
}
