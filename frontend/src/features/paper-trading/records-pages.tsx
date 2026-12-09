import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Decimal from 'decimal.js'
import { Button } from '@/components/ui/button'
import { downloadCsv } from '@/features/records/service'
import { availableShares, valueOrder, virtualSummary, type Execution, type Simulation } from './engine'
import { OrderDetails } from './trade-pages'
import { DataTable, Field, PaperLink, Panel, Stats } from './ui'
import { count, feeLabel, gridClass, identity, inputClass, money, muted, paperPath, percent, phDate, phTime, type PageProps } from './presentation'

export function AccountSummary({ state }: { state: Simulation }) {
  const summary = virtualSummary(state)
  return <Stats values={[
    ['Starting virtual capital', money(state.account.startingCapital)], ['Total virtual cash', money(state.cash)],
    ['Reserved virtual cash', money(summary.reserved)], ['Available buying power', money(summary.buyingPower)],
    ['Virtual holdings value', money(summary.holdingsValue)], ['Virtual equity', money(summary.equity)],
    ['Realized P/L', money(summary.realized)], ['Unrealized P/L', money(summary.unrealized)],
    ['Virtual fees paid', money(summary.fees)], ['Virtual return', percent(summary.returnPercent)],
    ['Open positions', summary.positions], ['Pending orders', summary.pending],
  ]} />
}

export function PaperDashboard({ state }: { state: Simulation }) {
  return <div className="space-y-4">
    <Panel title="Virtual account summary">
      <AccountSummary state={state} />
      {virtualSummary(state).equity === null && <p className={muted}>Valuation is incomplete until all held assets have a valid simulated observation.</p>}
      <div className="flex flex-wrap gap-2">
        <PaperLink primary to={paperPath + '/trade'}>Simulated Buy</PaperLink><PaperLink to={paperPath + '/trade?side=sell'}>Simulated Sell</PaperLink>
        <PaperLink to={paperPath + '/market'}>Update Simulated Price</PaperLink><PaperLink to="/trade-planner">Trade Planner</PaperLink>
        <PaperLink to={paperPath + '/orders'}>Orders</PaperLink><PaperLink to={paperPath + '/portfolio'}>Virtual Portfolio</PaperLink>
        <PaperLink to={paperPath + '/scenarios'}>Start a Practice Scenario</PaperLink>
      </div>
    </Panel>
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Recent simulated executions">
        {[...state.executions].reverse().slice(0, 5).map(execution => <p className="text-sm" key={execution.id}>{execution.side === 'buy' ? 'Buy' : 'Sell'} {execution.quantity} {execution.symbol} at {money(execution.price)} · {phTime(execution.at)}</p>)}
        {!state.executions.length && <p className={muted}>Add a simulated price and review your first order.</p>}
        <PaperLink to={paperPath + '/history'}>Open history</PaperLink>
      </Panel>
      <Panel title="Recent paper journal entries">
        {[...state.journal].reverse().slice(0, 3).map(entry => <p className="line-clamp-2 break-words text-sm" key={entry.id}>{entry.lessons}</p>)}
        {!state.journal.length && <p className={muted}>Use the journal to reflect on your plan and execution.</p>}
        <PaperLink to={paperPath + '/journal'}>Open journal</PaperLink>
      </Panel>
    </div>
  </div>
}

export function OrdersPage({ state, act }: PageProps) {
  const [filter, setFilter] = useState('')
  const orders = [...state.orders].reverse().filter(order => !filter || order.status === filter)
  const exportOrders = () => downloadCsv('paper-orders.csv', [
    ['account', 'order', 'symbol', 'side', 'type', 'status', 'requested shares', 'filled shares', 'remaining shares', 'trigger PHP', 'reserved cash PHP', 'reserved shares', 'created time UTC', 'closed time UTC', 'reason'],
    ...orders.map(o => [o.accountId, o.id, o.symbol, o.side, o.kind, o.status, String(o.quantity), String(o.filledQuantity), String(o.remainingQuantity), String(o.trigger ?? ''), String(o.reservedCash), String(o.reservedShares), o.createdAt, o.closedAt ?? '', o.reason ?? '']),
  ])
  return <Panel title="Simulated orders" action={<Button variant="outline" onClick={exportOrders}>Export orders CSV</Button>}>
    <div className="max-w-xs"><Field label="Order status"><select className={inputClass} value={filter} onChange={event => setFilter(event.target.value)}><option value="">All statuses</option>{['pending','filled','cancelled','rejected'].map(status => <option key={status}>{status}</option>)}</select></Field></div>
    <p className={muted}>Orders use full fills. Cancelling a pending order releases its reservation.</p>
    {orders.length ? <DataTable caption="Simulated orders" headers={['Asset and order', 'Status', 'Reservation', 'Created', 'Actions']} rows={orders.map(order => ({
      key: order.id, cells: [
        <><strong>{order.symbol}</strong><div>{order.side} · {order.kind} · {count(order.quantity)} shares</div>{order.trigger && <div>Level {money(order.trigger)}</div>}</>,
        <span className="capitalize">{order.status}</span>,
        order.reservedCash ? money(order.reservedCash) : order.reservedShares ? count(order.reservedShares) + ' shares' : '—',
        phTime(order.createdAt),
        <div className="min-w-32 space-y-2"><OrderDetails order={order} />{order.status === 'pending' && !state.account.archived &&
          <Button size="sm" variant="outline" onClick={() => { if (window.confirm('Cancel this pending simulated order?')) void act({ ...identity(), type: 'cancel', orderId: order.id }, 'Simulated order cancelled. Reservation released.') }}>Cancel order</Button>}</div>,
      ],
    }))} /> : <p className={muted}>No orders match this view.</p>}
  </Panel>
}

