import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { calculateCompoundInterest } from '@/features/calculators/utils/calculations'
import { DEFAULT_COMPOUND_INTEREST } from '@/features/calculators/constants/defaults'
import { compoundInterestSchema } from '@/features/calculators/schemas/calculator-schemas'
import { usePersistedCalculatorForm } from '@/features/calculators/hooks/use-persisted-calculator-form'
import { useLiveResult } from '@/features/calculators/hooks/use-live-result'
import { CalculatorLayout, FormulaLine, NumberField, ResultMetric, ResultRows, SectionLabel, SelectField } from '@/features/calculators/components/calculator-ui'
import { formatNumber, formatPHP } from '@/utils/format-currency'

export function CompoundInterestPage() {
  const { form, resetDefaults } = usePersistedCalculatorForm('compound-interest', compoundInterestSchema, DEFAULT_COMPOUND_INTEREST)
  const { result, valid, calculationError } = useLiveResult(form, compoundInterestSchema, calculateCompoundInterest)
  const input = form.getValues()
  const chartData = result ? [
    { year: 0, contributed: input.initialInvestment, estimatedValue: input.initialInvestment },
    ...result.projections.map((row) => ({ year: row.year, contributed: row.totalContributed, estimatedValue: row.estimatedValue })),
  ] : []
  const copyText = result ? [
    `Initial investment: ${formatPHP(input.initialInvestment)}`,
    `Monthly contributions: ${formatPHP(result.totalMonthlyContributions)}`,
    `Total invested: ${formatPHP(result.totalInvested)}`,
    `Estimated future value: ${formatPHP(result.futureValue)}`,
    `Estimated growth or loss: ${formatPHP(result.growth)}`,
  ].join('\n') : ''

  return <CalculatorLayout
    title="Compound interest calculator"
    category="Investment planning"
    description="Explore how a hypothetical return and regular end-of-month contributions affect a long-term projection."
    onReset={resetDefaults}
    copyText={copyText}
    valid={valid && result !== null}
    errorMessage={calculationError}
    formContent={<div className="grid gap-4 sm:grid-cols-2">
      <NumberField form={form} name="initialInvestment" label="Initial investment" tooltip="Starting amount before monthly additions."/>
      <NumberField form={form} name="monthlyContribution" label="Monthly contribution" tooltip="Deposits are added at the end of each month, after that month’s growth is applied."/>
      <NumberField form={form} name="annualReturnPercent" label="Hypothetical annual return" prefix="" suffix="%" min={-99.99} max={100} tooltip="A constant nominal annual assumption from -99.99% to 100%. It is not a forecast."/>
      <NumberField form={form} name="durationYears" label="Investment duration" prefix="" suffix="years" step={1} min={1} max={50}/>
      <SelectField form={form} name="compoundingFrequency" label="Compounding frequency" tooltip="The entered nominal annual rate is compounded at this frequency and converted to an equivalent monthly rate." options={[
        { label: 'Annually', value: 'annually' }, { label: 'Quarterly', value: 'quarterly' }, { label: 'Monthly', value: 'monthly' }, { label: 'Daily', value: 'daily' },
      ]}/>
    </div>}
    resultContent={result && <div className="space-y-4">
      <ResultMetric label="Estimated future value" value={formatPHP(result.futureValue)} emphasis hint="Hypothetical projection · not guaranteed"/>
      <div className="grid grid-cols-2 gap-2"><ResultMetric label="Total invested" value={formatPHP(result.totalInvested)}/><ResultMetric label="Estimated growth or loss" value={formatPHP(result.growth)} tone={result.growth >= 0 ? 'positive' : 'negative'}/></div>
      <div className="h-[220px] min-w-0" role="img" aria-label={`Hypothetical value and contributions over ${input.durationYears} years`}>
        <ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs><linearGradient id="projectionFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--chart)" stopOpacity={0.2}/><stop offset="100%" stopColor="var(--chart)" stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 5"/>
          <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }} tickFormatter={(year: number) => `Yr ${year}`}/>
          <YAxis width={48} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 9 }} tickFormatter={(value: number) => value >= 1000 ? `₱${Math.round(value / 1000)}k` : `₱${value}`}/>
          <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--foreground)', fontSize: 11 }} formatter={(value) => formatPHP(Number(value))} labelFormatter={(year) => `Year ${year}`}/>
          <Legend verticalAlign="top" height={28} iconType="circle" iconSize={7} formatter={(value) => <span className="text-[10px] text-muted-foreground">{value === 'contributed' ? 'Total contributed' : 'Hypothetical value'}</span>}/>
          <Area type="monotone" dataKey="contributed" name="contributed" stroke="#94a3b8" strokeWidth={1.5} fill="transparent"/>
          <Area type="monotone" dataKey="estimatedValue" name="estimatedValue" stroke="var(--chart)" strokeWidth={2} fill="url(#projectionFill)"/>
        </AreaChart></ResponsiveContainer>
      </div>
      <ResultRows rows={[
        { label: 'Initial investment', value: formatPHP(input.initialInvestment) },
        { label: 'Monthly contributions', value: formatPHP(result.totalMonthlyContributions), hint: 'Added at each month end' },
        { label: 'Equivalent monthly rate', value: `${formatNumber(result.monthlyRate * 100, 4)}%` },
      ]}/>
    </div>}
    formula={<><FormulaLine label="Equivalent monthly growth rate" formula="(1 + nominal annual rate ÷ periods)^(periods ÷ 12) − 1"/><FormulaLine label="Monthly projection" formula="(prior balance × (1 + monthly rate)) + end-of-month contribution"/><FormulaLine label="Total invested" formula="Initial investment + (monthly contribution × months)"/><FormulaLine label="Estimated growth or loss" formula="Future value − total invested"/><SectionLabel>Annual projection</SectionLabel><div className="max-h-48 overflow-auto rounded-lg border border-border"><table className="w-full text-left text-[10px]"><thead className="sticky top-0 bg-muted text-muted-foreground"><tr><th className="px-2 py-1.5 font-medium">Year</th><th className="px-2 py-1.5 text-right font-medium">Contributed</th><th className="px-2 py-1.5 text-right font-medium">Est. value</th></tr></thead><tbody>{result?.projections.map((row) => <tr key={row.year} className="border-t border-border/70"><td className="px-2 py-1.5">{row.year}</td><td className="px-2 py-1.5 text-right tabular-nums">{formatPHP(row.totalContributed)}</td><td className="px-2 py-1.5 text-right tabular-nums">{formatPHP(row.estimatedValue)}</td></tr>)}</tbody></table></div></>}
    explanation="The annual rate is treated as nominal. The selected compounding frequency is converted to an equivalent monthly rate. Monthly contributions are added at each month end, then annual summaries are shown."
    disclaimer="This projection assumes a constant hypothetical return. It does not model market volatility, inflation, taxes, or investment fees and does not guarantee investment results."
  />
}
