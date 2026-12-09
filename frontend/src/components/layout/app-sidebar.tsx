import { BookOpen, Calculator, CircleHelp, FlaskConical, LayoutDashboard, PanelLeftClose, PanelLeftOpen, PieChart, Settings2, ShieldCheck, Wallet, ClipboardList } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { Brand } from '@/components/brand'
import { Button } from '@/components/ui/button'

const groups = [
  { title: 'Workspace', items: [
    { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
    { label: 'Trade Planner', to: '/trade-planner', icon: ClipboardList },
    { label: 'Calculators', to: '/calculators', icon: Calculator },
    { label: 'My portfolio', to: '/portfolio', icon: Wallet },
    { label: 'Watchlist', to: '/watchlist', icon: PieChart },
    { label: 'Trading journal', to: '/journal', icon: ShieldCheck },
  ] },
  { title: 'Learn & explore', items: [
    { label: 'Paper Trading', to: '/paper-trading', icon: FlaskConical },
    { label: 'Learning center', to: '/learn', icon: BookOpen },
    { label: 'Broker directory', to: '/brokers', icon: CircleHelp },
  ] },
]

export function AppSidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-sidebar py-6 transition-[width,padding] duration-200 lg:flex ${collapsed ? 'w-[72px] px-3' : 'w-[252px] px-5'}`}>
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}><Brand compact={collapsed}/>{!collapsed && <span className="sr-only">TradeWise PH navigation</span>}<Button variant="ghost" size="icon" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggle} className="size-8 shrink-0 text-muted-foreground">{collapsed ? <PanelLeftOpen size={16}/> : <PanelLeftClose size={16}/>}</Button></div>
      <div className="mt-11 space-y-7">{groups.map((group) => <div key={group.title}>{!collapsed && <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{group.title}</p>}<nav aria-label={group.title} className="space-y-1">{group.items.map(({ label, to, icon: Icon, end }) => <NavLink key={to} to={to} end={end} title={collapsed ? label : undefined} aria-label={label} className={({ isActive }) => `flex items-center rounded-xl py-2.5 text-[13px] font-medium transition ${collapsed ? 'justify-center px-0' : 'gap-3 px-3'} ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}><Icon size={17} strokeWidth={1.8}/>{!collapsed && label}</NavLink>)}</nav></div>)}</div>
      <div className="mt-auto space-y-1"><NavLink to="/settings" title={collapsed ? 'Settings' : undefined} aria-label="Settings" className={({ isActive }) => `flex items-center rounded-xl py-2.5 text-[13px] font-medium ${collapsed ? 'justify-center px-0' : 'gap-3 px-3'} ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}><Settings2 size={17}/>{!collapsed && 'Settings'}</NavLink>{collapsed ? <div aria-label="Demo account Jamie Mendoza" className="mx-auto mt-4 grid size-9 place-items-center rounded-full bg-[#d4bca4] text-xs font-semibold text-[#47362b]">JM</div> : <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border bg-card p-3"><div className="grid size-9 place-items-center rounded-full bg-[#d4bca4] text-xs font-semibold text-[#47362b]">JM</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">Jamie Mendoza</p><p className="text-[11px] text-muted-foreground">Demo account</p></div></div>}</div>
    </aside>
  )
}
