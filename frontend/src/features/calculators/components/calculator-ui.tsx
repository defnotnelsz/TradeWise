import { useState, type ReactNode } from 'react'
import { Check, Clipboard, Info, RotateCcw } from 'lucide-react'
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function NumberField<TValues extends FieldValues>({
  form,
  name,
  label,
  tooltip,
  min = 0,
  max,
  step = 'any',
  prefix = '₱',
  suffix,
  hidden = false,
}: {
  form: UseFormReturn<TValues, undefined, TValues>
  name: Path<TValues>
  label: string
  tooltip?: string
  min?: number
  max?: number
  step?: number | 'any'
  prefix?: string
  suffix?: string
  hidden?: boolean
}) {
  const id = `field-${String(name).replaceAll('.', '-')}`
  const error = form.getFieldState(name).error
  if (hidden) return null
  return <div className="min-w-0 space-y-1.5">
    <div className="flex items-center gap-1.5"><label htmlFor={id} className="text-xs font-medium">{label}</label>{tooltip && <details className="group relative"><summary aria-label={`Help about ${label}`} className="grid size-4 cursor-pointer list-none place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"><Info size={13}/></summary><span role="tooltip" className="absolute bottom-6 right-0 z-20 hidden w-56 rounded-lg border border-border bg-card p-2.5 text-[11px] leading-relaxed text-muted-foreground shadow-card group-open:block">{tooltip}</span></details>}</div>
    <div className={cn('flex h-10 items-center rounded-xl border bg-background px-3 transition-colors focus-within:border-primary/70 focus-within:ring-2 focus-within:ring-primary/15', error ? 'border-negative' : 'border-border')}>
      {prefix && <span aria-hidden="true" className="mr-2 text-xs text-muted-foreground">{prefix}</span>}
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60" {...form.register(name, { valueAsNumber: true })}/>
      {suffix && <span className="ml-2 text-xs text-muted-foreground">{suffix}</span>}
    </div>
    {error?.message && <p id={`${id}-error`} role="alert" className="text-[11px] text-negative">{error.message}</p>}
  </div>
}

