import type { TradingFeeInputs } from '@/features/calculators/types'

export type FeeConfiguration = {
  label: string
  sourceUrl: string | null
  effectiveDate: string | null
  verificationStatus: 'illustrative-unverified' | 'user-marked-verified'
  assumptions: string
  defaults: Pick<TradingFeeInputs, 'commissionPercent' | 'minimumCommission' | 'vatPercent' | 'exchangeFeePercent' | 'clearingFeePercent' | 'transactionTaxPercent'>
}

export const ILLUSTRATIVE_PSE_FEE_CONFIGURATION: FeeConfiguration = {
  label: 'Illustrative Philippine stock fee assumptions',
  sourceUrl: null,
  effectiveDate: null,
  verificationStatus: 'illustrative-unverified',
  assumptions: 'Rates are editable examples supplied for education. Verify applicable charges with your broker before using them.',
  defaults: {
    commissionPercent: 0.25,
    minimumCommission: 20,
    vatPercent: 12,
    exchangeFeePercent: 0.005,
    clearingFeePercent: 0.01,
    transactionTaxPercent: 0.1,
  },
}
