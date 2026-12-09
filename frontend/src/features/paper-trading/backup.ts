import { learningKey, decodeLearning } from '@/features/learning/storage'
import { parseBook } from './storage'
import type { Book } from './model'

export function exportBundle(book: Book) {
  const raw = localStorage.getItem(learningKey)
  const learning = raw === null ? null : decodeLearning(raw)
  if (raw !== null && learning === null) throw new Error('Learning storage requires recovery. Export a paper-only backup or recover learning data first.')
  return JSON.stringify({ format: 'tradewise-backup', version: 1, learning, paperTrading: book }, null, 2)
}
export function parsePaperBackup(raw: string): Book {
  const file = JSON.parse(raw)
  if (file?.format !== 'tradewise-backup') return parseBook(file)
  if (file.version !== 1 || (file.learning !== null && !decodeLearning(JSON.stringify(file.learning)))) throw new Error('Invalid backup bundle.')
  return parseBook(file.paperTrading)
}

export function parseLearningBackup(raw: string) {
  const file = JSON.parse(raw)
  if (file?.format !== 'tradewise-backup') return decodeLearning(raw)
  parsePaperBackup(raw)
  return file.learning === null ? null : decodeLearning(JSON.stringify(file.learning))
}
