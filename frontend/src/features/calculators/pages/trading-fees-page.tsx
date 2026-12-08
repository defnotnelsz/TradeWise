import { calculateTradingFees } from '@/features/calculators/utils/calculations'
import { DEFAULT_TRADING_FEES } from '@/features/calculators/constants/defaults'
import { ILLUSTRATIVE_PSE_FEE_CONFIGURATION } from '@/features/calculators/constants/fee-config'
import { tradingFeeSchema } from '@/features/calculators/schemas/calculator-schemas'
import { usePersistedCalculatorForm } from '@/features/calculators/hooks/use-persisted-calculator-form'
import { useLiveResult } from '@/features/calculators/hooks/use-live-result'
import { CalculatorLayout, FormulaLine, NumberField, ResultMetric, ResultRows, SectionLabel, SelectField, TextField } from '@/features/calculators/components/calculator-ui'
import { formatPercent, formatPHP } from '@/utils/format-currency'

const feeColors = ['bg-primary', 'bg-[#72a5a0]', 'bg-[#d5b77d]', 'bg-[#758391]', 'bg-[#a48bb8]', 'bg-[#d7877e]']

function FeeBar({ label, fees, total }: { label: string; fees: Array<{ label: string; amount: number }>; total: number }) {
  return <div>
    <div className="mb-1.5 flex justify-between text-[10px]"><span className="font-medium">{label}</span><span className="tabular-nums text-muted-foreground">{formatPHP(total)}</span></div>
    <div className="flex h-3 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${label} fee breakdown: ${fees.map((fee) => `${fee.label} ${formatPHP(fee.amount)}`).join(', ')}`}>
      {fees.map((fee, index) => <span key={fee.label} className={`${feeColors[index % feeColors.length]} h-full`} style={{ width: `${total > 0 ? fee.amount / total * 100 : 0}%` }} title={`${fee.label}: ${formatPHP(fee.amount)}`}/>)}</div>
    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">{fees.filter((fee) => fee.amount > 0).map((fee) => <span key={fee.label} className="flex items-center gap-1 text-[9px] text-muted-foreground"><span aria-hidden="true" className={`size-1.5 rounded-full ${feeColors[fees.indexOf(fee) % feeColors.length]}`}/>{fee.label}: {formatPHP(fee.amount)}</span>)}</div>
  </div>
}

