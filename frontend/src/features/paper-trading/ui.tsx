import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
export function Panel({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <Card className="min-w-0"><CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
    <CardTitle>{title}</CardTitle>{action}
  </CardHeader><CardContent className="space-y-3">{children}</CardContent></Card>
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0 space-y-1 text-sm font-medium"><span>{label}</span>{children}</label>
}
export function PaperLink({ to, children, primary = false }: { to: string; children: ReactNode; primary?: boolean }) {
  return <Button asChild variant={primary ? 'default' : 'outline'} className="h-auto min-h-10 max-w-full whitespace-normal text-left">
    <Link to={to}>{children}</Link>
  </Button>
}
export function Stats({ values }: { values: [string, ReactNode][] }) {
  return <dl className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{values.map(([label, value]) =>
    <div key={label} className="min-w-0 rounded-lg border border-border px-3 py-2"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 break-words font-semibold tabular-nums">{value}</dd></div>
  )}</dl>
}
export function DataTable({ caption, headers, rows }: { caption: string; headers: string[]; rows: { key: string; cells: ReactNode[] }[] }) {
  return <div className="max-w-full overflow-x-auto" tabIndex={0} aria-label={caption}>
    <table className="w-full text-left text-sm"><caption className="sr-only">{caption}</caption>
      <thead><tr>{headers.map(header => <th className="px-3 py-2 font-medium text-muted-foreground" key={header} scope="col">{header}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr className="border-t border-border" key={row.key}>{row.cells.map((cell, i) => <td key={headers[i]} className="px-3 py-2 align-top tabular-nums">{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>
}
