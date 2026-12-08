import { describe, expect, it } from 'vitest'
import { analyzeTrade, demoPlan } from './utils'

describe('trade planner analysis', () => {
  it('calculates the no-fee reference scenario', () => {
    const p={...demoPlan,capital:10000,riskPercent:1,entry:100,target:110,stop:95,quantity:20,mode:'manual' as const,boardLot:1,fees:{...demoPlan.fees,commissionPercent:0,minimumCommission:0,vatPercent:0,exchangeFeePercent:0,clearingFeePercent:0,transactionTaxPercent:0}}
    const r=analyzeTrade(p)
    expect(r.acquisitionCost).toBe(2000); expect(r.targetProfit).toBe(200); expect(r.plannedLoss).toBe(100); expect(r.rewardRisk).toBe(2); expect(r.breakEven).toBeCloseTo(100)
  })
  it('sizes down to a valid quantity under fee-inclusive risk constraints', () => {
    const p={...demoPlan,capital:10000,riskPercent:1,entry:200,target:220,stop:190,mode:'automatic' as const,boardLot:1,slippagePercent:0}
    const r=analyzeTrade(p)
    expect(r.quantity).toBe(5); expect(r.acquisitionCost).toBeCloseTo(1022.55); expect(r.plannedLoss).toBeCloseTo(96.0425)
  })
  it('returns zero shares when no configured board lot fits', () => {
    const p={...demoPlan,capital:10000,riskPercent:1,entry:200,target:220,stop:190,mode:'automatic' as const,boardLot:10}
    expect(analyzeTrade(p).quantity).toBe(0); expect(analyzeTrade(p).buyingFees).toBe(0)
  })
  it('rejects an invalid long stop', () => { expect(()=>analyzeTrade({...demoPlan,stop:110})).toThrow() })
})
