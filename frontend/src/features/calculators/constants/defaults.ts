import { ILLUSTRATIVE_PSE_FEE_CONFIGURATION } from '@/features/calculators/constants/fee-config'
import type {
  CompoundInterestInputs,
  EmergencyFundInputs,
  ProfitLossInputs,
  RiskRewardInputs,
  TradingFeeInputs,
  TradingRiskInputs,
} from '@/features/calculators/types'

export const DEFAULT_TRADING_FEES: TradingFeeInputs = {
  purchasePrice: 100,
  sellingPrice: 105,
  quantity: 100,
  ...ILLUSTRATIVE_PSE_FEE_CONFIGURATION.defaults,
  additionalBuyingCharges: 0,
  additionalSellingCharges: 0,
  sourceUrl: ILLUSTRATIVE_PSE_FEE_CONFIGURATION.sourceUrl ?? '',
  effectiveDate: ILLUSTRATIVE_PSE_FEE_CONFIGURATION.effectiveDate ?? '',
  verificationStatus: 'illustrative-unverified',
}

export const DEFAULT_TRADING_RISK: TradingRiskInputs = {
  tradingCapital: 10_000,
  riskPercent: 1,
  entryPrice: 100,
  stopLossPrice: 95,
  takeProfitPrice: 110,
  boardLotEnabled: false,
  boardLotSize: 100,
  feesEnabled: false,
  estimatedBuyingFees: 0,
  estimatedExitFees: 0,
}

export const DEFAULT_PROFIT_LOSS: ProfitLossInputs = {
  entryPrice: 100,
  exitPrice: 110,
  quantity: 20,
  buyingFees: 25,
  sellingFees: 25,
}

export const DEFAULT_RISK_REWARD: RiskRewardInputs = { entryPrice: 100, stopLossPrice: 95, takeProfitPrice: 110 }

export const DEFAULT_EMERGENCY_FUND: EmergencyFundInputs = {
  monthlyExpenses: 5_000,
  existingSavings: 0,
  targetMonths: 6,
  monthlyContribution: 1_000,
}

export const DEFAULT_COMPOUND_INTEREST: CompoundInterestInputs = {
  initialInvestment: 10_000,
  monthlyContribution: 1_000,
  annualReturnPercent: 5,
  durationYears: 10,
  compoundingFrequency: 'monthly',
}