export function PortfolioPage({ state }: { state: Simulation }) {
  const active = state.holdings.filter(position => position.quantity > 0)
  const positions = active.map(position => {
    const current = state.latest.get(position.symbol)
    const valuation = current ? new Decimal(current.price).mul(position.quantity) : null
    const pnl = valuation?.minus(position.costBasis) ?? null
    const shares = availableShares(state, position.symbol)
    const liquidation = current ? valueOrder({
      symbol: position.symbol, company: position.company, kind: 'market', side: 'sell', trigger: null, quantity: position.quantity,
      fees: state.account.settings.fees, feeKind: state.account.settings.feeKind, slippage: state.account.settings.slippage, lot: 1, tick: 0,
    }, current.price).cashEffect : null
    return { position, current, valuation: valuation?.toNumber() ?? null, pnl: pnl?.toNumber() ?? null, shares, liquidation,
      returnPercent: pnl && position.costBasis > 0 ? pnl.div(position.costBasis).mul(100).toNumber() : null }
  })
  return <div className="space-y-4">
    <Panel title="Virtual holdings" action={<Button variant="outline" onClick={() => downloadCsv('paper-holdings.csv', [
      ['account', 'symbol', 'shares', 'reserved', 'available', 'basis PHP', 'simulated price PHP', 'simulated value PHP', 'unrealized P/L PHP', 'net liquidation estimate PHP', 'price timestamp UTC'],
      ...positions.map(({ position, current, valuation, pnl, shares, liquidation }) => [
        state.account.id, position.symbol, String(shares.owned), String(shares.reserved), String(shares.available), String(position.costBasis),
        String(current?.price ?? ''), String(valuation ?? ''), String(pnl ?? ''), String(liquidation ?? ''), current?.at ?? '',
      ]),
    ])}>Export holdings CSV</Button>}>
      <p className={muted}>Market values use simulated prices. Net liquidation is a separate estimate after current modeled selling fees and slippage.</p>
      <p className={muted}>Estimated net liquidation equity: {money(positions.every(position => position.liquidation !== null)
        ? positions.reduce((sum, item) => sum.plus(item.liquidation!), new Decimal(state.cash)).toNumber() : null)}</p>
      {!positions.length && <p className={muted}>There are no open virtual holdings in this account.</p>}
    </Panel>
    <div className="grid gap-4 xl:grid-cols-2">{positions.map(({ position, current, valuation, pnl, shares, liquidation, returnPercent }) => {
      const query = '?symbol=' + encodeURIComponent(position.symbol)
      return <Panel key={position.assetId} title={position.symbol + (position.company ? ' · ' + position.company : '')}>
        <Stats values={[
          ['Shares', count(shares.owned)], ['Reserved shares', count(shares.reserved)], ['Available shares', count(shares.available)],
          ['Average acquisition cost', money(position.averageCost)], ['Remaining cost basis', money(position.costBasis)],
          ['Simulated price', money(current?.price)], ['Market value', money(valuation)], ['Unrealized P/L', money(pnl)],
          ['Unrealized return', percent(returnPercent)], ['Estimated net liquidation', money(liquidation)],
        ]} />
        <p className={muted}>{current ? current.label + ' · ' + phTime(current.at) : 'No valid simulated valuation price.'}</p>
        <div className="flex flex-wrap gap-2">
          {!state.account.archived && <><PaperLink to={paperPath + '/trade' + query}>Buy</PaperLink><PaperLink to={paperPath + '/trade' + query + '&side=sell'}>Sell</PaperLink><PaperLink to={paperPath + '/market' + query}>Update simulated price</PaperLink><PaperLink to={paperPath + '/journal' + query}>Create reflection</PaperLink></>}
          <PaperLink to={paperPath + '/history' + query}>Executions</PaperLink><PaperLink to="/trade-planner">Trade Planner</PaperLink>
        </div>
      </Panel>
    })}</div>
  </div>
}

