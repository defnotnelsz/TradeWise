import { calculateRiskReward } from '@/features/calculators/utils/calculations'
import { DEFAULT_RISK_REWARD } from '@/features/calculators/constants/defaults'
import { riskRewardSchema } from '@/features/calculators/schemas/calculator-schemas'
import { usePersistedCalculatorForm } from '@/features/calculators/hooks/use-persisted-calculator-form'
import { useLiveResult } from '@/features/calculators/hooks/use-live-result'
import { CalculatorLayout, FormulaLine, NumberField, ResultMetric, ResultRows, SectionLabel } from '@/features/calculators/components/calculator-ui'
import { formatNumber, formatPercent, formatPHP } from '@/utils/format-currency'

export function RiskRewardPage() {
  const { form, resetDefaults } = usePersistedCalculatorForm('risk-reward', riskRewardSchema, DEFAULT_RISK_REWARD)
  const { result, valid, calculationError } = useLiveResult(form, riskRewardSchema, calculateRiskReward)
  const copyText = result ? [
    `Potential risk per share: ${formatPHP(result.riskPerShare)}`,
    `Potential reward per share: ${formatPHP(result.rewardPerShare)}`,
    `Reward-to-risk ratio: ${formatNumber(result.rewardToRisk)}:1`,
    `Theoretical break-even win rate before fees: ${formatPercent(result.breakEvenWinRatePercent, 4)}`,
  ].join('\n') : ''
  const riskWidth = result ? result.riskPerShare / (result.riskPerShare + result.rewardPerShare) * 100 : 0

  return <CalculatorLayout
    title="Risk-to-reward calculator"
    category="Trading tools"
    description="Compare a planned loss per share with a potential reward per share for a long position."
    onReset={resetDefaults}
    copyText={copyText}
    valid={valid && result !== null}
    errorMessage={calculationError}
    formContent={<div className="grid gap-4 sm:grid-cols-2">
      <NumberField form={form} name="entryPrice" label="Entry price per share" tooltip="The price where you would enter the position."/>
      <NumberField form={form} name="stopLossPrice" label="Stop-loss price" tooltip="Your planned exit level if the trade moves against you. Stop execution is not guaranteed."/>
      <NumberField form={form} name="takeProfitPrice" label="Take-profit price" tooltip="Your planned exit level if the trade reaches a favorable price."/>
    </div>}
    resultContent={result && <div className="space-y-4">
      <ResultMetric label="Reward-to-risk ratio" value={`${formatNumber(result.rewardToRisk)} : 1`} emphasis hint="Potential reward compared with planned risk per share"/>
      <div className="space-y-2" role="img" aria-label={`Risk ${formatPHP(result.riskPerShare)} per share; potential reward ${formatPHP(result.rewardPerShare)} per share`}>
        <div className="flex items-center justify-between text-[10px]"><span className="font-medium text-negative">Risk · {formatPHP(result.riskPerShare)}</span><span className="font-medium text-positive">Potential reward · {formatPHP(result.rewardPerShare)}</span></div>
        <div className="flex h-4 overflow-hidden rounded-full bg-muted"><div className="h-full bg-negative" style={{ width: `${riskWidth}%` }}/><div className="h-full bg-positive" style={{ width: `${100 - riskWidth}%` }}/></div>
        <div className="flex justify-between text-[9px] text-muted-foreground"><span>Stop-loss level</span><span>Entry price</span><span>Take-profit level</span></div>
      </div>
      <ResultRows rows={[
        { label: 'Potential risk per share', value: formatPHP(result.riskPerShare) },
        { label: 'Potential reward per share', value: formatPHP(result.rewardPerShare) },
        { label: 'Theoretical break-even win rate', value: formatPercent(result.breakEvenWinRatePercent, 2), hint: 'Before transaction fees' },
      ]}/>
    </div>}
    formula={<><FormulaLine label="Risk per share" formula="Entry price − stop-loss price"/><FormulaLine label="Reward per share" formula="Take-profit price − entry price"/><FormulaLine label="Reward-to-risk ratio" formula="Reward per share ÷ risk per share"/><FormulaLine label="Break-even win rate" formula="Risk ÷ (risk + reward) × 100"/><SectionLabel>Example</SectionLabel><p>A ₱5 planned risk and ₱10 potential reward gives a 2:1 ratio and a theoretical pre-fee break-even win rate of about 33.33%.</p></>}
    explanation="The break-even rate assumes winning and losing trades have consistent sizes. It excludes transaction costs and does not account for changing market conditions."
    disclaimer="A favorable reward-to-risk ratio does not guarantee profitability or mean that a trade is suitable for you. Stop-loss execution can differ from the chosen price."
  />
}
