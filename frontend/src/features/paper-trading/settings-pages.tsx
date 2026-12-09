import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { brokers, verifiedFeeSchedule } from '@/features/learning/content/references'
import { downloadText } from '@/features/learning/storage'
import { exportBundle, parsePaperBackup } from './backup'
import { virtualSummary, type Simulation } from './engine'
import { defaultSettings, settingsSchema, type Account, type Book, type FeeRates, type Settings } from './model'
import { scenarios, scenarioSymbol } from './scenarios'
import { Field, PaperLink, Panel, Stats } from './ui'
import { feeLabel, gridClass, identity, inputClass, money, muted, paperPath, percent, type Action } from './presentation'

export function Setup({ onCreate }: { onCreate: (capital: number, name: string) => void }) {
  const [capital, setCapital] = useState('10000')
  const [custom, setCustom] = useState('')
  const [name, setName] = useState(defaultSettings.name)
  return <Panel title="Create a virtual account">
    <p className={muted}>Choose starting virtual funds for a long-only, cash-funded Philippine stock simulation. Each new account starts with empty holdings and pending orders.</p>
    <form className="max-w-lg space-y-3" onSubmit={event => { event.preventDefault(); onCreate(Number(capital === 'custom' ? custom : capital), name) }}>
      <Field label="Account name"><input className={inputClass} required maxLength={80} value={name} onChange={event => setName(event.target.value)} /></Field>
      <Field label="Starting virtual capital"><select className={inputClass} value={capital} onChange={event => setCapital(event.target.value)}>
        {[5000, 10000, 25000, 50000, 100000].map(value => <option value={String(value)} key={value}>{money(value)} virtual</option>)}
        <option value="custom">Custom amount</option>
      </select></Field>
      {capital === 'custom' && <Field label="Custom virtual capital (PHP)"><input className={inputClass} type="number" min="0.01" max="1000000000" step="any" value={custom} onChange={event => setCustom(event.target.value)} required /></Field>}
      <Button type="submit">Create virtual account</Button>
    </form>
  </Panel>
}

const feeFields: [keyof FeeRates, string][] = [
  ['commissionPercent', 'Commission (%)'], ['minimumCommission', 'Minimum commission (PHP)'],
  ['vatPercent','VAT on commission (%)'], ['exchangeFeePercent', 'Exchange charges (%)'],
  ['clearingFeePercent', 'Clearing charges (%)'], ['transactionTaxPercent', 'Sell transaction tax (%)'],
  ['additionalBuyingCharges', 'Extra buy charges (PHP)'], ['additionalSellingCharges', 'Extra sell charges (PHP)'],
]
function SettingsForm({ account, onSave }: { account: Account; onSave: (settings: Settings) => void }) {
  const [draft, setDraft] = useState(account.settings)
  const [feedback, setFeedback] = useState('')
  const numeric: [keyof Pick<Settings, 'defaultQuantity' | 'slippage' | 'riskPercent' | 'allocationPercent' | 'lot' | 'tick'>, string][] = [
    ['defaultQuantity','Default order quantity'], ['slippage','Default adverse slippage (%)'],
    ['riskPercent','Per trade risk preference (%)'], ['allocationPercent','Account allocation preference (%)'],
    ['lot','Assumed board lot'], ['tick','Assumed price tick (PHP)'],
  ]
  return <Panel title="Order defaults">
    <form className="space-y-4" onSubmit={event => {
      event.preventDefault()
      const valid = settingsSchema.safeParse(draft)
      if (!valid.success) { setFeedback('Enter valid numeric defaults, fee assumptions and account name.'); return }
      setFeedback('')
      onSave(valid.data)
    }}>
      <div className={gridClass}>
        <Field label="Account name"><input className={inputClass} value={draft.name} required maxLength={80} onChange={event => setDraft({ ...draft, name: event.target.value })} /></Field>
        {numeric.map(([key, label]) => <Field label={label} key={key}><input type="number" min={key === 'lot' || key === 'defaultQuantity' ? 1 : 0} step={key === 'lot' || key === 'defaultQuantity' ? 1 : 'any'}
          value={draft[key]} className={inputClass} onChange={event => setDraft({ ...draft, [key]: Number(event.target.value) })} /></Field>)}
      </div>
      <p className={muted}>Set optional risk, allocation and tick preferences to zero to leave them unset. Lot and tick values are unverified simulation assumptions.</p>
      <details className="space-y-3"><summary className="cursor-pointer font-medium">Fee configuration · {feeLabel(draft.feeKind)}</summary>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setDraft({ ...draft, feeKind: 'illustrative', fees: defaultSettings.fees })}>Use illustrative defaults</Button>
          <Button type="button" variant="outline" onClick={() => {
            const published = verifiedFeeSchedule(brokers[0])
            if (published) setDraft({ ...draft, feeKind: 'published', fees: { ...defaultSettings.fees, ...published } })
          }}>Use published FirstMetroSec example</Button>
        </div>
        <p className={muted}>The published example uses a dated peso online stock schedule with no separate minimum or fixed charge in the model. Confirm charges and rounding independently.</p>
        {draft.fees.sourceUrl && <a className="text-sm text-primary underline" href={draft.fees.sourceUrl} target="_blank" rel="noreferrer">Fee reference · {draft.fees.effectiveDate || 'Date unavailable'}</a>}
        <div className={gridClass}>{feeFields.map(([key, label]) => <Field label={label} key={key}>
          <input type="number" min={0} step="any" value={draft.fees[key]} className={inputClass} onChange={event => setDraft({
            ...draft, feeKind: 'custom', fees: { ...draft.fees, [key]: Number(event.target.value) },
          })} />
        </Field>)}</div>
      </details>
      <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={draft.confirmPending} onChange={event => setDraft({ ...draft, confirmPending: event.target.checked })} /> Ask again before reserving a pending order</label>
      <p className={muted}>Defaults apply to future orders. Pending and executed orders keep their snapshots.</p>
      {feedback && <p className="text-sm text-destructive" role="alert">{feedback}</p>}
      <Button type="submit">Save order defaults</Button>
    </form>
  </Panel>
}