function exportExecutions(executions: Execution[]) {
  downloadCsv('paper-executions.csv', [
    ['account', 'execution', 'parent order', 'symbol', 'side', 'order type', 'shares', 'observed PHP', 'fill PHP', 'gross PHP', 'fees PHP', 'cash effect PHP', 'realized P/L PHP', 'slippage %', 'simulation time UTC', 'recorded time UTC', 'fee configuration'],
    ...executions.map(item => [item.accountId, item.id, item.orderId, item.symbol, item.side, item.kind, String(item.quantity), String(item.observed),
      String(item.price), String(item.gross), String(item.fees), String(item.cashEffect), String(item.realized), String(item.slippage),
      item.at, item.recordedAt, JSON.stringify(item.feeSnapshot)]),
  ])
}
export function HistoryPage({ state }: { state: Simulation }) {
  const [params] = useSearchParams()
  const [search, setSearch] = useState('')
  const [asset, setAsset] = useState(params.get('symbol') ?? '')
  const [side, setSide] = useState('')
  const [kind, setKind] = useState('')
  const [date, setDate] = useState('')
  const shown = [...state.executions].reverse().filter(item => (!asset || item.symbol === asset) &&
    (!side || item.side === side) && (!kind || item.kind === kind) && (!date || phDate(item.at) === date) &&
    (item.symbol + ' ' + item.company + ' ' + item.id).toLowerCase().includes(search.trim().toLowerCase()))
  return <Panel title="Simulated execution history" action={<Button variant="outline" onClick={() => exportExecutions(shown)}>Export executions CSV</Button>}>
    <div className={gridClass}>
      <Field label="Search executions"><input className={inputClass} type="search" value={search} onChange={e => setSearch(e.target.value)} /></Field>
      <Field label="Asset"><select className={inputClass} value={asset} onChange={e => setAsset(e.target.value)}><option value="">All assets</option>{[...new Set(state.executions.map(item => item.symbol))].map(symbol => <option key={symbol}>{symbol}</option>)}</select></Field>
      <Field label="Side"><select className={inputClass} value={side} onChange={e => setSide(e.target.value)}><option value="">Both sides</option><option>buy</option><option>sell</option></select></Field>
      <Field label="Order type"><select className={inputClass} value={kind} onChange={e => setKind(e.target.value)}><option value="">All orders</option><option>market</option><option>limit</option><option value="stop">stop-market</option></select></Field>
      <Field label="Simulation date (PHT)"><input className={inputClass} type="date" value={date} onChange={e => setDate(e.target.value)} /></Field>
    </div>
    {shown.length ? <DataTable caption="Simulated executions" headers={['Trade', 'Fill price', 'Fees', 'Cash effect', 'Details']} rows={shown.map(item => ({ key: item.id, cells: [
      <><strong>{item.symbol}</strong><div>{item.side} · {item.quantity} shares · {item.kind}</div><div>{phTime(item.at)}</div></>,
      money(item.price), money(item.fees), money(item.cashEffect),
      <details className="min-w-40 text-sm"><summary className="cursor-pointer">Execution details</summary><div className="break-all">
        <p>Observed {money(item.observed)} · Gross {money(item.gross)}</p><p>Slippage impact {money(item.slippageCost)} ({item.slippage}%)</p>
        <p>Recorded {phTime(item.recordedAt)}</p>{item.side === 'sell' && <p>Sale-level realized P/L {money(item.realized)}</p>}
        <p>Order {item.orderId} · Observation {item.observationId}</p>
        <p>{feeLabel(item.feeKind)}</p><pre className="whitespace-pre-wrap">{JSON.stringify(item.feeSnapshot, null, 2)}</pre>
      </div></details>,
    ] }))} /> : <p className={muted}>No executions match this view.</p>}
  </Panel>
}

