import { useState } from 'react'
import { BookOpen, Calculator, ChevronUp, CircleHelp, FlaskConical, LayoutDashboard, MoreHorizontal, PieChart, Settings2, ShieldCheck, Wallet, ClipboardList } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const primaryItems = [
  { label: 'Home', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Calculators', to: '/calculators', icon: Calculator },
  { label: 'Portfolio', to: '/portfolio', icon: Wallet },
  { label: 'Trade Planner', to: '/trade-planner', icon: ClipboardList },
]
const moreItems = [
  { label: 'Paper Trading', to: '/paper-trading', icon: FlaskConical },
  { label: 'Trading journal', to: '/journal', icon: ShieldCheck },
  { label: 'Watchlist', to: '/watchlist', icon: PieChart },
  { label: 'Learning center', to: '/learn', icon: BookOpen },
  { label: 'Broker directory', to: '/brokers', icon: CircleHelp },
  { label: 'Settings', to: '/settings', icon: Settings2 },
]

export function MobileNav() {
  const [moreOpen, setMoreOpen] = useState(false)
  return <>
    {moreOpen && <><button aria-label="Close more menu" className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMoreOpen(false)}/><nav aria-label="More navigation" className="fixed bottom-[76px] right-3 z-40 w-56 rounded-2xl border border-border bg-card p-2 shadow-xl lg:hidden">{moreItems.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setMoreOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-medium ${isActive ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-muted'}`}><Icon size={16}/>{label}</NavLink>)}</nav></>}
    <nav aria-label="Mobile primary navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-sidebar/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-lg lg:hidden">
      {primaryItems.map(({ label, to, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMoreOpen(false)} className={({ isActive }) => `flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-medium ${isActive ? 'text-primary' : 'text-muted-foreground'}`}><Icon size={19} strokeWidth={1.8}/><span>{label}</span></NavLink>)}
      <button aria-expanded={moreOpen} onClick={() => setMoreOpen((value) => !value)} className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-medium ${moreOpen ? 'text-primary' : 'text-muted-foreground'}`}>{moreOpen ? <ChevronUp size={19}/> : <MoreHorizontal size={19}/>}<span>More</span></button>
    </nav>
  </>
}
