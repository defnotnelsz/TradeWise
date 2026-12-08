import { ArrowRight, CircleHelp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function PreviewPage({ title, description }: { title: string; description?: string }) {
  return <div className="mx-auto max-w-4xl py-8 sm:py-12">
    <div className="mb-7"><p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">TradeWise PH · Frontend preview</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}<span className="text-primary">.</span></h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description ?? 'This destination is part of the TradeWise PH application map. Its interactive features are planned for a later milestone.'}</p></div>
    <div className="rounded-2xl border border-dashed border-border bg-card/60 p-6 sm:p-8"><div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><CircleHelp size={17}/></span><div><h2 className="text-sm font-semibold">Preview destination</h2><p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">This page is intentionally a labeled placeholder for a later milestone. No connected accounts, live market information, or personal financial records are used here.</p></div></div><Button asChild variant="outline" size="sm" className="mt-5"><Link to="/">Return to dashboard <ArrowRight size={14}/></Link></Button></div>
  </div>
}
