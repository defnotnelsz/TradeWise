import { TrendingUp } from 'lucide-react'

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-glow">
        <TrendingUp size={20} strokeWidth={2.5} />
      </div>
      {!compact && <div className="leading-tight"><div className="font-semibold tracking-tight">TradeWise <span className="text-primary">PH</span></div><div className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Learn · Calculate · Protect · Grow</div></div>}
    </div>
  )
}
