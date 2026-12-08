import { describe, expect, it } from 'vitest'
import {
  calculateCompoundInterest,
  calculateEmergencyFund,
  calculateProfitLoss,
  calculateRiskReward,
  calculateTradingFees,
  calculateTradingRisk,
} from '@/features/calculators/utils/calculations'
import {
  DEFAULT_COMPOUND_INTEREST,
  DEFAULT_EMERGENCY_FUND,
  DEFAULT_PROFIT_LOSS,
  DEFAULT_RISK_REWARD,
  DEFAULT_TRADING_FEES,
  DEFAULT_TRADING_RISK,
} from '@/features/calculators/constants/defaults'
import { compoundInterestSchema, riskRewardSchema, tradingFeeSchema, tradingRiskSchema } from '@/features/calculators/schemas/calculator-schemas'

describe('trading fee calculation', () => {
  it('matches the documented illustrative fee case without premature rounding', () => {
    const result = calculateTradingFees(DEFAULT_TRADING_FEES)
    expect(result.purchaseValue).toBe(10_000)
    expect(result.sellingValue).toBe(10_500)
    expect(result.buyingFees.total).toBeCloseTo(29.5, 10)
    expect(result.sellingFees.total).toBeCloseTo(41.475, 10)
    expect(result.totalFees).toBeCloseTo(70.975, 10)
    expect(result.grossProfit).toBe(500)
    expect(result.netProfit).toBeCloseTo(429.025, 10)
    expect(result.breakEvenSellingPrice).toBeGreaterThan(100)
  })

  it('applies the minimum commission on small trades and rejects impossible fee totals', () => {
    expect(calculateTradingFees({ ...DEFAULT_TRADING_FEES, quantity: 1 }).buyingFees.commission).toBe(20)
    expect(() => calculateTradingFees({ ...DEFAULT_TRADING_FEES, commissionPercent: 100, vatPercent: 100 })).toThrow(RangeError)
    const result = calculateTradingFees(DEFAULT_TRADING_FEES)
    expect(calculateTradingFees({ ...DEFAULT_TRADING_FEES, sellingPrice: result.breakEvenSellingPrice }).netProfit).toBeCloseTo(0, 7)
  })

  it('rejects invalid and non-finite inputs', () => {
    expect(() => calculateTradingFees({ ...DEFAULT_TRADING_FEES, purchasePrice: 0 })).toThrow(RangeError)
    expect(() => calculateTradingFees({ ...DEFAULT_TRADING_FEES, quantity: Number.NaN })).toThrow(RangeError)
    expect(tradingFeeSchema.safeParse({ ...DEFAULT_TRADING_FEES, sourceUrl: 'not a url' }).success).toBe(false)
    expect(tradingFeeSchema.safeParse({ ...DEFAULT_TRADING_FEES, effectiveDate: '2026-02-30' }).success).toBe(false)
  })
})

describe('trading risk calculation', () => {
  it('matches the reference position sizing case', () => {
    const result = calculateTradingRisk(DEFAULT_TRADING_RISK)
    expect(result.riskBudget).toBe(100)
    expect(result.riskPerShare).toBe(5)
    expect(result.positionShares).toBe(20)
    expect(result.positionValue).toBe(2_000)
    expect(result.plannedGrossLoss).toBe(100)
    expect(result.potentialGrossProfit).toBe(200)
    expect(result.rewardToRisk).toBe(2)
  })

  it('reduces size for fees and rounds down to a board lot', () => {
    const result = calculateTradingRisk({ ...DEFAULT_TRADING_RISK, boardLotEnabled: true, feesEnabled: true, estimatedBuyingFees: 10, estimatedExitFees: 10 })
    expect(result.positionShares).toBe(0)
    expect(result.plannedNetLoss).toBe(0)
    expect(result.acquisitionCost).toBe(0)
  })

  it('rejects invalid long price relationships', () => {
    expect(() => calculateTradingRisk({ ...DEFAULT_TRADING_RISK, stopLossPrice: 100 })).toThrow(/below entry/)
    expect(tradingRiskSchema.safeParse({ ...DEFAULT_TRADING_RISK, takeProfitPrice: 99 }).success).toBe(false)
  })
})

