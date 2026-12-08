
import { contentVersion, lessons, type Lesson } from './content/curriculum'

type Choice = { type: 'single' | 'multiple' | 'boolean' | 'scenario'; options: string[]; correct: string[] }
type Calculation = { type: 'number'; correct: number; tolerance: number }
export type Question = (Choice | Calculation) & { id: string; prompt: string; explanation: string; lessonId: string; difficulty: Lesson['difficulty']; sourceId: Lesson['sourceIds'][number] }
export type Answer = string | string[]
export type Attempt = { id: string; quizId: string; completedAt: string; answers: Record<string, Answer>; correct: number; total: number; score: number; version: string }

const numerical: Record<number, [string, number, string]> = {
  5: ['With ₱12,000 saved and monthly essential expenses of ₱8,000, how many months are covered?', 1.5, '12,000 ÷ 8,000 = 1.5 months.'],
  8: ['What is three years of simple interest on ₱2,000 at 4% annually, in pesos?', 240, '2,000 × 0.04 × 3 = 240.'],
  20: ['What is market cap in pesos if there are two million shares at ₱20?', 40000000, '2,000,000 × 20 = 40,000,000.'],
  38: ['What is P/E at a share price of ₱75 and EPS of ₱5?', 15, '75 ÷ 5 = 15. A ratio alone is insufficient for valuation.'],
  44: ['What is the simple average of 12, 14 and 16?', 14, '(12 + 14 + 16) ÷ 3 = 14.'],
  52: ['Enter break-even in pesos for ₱10,030 acquisition cost, 100 shares and ₱30 fixed selling fees.', 100.60, '(10,030 + 30) ÷ 100 = 100.60.'],
  54: ['What quantity fits ₱100 risk with entry ₱100 and stop ₱95, zero fees, and enough capital?', 20, '100 ÷ (100 − 95) = 20 shares.'],
  68: ['What is the drawdown percentage from a peak of ₱8,000 to a low of ₱6,000?', 25, '(8,000 − 6,000) ÷ 8,000 × 100 = 25%.'],
  78: ['What is the win rate in percent if seven of ten trades win?', 70, '7 ÷ 10 × 100 = 70%. Individual gains and losses determine net profit.'],
  81: ['What is the profit factor with total gains of ₱600 and losses of ₱300?', 2, '600 ÷ 300 = 2.'],
}

const multi: Record<number, [string, string[], string[]]> = {
  14: ['Which two items belong in a financial readiness review?', ['Emergency reserves', 'Essential bills', 'A stock’s popularity', 'Someone else’s quiz score'], ['0','1']],
  31: ['Which two items are fundamental inputs?', ['Revenue', 'Debt maturities', 'Yesterday’s candle color', 'The shape of a moving average'], ['0','1']],
  74: ['Which two checks matter before a hypothetical trade?', ['Confirm the broker supports the planned order', 'Review the modeled downside', 'Increase the risk budget after a loss', 'Assume the stop price is guaranteed'], ['0','1']],
  89: ['Which two facts can be true at the same time?', ['The course is complete', 'Trading capital is zero', 'Course completion certifies financial suitability'], ['0','1']],
}

export function dailyQuestions(lesson: Lesson): Question[] {
  const base = { lessonId: lesson.id, difficulty: lesson.difficulty, sourceId: lesson.sourceIds[0] }
  const prefix = lesson.id + '-'
  const check: Question = {
    ...base, id: prefix + 'check', type: 'boolean',
    prompt: 'True or false? ' + (lesson.day % 2 ? lesson.misconception : lesson.example),
    options: ['True', 'False'], correct: [lesson.day % 2 ? '1' : '0'], explanation: lesson.explanation,
  }
  const calculation = numerical[lesson.day]
  const multiple = multi[lesson.day]
  if (calculation) return [check, {
    ...base, id: prefix + 'calculate', type: 'number', prompt: calculation[0],
    correct: calculation[1], tolerance: 0.00001, explanation: calculation[2],
  }]
  if (multiple) return [check, {
    ...base, id: prefix + 'multiple', type: 'multiple', prompt: multiple[0],
    options: multiple[1], correct: multiple[2], explanation: lesson.explanation,
  }]
  const correct = lesson.day % 3
  const options = [lesson.misconception, 'The available information removes all uncertainty about the outcome.']
  options.splice(correct, 0, lesson.example)
  return [check, {
    ...base, id: prefix + 'apply', type: lesson.day < 16 ? 'single' : 'scenario', prompt: 'Which statement best applies the lesson on ' + lesson.title.toLowerCase() + '?',
    options, correct: [String(correct)], explanation: lesson.explanation,
  }]
}

export function questionsFor(lesson: Lesson): Question[] {
  if (lesson.id === 'performance-assessment') {
    return [76, 77, 78, 79, 80, 81, 82, 83, 84, 85].map(day => dailyQuestions(lessons[day - 1])[1])
  }
  const daily = dailyQuestions(lesson)
  if (lesson.day % 15 !== 0) return daily
  const review = lesson.day === 90
    ? [5, 9, 12, 20, 23, 25, 27, 33, 38, 44, 49, 52, 54, 62, 68, 74, 78, 81]
    : [1, 2, 4, 5, 7, 8, 10, 13].map(day => day + lesson.phase * 15)
  return [...daily, ...review.map(day => dailyQuestions(lessons[day - 1])[1])]
}

export function isCorrect(question: Question, answer: Answer | undefined): boolean {
  if (question.type === 'number') {
    if (typeof answer !== 'string' || !answer.trim()) return false
    const value = Number(answer)
    return Number.isFinite(value) && Math.abs(value - question.correct) <= question.tolerance
  }
  const submitted = new Set(Array.isArray(answer) ? answer : answer === undefined ? [] : [answer])
  return submitted.size === question.correct.length && question.correct.every(option => submitted.has(option))
}

export function grade(questions: Question[], answers: Record<string, Answer>) {
  if (!questions.length) return null
  const correct = questions.filter(question => isCorrect(question, answers[question.id])).length
  return { correct, total: questions.length, score: correct / questions.length * 100 }
}

export function createAttempt(lesson: Lesson, answers: Record<string, Answer>, questions = questionsFor(lesson)): Attempt | null {
  const result = grade(questions, answers)
  return result && {
    ...result, answers, id: crypto.randomUUID(), quizId: lesson.id,
    completedAt: new Date().toISOString(), version: contentVersion,
  }
}

export function attemptSummary(attempts: Attempt[]) {
  return {
    latest: attempts.at(-1)?.score ?? null,
    best: attempts.reduce<number | null>((best, attempt) => Math.max(best ?? 0, attempt.score), null),
    count: attempts.length,
  }
}
