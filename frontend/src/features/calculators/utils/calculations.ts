import Decimal from 'decimal.js'
import type {
  CompoundInterestInputs,
  CompoundInterestResult,
  EmergencyFundInputs,
  EmergencyFundResult,
  FeeSideBreakdown,
  ProfitLossInputs,
  ProfitLossResult,
  RiskRewardInputs,
  RiskRewardResult,
  TradingFeeInputs,
  TradingFeeResult,
  TradingRiskInputs,
  TradingRiskResult,
} from '@/features/calculators/types'

// Keep intermediate financial math at 40 significant digits; round only for display.
Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP })

const decimal = (value: number) => new Decimal(value)

function finite(value: number, label: string): void {
  if (!Number.isFinite(value)) throw new RangeError(`${label} must be a finite number.`)
}

function positive(value: number, label: string): void {
  finite(value, label)
  if (value <= 0) throw new RangeError(`${label} must be greater than zero.`)
}

function nonNegative(value: number, label: string): void {
  finite(value, label)
  if (value < 0) throw new RangeError(`${label} cannot be negative.`)
}

function boundedPercent(value: number, label: string, max = 100): void {
  nonNegative(value, label)
  if (value > max) throw new RangeError(`${label} must be ${max}% or less.`)
}

type DecimalFeeBreakdown = { commission: Decimal; vat: Decimal; exchangeFee: Decimal; clearingFee: Decimal; transactionTax: Decimal; additionalCharges: Decimal; total: Decimal }

type FeeRates = Omit<TradingFeeInputs, 'purchasePrice' | 'sellingPrice' | 'quantity'>

function feeBreakdown(value: Decimal, input: FeeRates, side: 'buy' | 'sell'): DecimalFeeBreakdown {
  const commission = Decimal.max(decimal(input.minimumCommission), value.mul(input.commissionPercent).div(100))
  const vat = commission.mul(input.vatPercent).div(100)
  const exchangeFee = value.mul(input.exchangeFeePercent).div(100)
  const clearingFee = value.mul(input.clearingFeePercent).div(100)
  const transactionTax = side === 'sell' ? value.mul(input.transactionTaxPercent).div(100) : decimal(0)
  const additionalCharges = decimal(side === 'buy' ? input.additionalBuyingCharges : input.additionalSellingCharges)
  return {
    commission,
    vat,
    exchangeFee,
    clearingFee,
    transactionTax,
    additionalCharges,
    total: commission.plus(vat).plus(exchangeFee).plus(clearingFee).plus(transactionTax).plus(additionalCharges),
  }
}

function toFeeBreakdown(fees: DecimalFeeBreakdown): FeeSideBreakdown {
  return Object.fromEntries(Object.entries(fees).map(([key, value]) => [key, value.toNumber()])) as unknown as FeeSideBreakdown
}

function calculateBreakEvenSellingPrice(input: TradingFeeInputs, acquisitionCost: Decimal): number {
  const variableSellingRate = decimal(input.commissionPercent).div(100).mul(decimal(1).plus(decimal(input.vatPercent).div(100)))
    .plus(decimal(input.exchangeFeePercent).div(100))
    .plus(decimal(input.clearingFeePercent).div(100))
    .plus(decimal(input.transactionTaxPercent).div(100))
  if (variableSellingRate.gte(1)) throw new RangeError('Configured selling fee rates leave no finite break-even price.')

  const proceeds = (price: Decimal) => {
    const value = price.mul(input.quantity)
    return value.minus(feeBreakdown(value, input, 'sell').total)
  }

  let low = decimal(0)
  let high = Decimal.max(1, acquisitionCost.plus(input.minimumCommission).plus(input.additionalSellingCharges).div(input.quantity))
  for (let i = 0; i < 128 && proceeds(high).lt(acquisitionCost); i += 1) high = high.mul(2)
  if (!high.isFinite() || proceeds(high).lt(acquisitionCost)) throw new RangeError('Could not find a finite break-even price for these fee assumptions.')
  for (let i = 0; i < 100; i += 1) {
    const middle = low.plus(high).div(2)
    if (proceeds(middle).lt(acquisitionCost)) low = middle
    else high = middle
  }
  return low.plus(high).div(2).toNumber()
}

export function calculateTradingFees(input: TradingFeeInputs): TradingFeeResult {
  positive(input.purchasePrice, 'Purchase price')
  positive(input.sellingPrice, 'Selling price')
  positive(input.quantity, 'Quantity')
  if (!Number.isInteger(input.quantity)) throw new RangeError('Number of shares must be a whole number.')
  validateFeeRates(input)

  return tradingFeeResult(input)
}

