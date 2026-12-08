import { calculateEmergencyFund } from '@/features/calculators/utils/calculations'
import { DEFAULT_EMERGENCY_FUND } from '@/features/calculators/constants/defaults'
import { emergencyFundSchema } from '@/features/calculators/schemas/calculator-schemas'
import { usePersistedCalculatorForm } from '@/features/calculators/hooks/use-persisted-calculator-form'
import { useLiveResult } from '@/features/calculators/hooks/use-live-result'
import { CalculatorLayout, FormulaLine, NumberField, ResultMetric, ResultRows, SectionLabel } from '@/features/calculators/components/calculator-ui'
import { Progress } from '@/components/ui/progress'
import { formatNumber, formatPHP } from '@/utils/format-currency'

export function EmergencyFundPage() {
  const { form, resetDefaults, exerciseMode } = usePersistedCalculatorForm('emergency-fund', emergencyFundSchema, DEFAULT_EMERGENCY_FUND)
  const { result, valid, calculationError } = useLiveResult(form, emergencyFundSchema, calculateEmergencyFund)
  const copyText = result ? [
    `Emergency fund target: ${formatPHP(result.target)}`,
    `Current savings: ${formatPHP(result.existingSavings)}`,
    `Remaining: ${formatPHP(result.remaining)}`,
    `Progress: ${formatNumber(result.progressPercent)}%`,
    `Estimated months: ${result.monthsToTarget === null ? 'Cannot estimate without a monthly contribution' : result.monthsToTarget}`,
  ].join('\n') : ''

  return <CalculatorLayout
    title="Emergency fund calculator"
    category={exerciseMode ? "Hypothetical learning exercise" : "Personal finance"}
    description="Estimate a savings cushion using essential monthly expenses, current savings, and your contribution plan."
    onReset={resetDefaults}
    copyText={copyText}
    valid={valid && result !== null}
    errorMessage={calculationError}
    formContent={<div className="grid gap-4 sm:grid-cols-2">
      <NumberField form={form} name="monthlyExpenses" label="Monthly essential expenses" tooltip="Include needs such as housing, food, utilities, transport, and essential bills."/>
      <NumberField form={form} name="existingSavings" label="Existing emergency savings" tooltip="Only include savings already set aside for unexpected expenses."/>
      <NumberField form={form} name="targetMonths" label="Target months of coverage" prefix="" suffix="months" step={1} tooltip="A common planning example is three to six months. Choose a target that fits your situation."/>
      <NumberField form={form} name="monthlyContribution" label="Monthly savings contribution" tooltip="The amount you plan to add each month. Enter zero if you do not have a regular contribution."/>
    </div>}
    resultContent={result && <div className="space-y-4">
      <ResultMetric label="Emergency fund target" value={formatPHP(result.target)} emphasis hint={`${formatNumber(form.getValues('targetMonths'), 0)} months of essential expenses`}/>
      <div><div className="mb-2 flex items-center justify-between text-[11px]"><span className="font-medium">Savings progress</span><span className="tabular-nums text-muted-foreground">{formatNumber(result.progressPercent)}%</span></div><Progress value={result.progressPercent}/><div className="mt-2 flex justify-between text-[10px] text-muted-foreground"><span>{formatPHP(result.existingSavings)} saved</span><span>{formatPHP(result.remaining)} remaining</span></div></div>
      <ResultRows rows={[
        { label: 'Current months of expense coverage', value: `${formatNumber(result.monthsOfCoverage)} months` },
        { label: 'Amount still needed', value: formatPHP(result.remaining) },
        { label: 'Estimated time to target', value: result.monthsToTarget === null ? 'Cannot estimate' : result.monthsToTarget === 0 ? 'Target reached' : `${result.monthsToTarget} months`, hint: result.monthsToTarget === null ? 'Add a monthly contribution to estimate timing.' : undefined },
      ]}/>
      <div className="rounded-lg bg-muted/60 p-3 text-[10px] leading-relaxed text-muted-foreground">Keep emergency savings separate from money you can afford to risk in speculative trades.</div>
    </div>}
    formula={<><FormulaLine label="Target amount" formula="Monthly essential expenses × target months"/><FormulaLine label="Remaining amount" formula="max(0, target − current savings)"/><FormulaLine label="Progress" formula="min(100%, current savings ÷ target)"/><FormulaLine label="Months to target" formula="ceil(remaining amount ÷ monthly contribution)"/><SectionLabel>Example</SectionLabel><p>At ₱5,000 of essential expenses per month, a six-month target is ₱30,000.</p></>}
    explanation="The coverage estimate compares current emergency savings with monthly essential expenses. The timeline assumes the contribution amount stays the same and no withdrawals are made."
    disclaimer="This is a savings-planning estimate, not personalized financial advice. Your actual emergency needs may differ."
  />
}
