
import { afterEach, describe, expect, it, vi } from 'vitest'
import { calculateEmergencyFund, calculateTradingFees, calculateTradingRisk } from '@/features/calculators/utils/calculations'
import { calcPortfolio } from '@/features/records/service'
import { demoPlan, scenarioOutcome } from '@/features/trade-planner/utils'
import { lessonBySlug } from './content/curriculum'
import { exerciseCalculators } from './exercises'
import { attemptSummary, createAttempt, grade, isCorrect, questionsFor } from './quiz'
import { decodeLearning, emptyLearning, learningKey, loadLearning, progress, toggle } from './storage'

afterEach(() => vi.unstubAllGlobals())
describe('learning progress and scoring', () => {
  it('counts unique known activities only', () => {
    const completed = Array.from({ length: 15 }, (_, i) => 'day-' + (i + 1))
    expect(progress({ ...emptyLearning(), completed: [...completed, 'day-1', 'day-1', 'retired'] }).percent).toBeCloseTo(16.6667)
    expect(progress({ ...emptyLearning(), completed }).next?.day).toBe(16)
  })
  it('grades ten questions correctly and prevents empty quiz attempts', () => {
    const questions = questionsFor(lessonBySlug['day-15'])
    const answers = Object.fromEntries(questions.slice(0, 8).map(question => [
      question.id, question.type === 'number' ? String(question.correct) : question.correct,
    ]))
    expect(grade(questions, answers)).toEqual({ correct: 8, total: 10, score: 80 })
    expect(grade([], {})).toBeNull()
  })
  it('requires an exact set of choices and respects numerical tolerance', () => {
    const multiple = questionsFor(lessonBySlug['day-14'])[1]
    expect(isCorrect(multiple, ['1', '0'])).toBe(true)
    expect(isCorrect(multiple, ['0', '1', '2'])).toBe(false)
    const numeric = questionsFor(lessonBySlug['day-5'])[1]
    expect(isCorrect(numeric, '1.500001')).toBe(true)
    expect(isCorrect(numeric, '1.51')).toBe(false)
    expect(isCorrect(numeric, '')).toBe(false)
  })
  it('distinguishes latest and best scores', () => {
    const sample = createAttempt(lessonBySlug['day-15'], {})!
    expect(attemptSummary([60, 90, 80].map(score => ({ ...sample, score })))).toEqual({ latest: 80, best: 90, count: 3 })
    expect(attemptSummary([])).toEqual({ latest: null, best: null, count: 0 })
  })
  it('round-trips completion, bookmarks, notes and historical attempts with storage', () => {
    const attempt = { ...createAttempt(lessonBySlug['day-15'], {})!, version: 'earlier-content' }
    const original = { ...emptyLearning(), bookmarks: toggle([], 'day-5'), completed: ['day-5', 'day-5'], attempts: [attempt, attempt], notes: { 'day-5': 'Check essentials' } }
    const raw = JSON.stringify(original)
    vi.stubGlobal('localStorage', { getItem: (key: string) => key === learningKey ? raw : null })
    expect(loadLearning().data).toEqual({ ...original, attempts: [attempt], completed: ['day-5'] })
    expect(toggle(original.bookmarks, 'day-5')).toEqual([])
    expect(decodeLearning(JSON.stringify({ ...original, version: 2 }))).toBeNull()
    expect(decodeLearning('{"version":1}')).toBeNull()
  })
  it('preserves corrupt storage for recovery', () => {
    const setItem = vi.fn()
    vi.stubGlobal('localStorage', { getItem: () => '{invalid', setItem })
    expect(loadLearning()).toMatchObject({ canWrite: false, data: emptyLearning() })
    expect(setItem).not.toHaveBeenCalled()
  })
})

describe('hypothetical exercises', () => {
  it('matches independently calculated exercise results', () => {
    const fund = calculateEmergencyFund(exerciseCalculators['emergency-fund'].values)
    expect(fund).toMatchObject({ target: 48000, remaining: 36000, monthsOfCoverage: 1.5, progressPercent: 25 })
    const size = calculateTradingRisk(exerciseCalculators['trading-risk'].values)
    expect(size).toMatchObject({ riskBudget: 100, positionShares: 20, acquisitionCost: 2000, plannedNetLoss: 100, potentialNetProfit: 200, rewardToRisk: 2 })
    expect(calculateTradingFees(exerciseCalculators['trading-fees'].values).breakEvenSellingPrice).toBeCloseTo(100.60)
    expect(100 / 5).toBe(20)
    expect(7 / 10 * 100).toBe(70)
    expect(7 * 100 - 3 * 300).toBe(-200)
    expect(700 / 900).toBeCloseTo(0.7778)
  })
  it('models downside outcomes without writing a trade plan or portfolio transaction', () => {
    const setItem = vi.fn()
    vi.stubGlobal('localStorage', { setItem })
    expect(scenarioOutcome(demoPlan, 90, 20).netProfit).toBeLessThan(0)
    expect(calcPortfolio([])).toEqual([])
    expect(setItem).not.toHaveBeenCalled()
  })
})