function validateFeeRates(input: FeeRates) {
  nonNegative(input.minimumCommission, 'Minimum commission')
  boundedPercent(input.commissionPercent, 'Commission rate')
  boundedPercent(input.vatPercent, 'VAT rate')
  boundedPercent(input.exchangeFeePercent, 'Exchange fee rate')
  boundedPercent(input.clearingFeePercent, 'Clearing fee rate')
  boundedPercent(input.transactionTaxPercent, 'Transaction tax rate')
  nonNegative(input.additionalBuyingCharges, 'Additional buying charges')
  nonNegative(input.additionalSellingCharges, 'Additional selling charges')
}

export function calculateExecutionFee(gross: Decimal, rates: FeeRates, side: 'buy' | 'sell') {
  if (!gross.isFinite() || gross.lte(0)) throw new RangeError('Gross transaction value must be positive and finite.')
  validateFeeRates(rates)
  return feeBreakdown(gross, rates, side)
}

function tradingFeeResult(input: TradingFeeInputs): TradingFeeResult {
  const purchaseValueDecimal = decimal(input.purchasePrice).mul(input.quantity)
  const sellingValueDecimal = decimal(input.sellingPrice).mul(input.quantity)
  const buyingFeeDecimals = feeBreakdown(purchaseValueDecimal, input, 'buy')
  const sellingFeeDecimals = feeBreakdown(sellingValueDecimal, input, 'sell')
  const totalAcquisitionCostDecimal = purchaseValueDecimal.plus(buyingFeeDecimals.total)
  const netSellingProceedsDecimal = sellingValueDecimal.minus(sellingFeeDecimals.total)
  const grossProfitDecimal = sellingValueDecimal.minus(purchaseValueDecimal)
  const netProfitDecimal = netSellingProceedsDecimal.minus(totalAcquisitionCostDecimal)
  const purchaseValue = purchaseValueDecimal.toNumber()
  const sellingValue = sellingValueDecimal.toNumber()
  const buyingFees = toFeeBreakdown(buyingFeeDecimals)
  const sellingFees = toFeeBreakdown(sellingFeeDecimals)
  const totalAcquisitionCost = totalAcquisitionCostDecimal.toNumber()
  const netSellingProceeds = netSellingProceedsDecimal.toNumber()
  const grossProfit = grossProfitDecimal.toNumber()
  const netProfit = netProfitDecimal.toNumber()
  const result = {
    purchaseValue,
    sellingValue,
    buyingFees,
    sellingFees,
    totalFees: buyingFeeDecimals.total.plus(sellingFeeDecimals.total).toNumber(),
    totalAcquisitionCost,
    netSellingProceeds,
    grossProfit,
    netProfit,
    netReturnPercent: netProfitDecimal.div(totalAcquisitionCostDecimal).mul(100).toNumber(),
    breakEvenSellingPrice: calculateBreakEvenSellingPrice(input, totalAcquisitionCostDecimal),
  }
  Object.values(result).forEach((value) => { if (typeof value === 'number') finite(value, 'Calculated result') })
  return result
}

function wholeShares(value: Decimal): number {
  return Math.max(0, value.floor().toNumber())
}

