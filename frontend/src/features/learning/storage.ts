
import { useState } from 'react'
import { z } from 'zod'
import { writeLocal } from '@/features/records/service'
import { lessons } from './content/curriculum'

export const learningKey = 'tradewise.learning.v1'
export const durations = [10, 15, 30, 45, 60] as const
const textMap = z.record(z.string(), z.string())
const attemptSchema = z.object({
  id: z.string().min(1), quizId: z.string().min(1), completedAt: z.iso.datetime(),
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
  correct: z.number().int().min(0), total: z.number().int().positive(),
  score: z.number().min(0).max(100), version: z.string().min(1),
}).refine(attempt => attempt.correct <= attempt.total && Math.abs(attempt.score - attempt.correct / attempt.total * 100) < 1e-8)

export const learningSchema = z.object({
  version: z.literal(1),
  profile: z.object({
    startDate: z.union([z.literal(''), z.iso.date()]), duration: z.literal(durations),
    level: z.enum(['Beginner', 'Some experience', 'Intermediate']),
    pace: z.enum(['Self-paced', 'Daily', 'Weekly']), goals: z.string(), paused: z.boolean(),
  }),
  completed: z.array(z.string()), bookmarks: z.array(z.string()), terms: z.array(z.string()),
  exercises: z.array(z.string()), attempts: z.array(attemptSchema),
  notes: textMap, brokerNotes: textMap, readiness: z.record(z.string(), z.enum(['reviewed', 'learning', 'financial'])),
  rulebook: textMap, lastActivity: z.iso.datetime().nullable(),
})
export type LearningData = z.infer<typeof learningSchema>

export function emptyLearning(): LearningData {
  return {
    version: 1, profile: { startDate: '', duration: 15, level: 'Beginner', pace: 'Self-paced', goals: '', paused: false },
    completed: [], bookmarks: [], terms: [], exercises: [], attempts: [], notes: {}, brokerNotes: {},
    readiness: {}, rulebook: {}, lastActivity: null,
  }
}

export function decodeLearning(raw: string) {
  try {
    const data = learningSchema.parse(JSON.parse(raw))
    return {
      ...data, completed: [...new Set(data.completed)], bookmarks: [...new Set(data.bookmarks)],
      terms: [...new Set(data.terms)], exercises: [...new Set(data.exercises)],
      attempts: [...new Map(data.attempts.map(attempt => [attempt.id, attempt])).values()]
        .sort((first, second) => first.completedAt.localeCompare(second.completedAt)),
    }
  } catch {
    return null
  }
}

export function loadLearning(): { data: LearningData; warning: string; canWrite: boolean } {
  try {
    const raw = localStorage.getItem(learningKey)
    if (raw === null) return { data: emptyLearning(), warning: '', canWrite: true }
    const data = decodeLearning(raw)
    if (data) return { data, warning: '', canWrite: true }
    return { data: emptyLearning(), warning: 'Stored learning data could not be read. Download the original file before replacing it.', canWrite: false }
  } catch {
    return { data: emptyLearning(), warning: 'Browser storage is unavailable.', canWrite: false }
  }
}

export function useLearning() {
  const [state, setState] = useState(loadLearning)
  function save(data: LearningData, replace = false) {
    if (!state.canWrite && !replace) {
      setState({ ...state, data, warning: 'Changes are available for this session. Export a backup to keep them.' })
      return false
    }
    const saved = writeLocal(learningKey, data)
    setState({ data, warning: saved ? '' : 'Could not save to this browser. Export a backup to keep your changes.', canWrite: true })
    return saved
  }
  function update(changes: Partial<LearningData>) {
    const data = { ...state.data, ...changes, lastActivity: new Date().toISOString() }
    return save(data)
  }
  return { ...state, save, update }
}
export type LearningSession = ReturnType<typeof useLearning>

export function progress(data: LearningData) {
  const completed = new Set(data.completed)
  const pending = lessons.filter(lesson => !completed.has(lesson.id))
  return {
    count: lessons.length - pending.length, total: lessons.length,
    percent: (lessons.length - pending.length) / lessons.length * 100,
    next: pending[0], pending,
  }
}
export function toggle(list: string[], id: string) {
  return list.includes(id) ? list.filter(item => item !== id) : [...list, id]
}
export function downloadText(filename: string, payload: string, mime = 'text/plain') {
  const url = URL.createObjectURL(new Blob([payload], { type: mime }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
