
import { DEFAULT_EMERGENCY_FUND, DEFAULT_TRADING_FEES, DEFAULT_TRADING_RISK } from '@/features/calculators/constants/defaults'
import { brokers, verifiedFeeSchedule } from './content/references'

export const brokerFeeExercise = {
  slug: 'first-metro-schedule',
  values: { ...DEFAULT_TRADING_FEES, ...verifiedFeeSchedule(brokers[0]) },
}

export const exerciseCalculators = {
  'emergency-fund': {
    slug: 'emergency', values: { ...DEFAULT_EMERGENCY_FUND, monthlyExpenses: 8000, existingSavings: 12000, targetMonths: 6 },
  },
  'trading-risk': {
    slug: 'sizing', values: { ...DEFAULT_TRADING_RISK, tradingCapital: 10000, riskPercent: 1,
      entryPrice: 100, stopLossPrice: 95, takeProfitPrice: 110, feesEnabled: false, boardLotEnabled: false },
  },
  'trading-fees': {
    slug: 'break-even', values: { ...DEFAULT_TRADING_FEES, purchasePrice: 100, sellingPrice: 100.60, quantity: 100,
      commissionPercent: 0, minimumCommission: 0, vatPercent: 0, clearingFeePercent: 0, exchangeFeePercent: 0, transactionTaxPercent: 0,
      additionalBuyingCharges: 30, additionalSellingCharges: 30 },
  },
} as const