export function calculateTradingRisk(input: TradingRiskInputs): TradingRiskResult {
  positive(input.tradingCapital, 'Trading capital')
  positive(input.riskPercent, 'Risk percentage')
  if (input.riskPercent > 10) throw new RangeError('Risk percentage must not exceed 10%.')
  positive(input.entryPrice, 'Entry price')
  positive(input.stopLossPrice, 'Stop-loss price')
  positive(input.takeProfitPrice, 'Take-profit price')
  if (input.stopLossPrice >= input.entryPrice) throw new RangeError('Stop-loss price must be below entry price for a long position.')
  if (input.takeProfitPrice <= input.entryPrice) throw new RangeError('Take-profit price must be above entry price for a long position.')
  positive(input.boardLotSize, 'Board lot size')
  if (input.boardLotEnabled && !Number.isInteger(input.boardLotSize)) throw new RangeError('Board lot size must be a whole number.')
  nonNegative(input.estimatedBuyingFees, 'Estimated buying fees')
  nonNegative(input.estimatedExitFees, 'Estimated exit fees')

  const buyingFees = decimal(input.feesEnabled ? input.estimatedBuyingFees : 0)
  const exitFees = decimal(input.feesEnabled ? input.estimatedExitFees : 0)
  const capital = decimal(input.tradingCapital)
  const riskBudgetDecimal = capital.mul(input.riskPercent).div(100)
  const riskPerShareDecimal = decimal(input.entryPrice).minus(input.stopLossPrice)
  const riskBudget = riskBudgetDecimal.toNumber()
  const riskPerShare = riskPerShareDecimal.toNumber()
  const riskBasedShares = wholeShares(Decimal.max(0, riskBudgetDecimal.minus(buyingFees).minus(exitFees).div(riskPerShareDecimal)))
  const affordableShares = wholeShares(Decimal.max(0, capital.minus(buyingFees).div(input.entryPrice)))
  const theoreticalShares = Math.min(riskBasedShares, affordableShares)
  let positionShares = theoreticalShares
  if (input.boardLotEnabled) positionShares = Math.floor(positionShares / input.boardLotSize) * input.boardLotSize
  const positionValueDecimal = decimal(input.entryPrice).mul(positionShares)
  const positionValue = positionValueDecimal.toNumber()
  const appliedBuyingFees = positionShares > 0 ? buyingFees : decimal(0)
  const appliedExitFees = positionShares > 0 ? exitFees : decimal(0)
  const acquisitionCostDecimal = positionValueDecimal.plus(appliedBuyingFees)
  const plannedGrossLossDecimal = riskPerShareDecimal.mul(positionShares)
  const plannedNetLossDecimal = plannedGrossLossDecimal.plus(appliedBuyingFees).plus(appliedExitFees)
  const potentialGrossProfitDecimal = decimal(input.takeProfitPrice).minus(input.entryPrice).mul(positionShares)
  const potentialNetProfitDecimal = potentialGrossProfitDecimal.minus(appliedBuyingFees).minus(appliedExitFees)
  const acquisitionCost = acquisitionCostDecimal.toNumber()
  const plannedGrossLoss = plannedGrossLossDecimal.toNumber()
  const plannedNetLoss = plannedNetLossDecimal.toNumber()
  const potentialGrossProfit = potentialGrossProfitDecimal.toNumber()
  const potentialNetProfit = potentialNetProfitDecimal.toNumber()
  const result = {
    riskBudget,
    riskPerShare,
    riskBasedShares,
    affordableShares,
    theoreticalShares,
    positionShares,
    positionValue,
    acquisitionCost,
    plannedGrossLoss,
    plannedNetLoss,
    potentialGrossProfit,
    potentialNetProfit,
    rewardToRisk: decimal(input.takeProfitPrice).minus(input.entryPrice).div(riskPerShareDecimal).toNumber(),
    remainingCapital: Decimal.max(0, capital.minus(acquisitionCostDecimal)).toNumber(),
  }
  Object.values(result).forEach((value) => finite(value, 'Calculated result'))
  return result
}

export function calculateProfitLoss(input: ProfitLossInputs): ProfitLossResult {
  positive(input.entryPrice, 'Entry price')
  positive(input.exitPrice, 'Exit price')
  positive(input.quantity, 'Quantity')
  if (!Number.isInteger(input.quantity)) throw new RangeError('Quantity must be a whole number.')
  nonNegative(input.buyingFees, 'Buying fees')
  nonNegative(input.sellingFees, 'Selling fees')
  const initialValueDecimal = decimal(input.entryPrice).mul(input.quantity)
  const acquisitionCostDecimal = initialValueDecimal.plus(input.buyingFees)
  const grossSellingValueDecimal = decimal(input.exitPrice).mul(input.quantity)
  const netSellingProceedsDecimal = grossSellingValueDecimal.minus(input.sellingFees)
  const grossProfitDecimal = grossSellingValueDecimal.minus(initialValueDecimal)
  const netProfitDecimal = netSellingProceedsDecimal.minus(acquisitionCostDecimal)
  const initialPositionValue = initialValueDecimal.toNumber()
  const totalAcquisitionCost = acquisitionCostDecimal.toNumber()
  const grossSellingValue = grossSellingValueDecimal.toNumber()
  const netSellingProceeds = netSellingProceedsDecimal.toNumber()
  const grossProfit = grossProfitDecimal.toNumber()
  const netProfit = netProfitDecimal.toNumber()
  const result = {
    initialPositionValue,
    totalAcquisitionCost,
    grossSellingValue,
    netSellingProceeds,
    grossProfit,
    netProfit,
    netReturnPercent: netProfitDecimal.div(acquisitionCostDecimal).mul(100).toNumber(),
  }
  Object.values(result).forEach((value) => finite(value, 'Calculated result'))
  return result
}

