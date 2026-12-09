
import { dayContent } from './days'
import type { SourceId } from './references'

export const phases = [
  ['Financial foundations', 'Understand household money, financial capacity and risk.'],
  ['Stock market fundamentals', 'Learn how stocks, orders and costs fit together.'],
  ['Stock analysis', 'Build a research process with financial statements and price information.'],
  ['Trading practice', 'Plan and review hypothetical trades.'],
  ['Strategy and risk management', 'Develop personal constraints and recognize common decision traps.'],
  ['Performance evaluation', 'Interpret trade records and review your process.'],
] as const

export const toolRoutes = {
  fund: ['/calculators/emergency-fund', 'Emergency Fund Calculator'],
  compound: ['/calculators/compound-interest', 'Compound Interest Calculator'],
  fees: ['/calculators/trading-fees', 'Trading Fee Calculator'],
  size: ['/calculators/trading-risk', 'Position Sizing Calculator'],
  pnl: ['/calculators/profit-loss', 'Profit and Loss Calculator'],
  rr: ['/calculators/risk-reward', 'Risk-to-Reward Calculator'],
  planner: ['/trade-planner', 'Trade Planner'],
  simulator: ['/trade-planner/simulator', 'What-if Simulator'],
  journal: ['/journal/new', 'Trading Journal'],
  watch: ['/watchlist', 'Watchlist'],
  portfolio: ['/portfolio', 'Portfolio Tracker'],
  analytics: ['/analytics', 'Performance Analytics'],
  readiness: ['/learn/readiness', 'Financial Readiness'],
  brokers: ['/brokers', 'Broker Directory'],
  market: ['/learn/philippine-market', 'Philippine Market Guide'],
  paper: ['/paper-trading', 'Paper Trading practice'],
} as const
type ToolId = keyof typeof toolRoutes
const toolsByDay: Partial<Record<number, ToolId[]>> = {
  5: ['fund'], 9: ['compound'], 14: ['readiness'], 15: ['fund','readiness'],
  18: ['market'], 23: ['brokers'], 27: ['fees'], 28: ['market'], 29: ['watch'], 30: ['fees','brokers'],
  38: ['watch'], 45: ['watch'], 46: ['planner'], 49: ['simulator'], 50: ['pnl'], 51: ['size'],
  52: ['fees'], 53: ['rr'], 54: ['size','planner'], 55: ['fees'], 56: ['planner'], 57: ['simulator'],
  58: ['paper','journal'], 59: ['journal','paper'], 60: ['planner','journal','paper'], 62: ['size','paper'], 63: ['planner'],
  66: ['portfolio'], 74: ['planner','readiness','paper'], 75: ['planner'], 76: ['journal','paper'], 77: ['portfolio'],
  78: ['analytics'], 81: ['analytics'], 83: ['fees'], 84: ['portfolio'], 85: ['planner','journal'],
  87: ['journal','paper'], 89: ['readiness'], 90: ['analytics','readiness','paper'],
}

const phaseSources: SourceId[][] = [['bsp','budget'], ['pse','terms'], ['filings','edge','terms'], ['orders','pse'], ['investing','orders'], ['investing','terms']]
const extraSources: Partial<Record<number, SourceId[]>> = {
  18:['edge'], 23:['participants'], 24:['orders'], 25:['orders'], 26:['orders'], 28:['pse'],
  65:['investing'], 70:['fraud'], 74:['sec','fraud'], 89:['bsp','fraud'],
}
export const contentVersion = '2026.12.1'

export type Lesson = {
  id: string; slug: string; day: number; phase: number; title: string
  explanation: string; example: string; misconception: string; exercise: string
  sourceIds: SourceId[]; toolIds: ToolId[]; jurisdiction: string; reviewedOn: string | null
  duration: number; difficulty: 'Beginner' | 'Intermediate'; related: string[]
}

export const lessons: Lesson[] = dayContent.flatMap((phase, phaseIndex) => phase.split('\n').map((row, i) => {
  const day = phaseIndex * 15 + i + 1
  const [title, explanation, example, misconception, exercise] = row.split('|')
  return {
    id: 'day-' + day, slug: 'day-' + day, day, phase: phaseIndex, title,
    explanation, example, misconception, exercise,
    sourceIds: [...new Set([...phaseSources[phaseIndex], ...(extraSources[day] ?? [])])],
    toolIds: toolsByDay[day] ?? [],
    jurisdiction: [18, 23, 27, 28, 74].includes(day) ? 'Philippines · verify changing rules' : 'General education',
    reviewedOn: null, duration: day % 15 === 0 ? 15 : 5,
    difficulty: phaseIndex < 2 ? 'Beginner' : 'Intermediate',
    related: [day - 1, day + 1].filter(n => n >= 1 && n <= 90).map(n => 'day-' + n),
  }
}))
export const performanceAssessment: Lesson = {
  ...lessons[89], id: 'performance-assessment', slug: 'performance-assessment', title: 'Performance evaluation phase assessment',
}
export const lessonBySlug = Object.fromEntries([...lessons, performanceAssessment].map(lesson => [lesson.slug, lesson]))

export const featuredExercises = [
  { day: 5, title: 'Emergency fund coverage', exercise: 'emergency', tool: 'fund' },
  { day: 54, title: 'Fee-free position sizing', exercise: 'sizing', tool: 'size' },
  { day: 52, title: 'Fixed-fee break-even', exercise: 'break-even', tool: 'fees' },
  { day: 38, title: 'Price-to-earnings ratio', exercise: null, tool: null },
  { day: 78, title: 'Win rate and net results', exercise: null, tool: null },
] as const