type BackupProps = { book: Book | null; raw: string | null; onRestore: (book: Book) => Promise<boolean> }
export function PaperBackup({ book, raw, onRestore }: BackupProps) {
  const [pending, setPending] = useState<Book | null>(null)
  const [notice, setNotice] = useState('')
  return <Panel title="Paper trading backup and recovery">
    <p className={muted}>Export virtual accounts, scenarios, reflections and event history. A combined bundle also contains Learning Center progress. Restore the Learning section from Learning Progress.</p>
    <div className="flex flex-wrap gap-2">
      {book && <><Button variant="outline" onClick={() => downloadText('tradewise-paper-v1.json', JSON.stringify(book, null, 2), 'application/json')}>Export paper JSON</Button>
        <Button variant="outline" onClick={() => {
          try { downloadText('tradewise-backup-v1.json', exportBundle(book), 'application/json') }
          catch (error) { setNotice(error instanceof Error ? error.message : 'Could not export the combined backup.') }
        }}>Export learning and paper bundle</Button></>}
      {!book && raw !== null && <Button variant="outline" onClick={() => downloadText('tradewise-paper-original.json', raw, 'application/json')}>Download original stored data</Button>}
    </div>
    <Field label="Choose a paper backup or combined bundle"><input className={inputClass} type="file" accept=".json,application/json" onChange={async event => {
      const file = event.target.files?.[0]
      event.target.value = ''
      setPending(null)
      if (!file) return
      try {
        if (file.size > 50_000_000) throw new Error('File too large.')
        const data = parsePaperBackup(await file.text())
        setPending(data)
        setNotice('Validated ' + data.accounts.length + ' virtual account(s). Confirm to replace your paper trading workspace.')
      } catch { setNotice('Backup failed validation. Your existing accounts are unchanged.') }
    }} /></Field>
    {pending && <div className="flex flex-wrap gap-2">
      <Button onClick={async () => {
        if (await onRestore(pending)) {
          setPending(null)
          setNotice('Paper trading accounts restored.')
        }
      }}>Replace paper trading accounts</Button>
      <Button variant="outline" onClick={() => { setPending(null); setNotice('Restore cancelled.') }}>Cancel restore</Button>
    </div>}
    {notice && <p className={muted} role="status">{notice}</p>}
    <PaperLink to="/learn/progress">Learning backup and progress</PaperLink>
  </Panel>
}

export function AccountSettings({ state, book, raw, onRestore, onSave, onArchive, onDelete, onNew }: BackupProps & {
  state: Simulation | null; onSave: (settings: Settings) => void; onArchive: () => void; onDelete: () => void; onNew: () => void
}) {
  return <div className="space-y-4">
    {state && !state.account.archived && <SettingsForm account={state.account} onSave={onSave} />}
    <Panel title="Account lifecycle">
      <p className={muted}>Archive a virtual account to keep its history available for review. A new account gets its own virtual cash, ledger and performance.</p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={onNew}>Set up another virtual account</Button>
        {state && !state.account.archived && <Button variant="outline" onClick={() => { if (window.confirm('Archive this virtual account? Pending orders will be cancelled and historical data will be kept.')) onArchive() }}>Archive this account</Button>}
        {state?.account.archived && <Button variant="outline" className="border-destructive/40 text-destructive" onClick={() => { if (window.confirm('Permanently delete this archived virtual account and its executions?')) onDelete() }}>Delete archived account permanently</Button>}
      </div>
    </Panel>
    <PaperBackup book={book} raw={raw} onRestore={onRestore} />
  </div>
}