export function calculateRiskReward(input: RiskRewardInputs): RiskRewardResult {
  positive(input.entryPrice, 'Entry price')
  positive(input.stopLossPrice, 'Stop-loss price')
  positive(input.takeProfitPrice, 'Take-profit price')
  if (input.stopLossPrice >= input.entryPrice) throw new RangeError('Stop-loss price must be below entry price.')
  if (input.takeProfitPrice <= input.entryPrice) throw new RangeError('Take-profit price must be above entry price.')
  const riskDecimal = decimal(input.entryPrice).minus(input.stopLossPrice)
  const rewardDecimal = decimal(input.takeProfitPrice).minus(input.entryPrice)
  const riskPerShare = riskDecimal.toNumber()
  const rewardPerShare = rewardDecimal.toNumber()
  const result = {
    riskPerShare,
    rewardPerShare,
    rewardToRisk: rewardDecimal.div(riskDecimal).toNumber(),
    breakEvenWinRatePercent: riskDecimal.div(riskDecimal.plus(rewardDecimal)).mul(100).toNumber(),
  }
  Object.values(result).forEach((value) => finite(value, 'Calculated result'))
  return result
}

export function calculateEmergencyFund(input: EmergencyFundInputs): EmergencyFundResult {
  positive(input.monthlyExpenses, 'Monthly essential expenses')
  positive(input.targetMonths, 'Target months')
  nonNegative(input.existingSavings, 'Existing savings')
  nonNegative(input.monthlyContribution, 'Monthly contribution')
  const targetDecimal = decimal(input.monthlyExpenses).mul(input.targetMonths)
  const remainingDecimal = Decimal.max(0, targetDecimal.minus(input.existingSavings))
  const target = targetDecimal.toNumber()
  const remaining = remainingDecimal.toNumber()
  const result = {
    target,
    existingSavings: input.existingSavings,
    remaining,
    progressPercent: target === 0 ? 100 : Math.min(100, decimal(input.existingSavings).div(targetDecimal).mul(100).toNumber()),
    monthsToTarget: remainingDecimal.isZero() ? 0 : input.monthlyContribution === 0 ? null : remainingDecimal.div(input.monthlyContribution).ceil().toNumber(),
    monthsOfCoverage: decimal(input.existingSavings).div(input.monthlyExpenses).toNumber(),
  }
  Object.values(result).forEach((value) => { if (typeof value === 'number') finite(value, 'Calculated result') })
  return result
}

const compoundingPeriods = { annually: 1, quarterly: 4, monthly: 12, daily: 365 } as const

export function calculateCompoundInterest(input: CompoundInterestInputs): CompoundInterestResult {
  nonNegative(input.initialInvestment, 'Initial investment')
  nonNegative(input.monthlyContribution, 'Monthly contribution')
  finite(input.annualReturnPercent, 'Annual return')
  if (input.annualReturnPercent < -99.99 || input.annualReturnPercent > 100) throw new RangeError('Annual return assumption must be between -99.99% and 100%.')
  if (!Number.isInteger(input.durationYears) || input.durationYears < 1 || input.durationYears > 50) throw new RangeError('Duration must be a whole number of years from 1 to 50.')
  const periods = compoundingPeriods[input.compoundingFrequency]
  if (!periods) throw new RangeError('Choose a supported compounding frequency.')
  const annualRate = decimal(input.annualReturnPercent).div(100)
  const compoundingFactor = decimal(1).plus(annualRate.div(periods))
  if (!compoundingFactor.isPositive()) throw new RangeError('This return assumption creates an invalid compounding factor for the selected frequency.')
  const monthlyRateDecimal = compoundingFactor.pow(periods / 12).minus(1)
  const monthlyRate = monthlyRateDecimal.toNumber()
  if (!Number.isFinite(monthlyRate) || monthlyRate <= -1) throw new RangeError('This return assumption cannot produce a valid monthly growth rate.')

  const months = input.durationYears * 12
  let balance = decimal(input.initialInvestment)
  const projections = []
  for (let month = 1; month <= months; month += 1) {
    balance = balance.mul(decimal(1).plus(monthlyRateDecimal)).plus(input.monthlyContribution)
    if (!balance.isFinite()) throw new RangeError('The projection is too large to calculate safely.')
    if (month % 12 === 0) {
      projections.push({
        year: month / 12,
        totalContributed: decimal(input.initialInvestment).plus(decimal(input.monthlyContribution).mul(month)).toNumber(),
        estimatedValue: balance.toNumber(),
      })
    }
  }
  const monthlyContributionsDecimal = decimal(input.monthlyContribution).mul(months)
  const totalInvestedDecimal = decimal(input.initialInvestment).plus(monthlyContributionsDecimal)
  const totalMonthlyContributions = monthlyContributionsDecimal.toNumber()
  const totalInvested = totalInvestedDecimal.toNumber()
  const result = { monthlyRate, totalMonthlyContributions, totalInvested, futureValue: balance.toNumber(), growth: balance.minus(totalInvestedDecimal).toNumber(), projections }
  ;[result.totalMonthlyContributions, result.totalInvested, result.futureValue, result.growth].forEach((value) => finite(value, 'Calculated result'))
  return result
}