export function SelectField<TValues extends FieldValues>({
  form, name, label, options, tooltip,
}: {
  form: UseFormReturn<TValues, undefined, TValues>
  name: Path<TValues>
  label: string
  options: Array<{ label: string; value: string }>
  tooltip?: string
}) {
  const id = `field-${String(name)}`
  const error = form.getFieldState(name).error
  return <div className="space-y-1.5">
    <div className="flex items-center gap-1.5"><label htmlFor={id} className="text-xs font-medium">{label}</label>{tooltip && <span title={tooltip} tabIndex={0} aria-label={tooltip} className="cursor-help text-muted-foreground"><Info size={13}/></span>}</div>
    <select id={id} aria-invalid={Boolean(error)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:border-primary/70 focus-visible:ring-2 focus-visible:ring-primary/15" {...form.register(name)}>{options.map(({ label: optionLabel, value }) => <option key={value} value={value}>{optionLabel}</option>)}</select>
    {error?.message && <p role="alert" className="text-[11px] text-negative">{error.message}</p>}
  </div>
}

export function TextField<TValues extends FieldValues>({ form, name, label, type = 'text', placeholder, tooltip }: {
  form: UseFormReturn<TValues, undefined, TValues>
  name: Path<TValues>
  label: string
  type?: 'text' | 'url' | 'date'
  placeholder?: string
  tooltip?: string
}) {
  const id = `field-${String(name)}`
  const error = form.getFieldState(name).error
  return <div className="space-y-1.5">
    <div className="flex items-center gap-1.5"><label htmlFor={id} className="text-xs font-medium">{label}</label>{tooltip && <span title={tooltip} tabIndex={0} aria-label={tooltip} className="cursor-help text-muted-foreground"><Info size={13}/></span>}</div>
    <input id={id} type={type} placeholder={placeholder} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={cn('h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none transition-colors focus-visible:border-primary/70 focus-visible:ring-2 focus-visible:ring-primary/15', error ? 'border-negative' : 'border-border')} {...form.register(name)}/>
    {error?.message && <p id={`${id}-error`} role="alert" className="text-[11px] text-negative">{error.message}</p>}
  </div>
}

export function ToggleField<TValues extends FieldValues>({ form, name, label, description }: {
  form: UseFormReturn<TValues, undefined, TValues>
  name: Path<TValues>
  label: string
  description?: string
}) {
  const id = `field-${String(name)}`
  return <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-background/70 p-3">
    <input id={id} type="checkbox" className="mt-0.5 size-4 accent-primary focus-visible:ring-2 focus-visible:ring-primary" {...form.register(name)}/>
    <span><span className="block text-xs font-medium">{label}</span>{description && <span className="mt-0.5 block text-[10px] leading-relaxed text-muted-foreground">{description}</span>}</span>
  </label>
}

export function ResultMetric({ label, value, hint, emphasis = false, tone }: {
  label: string
  value: string
  hint?: string
  emphasis?: boolean
  tone?: 'positive' | 'negative'
}) {
  return <div className={cn('rounded-xl border border-border/70 bg-background/60 p-3', emphasis && 'border-primary/20 bg-primary/[0.045]')}>
    <p className="text-[10px] font-medium text-muted-foreground">{label}</p>
    <p className={cn('mt-1 break-words text-base font-semibold tracking-tight sm:text-lg', tone === 'positive' && 'text-positive', tone === 'negative' && 'text-negative')}>{value}</p>
    {hint && <p className="mt-0.5 text-[10px] leading-relaxed text-muted-foreground">{hint}</p>}
  </div>
}

export function ResultRows({ rows }: { rows: Array<{ label: string; value: string; hint?: string }> }) {
  return <dl className="divide-y divide-border/70">{rows.map(({ label, value, hint }) => <div key={label} className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0"><dt className="text-xs text-muted-foreground">{label}{hint && <span className="mt-0.5 block text-[10px]">{hint}</span>}</dt><dd className="text-right text-xs font-medium tabular-nums">{value}</dd></div>)}</dl>
}

export function CalculatorLayout({
  title, category, description, formContent, resultContent, formula, explanation, disclaimer, onReset, copyText, valid, errorMessage,
}: {
  title: string
  category: string
  description: string
  formContent: ReactNode
  resultContent: ReactNode
  formula: ReactNode
  explanation: string
  disclaimer: string
  onReset: () => void
  copyText: string
  valid: boolean
  errorMessage?: string | null
}) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  async function copyResults() {
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(copyText)
        } catch {
          const temporaryInput = document.createElement('textarea')
          temporaryInput.value = copyText
          temporaryInput.setAttribute('readonly', '')
          temporaryInput.style.position = 'fixed'
          temporaryInput.style.opacity = '0'
          document.body.append(temporaryInput)
          temporaryInput.select()
          const copied = document.execCommand('copy')
          temporaryInput.remove()
          if (!copied) throw new Error('Clipboard unavailable')
        }
      } else {
        const temporaryInput = document.createElement('textarea')
        temporaryInput.value = copyText
        temporaryInput.setAttribute('readonly', '')
        temporaryInput.style.position = 'fixed'
        temporaryInput.style.opacity = '0'
        document.body.append(temporaryInput)
        temporaryInput.select()
        const copied = document.execCommand('copy')
        temporaryInput.remove()
        if (!copied) throw new Error('Clipboard unavailable')
      }
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
    window.setTimeout(() => setCopyState('idle'), 2200)
  }

  return <div className="mx-auto max-w-6xl pb-10">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">{category} · Estimate</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}<span className="text-primary">.</span></h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p></div>
      <div className="flex gap-2"><Button type="button" variant="outline" size="sm" onClick={onReset}><RotateCcw size={14}/>Reset</Button><Button type="button" size="sm" variant="secondary" disabled={!valid} onClick={copyResults}>{copyState === 'copied' ? <Check size={14}/> : <Clipboard size={14}/>} {copyState === 'copied' ? 'Copied' : 'Copy results'}</Button></div>
    </header>
    {copyState === 'failed' && <p role="status" className="mb-3 text-right text-[11px] text-muted-foreground">Clipboard access is unavailable in this browser context. You can select and copy the results manually.</p>}
    <div className="grid items-start gap-4 lg:grid-cols-[1.05fr_0.95fr]">
      <Card><CardHeader><CardTitle className="text-sm">Your inputs</CardTitle><p className="text-[11px] text-muted-foreground">Results update as you change an assumption.</p></CardHeader><CardContent className="space-y-4">{formContent}<p className="border-t border-border pt-3 text-[10px] text-muted-foreground">Inputs are saved only in this browser on this device. <span className="font-medium text-foreground">Not encrypted or synchronized.</span></p></CardContent></Card>
      <Card aria-live="polite"><CardHeader><CardTitle className="text-sm">Estimated results</CardTitle><p className="text-[11px] text-muted-foreground">Calculated from the values and assumptions entered.</p></CardHeader><CardContent>{valid ? resultContent : <div className="rounded-xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">{errorMessage ?? 'Correct the highlighted inputs to see valid results.'}</div>}</CardContent></Card>
    </div>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Card><CardHeader><CardTitle className="text-sm">How this is calculated</CardTitle></CardHeader><CardContent className="space-y-3 text-xs leading-relaxed text-muted-foreground">{formula}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-sm">What to keep in mind</CardTitle></CardHeader><CardContent className="space-y-3 text-xs leading-relaxed text-muted-foreground"><p>{explanation}</p><p className="rounded-xl border border-warning/20 bg-warning/5 p-3 text-foreground">{disclaimer}</p></CardContent></Card>
    </div>
  </div>
}

export function FormulaLine({ label, formula }: { label: string; formula: string }) {
  return <div><p className="font-medium text-foreground">{label}</p><p className="mt-0.5 font-mono text-[11px]">{formula}</p></div>
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h3 className="border-b border-border pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{children}</h3>
}

