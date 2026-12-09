import { bookSchema, type Book } from './model'
import { replayAccount } from './engine'

export const paperKey = 'tradewise.paper-trading.v1'
export const emptyBook = (): Book => ({ version: 1, accounts: [], activeId: null })
type Backend = Pick<Storage, 'getItem' | 'setItem'>

export function parseBook(input: unknown): Book {
  const book = bookSchema.parse(input)
  if (new Set(book.accounts.map(account => account.id)).size !== book.accounts.length) throw new Error('Duplicate account ID.')
  if (book.activeId && !book.accounts.some(account => account.id === book.activeId)) throw new Error('The selected account is missing.')
  for (const account of book.accounts) replayAccount(account)
  return book
}

export function loadBook(backend: Backend = localStorage) {
  let raw: string | null = null
  try {
    raw = backend.getItem(paperKey)
    return { raw, book: raw === null ? emptyBook() : parseBook(JSON.parse(raw)), error: '' }
  } catch {
    return { raw, book: null, error: 'Paper trading data could not be read. Export the original data or restore a validated backup.' }
  }
}

export function commitBook(previous: string | null, next: Book, backend: Backend = localStorage): string {
  const encoded = JSON.stringify(parseBook(next))
  if (backend.getItem(paperKey) !== previous) throw new Error('Paper trading changed in another tab. Reload and review before trying again.')
  try { backend.setItem(paperKey, encoded) }
  catch { throw new Error('Could not save to browser storage. Your trade or update was not saved.') }
  return encoded
}

export async function withPaperLock<T>(work: () => T): Promise<T> {
  return navigator.locks ? navigator.locks.request(paperKey, work) : work()
}
