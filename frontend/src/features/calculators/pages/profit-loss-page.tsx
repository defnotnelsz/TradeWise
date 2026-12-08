import { calculateProfitLoss } from '@/features/calculators/utils/calculations'
import { DEFAULT_PROFIT_LOSS } from '@/features/calculators/constants/defaults'
import { profitLossSchema } from '@/features/calculators/schemas/calculator-schemas'
import { usePersistedCalculatorForm } from '@/features/calculators/hooks/use-persisted-calculator-form'
import { useLiveResult } from '@/features/calculators/hooks/use-live-result'
import { CalculatorLayout, FormulaLine, NumberField, ResultMetric, ResultRows, SectionLabel } from '@/features/calculators/components/calculator-ui'
import { formatPercent, formatPHP } from '@/utils/format-currency'

export function ProfitLossPage() {
  const { form, resetDefaults } = usePersistedCalculatorForm('profit-loss', profitLossSchema, DEFAULT_PROFIT_LOSS)
  const { result, valid, calculationError } = useLiveResult(form, profitLossSchema, calculateProfitLoss)
  const copyText = result ? [
    `Gross profit/loss: ${formatPHP(result.grossProfit)}`,
    `Net profit/loss: ${formatPHP(result.netProfit)}`,
    `Net return: ${formatPercent(result.netReturnPercent, 4)}`,
    `Total acquisition cost: ${formatPHP(result.totalAcquisitionCost)}`,
    `Net selling proceeds: ${formatPHP(result.netSellingProceeds)}`,
  ].join('\n') : ''

  return <CalculatorLayout
    title="Profit and loss calculator"
    category="Trading tools"
    description="Compare a position’s gross result with its estimated result after buying and selling fees."
    onReset={resetDefaults}
    copyText={copyText}
    valid={valid && result !== null}
    errorMessage={calculationError}
    formContent={<div className="grid gap-4 sm:grid-cols-2">
      <NumberField form={form} name="entryPrice" label="Entry price per share" tooltip="Your assumed purchase price for each share."/>
      <NumberField form={form} name="exitPrice" label="Exit price per share" tooltip="Your assumed selling price for each share. A lower exit price can show a loss."/>
      <NumberField form={form} name="quantity" label="Number of shares" prefix="" step={1} tooltip="The number of shares bought and sold."/>
      <NumberField form={form} name="buyingFees" label="Estimated buying fees" tooltip="Enter total fees charged when acquiring the position."/>
      <NumberField form={form} name="sellingFees" label="Estimated selling fees" tooltip="Enter total fees expected when exiting the position."/>
    </div>}
    resultContent={result && <div className="space-y-4">
      <ResultMetric label="Net profit or loss" value={formatPHP(result.netProfit)} emphasis tone={result.netProfit >= 0 ? 'positive' : 'negative'} hint="After estimated buying and selling fees"/>
      <div className="grid grid-cols-2 gap-2"><ResultMetric label="Gross result" value={formatPHP(result.grossProfit)} tone={result.grossProfit >= 0 ? 'positive' : 'negative'}/><ResultMetric label="Net return" value={formatPercent(result.netReturnPercent)} tone={result.netReturnPercent >= 0 ? 'positive' : 'negative'}/></div>
      <ResultRows rows={[
        { label: 'Initial position value', value: formatPHP(result.initialPositionValue) },
        { label: 'Total acquisition cost', value: formatPHP(result.totalAcquisitionCost), hint: 'Includes buying fees' },
        { label: 'Gross selling value', value: formatPHP(result.grossSellingValue) },
        { label: 'Net selling proceeds', value: formatPHP(result.netSellingProceeds), hint: 'After selling fees' },
      ]}/>
    </div>}
    formula={<><FormulaLine label="Gross result" formula="(Exit price − Entry price) × quantity"/><FormulaLine label="Acquisition cost" formula="Entry price × quantity + buying fees"/><FormulaLine label="Net proceeds" formula="Exit price × quantity − selling fees"/><FormulaLine label="Net result" formula="Net proceeds − total acquisition cost"/><FormulaLine label="Net return" formula="Net result ÷ total acquisition cost × 100"/><SectionLabel>Example</SectionLabel><p>For 20 shares bought at ₱100 and sold at ₱110, with ₱25 in fees on each side, gross profit is ₱200 and net profit is ₱150.</p></>}
    explanation="This estimate treats the fees you enter as fixed totals for the full trade. It does not include taxes or fees you leave out."
    disclaimer="This calculator describes a hypothetical trade from your inputs. It is not a recommendation and does not predict an actual selling price."
  />
}
