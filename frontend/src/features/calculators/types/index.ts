export type TradingFeeInputs = {
  purchasePrice: number
  sellingPrice: number
  quantity: number
  commissionPercent: number
  minimumCommission: number
  vatPercent: number
  exchangeFeePercent: number
  clearingFeePercent: number
  transactionTaxPercent: number
  additionalBuyingCharges: number
  additionalSellingCharges: number
  sourceUrl: string
  effectiveDate: string
  verificationStatus: 'illustrative-unverified' | 'user-marked-verified'
}

export type FeeSideBreakdown = {
  commission: number
  vat: number
  exchangeFee: number
  clearingFee: number
  transactionTax: number
  additionalCharges: number
  total: number
}

export type TradingFeeResult = {
  purchaseValue: number
  sellingValue: number
  buyingFees: FeeSideBreakdown
  sellingFees: FeeSideBreakdown
  totalFees: number
  totalAcquisitionCost: number
  netSellingProceeds: number
  grossProfit: number
  netProfit: number
  netReturnPercent: number
  breakEvenSellingPrice: number
}

export type TradingRiskInputs = {
  tradingCapital: number
  riskPercent: number
  entryPrice: number
  stopLossPrice: number
  takeProfitPrice: number
  boardLotEnabled: boolean
  boardLotSize: number
  feesEnabled: boolean
  estimatedBuyingFees: number
  estimatedExitFees: number
}

export type TradingRiskResult = {
  riskBudget: number
  riskPerShare: number
  riskBasedShares: number
  affordableShares: number
  theoreticalShares: number
  positionShares: number
  positionValue: number
  acquisitionCost: number
  plannedGrossLoss: number
  plannedNetLoss: number
  potentialGrossProfit: number
  potentialNetProfit: number
  rewardToRisk: number
  remainingCapital: number
}

export type ProfitLossInputs = {
  entryPrice: number
  exitPrice: number
  quantity: number
  buyingFees: number
  sellingFees: number
}

export type ProfitLossResult = {
  initialPositionValue: number
  totalAcquisitionCost: number
  grossSellingValue: number
  netSellingProceeds: number
  grossProfit: number
  netProfit: number
  netReturnPercent: number
}

export type RiskRewardInputs = { entryPrice: number; stopLossPrice: number; takeProfitPrice: number }
export type RiskRewardResult = { riskPerShare: number; rewardPerShare: number; rewardToRisk: number; breakEvenWinRatePercent: number }

export type EmergencyFundInputs = {
  monthlyExpenses: number
  existingSavings: number
  targetMonths: number
  monthlyContribution: number
}

export type EmergencyFundResult = {
  target: number
  existingSavings: number
  remaining: number
  progressPercent: number
  monthsToTarget: number | null
  monthsOfCoverage: number
}

export type CompoundingFrequency = 'annually' | 'quarterly' | 'monthly' | 'daily'
export type CompoundInterestInputs = {
  initialInvestment: number
  monthlyContribution: number
  annualReturnPercent: number
  durationYears: number
  compoundingFrequency: CompoundingFrequency
}

export type AnnualProjection = { year: number; totalContributed: number; estimatedValue: number }
export type CompoundInterestResult = {
  monthlyRate: number
  totalMonthlyContributions: number
  totalInvested: number
  futureValue: number
  growth: number
  projections: AnnualProjection[]
}