export function TradingFeesPage() {
  const { form, resetDefaults, exerciseMode } = usePersistedCalculatorForm('trading-fees', tradingFeeSchema, DEFAULT_TRADING_FEES)
  const { result, valid, calculationError } = useLiveResult(form, tradingFeeSchema, calculateTradingFees)
  const feeStatus = form.watch('verificationStatus')
  const metadata = form.getValues()
  const copyText = result ? [
    `Purchase value: ${formatPHP(result.purchaseValue)}`,
    `Selling value: ${formatPHP(result.sellingValue)}`,
    `Total transaction fees: ${formatPHP(result.totalFees)}`,
    `Total acquisition cost: ${formatPHP(result.totalAcquisitionCost)}`,
    `Net selling proceeds: ${formatPHP(result.netSellingProceeds)}`,
    `Gross profit/loss: ${formatPHP(result.grossProfit)}`,
    `Net profit/loss: ${formatPHP(result.netProfit)}`,
    `Net return: ${formatPercent(result.netReturnPercent, 4)}`,
    `Mathematical break-even price: ${formatPHP(result.breakEvenSellingPrice)} per share`,
  ].join('\n') : ''
  const buyingItems = result ? [
    { label: 'Commission', amount: result.buyingFees.commission }, { label: 'VAT', amount: result.buyingFees.vat },
    { label: 'Exchange', amount: result.buyingFees.exchangeFee }, { label: 'Clearing', amount: result.buyingFees.clearingFee },
    { label: 'Other', amount: result.buyingFees.additionalCharges },
  ] : []
  const sellingItems = result ? [
    { label: 'Commission', amount: result.sellingFees.commission }, { label: 'VAT', amount: result.sellingFees.vat },
    { label: 'Exchange', amount: result.sellingFees.exchangeFee }, { label: 'Clearing', amount: result.sellingFees.clearingFee },
    { label: 'Transaction tax', amount: result.sellingFees.transactionTax }, { label: 'Other', amount: result.sellingFees.additionalCharges },
  ] : []

  return <CalculatorLayout
    title="Trading fee calculator"
    category={exerciseMode ? "Hypothetical learning exercise" : "Trading tools"}
    description="Estimate buying and selling costs and compare gross results with an after-fee estimate for Philippine stocks."
    onReset={resetDefaults}
    copyText={copyText}
    valid={valid && result !== null}
    errorMessage={calculationError}
    formContent={<div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField form={form} name="purchasePrice" label="Purchase price per share"/>
        <NumberField form={form} name="sellingPrice" label="Selling price per share"/>
        <NumberField form={form} name="quantity" label="Number of shares" prefix="" step={1} tooltip="Whole shares are used for this estimate."/>
      </div>
      <details className="group rounded-xl border border-border bg-background/50 p-3" open>
        <summary className="cursor-pointer text-xs font-semibold marker:text-primary">Fee assumptions <span className="ml-1 rounded-full border border-warning/30 bg-warning/5 px-2 py-0.5 text-[9px] font-medium text-warning">Illustrative · unverified</span></summary>
        <p className="mb-3 mt-2 text-[10px] leading-relaxed text-muted-foreground">{ILLUSTRATIVE_PSE_FEE_CONFIGURATION.assumptions} Configuration: {ILLUSTRATIVE_PSE_FEE_CONFIGURATION.label}. A source and effective date are optional notes; TradeWise PH does not verify them.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField form={form} name="commissionPercent" label="Broker commission" prefix="" suffix="%" tooltip="Applied to the transaction value, subject to the minimum commission."/>
          <NumberField form={form} name="minimumCommission" label="Minimum commission" tooltip="The minimum brokerage charge per side used in this estimate."/>
          <NumberField form={form} name="vatPercent" label="VAT on commission" prefix="" suffix="%" tooltip="Applied to the calculated brokerage commission."/>
          <NumberField form={form} name="exchangeFeePercent" label="Exchange transaction fee" prefix="" suffix="%"/>
          <NumberField form={form} name="clearingFeePercent" label="Clearing fee" prefix="" suffix="%"/>
          <NumberField form={form} name="transactionTaxPercent" label="Selling transaction tax" prefix="" suffix="%" tooltip="Applied to the assumed selling value in this illustrative model."/>
          <NumberField form={form} name="additionalBuyingCharges" label="Additional buying charges" tooltip="Enter combined additional charges for the buy side."/>
          <NumberField form={form} name="additionalSellingCharges" label="Additional selling charges" tooltip="Enter combined additional charges for the sell side."/>
          <TextField form={form} name="sourceUrl" type="url" label="Fee source URL" placeholder="https://example.com/fee-schedule" tooltip="Optional link to the fee schedule you used for these assumptions."/>
          <TextField form={form} name="effectiveDate" type="date" label="Effective date" tooltip="Optional effective date stated by your source."/>
          <SelectField form={form} name="verificationStatus" label="Verification note" tooltip="This is only a note for your own reference; the app does not verify rates." options={[
            { label: 'Illustrative · unverified', value: 'illustrative-unverified' },
            { label: 'I checked these assumptions', value: 'user-marked-verified' },
          ]}/>
          <p className="self-end rounded-lg bg-muted/60 p-2 text-[10px] leading-relaxed text-muted-foreground">Current note: {feeStatus === 'user-marked-verified' ? 'User marked as checked; not verified by TradeWise PH.' : 'Illustrative and unverified.'}<br/>Source: {metadata.sourceUrl || 'not provided'} · Date: {metadata.effectiveDate || 'not provided'}</p>
        </div>
      </details>
    </div>}
    resultContent={result && <div className="space-y-4">
      <ResultMetric label="Estimated net profit or loss" value={formatPHP(result.netProfit)} emphasis tone={result.netProfit >= 0 ? 'positive' : 'negative'} hint={`Net return ${formatPercent(result.netReturnPercent)}`}/>
      <div className="space-y-3"><FeeBar label="Buying fees" fees={buyingItems} total={result.buyingFees.total}/><FeeBar label="Selling fees" fees={sellingItems} total={result.sellingFees.total}/></div>
      <div className="grid grid-cols-2 gap-2"><ResultMetric label="Purchase value" value={formatPHP(result.purchaseValue)}/><ResultMetric label="Selling value" value={formatPHP(result.sellingValue)}/></div>
      <ResultRows rows={[
        { label: 'Total buying fees', value: formatPHP(result.buyingFees.total) },
        { label: 'Total selling fees', value: formatPHP(result.sellingFees.total) },
        { label: 'Total transaction fees', value: formatPHP(result.totalFees) },
        { label: 'Total acquisition cost', value: formatPHP(result.totalAcquisitionCost) },
        { label: 'Net selling proceeds', value: formatPHP(result.netSellingProceeds) },
        { label: 'Gross profit or loss', value: formatPHP(result.grossProfit) },
        { label: 'Mathematical break-even price', value: `${formatPHP(result.breakEvenSellingPrice)} / share`, hint: 'Before exchange tick-size rules' },
      ]}/>
      <p className="rounded-lg bg-warning/5 p-3 text-[10px] leading-relaxed text-muted-foreground">The break-even is a mathematical estimate for these inputs. It is not an executable PSE price; broker rules and exchange tick-size rules may affect available prices.</p>
    </div>}
    formula={<><FormulaLine label="Transaction value" formula="Share price × number of shares"/><FormulaLine label="Commission" formula="max(minimum commission, transaction value × commission rate)"/><FormulaLine label="Buying fees" formula="Commission + VAT + exchange fee + clearing fee + other buy charges"/><FormulaLine label="Selling fees" formula="Commission + VAT + exchange fee + clearing fee + selling tax + other sell charges"/><FormulaLine label="Net profit or loss" formula="(selling value − selling fees) − (purchase value + buying fees)"/><FormulaLine label="Net return" formula="Net profit ÷ total acquisition cost × 100"/><SectionLabel>Break-even method</SectionLabel><p>A binary search solves for the per-share selling price where net selling proceeds equal total acquisition cost, including the configured minimum commissions and percentage fees.</p><p>Fees are estimated using full precision and rounded only for display.</p></>}
    explanation="The starting fee values are illustrative, editable assumptions. Broker fee schedules, taxes, exchange rules, and other charges can differ. Additional charges can be entered separately for the buy and sell sides."
    disclaimer="This estimate is for education, not a quote or a verified statement of current PSE or broker charges. Confirm applicable fees with your broker before a transaction."
  />
}
