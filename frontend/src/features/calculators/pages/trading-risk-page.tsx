import { calculateTradingRisk } from '@/features/calculators/utils/calculations'
import { DEFAULT_TRADING_RISK } from '@/features/calculators/constants/defaults'
import { tradingRiskSchema } from '@/features/calculators/schemas/calculator-schemas'
import { usePersistedCalculatorForm } from '@/features/calculators/hooks/use-persisted-calculator-form'
import { useLiveResult } from '@/features/calculators/hooks/use-live-result'
import { CalculatorLayout, FormulaLine, NumberField, ResultMetric, ResultRows, SectionLabel, ToggleField } from '@/features/calculators/components/calculator-ui'
import { formatNumber, formatPHP } from '@/utils/format-currency'

export function TradingRiskPage() {
  const { form, resetDefaults, exerciseMode } = usePersistedCalculatorForm('trading-risk', tradingRiskSchema, DEFAULT_TRADING_RISK)
  const { result, valid, calculationError } = useLiveResult(form, tradingRiskSchema, calculateTradingRisk)
  const input = form.getValues()
  const copyText = result ? [
    `Risk budget: ${formatPHP(result.riskBudget)}`,
    `Position size: ${formatNumber(result.positionShares, 0)} shares`,
    `Estimated position value: ${formatPHP(result.positionValue)}`,
    `Planned net loss: ${formatPHP(result.plannedNetLoss)}`,
    `Potential net profit: ${formatPHP(result.potentialNetProfit)}`,
    `Reward-to-risk: ${formatNumber(result.rewardToRisk)}:1`,
  ].join('\n') : ''
  const riskWidth = result ? result.plannedGrossLoss / Math.max(1, result.plannedGrossLoss + result.potentialGrossProfit) * 100 : 0

  return <CalculatorLayout
    title="Trading risk and position size"
    category={exerciseMode ? "Hypothetical learning exercise" : "Trading tools"}
    description="Estimate a long-only position size from your capital, risk limit, entry, stop-loss, and target assumptions."
    onReset={resetDefaults}
    copyText={copyText}
    valid={valid && result !== null}
    errorMessage={calculationError}
    formContent={<div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField form={form} name="tradingCapital" label="Total trading capital" tooltip="Available capital for this example. Leverage is not included."/>
        <NumberField form={form} name="riskPercent" label="Risk per trade" suffix="%" prefix="" min={0.01} max={10} tooltip="This tool supports 0.01% to 10%. The default is 1%; your personal risk tolerance may differ."/>
        <NumberField form={form} name="entryPrice" label="Entry price" tooltip="Assumed price per share when entering a long position."/>
        <NumberField form={form} name="stopLossPrice" label="Stop-loss price" tooltip="Planned exit level. A stop order may not execute at this exact price."/>
        <NumberField form={form} name="takeProfitPrice" label="Take-profit price" tooltip="Assumed favorable exit level for a comparison only."/>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-3"><ToggleField form={form} name="feesEnabled" label="Include estimated fees" description="Subtract the entered buy and exit costs from your risk and reward budget."/>
          <div className="grid gap-3"><NumberField form={form} name="estimatedBuyingFees" label="Estimated buying fees" hidden={!form.watch('feesEnabled')} tooltip="Flat estimated fees for opening this position."/><NumberField form={form} name="estimatedExitFees" label="Estimated exit fees" hidden={!form.watch('feesEnabled')} tooltip="Flat estimated fees for closing this position."/></div>
        </div>
        <div className="space-y-3"><ToggleField form={form} name="boardLotEnabled" label="Round down to board lot" description="Use a lot multiple so the suggested quantity is rounded down."/><NumberField form={form} name="boardLotSize" label="Board-lot size" prefix="" suffix="shares" step={1} hidden={!form.watch('boardLotEnabled')} tooltip="Enter a lot size supplied by your broker or exchange. No PSE tick or lot table is fetched."/></div>
      </div>
    </div>}
    resultContent={result && <div className="space-y-4">
      <ResultMetric label="Suggested theoretical position" value={`${formatNumber(result.positionShares, 0)} shares`} emphasis hint={`${formatPHP(result.positionValue)} position value · no leverage`}/>
      <div className="rounded-xl border border-border bg-background/60 p-3" role="img" aria-label={result.positionShares > 0 ? `Position plan shows take-profit at ${formatPHP(input.takeProfitPrice)}, entry at ${formatPHP(input.entryPrice)}, and stop-loss at ${formatPHP(input.stopLossPrice)}. Potential gross reward ${formatPHP(result.potentialGrossProfit)} and planned gross loss ${formatPHP(result.plannedGrossLoss)}.` : 'No whole shares fit within the configured capital and risk limits.'}>
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Illustrative position levels</p>
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 text-[10px]"><span className="font-medium text-positive">Take-profit</span><span className="h-1 rounded-full bg-positive"/><span className="tabular-nums">{formatPHP(input.takeProfitPrice)}</span></div>
        <div className="my-3 grid grid-cols-[auto_1fr_auto] items-center gap-2 text-[10px]"><span className="font-medium">Entry</span><span className="h-px bg-border"/><span className="tabular-nums">{formatPHP(input.entryPrice)}</span></div>
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 text-[10px]"><span className="font-medium text-negative">Stop-loss</span><span className="h-1 rounded-full bg-negative"/><span className="tabular-nums">{formatPHP(input.stopLossPrice)}</span></div>
        <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-muted">{result.positionShares > 0 && <><div className="bg-negative" style={{ width: `${riskWidth}%` }}/><div className="bg-positive" style={{ width: `${100 - riskWidth}%` }}/></>}</div>
        <div className="mt-1 flex justify-between gap-2 text-[9px] text-muted-foreground"><span>Planned risk · {formatPHP(result.plannedGrossLoss)}</span><span className="text-right">Potential reward · {formatPHP(result.potentialGrossProfit)}</span></div>
        {result.positionShares === 0 && <p className="mt-2 text-[10px] text-muted-foreground">No whole shares fit within the current risk, capital, fee, and board-lot settings.</p>}
      </div>
      <ResultRows rows={[
        { label: 'Maximum planned risk', value: formatPHP(result.riskBudget) },
        { label: 'Risk per share', value: formatPHP(result.riskPerShare) },
        { label: 'Maximum theoretical shares', value: formatNumber(result.theoreticalShares, 0), hint: 'Before optional board-lot rounding' },
        { label: 'Estimated acquisition cost', value: formatPHP(result.acquisitionCost) },
        { label: 'Planned gross / net loss', value: `${formatPHP(result.plannedGrossLoss)} / ${formatPHP(result.plannedNetLoss)}` },
        { label: 'Potential gross / net profit', value: `${formatPHP(result.potentialGrossProfit)} / ${formatPHP(result.potentialNetProfit)}` },
        { label: 'Reward-to-risk ratio', value: `${formatNumber(result.rewardToRisk)} : 1` },
        { label: 'Remaining capital', value: formatPHP(result.remainingCapital) },
      ]}/>
    </div>}
    formula={<><FormulaLine label="Risk budget" formula="Trading capital × risk percentage ÷ 100"/><FormulaLine label="Risk-based shares" formula="floor((risk budget − included fees) ÷ risk per share)"/><FormulaLine label="Affordable shares" formula="floor((capital − buying fees) ÷ entry price)"/><FormulaLine label="Position size" formula="min(risk-based shares, affordable shares), then round down to lot if enabled"/><SectionLabel>Example</SectionLabel><p>With ₱10,000 capital, a 1% risk setting, ₱5 risk per share, and no fees or board-lot adjustment, the theoretical position is 20 shares.</p></>}
    explanation="The calculator supports long-only positions without leverage. Included fixed fees reduce both the risk budget available for shares and the affordable share count. Board-lot rounding only uses the value you enter."
    disclaimer="A stop-loss order does not guarantee execution at the specified price. Gaps, low liquidity, and slippage can cause actual losses to exceed this estimate."
  />
}
