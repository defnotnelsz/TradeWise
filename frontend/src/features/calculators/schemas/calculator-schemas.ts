import { z } from 'zod'

const finiteNumber = (label: string) => z.number({ error: `${label} is required.` }).finite(`${label} must be a valid number.`)
const positiveNumber = (label: string) => finiteNumber(label).positive(`${label} must be greater than zero.`)
const nonNegativeNumber = (label: string) => finiteNumber(label).nonnegative(`${label} cannot be negative.`)
const percentNumber = (label: string, max = 100) => nonNegativeNumber(label).max(max, `${label} must be ${max}% or less.`)

function isOptionalHttpUrl(value: string): boolean {
  if (value === '') return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function isOptionalIsoDate(value: string): boolean {
  if (value === '') return true
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export const tradingFeeSchema = z.object({
  purchasePrice: positiveNumber('Purchase price'),
  sellingPrice: positiveNumber('Selling price'),
  quantity: positiveNumber('Number of shares').int('Number of shares must be a whole number.'),
  commissionPercent: percentNumber('Commission rate'),
  minimumCommission: nonNegativeNumber('Minimum commission'),
  vatPercent: percentNumber('VAT rate'),
  exchangeFeePercent: percentNumber('Exchange fee rate'),
  clearingFeePercent: percentNumber('Clearing fee rate'),
  transactionTaxPercent: percentNumber('Transaction tax rate'),
  additionalBuyingCharges: nonNegativeNumber('Additional buying charges'),
  additionalSellingCharges: nonNegativeNumber('Additional selling charges'),
  sourceUrl: z.string().trim().refine(isOptionalHttpUrl, 'Enter a valid HTTP(S) source URL or leave this blank.'),
  effectiveDate: z.string().refine(isOptionalIsoDate, 'Enter a valid date or leave this blank.'),
  verificationStatus: z.enum(['illustrative-unverified', 'user-marked-verified']),
})

export const tradingRiskSchema = z.object({
  tradingCapital: positiveNumber('Trading capital'),
  riskPercent: positiveNumber('Risk percentage').max(10, 'Risk percentage must not exceed 10%.'),
  entryPrice: positiveNumber('Entry price'),
  stopLossPrice: positiveNumber('Stop-loss price'),
  takeProfitPrice: positiveNumber('Take-profit price'),
  boardLotEnabled: z.boolean(),
  boardLotSize: positiveNumber('Board-lot size').int('Board-lot size must be a whole number.'),
  feesEnabled: z.boolean(),
  estimatedBuyingFees: nonNegativeNumber('Estimated buying fees'),
  estimatedExitFees: nonNegativeNumber('Estimated exit fees'),
}).superRefine((data, context) => {
  if (data.stopLossPrice >= data.entryPrice) context.addIssue({ code: 'custom', path: ['stopLossPrice'], message: 'Stop-loss must be below entry for a long position.' })
  if (data.takeProfitPrice <= data.entryPrice) context.addIssue({ code: 'custom', path: ['takeProfitPrice'], message: 'Take-profit must be above entry for a long position.' })
})

export const profitLossSchema = z.object({
  entryPrice: positiveNumber('Entry price'),
  exitPrice: positiveNumber('Exit price'),
  quantity: positiveNumber('Quantity').int('Quantity must be a whole number.'),
  buyingFees: nonNegativeNumber('Buying fees'),
  sellingFees: nonNegativeNumber('Selling fees'),
})

export const riskRewardSchema = z.object({
  entryPrice: positiveNumber('Entry price'),
  stopLossPrice: positiveNumber('Stop-loss price'),
  takeProfitPrice: positiveNumber('Take-profit price'),
}).superRefine((data, context) => {
  if (data.stopLossPrice >= data.entryPrice) context.addIssue({ code: 'custom', path: ['stopLossPrice'], message: 'Stop-loss must be below entry for a long position.' })
  if (data.takeProfitPrice <= data.entryPrice) context.addIssue({ code: 'custom', path: ['takeProfitPrice'], message: 'Take-profit must be above entry for a long position.' })
})

export const emergencyFundSchema = z.object({
  monthlyExpenses: positiveNumber('Monthly essential expenses'),
  existingSavings: nonNegativeNumber('Existing savings'),
  targetMonths: positiveNumber('Target months').int('Target months must be a whole number.'),
  monthlyContribution: nonNegativeNumber('Monthly savings contribution'),
})

export const compoundInterestSchema = z.object({
  initialInvestment: nonNegativeNumber('Initial investment'),
  monthlyContribution: nonNegativeNumber('Monthly contribution'),
  annualReturnPercent: finiteNumber('Annual return').min(-99.99, 'Annual return must be at least -99.99%.').max(100, 'Annual return must be 100% or less.'),
  durationYears: positiveNumber('Investment duration').int('Investment duration must be a whole number of years.').max(50, 'Investment duration must not exceed 50 years.'),
  compoundingFrequency: z.enum(['annually', 'quarterly', 'monthly', 'daily']),
}).superRefine((data, context) => {
  const periods = { annually: 1, quarterly: 4, monthly: 12, daily: 365 }[data.compoundingFrequency]
  if (1 + data.annualReturnPercent / 100 / periods <= 0) {
    context.addIssue({ code: 'custom', path: ['annualReturnPercent'], message: 'This rate is too low for the selected compounding frequency.' })
  }
})

export const calculatorSchemas = {
  tradingFees: tradingFeeSchema,
  tradingRisk: tradingRiskSchema,
  profitLoss: profitLossSchema,
  riskReward: riskRewardSchema,
  emergencyFund: emergencyFundSchema,
  compoundInterest: compoundInterestSchema,
}
