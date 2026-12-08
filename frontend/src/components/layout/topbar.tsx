import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Topbar({ theme, onToggleTheme }: { theme: 'dark' | 'light'; onToggleTheme: () => void }) {
  return (
    <header className="flex h-[72px] items-center justify-between border-b border-border px-5 sm:px-8 lg:px-10">
      <div className="lg:hidden"><div className="font-semibold tracking-tight">TradeWise <span className="text-primary">PH</span></div></div>
      <div className="hidden text-sm text-muted-foreground lg:block"><span className="text-foreground">Good morning, Jamie</span><span className="mx-2 text-border">/</span>Learning at your own pace</div>
      <div className="ml-auto flex items-center gap-2">
        <span className="hidden items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-primary sm:flex"><span className="size-1.5 rounded-full bg-primary" />Demo mode</span>
        <Button variant="ghost" size="icon" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={onToggleTheme} className="size-9 text-muted-foreground">{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</Button>
        <div aria-label="Demo profile: Jamie Mendoza" className="ml-1 grid size-8 place-items-center rounded-full bg-[#d4bca4] text-[10px] font-semibold text-[#47362b] sm:ml-2">JM</div>
      </div>
    </header>
  )
}
