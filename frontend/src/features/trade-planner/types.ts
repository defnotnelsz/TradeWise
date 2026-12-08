import type { TradingFeeInputs } from '@/features/calculators/types'

export type TradePlan = {
  id: string; name: string; symbol: string; company: string; tradeDate: string; strategy: string; notes: string
  capital: number; riskPercent: number; allocationPercent: number; entry: number; target: number; stop: number
  quantity: number; mode: 'manual' | 'automatic'; boardLot: number; tickSize: number; slippagePercent: number
  fees: Omit<TradingFeeInputs, 'purchasePrice' | 'sellingPrice' | 'quantity'>; archived?: boolean
}
export type TradeAnalysis = { quantity: number; riskBudget: number; purchaseValue: number; buyingFees: number; acquisitionCost: number; remainingCapital: number; targetGross: number; targetFees: number; targetNet: number; targetProfit: number; stopGross: number; stopFees: number; stopNet: number; plannedLoss: number; breakEven: number; allocationPercent: number; riskPercent: number; rewardRisk: number | null; invalidReason?: string }
