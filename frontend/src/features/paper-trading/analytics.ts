import Decimal from 'decimal.js'
import type { Equity, Simulation } from './engine'

export function drawdowns(history: Equity[]) {
  let peak = 0
  return history.flatMap(point => {
    if (point.equity === null) return []
    peak = Math.max(peak, point.equity)
    const drawdown = peak > 0 ? new Decimal(peak).minus(point.equity).div(peak).mul(100).toNumber() : 0
    return [{ ...point, equity: point.equity, drawdown }]
  })
}
export function performance(state: Simulation) {
  const wins = state.completed.filter(trade => trade.outcome > 0)
  const losses = state.completed.filter(trade => trade.outcome < 0)
  const sum = (values: number[]) => values.reduce((total, value) => total.plus(value), new Decimal(0))
  const winningTotal = sum(wins.map(w => w.outcome))
  const losingTotal = sum(losses.map(l => -l.outcome))
  const count = state.completed.length
  const equity = drawdowns(state.equityHistory)
  let running = new Decimal(0)
  const cumulative = state.executions.filter(e => e.side === 'sell').map(execution => {
    running = running.plus(execution.realized)
    return { sequence: execution.sequence, at: execution.at, realized: running.toNumber() }
  })
  const months = new Map<string, Decimal>()
  for (const execution of state.executions.filter(e => e.side === 'sell')) {
    const localTimestamp = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit' }).format(new Date(execution.at))
    months.set(localTimestamp, (months.get(localTimestamp) ?? new Decimal(0)).plus(execution.realized))
  }
  const rated = state.journal.filter(entry => entry.adherence !== 'unrated')
  return {
    count, wins: wins.length, losses: losses.length, even: count - wins.length - losses.length,
    winRate: count ? wins.length / count * 100 : null,
    averageWin: wins.length ? winningTotal.div(wins.length).toNumber() : null,
    averageLoss: losses.length ? losingTotal.div(losses.length).toNumber() : null,
    profitFactor: losingTotal.gt(0) ? winningTotal.div(losingTotal).toNumber() : null,
    averageOutcome: count ? winningTotal.minus(losingTotal).div(count).toNumber() : null,
    holdingHours: count ? state.completed.reduce((total, trade) => total + (Date.parse(trade.closedAt) - Date.parse(trade.openedAt)) / 3_600_000, 0) / count : null,
    maximumDrawdown: equity.length >= 2 ? equity.reduce((max, point) => Math.max(max, point.drawdown), 0) : null,
    rated: rated.length, followed: rated.filter(entry => entry.adherence === 'yes').length,
    equity, cumulative,
    monthly: [...months].map(([month, pnl]) => ({ month, pnl: pnl.toNumber() })),
  }
}
