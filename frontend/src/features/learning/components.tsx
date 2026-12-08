
import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { phases } from './content/curriculum'
import { sources, type SourceId } from './content/references'
import { loadLearning, progress, type LearningData } from './storage'

export const field = 'w-full min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground'
export const softLink = 'font-medium text-primary underline underline-offset-4'
export const tileGrid = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <Card className="min-w-0"><CardHeader><CardTitle>{title}</CardTitle></CardHeader><CardContent className="space-y-3">{children}</CardContent></Card>
}
export function LinkButton({ to, children, primary = false }: { to: string; children: ReactNode; primary?: boolean }) {
  return <Button asChild variant={primary ? 'default' : 'outline'} className="h-auto min-h-10 whitespace-normal text-left"><Link to={to}>{children}</Link></Button>
}
export function TextField({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-1 text-sm font-medium"><span>{label}</span>{children}</label>
}
export function External({ href, children }: { href: string; children: ReactNode }) {
  return <a className={softLink} href={href} target="_blank" rel="noreferrer">{children}</a>
}
export function SourceLink({ id }: { id: SourceId }) {
  const source = sources[id]
  return <External href={source.url}>{source.title} ({source.publisher})</External>
}
const nav = [
  ['Overview', '/learn'], ['Roadmap', '/learn/roadmap'], ['Modules', '/learn/modules'],
  ['Glossary', '/learn/glossary'], ['Resources', '/learn/resources'], ['Progress', '/learn/progress'],
  ['Bookmarks', '/learn/bookmarks'], ['PSE guide', '/learn/philippine-market'],
  ['Readiness', '/learn/readiness'], ['Rulebook', '/learn/rulebook'], ['Brokers', '/brokers'],
]
export function LearningNav() {
  return <nav className="flex flex-wrap gap-2" aria-label="Learning Center">{nav.map(([label, to]) =>
    <NavLink key={to} to={to} end={to === '/learn'} className={({ isActive }) =>
      'rounded-lg border px-3 py-2 text-xs font-medium ' + (isActive ? 'border-primary bg-primary/10 text-primary' : 'border-border text-foreground hover:bg-muted')}>{label}</NavLink>)}</nav>
}
export function ProgressSummary({ data }: { data: LearningData }) {
  const stats = progress(data)
  return <div className="space-y-2">
    <p className="text-sm">{stats.count} of {stats.total} activities complete · {stats.percent.toFixed(1)}%</p>
    <Progress value={stats.percent} aria-label="Curriculum progress" />
  </div>
}
export function DashboardLearning() {
  const { data } = loadLearning()
  const { next, count } = progress(data)
  const latest = data.attempts.at(-1)
  return <Panel title={count ? 'Continue learning' : 'Start learning'}>
    <ProgressSummary data={data} />
    <p className="text-sm text-muted-foreground">{next ? phases[next.phase][0] + ' · ' + phases[next.phase][1] : 'Curriculum complete. Revisit any module.'}</p>
    {latest && <p className="text-xs">Recent quiz: {latest.score.toFixed(1)}%</p>}
    <div className="flex flex-wrap gap-2">
      {next && <LinkButton primary to={'/learn/lesson/' + next.slug}>{next.title}</LinkButton>}
      <LinkButton to="/learn">Learning Center</LinkButton><LinkButton to="/brokers">Broker Directory</LinkButton>
    </div>
  </Panel>
}