export function ScenarioPage({ state, act, start, restart }: { state: Simulation | null; act: Action; start: (id: string) => void; restart: (id: string) => void }) {
  const active = scenarios.find(scenario => scenario.id === state?.account.scenarioId)
  const observation = active && state ? state.latest.get(scenarioSymbol(active.id)) : undefined
  return <div className="space-y-4">
    {active && state && <Panel title={active.name + ' · isolated scenario'}>
      <Stats values={[
        ['Current simulated price', money(observation?.price)], ['Observation', state.scenarioIndex + 1],
        ['Status', state.account.archived ? 'archived' : state.scenarioState], ['Virtual return', percent(virtualSummary(state).returnPercent)],
      ]} />
      <p>{active.tasks}</p><p className={muted}>Reflection: {active.reflection}</p>
      {!state.account.archived && state.scenarioState !== 'completed' && <div className="flex flex-wrap gap-2">
        <Button disabled={state.scenarioState === 'paused' || state.scenarioIndex >= active.prices.length - 1} onClick={() => void act({ ...identity(), type: 'advance' }, 'Scenario advanced one observation.')}>Next Market Observation</Button>
        <Button variant="outline" onClick={() => void act({ ...identity(), type: 'scenario-state', state: state.scenarioState === 'paused' ? 'running' : 'paused' })}>{state.scenarioState === 'paused' ? 'Resume Scenario' : 'Pause Scenario'}</Button>
        <Button variant="outline" disabled={state.scenarioIndex < active.prices.length - 1} onClick={() => { if (window.confirm('Complete this scenario and cancel its remaining pending orders?')) void act({ ...identity(), type: 'scenario-state', state: 'completed' }) }}>Complete Scenario</Button>
      </div>}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => { if (window.confirm('Archive this scenario and start a fresh session?')) restart(active.id) }}>Restart Scenario</Button>
        <PaperLink to={paperPath + '/trade'}>Order ticket</PaperLink><PaperLink to={paperPath + '/analytics'}>Review Results</PaperLink>
        <PaperLink to={paperPath + '/journal'}>Write reflection</PaperLink>
      </div>
    </Panel>}
    <Panel title="Choose a hypothetical scenario">
      <p className={muted}>Each scenario uses a fictional asset and starts with PHP 10,000 virtual, a PHP 100 simulated price, illustrative fees and zero slippage. Only the current and past observations are shown.</p>
    </Panel>
    <div className={gridClass}>{scenarios.map(scenario => <Panel title={scenario.name} key={scenario.id}>
      <p>{scenario.objective}</p><p className={muted}>{scenario.tasks}</p>
      <Button onClick={() => start(scenario.id)}>Start Scenario</Button>
    </Panel>)}</div>
  </div>
}

export function PracticeChecklist({ state }: { state: Simulation }) {
  const items: [string, boolean, string][] = [
    ['Execute a market purchase', state.executions.some(e => e.kind === 'market' && e.side === 'buy'), '/trade'],
    ['Record a simulated sale and review its gross and net outcome', state.executions.some(e => e.side === 'sell'), '/history'],
    ['Place a limit order', state.orders.some(o => o.kind === 'limit' && o.status !== 'rejected'), '/trade'],
    ['Cancel a pending order', state.account.events.some(e => e.type === 'cancel'), '/orders'],
    ['Observe a stop fill below its trigger', state.orders.some(o => o.kind === 'stop' && state.executions.some(e => e.orderId === o.id && e.observed < o.trigger!)), '/scenarios'],
    ['Review a completed position', state.completed.length > 0, '/analytics'],
    ['Write a reflection', state.journal.length > 0, '/journal'],
  ]
  return <Panel title="Learning practice checklist">
    <p className={muted}>Progress comes from recorded actions in this virtual account. Review the evidence before marking your related Learning Center activity complete.</p>
    <ul className="divide-y divide-border">{items.map(([label, done, route]) => <li key={label} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span>{done ? 'Recorded' : 'Pending'} · {label}</span><PaperLink to={paperPath + route}>Open tool</PaperLink></li>)}</ul>
    <PaperLink to="/learn/roadmap">Return to learning roadmap</PaperLink>
  </Panel>
}
