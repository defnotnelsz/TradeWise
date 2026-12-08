import { ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, ChevronDown, CircleHelp, Clock3, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatPHP } from '@/utils/format-currency'

const holdings = [
  { name: 'BPI', full: 'Bank of the Philippine Islands', ticker: 'PSE: BPI', color: '#b34845', units: '120 shares', value: '₱15,840', change: '+2.48%', positive: true, mark: 'B' },
  { name: 'Ayala Land', full: 'Ayala Land, Inc.', ticker: 'PSE: ALI', color: '#758b68', units: '400 shares', value: '₱12,960', change: '−0.84%', positive: false, mark: 'A' },
  { name: 'SM Investments', full: 'SM Investments Corporation', ticker: 'PSE: SM', color: '#62809b', units: '8 shares', value: '₱7,680', change: '+1.12%', positive: true, mark: 'S' },
]

const performanceData = [
  { month: 'Jan', value: 92 }, { month: 'Feb', value: 97 }, { month: 'Mar', value: 101 },
  { month: 'Apr', value: 104 }, { month: 'May', value: 112 }, { month: 'Jun', value: 120 },
]

function PortfolioChart() {
  return (
    <div role="img" aria-label="Illustrative portfolio value trend from January through June, increasing from index 92 to 120" className="mt-4 h-[190px] w-full sm:h-[210px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={performanceData} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <defs><linearGradient id="portfolioFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--chart)" stopOpacity={0.2}/><stop offset="100%" stopColor="var(--chart)" stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 5"/>
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }} dy={8}/>
          <YAxis hide domain={[85, 125]}/>
          <Tooltip cursor={{ stroke: 'var(--border)', strokeDasharray: '4 4' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--foreground)', fontSize: 11 }} labelStyle={{ color: 'var(--muted-foreground)' }} formatter={(value) => [formatPHP(Number(value) * 400), 'Illustrative value']}/>
          <Area type="monotone" dataKey="value" stroke="var(--chart)" strokeWidth={2.5} fill="url(#portfolioFill)" activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--card)' }}/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function AllocationRing() {
  return (
    <div className="relative grid size-[132px] shrink-0 place-items-center rounded-full" style={{ background: 'conic-gradient(#85c9ac 0 38%, #75a5a0 38% 66%, #d5b77d 66% 84%, #798591 84% 100%)' }}>
      <div className="grid size-[98px] place-content-center rounded-full bg-card text-center"><span className="text-[10px] text-muted-foreground">Holdings</span><span className="mt-0.5 text-sm font-semibold">4 assets</span></div>
    </div>
  )
}

function DemoNotice() {
  return <div className="mb-5 flex items-center gap-2 rounded-xl border border-primary/15 bg-primary/[0.045] px-3.5 py-2.5 text-[11px] text-muted-foreground"><Sparkles size={14} className="shrink-0 text-primary" /><span><strong className="font-semibold text-foreground">Illustrative demo data.</strong> All balances, holdings, and performance figures are fictional and for education only.</span></div>
}

