const phpFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatPHP(amount: number): string {
  if (!Number.isFinite(amount)) throw new RangeError('Currency amounts must be finite numbers.')
  return phpFormatter.format(amount)
}

export function formatNumber(value: number, maximumFractionDigits = 2): string {
  if (!Number.isFinite(value)) throw new RangeError('Formatted values must be finite numbers.')
  return new Intl.NumberFormat('en-PH', { maximumFractionDigits }).format(value)
}

export function formatPercent(value: number, maximumFractionDigits = 2): string {
  return `${formatNumber(value, maximumFractionDigits)}%`
}
