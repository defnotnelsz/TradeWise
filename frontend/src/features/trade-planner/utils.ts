import Decimal from 'decimal.js'
import { calculateTradingFees } from '@/features/calculators/utils/calculations'
import type { TradingFeeInputs } from '@/features/calculators/types'
import type { TradeAnalysis, TradePlan } from './types'

export const STORAGE_KEY = 'tradewise.trade-plans.v1'
export const demoPlan: TradePlan = {
  id: '', name: 'Untitled trade plan', symbol: '', company: '', tradeDate: new Date().toISOString().slice(0, 10), strategy: '', notes: '',
  capital: 10000, riskPercent: 1, allocationPercent: 100, entry: 100, target: 110, stop: 95, quantity: 20, mode: 'automatic', boardLot: 1, tickSize: 0, slippagePercent: 0,
  fees: { commissionPercent: 0.25, minimumCommission: 20, vatPercent: 12, exchangeFeePercent: 0.005, clearingFeePercent: 0.01, transactionTaxPercent: 0.1, additionalBuyingCharges: 0, additionalSellingCharges: 0, sourceUrl: '', effectiveDate: '', verificationStatus: 'illustrative-unverified' },
}
export function feeInput(p: TradePlan, price: number, quantity: number, sidePrice = price): TradingFeeInputs {
  return { ...p.fees, purchasePrice: price, sellingPrice: sidePrice, quantity }
}

export function scenarioOutcome(plan: TradePlan, price: number, shares: number) {
  const rate = new Decimal(plan.slippagePercent).div(100)
  const entry = new Decimal(plan.entry).mul(new Decimal(1).plus(rate)).toNumber()
  const exit = new Decimal(price).mul(new Decimal(1).minus(rate)).toNumber()
  return calculateTradingFees(feeInput(plan, entry, shares, exit))
}
function fees(p: TradePlan, price: number, quantity: number, side: 'buy' | 'sell'): number {
  if (quantity <= 0) return 0
  const result = calculateTradingFees(feeInput(p, price, quantity, price))
  return side === 'buy' ? result.buyingFees.total : result.sellingFees.total
}
function netProceeds(p: TradePlan, planned: number, q: number): number {
  const executed = new Decimal(planned).mul(new Decimal(1).minus(p.slippagePercent / 100)).toNumber()
  return executed * q - fees(p, executed, q, 'sell')
}
export function analyzeTrade(p: TradePlan): TradeAnalysis {
  if (!(p.capital > 0 && p.entry > 0 && p.stop > 0 && p.stop < p.entry && p.target > p.entry && p.riskPercent > 0 && p.riskPercent <= 10 && p.boardLot > 0 && Number.isInteger(p.boardLot))) throw new RangeError('Enter positive capital, entry, target, and a stop below entry. Risk and board lot must be valid.')
  const riskBudget = p.capital * p.riskPercent / 100
  const entry = p.entry * (1 + p.slippagePercent / 100)
  const maxCapital = Math.min(p.capital, p.capital * p.allocationPercent / 100)
  const valid = (q: number) => {
    if (q <= 0) return false
    const acq = entry * q + fees(p, entry, q, 'buy')
    const loss = acq - netProceeds(p, p.stop, q)
    return acq <= maxCapital + 1e-8 && loss <= riskBudget + 1e-8
  }
  let quantity = p.quantity
  if (p.mode === 'automatic') {
    let low = 0, high = Math.max(p.boardLot, Math.floor(maxCapital / entry / p.boardLot + 1) * p.boardLot)
    while (valid(high) && high < 1e9) { low = high; high *= 2 }
    for (let i=0;i<50;i++) { const mid = Math.floor((low + high) / (2*p.boardLot))*p.boardLot; if (mid <= low) break; if(valid(mid)) low=mid; else high=mid }
    quantity = low
  }
  if (!Number.isInteger(quantity) || quantity < 0) throw new RangeError('Quantity must be a nonnegative whole number.')
  const purchaseValue = entry * quantity
  const buyingFees = fees(p, entry, quantity, 'buy')
  const acquisitionCost = purchaseValue + buyingFees
  const targetExecuted = p.target * (1 - p.slippagePercent / 100)
  const stopExecuted = p.stop * (1 - p.slippagePercent / 100)
  const targetGross = targetExecuted * quantity, stopGross = stopExecuted * quantity
  const targetFees = fees(p, targetExecuted, quantity, 'sell'), stopFees = fees(p, stopExecuted, quantity, 'sell')
  const targetNet = targetGross - targetFees, stopNet = stopGross - stopFees
  const targetProfit = targetNet - acquisitionCost, plannedLoss = acquisitionCost - stopNet
  const beInput = feeInput(p, entry, Math.max(1, quantity), entry)
  const mathematicalBreakEven = calculateTradingFees(beInput).breakEvenSellingPrice * (1 + p.slippagePercent / 100)
  const breakEven = p.tickSize > 0 ? Math.ceil(mathematicalBreakEven / p.tickSize - 1e-10) * p.tickSize : mathematicalBreakEven
  return { quantity, riskBudget, purchaseValue, buyingFees, acquisitionCost, remainingCapital: p.capital-acquisitionCost, targetGross, targetFees, targetNet, targetProfit, stopGross, stopFees, stopNet, plannedLoss, breakEven, allocationPercent: acquisitionCost/p.capital*100, riskPercent: plannedLoss/p.capital*100, rewardRisk: targetProfit > 0 && plannedLoss > 0 ? targetProfit/plannedLoss : null, invalidReason: quantity === 0 ? 'No whole share lot fits both your capital allocation and risk budget.' : p.mode === 'manual' && !valid(quantity) ? 'This quantity exceeds a configured capital or risk limit.' : undefined }
}
