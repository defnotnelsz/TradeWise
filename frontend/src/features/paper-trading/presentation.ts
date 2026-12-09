import { formatPHP } from '@/utils/format-currency'
import type { Account, Event } from './model'
import type { Simulation } from './engine'

export const paperPath = '/paper-trading'
export const inputClass = 'min-h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm'
export const gridClass = 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3'
export const muted = 'text-sm text-muted-foreground'
export const money = (value: number | null | undefined) => value == null ? 'Unavailable' : formatPHP(value)
export const percent = (value: number | null) => value === null ? 'Unavailable' : value.toFixed(2) + '%'
export const count = (n: number) => n.toLocaleString('en-PH')
export const phTime = (iso: string) => new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila', dateStyle: 'medium', timeStyle: 'short',
}).format(new Date(iso)) + ' PHT'
export const phDate = (iso: string) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Manila' }).format(new Date(iso))
export const now = () => new Date().toISOString()
export const identity = () => ({ id: crypto.randomUUID(), recordedAt: now() })
export const feeLabel = (kind: Account['settings']['feeKind']) => ({
  illustrative: 'Illustrative, unverified', custom: 'User-entered assumptions', published: 'Published schedule example',
}[kind])

export type Action = (event: Event, notice?: string) => Promise<boolean>
export type PageProps = { state: Simulation; act: Action }
