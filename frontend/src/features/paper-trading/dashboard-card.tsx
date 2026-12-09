import { replayAccount, virtualSummary } from './engine'
import { loadBook } from './storage'
import { PaperLink, Panel, Stats } from './ui'
import { money, muted, paperPath, percent } from './presentation'

export function DashboardPaperTrading() {
  const { book, error } = loadBook()
  const eligible = book?.accounts.filter(account => !account.scenarioId && !account.archived) ?? []
  const account = eligible.find(item => item.id === book?.activeId) ?? eligible.at(-1)
  if (!account) return <Panel title="Paper Trading · Virtual Funds Only">
    <p className={muted}>{error ? 'Open the workspace to recover your browser data.' : 'Create a virtual account and practice with manually entered prices or a hypothetical scenario.'}</p>
    <PaperLink to={paperPath}>Open Paper Trading</PaperLink>
  </Panel>
  const state = replayAccount(account)
  const summary = virtualSummary(state)
  const recent = state.executions.at(-1)
  return <Panel title="Paper Trading · Virtual Funds Only" action={<PaperLink to={paperPath}>Open Paper Trading</PaperLink>}>
    <p className={muted}>{account.settings.name}</p>
    <Stats values={[
      ['Virtual equity', money(summary.equity)], ['Available virtual cash', money(summary.buyingPower)], ['Virtual return', percent(summary.returnPercent)],
      ['Open virtual positions', summary.positions], ['Pending simulated orders', summary.pending],
      ['Latest virtual execution', recent ? recent.side + ' ' + recent.quantity + ' ' + recent.symbol + ' at ' + money(recent.price) : 'None yet'],
    ]} />
  </Panel>
}
