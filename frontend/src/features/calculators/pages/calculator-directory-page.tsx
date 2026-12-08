import { ArrowRight, ChartLine, PiggyBank, Receipt, Scale, ShieldCheck, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card'

const categories = [
  { title: 'Trading tools', items: [
    { title: 'Trading fee calculator', path: '/calculators/trading-fees', description: 'Estimate buying and selling charges, net proceeds, and a mathematical break-even price.', icon: Receipt },
    { title: 'Trading risk calculator', path: '/calculators/trading-risk', description: 'Explore a long position size against a planned risk budget and stop level.', icon: ShieldCheck },
    { title: 'Profit and loss calculator', path: '/calculators/profit-loss', description: 'Compare gross and after-fee results for a hypothetical position.', icon: TrendingUp },
    { title: 'Risk-to-reward calculator', path: '/calculators/risk-reward', description: 'Compare a possible reward with a planned loss per share.', icon: Scale },
  ] },
  { title: 'Personal finance', items: [
    { title: 'Emergency fund calculator', path: '/calculators/emergency-fund', description: 'Estimate a savings target and time to reach it from monthly essentials.', icon: PiggyBank },
  ] },
  { title: 'Investment planning', items: [
    { title: 'Compound interest calculator', path: '/calculators/compound-interest', description: 'View a hypothetical projection with a chosen rate and monthly contributions.', icon: ChartLine },
  ] },
]

export function CalculatorDirectoryPage() {
  return <div className="mx-auto max-w-6xl pb-10">
    <header className="mb-7"><p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">TradeWise PH · Learning tools</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Financial calculators<span className="text-primary">.</span></h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Explore estimates using your own assumptions. Each tool explains the calculation and its limitations.</p></header>
    <div className="space-y-7">{categories.map((category) => <section key={category.title}><h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{category.title}</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{category.items.map(({ title, path, description, icon: Icon }) => <Link to={path} key={path} className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"><Card className="h-full p-4 transition-colors group-hover:border-primary/40 group-hover:bg-muted/30"><div className="flex items-start justify-between gap-3"><span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Icon size={19}/></span><ArrowRight size={16} className="mt-1 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"/></div><h3 className="mt-4 text-sm font-semibold">{title}</h3><p className="mt-1.5 min-h-10 text-xs leading-relaxed text-muted-foreground">{description}</p><span className="mt-4 inline-flex items-center gap-1 text-[11px] font-medium text-primary">Open calculator <ArrowRight size={12}/></span></Card></Link>)}</div></section>)}</div>
    <p className="mt-7 rounded-xl border border-warning/20 bg-warning/5 p-3 text-[11px] leading-relaxed text-muted-foreground">Calculator outputs are estimates from your inputs, not financial advice, guarantees, current market quotes, or broker fee quotes.</p>
  </div>
}
