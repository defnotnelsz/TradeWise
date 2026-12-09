import { z } from 'zod'
import { tradingFeeSchema } from '@/features/calculators/schemas/calculator-schemas'
import { ILLUSTRATIVE_PSE_FEE_CONFIGURATION } from '@/features/calculators/constants/fee-config'

export const price = z.number().min(0.000001).max(100_000_000)
export const quantity = z.number().int().min(1).max(1_000_000_000)
const symbol = z.string().regex(/^[A-Z0-9][A-Z0-9.-]{0,19}$/, 'Enter a stock symbol using letters, digits, dots or hyphens.')
const id = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/)
const timestamp = z.iso.datetime({ precision: 3 })
const nonNegative = z.number().min(0).max(100_000_000)
export const feeSchema = tradingFeeSchema.omit({ purchasePrice: true, sellingPrice: true, quantity: true }).extend({
  minimumCommission: nonNegative, additionalBuyingCharges: nonNegative, additionalSellingCharges: nonNegative,
})
export const settingsSchema = z.object({
  name: z.string().trim().min(1).max(80),
  defaultQuantity: quantity,
  fees: feeSchema, feeKind: z.enum(['illustrative', 'custom', 'published']),
  slippage: z.number().min(0).max(99),
  riskPercent: z.number().min(0).max(100), allocationPercent: z.number().min(0).max(100),
  lot: quantity, tick: z.number().min(0).max(100_000_000),
  confirmPending: z.boolean(),
})
const planSchema = z.object({
  id, entry: price, target: price, stop: price, riskPercent: z.number().min(0).max(100),
  allocationPercent: z.number().min(0).max(100), notes: z.string().max(10000),
})
export const orderSchema = z.object({
  symbol, company: z.string().trim().max(100), side: z.enum(['buy', 'sell']), kind: z.enum(['market', 'limit', 'stop']),
  quantity, trigger: price.nullable(), fees: feeSchema, feeKind: settingsSchema.shape.feeKind,
  slippage: settingsSchema.shape.slippage, lot: quantity, tick: settingsSchema.shape.tick,
  riskStop: price.optional(), riskTarget: price.optional(),
  plan: planSchema.optional(),
}).superRefine((order, context) => {
  if (order.kind === 'stop' && order.side !== 'sell') context.addIssue({ code: 'custom', message: 'Stop-market orders require a sell.' })
  if ((order.kind === 'market') !== (order.trigger === null)) context.addIssue({ code: 'custom', message: 'Enter a valid limit or stop price.' })
  if (order.quantity % order.lot !== 0) context.addIssue({ code: 'custom', message: 'Shares must be a multiple of the assumed board lot.' })
})
const base = { id, recordedAt: timestamp }
export const journalSchema = z.object({
  ...base, type: z.literal('journal'), orderIds: z.array(id).max(100),
  entry: z.string().max(5000), exit: z.string().max(5000), emotions: z.string().max(5000),
  mistakes: z.string().max(5000), lessons: z.string().trim().min(1).max(5000),
  adherence: z.enum(['yes', 'partly', 'no', 'unrated']),
})
export const eventSchema = z.discriminatedUnion('type', [
  z.object({ ...base, type: z.literal('price'), symbol, price, at: timestamp }),
  z.object({ ...base, type: z.literal('advance') }),
  z.object({ ...base, type: z.literal('order'), order: orderSchema }),
  z.object({ ...base, type: z.literal('cancel'), orderId: id }),
  z.object({ ...base, type: z.literal('scenario-state'), state: z.enum(['paused', 'running', 'completed']) }),
  journalSchema,
])
export const accountSchema = z.object({
  id, version: z.literal(1), market: z.literal('PSE'), currency: z.literal('PHP'),
  startingCapital: z.number().min(0.01).max(1_000_000_000),
  createdAt: timestamp, updatedAt: timestamp, archived: z.boolean(),
  settings: settingsSchema, scenarioId: id.nullable(), events: z.array(eventSchema).max(5000),
})
export const bookSchema = z.object({ version: z.literal(1), activeId: id.nullable(), accounts: z.array(accountSchema).max(100) })

export type Settings = z.infer<typeof settingsSchema>
export type FeeRates = Settings['fees']
export type OrderInput = z.infer<typeof orderSchema>
export type Event = z.infer<typeof eventSchema>
export type Journal = z.infer<typeof journalSchema>
export type Account = z.infer<typeof accountSchema>
export type Book = z.infer<typeof bookSchema>

export const defaultSettings: Settings = {
  name: 'My virtual account', defaultQuantity: 10, slippage: 0, feeKind: 'illustrative',
  fees: { ...ILLUSTRATIVE_PSE_FEE_CONFIGURATION.defaults, additionalBuyingCharges: 0, additionalSellingCharges: 0,
    sourceUrl: '', effectiveDate: '', verificationStatus: 'illustrative-unverified' },
  riskPercent: 0, allocationPercent: 0, lot: 1, tick: 0, confirmPending: true,
}

export function makeAccount(id: string, at: string, startingCapital: number, settings: Settings, scenarioId: string | null = null): Account {
  return accountSchema.parse({
    id, version: 1, market: 'PSE', currency: 'PHP', startingCapital, createdAt: at, updatedAt: at,
    archived: false, settings, scenarioId, events: [],
  })
}