export function JournalPage({ state, act }: PageProps) {
  const [params] = useSearchParams()
  const [selected, setSelected] = useState<string[]>([])
  const assetFilter = params.get('symbol')
  const [symbol, setSymbol] = useState(assetFilter ?? '')
  return <div className="space-y-4">
    {!state.account.archived && <Panel title="Record a virtual trading reflection">
      <form className="space-y-3" onSubmit={async event => {
        event.preventDefault()
        const form = event.currentTarget
        const fields = new FormData(form)
        const value = (field: string) => String(fields.get(field) ?? '')
        if (await act({ ...identity(), type: 'journal', orderIds: selected,
          entry: value('entry'), exit: value('exit'), emotions: value('emotions'), mistakes: value('mistakes'), lessons: value('lessons'),
          adherence: value('adherence') as 'yes' | 'partly' | 'no' | 'unrated',
        }, 'Paper trading reflection saved.')) { form.reset(); setSelected([]) }
      }}>
        <p className={muted}>Link related simulated orders for context. Reflections don’t alter the virtual ledger or count a partial sale as a completed trade.</p>
        {state.orders.length > 0 && <fieldset className="space-y-2"><legend className="text-sm font-medium">Linked simulated orders</legend>
          <Field label="Filter order symbols"><input className={inputClass} type="search" value={symbol} onChange={event => setSymbol(event.target.value.toUpperCase())} /></Field>
          <div className="max-h-44 space-y-1 overflow-y-auto">{[...state.orders].reverse().filter(order => !symbol || order.symbol.includes(symbol) || selected.includes(order.id)).map(order =>
            <label className="flex items-center gap-2 py-1 text-sm" key={order.id}><input type="checkbox" checked={selected.includes(order.id)} onChange={() => setSelected(previous => previous.includes(order.id) ? previous.filter(id => id !== order.id) : [...previous, order.id])} />
              {order.symbol} · {order.side} · {order.status} · {phTime(order.createdAt)}
            </label>)}</div>
        </fieldset>}
        <div className={gridClass}>{[['Entry rationale','entry'],['Exit rationale','exit'],['Emotional reflection','emotions'],['Mistakes','mistakes'],['Lessons learned','lessons']].map(([label, field]) =>
          <Field key={field} label={label}><textarea className={inputClass} name={field} rows={3} maxLength={5000} required={field === 'lessons'} /></Field>)}
          <Field label="Followed the plan?"><select className={inputClass} name="adherence" defaultValue="unrated"><option value="unrated">Unrated</option><option value="yes">Yes</option><option value="partly">Partly</option><option value="no">No</option></select></Field>
        </div>
        <Button type="submit">Save paper reflection</Button>
      </form>
    </Panel>}
    <Panel title="Paper journal history" action={<Button variant="outline" onClick={() => downloadCsv('paper-journal.csv', [
      ['account', 'entry id', 'recorded time UTC', 'orders', 'entry rationale', 'exit rationale', 'emotions', 'mistakes', 'lessons', 'plan adherence'],
      ...state.journal.map(entry => [state.account.id, entry.id, entry.recordedAt, entry.orderIds.join(' '), entry.entry, entry.exit, entry.emotions, entry.mistakes, entry.lessons, entry.adherence]),
    ])}>Export journal CSV</Button>}>
      {!state.journal.length && <p className={muted}>No reflections saved for this account.</p>}
      {[...state.journal].reverse().map(entry => {
        const executions = state.executions.filter(execution => entry.orderIds.includes(execution.orderId))
        const orders = state.orders.filter(order => entry.orderIds.includes(order.id))
        const linkedPlan = orders.find(order => order.plan)?.plan
        const linkedClosed = state.completed.filter(trade => trade.executionIds.every(id => executions.some(execution => execution.id === id)))
        return <details key={entry.id} className="rounded-lg border border-border p-3">
          <summary className="cursor-pointer font-medium">{phTime(entry.recordedAt)} · {orders.map(order => order.symbol).filter((asset, i, list) => list.indexOf(asset) === i).join(', ') || 'General reflection'}</summary>
          <dl className="mt-2 space-y-2 break-words text-sm">{[['Entry rationale',entry.entry],['Exit rationale',entry.exit],['Emotional reflection',entry.emotions],['Mistakes',entry.mistakes],['Lessons',entry.lessons],['Plan adherence',entry.adherence]].filter(([, value]) => value).map(([label, value]) => <div key={label}><dt className="font-medium">{label}</dt><dd className="whitespace-pre-wrap">{value}</dd></div>)}</dl>
          {linkedPlan && <p className="mt-2 text-sm">Linked plan {linkedPlan.id} · entry {money(linkedPlan.entry)} · target {money(linkedPlan.target)} · stop {money(linkedPlan.stop)}</p>}
          {executions.map(execution => <p className="mt-1 text-sm" key={execution.id}>{execution.side} {execution.quantity} {execution.symbol} at {money(execution.price)} · Fees {money(execution.fees)}{execution.side === 'sell' ? ' · Realized ' + money(execution.realized) : ''}</p>)}
          {linkedClosed.map(trade => <p className="mt-1 text-sm font-medium" key={trade.executionIds[0]}>Linked completed position · {trade.symbol} · Virtual net result {money(trade.outcome)}</p>)}
        </details>
      })}
    </Panel>
  </div>
}