describe('profit and loss calculation', () => {
  it('matches the reference net return with acquisition cost as denominator', () => {
    const result = calculateProfitLoss(DEFAULT_PROFIT_LOSS)
    expect(result.grossProfit).toBe(200)
    expect(result.netProfit).toBe(150)
    expect(result.totalAcquisitionCost).toBe(2_025)
    expect(result.netReturnPercent).toBeCloseTo(7.4074074, 6)
  })

  it('supports losses and rejects negative fees', () => {
    expect(calculateProfitLoss({ ...DEFAULT_PROFIT_LOSS, exitPrice: 90 }).netProfit).toBeLessThan(0)
    expect(calculateProfitLoss({ ...DEFAULT_PROFIT_LOSS, exitPrice: 100, buyingFees: 0, sellingFees: 0 }).netProfit).toBe(0)
    expect(() => calculateProfitLoss({ ...DEFAULT_PROFIT_LOSS, sellingFees: -1 })).toThrow(RangeError)
  })
})

describe('risk-to-reward calculation', () => {
  it('matches the reference ratio and theoretical break-even rate', () => {
    const result = calculateRiskReward(DEFAULT_RISK_REWARD)
    expect(result.riskPerShare).toBe(5)
    expect(result.rewardPerShare).toBe(10)
    expect(result.rewardToRisk).toBe(2)
    expect(result.breakEvenWinRatePercent).toBeCloseTo(33.3333333, 6)
  })

  it('rejects crossed stop and target levels', () => {
    expect(() => calculateRiskReward({ ...DEFAULT_RISK_REWARD, takeProfitPrice: 100 })).toThrow(/above entry/)
    expect(riskRewardSchema.safeParse({ ...DEFAULT_RISK_REWARD, stopLossPrice: 101 }).success).toBe(false)
  })
})

describe('emergency fund calculation', () => {
  it('matches the reference target, progress, and timeline', () => {
    const result = calculateEmergencyFund({ ...DEFAULT_EMERGENCY_FUND, existingSavings: 10_000, monthlyContribution: 2_000 })
    expect(result.target).toBe(30_000)
    expect(result.remaining).toBe(20_000)
    expect(result.progressPercent).toBeCloseTo(33.333333, 5)
    expect(result.monthsToTarget).toBe(10)
  })

  it('handles zero contribution and an already reached target', () => {
    expect(calculateEmergencyFund({ ...DEFAULT_EMERGENCY_FUND, monthlyContribution: 0 }).monthsToTarget).toBeNull()
    expect(calculateEmergencyFund({ ...DEFAULT_EMERGENCY_FUND, existingSavings: 40_000 }).monthsToTarget).toBe(0)
    expect(() => calculateEmergencyFund({ ...DEFAULT_EMERGENCY_FUND, monthlyExpenses: 0 })).toThrow(RangeError)
  })
})

describe('compound interest calculation', () => {
  it('matches zero return with end-of-month contributions', () => {
    const result = calculateCompoundInterest({ ...DEFAULT_COMPOUND_INTEREST, annualReturnPercent: 0, durationYears: 1 })
    expect(result.totalMonthlyContributions).toBe(12_000)
    expect(result.totalInvested).toBe(22_000)
    expect(result.futureValue).toBe(22_000)
    expect(result.growth).toBe(0)
  })

  it('projects positive and negative returns, and rejects invalid compounding factors', () => {
    expect(calculateCompoundInterest(DEFAULT_COMPOUND_INTEREST).futureValue).toBeGreaterThan(130_000)
    expect(calculateCompoundInterest({ ...DEFAULT_COMPOUND_INTEREST, annualReturnPercent: -10 }).futureValue).toBeLessThan(130_000)
    expect(() => calculateCompoundInterest({ ...DEFAULT_COMPOUND_INTEREST, annualReturnPercent: -100, compoundingFrequency: 'annually' })).toThrow(RangeError)
    expect(compoundInterestSchema.safeParse({ ...DEFAULT_COMPOUND_INTEREST, annualReturnPercent: -100 }).success).toBe(false)
  })

  it('adds each monthly contribution at month end', () => {
    const result = calculateCompoundInterest({ ...DEFAULT_COMPOUND_INTEREST, initialInvestment: 0, monthlyContribution: 100, annualReturnPercent: 12, durationYears: 1, compoundingFrequency: 'annually' })
    const monthlyRate = 1.12 ** (1 / 12) - 1
    const annuityDueAtEndOfMonth = 100 * ((1 + monthlyRate) ** 12 - 1) / monthlyRate
    expect(result.futureValue).toBeCloseTo(annuityDueAtEndOfMonth, 7)
  })
})
