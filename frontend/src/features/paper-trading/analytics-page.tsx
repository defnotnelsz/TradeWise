import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Decimal from 'decimal.js'
import { Button } from '@/components/ui/button'
import { downloadCsv } from '@/features/records/service'
import type { Simulation } from './engine'
import { virtualSummary } from './engine'
import { performance } from './analytics'
import { Panel, Stats } from './ui'
import { money, muted, percent } from './presentation'

type ChartRow = Record<string, string | number | null>
function Chart({ data, kind, category, metric, label, percentage = false }: {
  data: ChartRow[]; kind: 'bar' | 'line'; category: string; metric: string; label: string; percentage?: boolean
}) {
  if (!data.length) return <p className={muted}>No observations for this view yet.</p>
  const axis = { fill: 'var(--muted-foreground)', fontSize: 10 }
  const shared = <>
    <CartesianGrid stroke="var(--border)" vertical={false} />
    <XAxis dataKey={category} tick={axis} tickLine={false} minTickGap={14} />
    <YAxis tick={axis} tickLine={false} width={54} />
    <Tooltip formatter={value => [percentage ? percent(Number(value)) : Number(value).toLocaleString('en-PH', { maximumFractionDigits: 2 }), label]}
      contentStyle={{ background: 'var(--card)', color: 'var(--foreground)', border: '1px solid var(--border)', borderRadius: 8 }} />
  </>
  return <div className="h-56 w-full min-w-0" aria-label={label}>
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      {kind === 'line' ? <LineChart data={data} accessibilityLayer>{shared}<Line type="linear" dataKey={metric} stroke="var(--primary)" strokeWidth={2} isAnimationActive={false} dot={data.length < 3} /></LineChart>
        : <BarChart data={data} accessibilityLayer>{shared}<Bar dataKey={metric} fill="var(--primary)" isAnimationActive={false} /></BarChart>}
    </ResponsiveContainer>
  </div>
}

export function AnalyticsPage({ state }: { state: Simulation }) {
  const summary = virtualSummary(state)
  const report = performance(state)
  const allocation = state.holdings.filter(item => item.quantity > 0 && state.latest.has(item.symbol))
    .map(item => ({ symbol: item.symbol, value: item.quantity * state.latest.get(item.symbol)!.price }))
  const feeCategories = [
    ['commission', 'Commission'], ['vat', 'VAT'], ['exchangeFee', 'Exchange'],
    ['clearingFee', 'Clearing'], ['transactionTax', 'Sell tax'], ['additionalCharges', 'Extra charges'],
  ] as const
  const fees = feeCategories.map(([key, category]) => ({
    category, fees: state.executions.reduce((sum, item) => sum.plus(item.feeParts[key]), new Decimal(0)).toNumber(),
  }))
  const statistics: [string, string | number][] = [
    ['Virtual return', percent(summary.returnPercent)], ['Realized P/L', money(summary.realized)], ['Unrealized P/L', money(summary.unrealized)],
    ['Completed positions', report.count], ['Winning trades', report.wins], ['Losing trades', report.losses], ['Break-even trades', report.even],
    ['Win rate', percent(report.winRate)], ['Average win', money(report.averageWin)], ['Average loss magnitude', money(report.averageLoss)],
    ['Profit factor', report.profitFactor?.toFixed(4) ?? 'Unavailable'], ['Average net outcome', money(report.averageOutcome)],
    ['Virtual fees paid', money(summary.fees)], ['Average simulated holding time', report.holdingHours === null ? 'Unavailable' : report.holdingHours.toFixed(2) + ' hours'],
    ['Plan adherence', report.rated ? report.followed + ' of ' + report.rated + ' rated reflections' : 'Unavailable'],
    ['Maximum observed drawdown', percent(report.maximumDrawdown)],
  ]
  return <div className="space-y-4">
    <Panel title="Virtual trading performance" action={<Button variant="outline" onClick={() => downloadCsv('paper-performance.csv', [['account', 'metric', 'value'], ...statistics.map(([key, value]) => [state.account.id, key, String(value)])])}>Export performance CSV</Button>}>
      <Stats values={statistics} />
      <p className={muted}>A completed trade runs from the first purchase to a return to zero shares for the same symbol. Individual sales enter realized P/L immediately. Reflections report plan adherence separately.</p>
    </Panel>
    <div className="grid gap-4 xl:grid-cols-2">
      <Panel title="Virtual equity history" action={<Button variant="outline" onClick={() => downloadCsv('paper-equity.csv', [
        ['account', 'sequence', 'simulation time UTC', 'cash PHP', 'holdings value PHP', 'equity PHP', 'valuation complete'],
        ...state.equityHistory.map(p => [p.accountId, String(p.sequence), p.at, String(p.cash), String(p.holdingsValue ?? ''), String(p.equity ?? ''), String(p.equity !== null)]),
      ])}>Export equity CSV</Button>}><Chart data={report.equity} kind="line" category="sequence" metric="equity" label="Virtual equity (PHP)" /></Panel>
      <Panel title="Observed simulated drawdown"><Chart data={report.equity.length < 2 ? [] : report.equity} kind="line" category="sequence" metric="drawdown" label="Observed drawdown" percentage />
        <p className={muted}>Uses complete observed equity points. Sparse observations can miss larger declines.</p></Panel>
      <Panel title="Cumulative realized P/L"><Chart data={report.cumulative} kind="line" category="sequence" metric="realized" label="Realized P/L (PHP)" /></Panel>
      <Panel title="Monthly realized P/L (PHT)"><Chart data={report.monthly} kind="bar" category="month" metric="pnl" label="Monthly P/L (PHP)" /></Panel>
      <Panel title="Completed position outcomes"><Chart data={report.count ? [{ outcome: 'Wins', count: report.wins }, { outcome: 'Losses', count: report.losses }, { outcome: 'Break-even', count: report.even }] : []} kind="bar" category="outcome" metric="count" label="Closed positions" /></Panel>
      <Panel title="Portfolio allocation by value"><Chart data={allocation} kind="bar" category="symbol" metric="value" label="Observed holding value (PHP)" /></Panel>
      <Panel title="Transaction costs by fee type"><Chart data={state.executions.length ? fees : []} kind="bar" category="category" metric="fees" label="Virtual fees (PHP)" /></Panel>
    </div>
  </div>
}
