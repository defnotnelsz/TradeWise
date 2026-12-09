import { lazy, Suspense, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { MobileNav } from '@/components/layout/mobile-nav'
import { Topbar } from '@/components/layout/topbar'
import { PreviewPage } from '@/pages/preview-page'
import { useTheme } from '@/hooks/use-theme'

const Dashboard = lazy(() => import('@/pages/dashboard').then((module) => ({ default: module.Dashboard })))
const CalculatorDirectoryPage = lazy(() => import('@/features/calculators/pages/calculator-directory-page').then((module) => ({ default: module.CalculatorDirectoryPage })))
const TradingFeesPage = lazy(() => import('@/features/calculators/pages/trading-fees-page').then((module) => ({ default: module.TradingFeesPage })))
const TradingRiskPage = lazy(() => import('@/features/calculators/pages/trading-risk-page').then((module) => ({ default: module.TradingRiskPage })))
const ProfitLossPage = lazy(() => import('@/features/calculators/pages/profit-loss-page').then((module) => ({ default: module.ProfitLossPage })))
const RiskRewardPage = lazy(() => import('@/features/calculators/pages/risk-reward-page').then((module) => ({ default: module.RiskRewardPage })))
const EmergencyFundPage = lazy(() => import('@/features/calculators/pages/emergency-fund-page').then((module) => ({ default: module.EmergencyFundPage })))
const CompoundInterestPage = lazy(() => import('@/features/calculators/pages/compound-interest-page').then((module) => ({ default: module.CompoundInterestPage })))
const TradePlannerPage = lazy(() => import('@/features/trade-planner/page').then((module) => ({ default: module.TradePlannerPage })))
const RecordsPage = lazy(() => import('@/features/records/pages').then((module) => ({ default: module.RecordsPage })))
const LearningPage = lazy(() => import('@/features/learning/page').then(module => ({ default: module.LearningPage })))
const PaperTradingPage = lazy(() => import('@/features/paper-trading/page').then(module => ({ default: module.PaperTradingPage })))

function ExerciseRoute({ Page }: { Page: React.ComponentType }) {
  const { search } = useLocation()
  return <Page key={search} />
}

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground">
        <AppSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((value) => !value)} />
        <div className={`min-h-screen transition-[padding] duration-200 ${sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[252px]'}`}>
          <Topbar theme={theme} onToggleTheme={toggleTheme} />
          <main className="mx-auto w-full max-w-[1480px] px-5 py-6 sm:px-8 lg:px-10 lg:py-8">
            <Suspense fallback={<div role="status" className="py-16 text-center text-sm text-muted-foreground">Loading dashboard…</div>}>
              <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/calculators" element={<CalculatorDirectoryPage />} />
              <Route path="/calculators/trading-fees" element={<ExerciseRoute Page={TradingFeesPage} />} />
              <Route path="/calculators/trading-risk" element={<ExerciseRoute Page={TradingRiskPage} />} />
              <Route path="/calculators/profit-loss" element={<ProfitLossPage />} />
              <Route path="/calculators/risk-reward" element={<RiskRewardPage />} />
              <Route path="/calculators/emergency-fund" element={<ExerciseRoute Page={EmergencyFundPage} />} />
              <Route path="/calculators/compound-interest" element={<CompoundInterestPage />} />
              <Route path="/trade-planner/*" element={<ExerciseRoute Page={TradePlannerPage} />} />
              <Route path="/paper-trading/*" element={<PaperTradingPage />} />
              <Route path="/portfolio/*" element={<RecordsPage />} />
              <Route path="/journal/*" element={<ExerciseRoute Page={RecordsPage} />} />
              <Route path="/watchlist/*" element={<ExerciseRoute Page={RecordsPage} />} />
              <Route path="/analytics" element={<RecordsPage />} />
              <Route path="/learn/*" element={<LearningPage key="learn" />} />
              <Route path="/brokers/*" element={<LearningPage key="brokers" broker />} />
              <Route path="/settings" element={<PreviewPage title="Application settings" />} />
              <Route path="*" element={<PreviewPage title="Page not found" description="That address isn’t part of this TradeWise PH demo." />} />
              </Routes>
            </Suspense>
          </main>
        </div>
        <MobileNav />
      </div>
    </BrowserRouter>
  )
}