function Overview() {
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-1 text-xs text-muted-foreground lg:hidden">Monday, June 16, 2025 · Good morning, Jamie</p><h1 className="text-[25px] font-semibold tracking-tight sm:text-[28px]">Your overview<span className="text-primary">.</span></h1><p className="mt-1 text-sm text-muted-foreground">A little progress, every day.</p></div>
        <Button asChild variant="outline" className="h-9 rounded-xl px-3.5 text-xs"><Link to="/portfolio">Explore portfolio</Link></Button>
      </div>
      <DemoNotice />

      <section aria-label="Portfolio summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="min-h-[138px]"><CardHeader className="flex-row items-center justify-between"><CardTitle className="text-xs font-medium text-muted-foreground">Total portfolio</CardTitle><span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary"><WalletIcon /></span></CardHeader><CardContent><div className="text-[23px] font-semibold tracking-tight">₱48,250<span className="ml-1 text-sm text-muted-foreground">.00</span></div><div className="mt-2 flex items-center gap-1 text-[11px] text-primary"><ArrowUpRight size={13} />₱1,340 <span className="text-muted-foreground">this month</span></div></CardContent></Card>
        <Card className="min-h-[138px]"><CardHeader className="flex-row items-center justify-between"><CardTitle className="text-xs font-medium text-muted-foreground">Total invested</CardTitle><span className="grid size-8 place-items-center rounded-lg bg-secondary text-secondary-foreground"><WalletIcon /></span></CardHeader><CardContent><div className="text-[23px] font-semibold tracking-tight">₱44,500<span className="ml-1 text-sm text-muted-foreground">.00</span></div><p className="mt-2 text-[11px] text-muted-foreground">Across 4 demo assets</p></CardContent></Card>
        <Card className="min-h-[138px]"><CardHeader className="flex-row items-center justify-between"><CardTitle className="text-xs font-medium text-muted-foreground">Unrealized P&amp;L</CardTitle><span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary"><TrendingUp size={16}/></span></CardHeader><CardContent><div className="text-[23px] font-semibold tracking-tight">+₱3,100<span className="ml-1 text-sm text-muted-foreground">.00</span></div><div className="mt-2 flex items-center gap-1 text-[11px] text-primary"><ArrowUpRight size={13}/>+6.97% <span className="text-muted-foreground">estimated</span></div></CardContent></Card>
        <Card className="min-h-[138px]"><CardHeader className="flex-row items-center justify-between"><CardTitle className="text-xs font-medium text-muted-foreground">Realized P&amp;L</CardTitle><span className="grid size-8 place-items-center rounded-lg bg-secondary text-secondary-foreground"><TrendingUp size={16}/></span></CardHeader><CardContent><div className="text-[23px] font-semibold tracking-tight">+₱650<span className="ml-1 text-sm text-muted-foreground">.00</span></div><p className="mt-2 text-[11px] text-muted-foreground">From sample closed trades</p></CardContent></Card>
        <Card className="min-h-[138px]"><CardHeader className="flex-row items-center justify-between"><CardTitle className="text-xs font-medium text-muted-foreground">Risk budget used</CardTitle><span className="grid size-8 place-items-center rounded-lg bg-[#dbbb7b]/15 text-[#caa65f]"><ShieldCheck size={16} /></span></CardHeader><CardContent><div className="text-[23px] font-semibold tracking-tight">1.2<span className="text-sm font-medium text-muted-foreground"> / 2.0%</span></div><Progress value={60} className="mt-2.5 h-1.5 [&>div]:bg-[#d5b77d]"/><p className="mt-2 text-[10px] text-muted-foreground">Of your planned portfolio risk</p></CardContent></Card>
        <Card className="min-h-[138px]"><CardHeader className="flex-row items-center justify-between"><CardTitle className="text-xs font-medium text-muted-foreground">Emergency fund</CardTitle><span className="grid size-8 place-items-center rounded-lg bg-[#d5b77d]/15 text-[#caa65f]"><ShieldCheck size={16}/></span></CardHeader><CardContent><div className="flex items-baseline justify-between"><span className="text-[20px] font-semibold tracking-tight">₱42,000</span><span className="text-[10px] text-muted-foreground">of ₱90,000</span></div><Progress value={47} className="mt-2.5 h-1.5 [&>div]:bg-[#d5b77d]"/><p className="mt-2 text-[10px] text-muted-foreground">47% of sample savings target</p></CardContent></Card>
        <Card className="min-h-[138px]"><CardHeader className="flex-row items-center justify-between"><CardTitle className="text-xs font-medium text-muted-foreground">Learning streak</CardTitle><span className="grid size-8 place-items-center rounded-lg bg-[#d5b77d]/15 text-[#caa65f]"><Sparkles size={16} /></span></CardHeader><CardContent><div className="text-[23px] font-semibold tracking-tight">5 <span className="text-sm font-medium text-muted-foreground">days</span></div><div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">Keep it going — <span className="text-foreground">you’re on a roll.</span></div></CardContent></Card>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <Card className="min-w-0">
          <CardHeader className="flex-row items-start justify-between"><div><CardTitle>Portfolio performance</CardTitle><p className="mt-1 text-[11px] text-muted-foreground">Illustrative value over time</p></div><Button variant="outline" size="sm" className="h-8 gap-1.5 px-2.5 text-[11px]">6 months<ChevronDown size={13}/></Button></CardHeader>
          <CardContent><div className="mb-1 flex items-baseline gap-2"><span className="text-xl font-semibold">₱48,250</span><Badge className="border-primary/20 bg-primary/10 text-[10px] text-primary">+8.4%</Badge></div><PortfolioChart /></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-start justify-between"><div><CardTitle>Asset allocation</CardTitle><p className="mt-1 text-[11px] text-muted-foreground">A balanced view of your demo portfolio</p></div><span className="rounded-full border border-border px-2 py-1 text-[9px] font-medium uppercase tracking-wide text-muted-foreground">Demo</span></CardHeader>
          <CardContent><div className="flex items-center justify-center gap-5 py-3 sm:gap-7 xl:gap-4 2xl:gap-7"><AllocationRing/><div className="space-y-3 text-xs">{[{name:'Equities',percent:'38%',color:'bg-[#85c9ac]'},{name:'Index funds',percent:'28%',color:'bg-[#75a5a0]'},{name:'Cash',percent:'18%',color:'bg-[#d5b77d]'},{name:'Other',percent:'16%',color:'bg-[#798591]'}].map((item)=><div className="flex min-w-[112px] items-center gap-2" key={item.name}><span className={`size-2 rounded-full ${item.color}`}/><span className="flex-1 text-muted-foreground">{item.name}</span><span className="font-medium">{item.percent}</span></div>)}</div></div></CardContent>
        </Card>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <Card className="min-w-0">
          <CardHeader className="flex-row items-center justify-between"><div><CardTitle>Your holdings</CardTitle><p className="mt-1 text-[11px] text-muted-foreground">A snapshot of your sample investments</p></div><Link to="/portfolio" className="flex items-center gap-1 text-[11px] font-medium text-primary hover:text-primary/80">View all <ArrowRight size={13}/></Link></CardHeader>
          <CardContent className="px-3 pt-0 sm:px-5"><div className="hidden grid-cols-[1.5fr_0.8fr_0.8fr_0.7fr] border-b border-border px-2 pb-2 text-[10px] font-medium text-muted-foreground sm:grid"><span>Asset</span><span>Units</span><span>Value</span><span className="text-right">Today</span></div>{holdings.map((item)=><div key={item.ticker} className="grid grid-cols-[1.4fr_auto] items-center gap-2 border-b border-border/70 px-2 py-3 last:border-0 sm:grid-cols-[1.5fr_0.8fr_0.8fr_0.7fr]"><div className="flex min-w-0 items-center gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-lg text-[11px] font-bold text-white" style={{background:item.color}}>{item.mark}</span><span className="min-w-0"><span className="block truncate text-xs font-semibold">{item.name}</span><span className="block truncate text-[10px] text-muted-foreground">{item.ticker}</span></span></div><span className="hidden text-[11px] text-muted-foreground sm:block">{item.units}</span><span className="text-right text-xs font-medium sm:text-left">{item.value}</span><span className={`col-start-2 row-start-2 flex items-center justify-end gap-0.5 text-[10px] sm:col-auto sm:row-auto ${item.positive?'text-primary':'text-[#d7877e]'}`}>{item.positive?<ArrowUpRight size={12}/>:<ArrowDownRight size={12}/>} {item.change}</span></div>)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-start justify-between"><div><CardTitle>Risk check-in</CardTitle><p className="mt-1 text-[11px] text-muted-foreground">A quick pause before your next trade</p></div><span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary"><ShieldCheck size={16}/></span></CardHeader>
          <CardContent><div className="rounded-xl border border-primary/15 bg-primary/[0.045] p-3.5"><div className="flex items-center gap-2 text-xs font-semibold"><span className="size-1.5 rounded-full bg-primary"/>Your plan looks steady</div><p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">You’ve set a max loss of <span className="font-medium text-foreground">₱500</span> for this week. Pause and review if you reach it.</p></div><div className="mt-4 flex items-start gap-2.5"><Clock3 size={15} className="mt-0.5 shrink-0 text-muted-foreground"/><div><p className="text-xs font-medium">Last check-in</p><p className="mt-0.5 text-[10px] text-muted-foreground">Today at 9:15 AM · demo record</p></div></div><Link to="/calculators/trading-risk" className="mt-4 flex w-full items-center justify-between rounded-xl border border-border px-3 py-2.5 text-left text-xs font-medium hover:bg-muted">Review my risk plan<ArrowRight size={14} className="text-muted-foreground"/></Link></CardContent>
        </Card>
      </section>

      <section className="mt-4 grid gap-4 pb-4 xl:grid-cols-2">
        <Card><CardHeader className="flex-row items-center justify-between"><div><CardTitle>Recent journal entries</CardTitle><p className="mt-1 text-[11px] text-muted-foreground">Sample records for demonstration</p></div><Link to="/journal" className="flex items-center gap-1 text-[11px] font-medium text-primary">Open journal <ArrowRight size={13}/></Link></CardHeader><CardContent className="space-y-3"><div className="flex items-center justify-between rounded-xl bg-muted/60 px-3 py-2.5"><div><p className="text-xs font-semibold">PSE: BPI <span className="ml-1 font-normal text-muted-foreground">Position review</span></p><p className="mt-0.5 text-[10px] text-muted-foreground">Closed · Example entry</p></div><span className="text-xs font-semibold text-primary">+₱180</span></div><div className="flex items-center justify-between rounded-xl bg-muted/60 px-3 py-2.5"><div><p className="text-xs font-semibold">PSE: ALI <span className="ml-1 font-normal text-muted-foreground">Long-term note</span></p><p className="mt-0.5 text-[10px] text-muted-foreground">Open · Example entry</p></div><span className="text-xs font-medium text-muted-foreground">In progress</span></div></CardContent></Card>
        <Card><CardHeader><CardTitle>Quick access</CardTitle><p className="mt-1 text-[11px] text-muted-foreground">Educational estimates from your assumptions</p></CardHeader><CardContent className="grid grid-cols-2 gap-2"><Link to="/trade-planner" className="col-span-2 flex items-center justify-between rounded-xl border border-primary/30 bg-primary/5 px-3 py-3 text-xs font-semibold text-primary">Plan a hypothetical trade<ArrowRight size={13}/></Link>{[['Trading fees','/calculators/trading-fees'],['Position sizing','/calculators/trading-risk'],['Profit & loss','/calculators/profit-loss'],['Emergency fund','/calculators/emergency-fund']].map(([label,to])=><Link key={to} to={to} className="flex items-center justify-between rounded-xl border border-border px-3 py-3 text-xs font-medium transition hover:border-primary/40 hover:bg-muted">{label}<ArrowRight size={13} className="text-muted-foreground"/></Link>)}</CardContent></Card>
      </section>

      <section className="mt-4 grid gap-4 pb-8 xl:grid-cols-[1.55fr_1fr]">
        <Card className="overflow-hidden border-primary/15 bg-gradient-to-br from-card to-primary/[0.045]"><CardContent className="flex items-center gap-4 p-5"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><BookOpen size={18}/></div><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="text-xs font-semibold">A 5-minute money lesson</p><Badge className="border-primary/15 bg-primary/10 px-2 py-0.5 text-[9px] text-primary">For you</Badge></div><p className="mt-1 text-[11px] text-muted-foreground">Learn how position sizing can help protect your capital.</p><div className="mt-2 flex items-center gap-2"><Progress value={27} className="h-1.5 flex-1"/><span className="whitespace-nowrap text-[9px] text-muted-foreground">4 of 15 lessons · demo</span></div></div><Link aria-label="Open learning center" to="/learn" className="rounded-full p-2 text-primary hover:bg-primary/10"><ArrowRight size={17}/></Link></CardContent></Card>
        <div className="flex items-center justify-center gap-2 px-3 text-center text-[10px] text-muted-foreground"><CircleHelp size={13}/><span>Made for learning. Not financial advice or a recommendation to trade.</span></div>
      </section>
    </>
  )
}

function WalletIcon() { return <span className="text-sm font-semibold">₱</span> }
export function Dashboard() { return <Overview /> }
