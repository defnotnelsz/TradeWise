import { useMemo, useRef, useState } from 'react'
import { NavLink, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { z } from 'zod'
import { AnalyticsPage } from './analytics-page'
import { appendEvent, archiveAccount, replayAccount } from './engine'
import { AccountSummary, HistoryPage, JournalPage, OrdersPage, PaperDashboard, PortfolioPage } from './records-pages'
import { AccountSettings, PaperBackup, PracticeChecklist, ScenarioPage, Setup } from './settings-pages'
import { MarketPage, TradeTerminal } from './trade-pages'
import { defaultSettings, makeAccount, type Account, type Book } from './model'
import { scenarios } from './scenarios'
import { commitBook, loadBook, withPaperLock } from './storage'
import { Field, PaperLink, Panel } from './ui'
import { inputClass, muted, now, paperPath, type Action } from './presentation'

const pages = [
  ['', 'Overview'], ['/trade', 'Order ticket'], ['/portfolio', 'Portfolio'], ['/orders', 'Orders'], ['/history', 'Executions'],
  ['/market', 'Market'], ['/analytics', 'Analytics'], ['/journal', 'Journal'], ['/scenarios', 'Scenarios'], ['/settings', 'Settings'],
]
function replace(book: Book, account: Account): Book {
  return { ...book, accounts: book.accounts.map(item => item.id === account.id ? account : item) }
}

export function PaperTradingPage() {
  const [record, setRecord] = useState(loadBook)
  const [message, setMessage] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const [setup, setSetup] = useState(false)
  const writing = useRef(false)
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const book = record.book
  const account = book?.accounts.find(item => item.id === book.activeId)
  const state = useMemo(() => account ? replayAccount(account) : null, [account])
  const settingsRoute = location.pathname === paperPath + '/settings'

  async function save(make: () => Book, message = 'Saved to this browser.') {
    if (writing.current) return false
    writing.current = true
    setBusy(true)
    setProblem('')
    setMessage('')
    try {
      const next = make()
      const raw = await withPaperLock(() => commitBook(record.raw, next))
      setRecord({ raw, book: next, error: '' })
      setMessage(message)
      return true
    } catch (error) {
      setProblem(error instanceof z.ZodError ? error.issues[0]?.message ?? 'Invalid paper trading record.'
        : error instanceof Error ? error.message : 'Could not save this change.')
      return false
    } finally {
      writing.current = false
      setBusy(false)
    }
  }
  const act: Action = async (event, success) => {
    if (!book || !account) return false
    return save(() => replace(book, appendEvent(account, event)), success)
  }
  const onRestore = async (next: Book) => {
    const result = await save(() => next, 'Paper trading backup restored.')
    if (result) setSetup(false)
    return result
  }
  async function create(capital: number, name: string, scenarioId: string | null = null, restart = false) {
    if (!book) return
    const success = await save(() => {
      const fresh = makeAccount(crypto.randomUUID(), now(), capital, { ...defaultSettings, name }, scenarioId)
      return {
        ...book, activeId: fresh.id, accounts: [
          ...book.accounts.map(item => restart && item.id === account?.id ? archiveAccount(item, now(), () => crypto.randomUUID()) : item), fresh,
        ],
      }
    }, 'Virtual account created.')
    if (success) {
      setSetup(false)
      if (scenarioId) navigate(paperPath + '/scenarios')
    }
  }
  const startScenario = (id: string, restart = false) => {
    const scenario = scenarios.find(item => item.id === id)
    if (scenario) void create(10000, scenario.name, scenario.id, restart)
  }
  const activeLabel = account?.scenarioId ? 'Isolated hypothetical scenario' : 'PHP · PSE stock simulation'
  return <div className="min-w-0 space-y-5 pb-16" aria-busy={busy}>
    <header className="rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">Paper Trading — Virtual Funds Only</p>
      <h1 className="mt-2 text-3xl font-semibold">{account ? account.settings.name : 'Paper Trading'}</h1>
      <p className={muted}>{activeLabel}{account?.archived ? ' · Archived, read-only' : ''}</p>
      {book && book.accounts.length > 0 && <div className="mt-3 max-w-sm"><Field label="Virtual account"><select className={inputClass} disabled={busy}
        value={book.activeId ?? ''} onChange={async event => {
          const id = event.target.value
          const saved = await save(() => ({ ...book, activeId: id || null }), 'Account selected.')
          if (saved) setSetup(false)
        }}><option value="">Select an account</option>
        {book.accounts.filter(item => !item.scenarioId).map(item => <option value={item.id} key={item.id}>{item.settings.name}{item.archived ? ' · archived' : ''}</option>)}
        {book.accounts.some(item => item.scenarioId) && <optgroup label="Isolated scenarios">{book.accounts.filter(item => item.scenarioId).map(item => <option value={item.id} key={item.id}>{item.settings.name}{item.archived ? ' · archived' : ''}</option>)}</optgroup>}
      </select></Field></div>}
    </header>
    <nav className="flex flex-wrap gap-2" aria-label="Paper Trading workspace">{pages.map(([path, label]) =>
      <NavLink key={path} to={paperPath + path} end={!path} className={({ isActive }) =>
        'rounded-lg border px-3 py-2 text-sm font-medium ' + (isActive ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:bg-muted')}>{label}</NavLink>
    )}</nav>
    {(record.error || problem) && <div className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3" role="alert">
      <p>{problem || record.error}</p>
      <Button variant="outline" size="sm" disabled={busy} onClick={() => { setRecord(loadBook()); setProblem(''); setMessage('Workspace reloaded.') }}>Reload saved workspace</Button>
    </div>}
    {message && <p className="rounded-lg border border-border bg-muted p-3 text-sm" role="status">{message}</p>}
    {!book ? <PaperBackup book={null} raw={record.raw} onRestore={onRestore} /> : <>
      {(setup || (!account && !settingsRoute && location.pathname !== paperPath + '/scenarios')) && <Setup onCreate={(capital, name) => { void create(capital, name) }} />}
      {setup && account && <Button variant="outline" onClick={() => setSetup(false)}>Close account setup</Button>}
      <Routes>
        <Route path="scenarios" element={<ScenarioPage state={state} act={act} start={startScenario} restart={id => startScenario(id, true)} />} />
        <Route path="settings" element={<AccountSettings key={account?.id ?? 'empty'} state={state} book={book} raw={record.raw} onRestore={onRestore}
          onNew={() => setSetup(true)}
          onSave={settings => { if (account) void save(() => replace(book, { ...account, settings, updatedAt: now() }), 'Future order defaults saved.') }}
          onArchive={() => { if (account) void save(() => replace(book, archiveAccount(account, now(), () => crypto.randomUUID())), 'Virtual account archived.') }}
          onDelete={() => { if (account?.archived) void save(() => ({ ...book, activeId: null, accounts: book.accounts.filter(item => item.id !== account.id) }), 'Archived virtual account deleted.') }}
        />} />
        <Route index element={state ? <><PaperDashboard state={state} />{params.has('practice') && <PracticeChecklist state={state} />}</> : null} />
        <Route path="trade" element={state ? <><Panel title="Virtual funds and positions"><AccountSummary state={state} /></Panel><TradeTerminal key={state.account.id + location.search} state={state} act={act} /></> : null} />
        <Route path="portfolio" element={state ? <PortfolioPage state={state} /> : null} />
        <Route path="orders" element={state ? <OrdersPage key={state.account.id} state={state} act={act} /> : null} />
        <Route path="history" element={state ? <HistoryPage key={state.account.id + location.search} state={state} /> : null} />
        <Route path="market" element={state ? <MarketPage key={state.account.id + location.search} state={state} act={act} /> : null} />
        <Route path="analytics" element={state ? <AnalyticsPage state={state} /> : null} />
        <Route path="journal" element={state ? <JournalPage key={state.account.id + location.search} state={state} act={act} /> : null} />
        <Route path="*" element={<Panel title="Paper trading page unavailable"><PaperLink to={paperPath}>Open workspace</PaperLink></Panel>} />
      </Routes>
    </>}
  </div>
}
