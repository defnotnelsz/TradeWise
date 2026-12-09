
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { featuredExercises, lessonBySlug, lessons, phases, toolRoutes } from './content/curriculum'
import { glossary } from './content/glossary'
import { field, LinkButton, Panel, ProgressSummary, softLink, TextField, tileGrid } from './components'
import { attemptSummary } from './quiz'
import { downloadText, emptyLearning, learningKey, progress, type LearningData, type LearningSession } from './storage'

export function ContinueLearning({ data }: { data: LearningData }) {
  const { next } = progress(data)
  return <LinkButton primary to={next ? '/learn/lesson/' + next.slug : '/learn/modules'}>{data.profile.paused ? 'Review next activity' : next ? (data.completed.length || data.profile.startDate ? 'Continue Learning' : 'Start Learning') : 'Review the modules'}</LinkButton>
}
export function LearningHome({ session }: { session: LearningSession }) {
  const { data } = session
  const { next, pending, count } = progress(data)
  const singleLatest = [...new Map(data.attempts.map(attempt => [attempt.quizId, attempt])).values()]
  const average = singleLatest.length ? singleLatest.reduce((sum, a) => sum + a.score, 0) / singleLatest.length : null
  return <section className="space-y-4">
    <header className="rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-7">
      <p className="text-sm text-muted-foreground">TradeWise Learning Center</p>
      <h1 className="mt-1 max-w-2xl text-3xl font-semibold">Learn to plan and review a trade</h1>
      <p className="mt-2 max-w-2xl text-sm">Start with household finances, then study Philippine stocks and practice with hypothetical examples. Work through the 90 activities at your own pace.</p>
      <div className="mt-4 flex flex-wrap gap-2"><ContinueLearning data={data} /><LinkButton to="/learn/roadmap">View roadmap</LinkButton><LinkButton to="/paper-trading?practice=1">Paper Trading practice</LinkButton></div>
    </header>
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={next ? phases[next.phase][0] : 'Curriculum complete'}>
        <ProgressSummary data={data} />
        {next && <><p className="text-sm text-muted-foreground">Next activity by curriculum order</p><Link className={softLink} to={'/learn/lesson/' + next.slug}>Day {next.day} · {next.title}</Link></>}
      </Panel>
      <Panel title="Your learning activity">
        <p>{count} complete · {pending.length} remaining</p>
        <p>{singleLatest.length} quizzes completed · {average === null ? 'No scores yet' : average.toFixed(1) + '% average of latest scores'}</p>
        <p><Link className={softLink} to="/learn/bookmarks">{lessons.filter(lesson => data.bookmarks.includes(lesson.id)).length} bookmarked lessons</Link></p>
      </Panel>
    </div>
    <Panel title="Practical exercises">
      <div className="grid gap-2 sm:grid-cols-2">{featuredExercises.map(exercise => <LinkButton key={exercise.day} to={'/learn/lesson/day-' + exercise.day}>{exercise.title}</LinkButton>)}</div>
    </Panel>
    <div className={tileGrid}>
      <Panel title="Philippine market"><p>Find exchange references and learn what market rules to confirm.</p><LinkButton to="/learn/philippine-market">Read the guide</LinkButton></Panel>
      <Panel title="Broker research"><p>Look up PSE participant records and compare official information.</p><LinkButton to="/brokers">Open Broker Directory</LinkButton></Panel>
      <Panel title="Financial readiness"><p>Reflect on essentials, financial risk, and what to learn next.</p><LinkButton to="/learn/readiness">Open self-assessment</LinkButton></Panel>
      <Panel title="Official resources"><p>Browse Philippine sources and references for general investing concepts.</p><LinkButton to="/learn/resources">Browse sources</LinkButton></Panel>
    </div>
  </section>
}

export function Roadmap({ modules, session }: { modules: boolean; session: LearningSession }) {
  const { data, update } = session
  const [filter, setFilter] = useState('')
  const visible = phases.map(([title, description], index) => ({ title, description, index }))
    .filter(({ index }) => !filter || String(index) === filter)
  return <section className="space-y-4">
    <h1 className="text-3xl font-semibold">{modules ? 'Learning modules' : '90-day learning roadmap'}</h1>
    <p className="text-sm text-muted-foreground">Six phases with 15 activities each. The day numbers show study order.</p>
    <ProgressSummary data={data} />
    <div className="flex flex-wrap gap-2"><ContinueLearning data={data} />
      {!data.profile.startDate && <Button variant="outline" onClick={() => {
        const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Manila' }).format(new Date())
        update({ profile: { ...data.profile, startDate: today, paused: false } })
      }}>Set start date to today</Button>}
      <Button variant="outline" onClick={() => update({ profile: { ...data.profile, paused: !data.profile.paused } })}>{data.profile.paused ? 'Resume roadmap' : 'Pause roadmap'}</Button>
      <LinkButton to="/learn/progress">Settings and progress</LinkButton>
    </div>
    {data.profile.paused && <p role="status" className="text-sm">Roadmap paused. You can still open a lesson.</p>}
    <div className="max-w-sm"><TextField label="Filter by phase"><select className={field} value={filter} onChange={event => setFilter(event.target.value)}><option value="">All phases</option>{phases.map(([title], index) => <option key={title} value={index}>{title}</option>)}</select></TextField></div>
    <div className="grid gap-4 lg:grid-cols-2">{visible.map(phase => {
      const activities = lessons.filter(lesson => lesson.phase === phase.index)
      const count = activities.filter(lesson => data.completed.includes(lesson.id)).length
      return <Panel key={phase.title} title={phase.title}>
        <p className="text-sm">{phase.description}</p>
        <details open={Boolean(filter) || modules || phase.index === (progress(data).next?.phase ?? 0)}>
          <summary className="cursor-pointer rounded-lg bg-muted px-3 py-2 text-sm font-medium">Days {activities[0].day}–{activities.at(-1)?.day} · {count}/15 complete</summary>
          <ol className="divide-y divide-border">{activities.map(lesson => <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
            <Link className={softLink} to={'/learn/lesson/' + lesson.slug}>{lesson.day}. {lesson.title}</Link>
            {data.completed.includes(lesson.id) && <span className="text-xs text-muted-foreground">Complete</span>}
          </li>)}</ol>
        </details>
      </Panel>
    })}</div>
  </section>
}

export function BookmarksPage({ data }: { data: LearningData }) {
  const saved = lessons.filter(lesson => data.bookmarks.includes(lesson.id))
  const terms = glossary.filter(term => data.terms.includes(term.id))
  return <section className="space-y-4"><h1 className="text-3xl font-semibold">Bookmarks</h1>
    <Panel title="Saved lessons">{saved.length ? saved.map(lesson => <p key={lesson.id}><Link className={softLink} to={'/learn/lesson/' + lesson.slug}>Day {lesson.day} · {lesson.title}</Link></p>) : <p>Bookmark a lesson to find it here.</p>}</Panel>
    <Panel title="Saved glossary terms">{terms.length ? terms.map(term => <p key={term.id}><strong>{term.term}</strong> · {term.definition}</p>) : <p>Bookmark terms as you browse the glossary.</p>}<LinkButton to="/learn/glossary">Open glossary</LinkButton></Panel>
  </section>
}

function LearningSettings({ session }: { session: LearningSession }) {
  const { data, update } = session
  const [profile, setProfile] = useState(data.profile)
  const [notice, setNotice] = useState('')
  return <Panel title="Learning preferences">
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={event => { event.preventDefault(); setNotice(update({ profile: { ...profile, paused: data.profile.paused } }) ? 'Preferences saved.' : 'Preferences updated for this session.') }}>
      <TextField label="Planned start date"><input className={field} type="date" value={profile.startDate} onChange={event => setProfile({ ...profile, startDate: event.target.value })} /></TextField>
      <TextField label="Daily study time preference"><select className={field} value={profile.duration} onChange={event => setProfile({ ...profile, duration: Number(event.target.value) as LearningData['profile']['duration'] })}>{[10,15,30,45,60].map(value => <option key={value} value={value}>{value} minutes</option>)}</select></TextField>
      <TextField label="Current knowledge"><select className={field} value={profile.level} onChange={event => setProfile({ ...profile, level: event.target.value as LearningData['profile']['level'] })}>{['Beginner','Some experience','Intermediate'].map(value => <option key={value}>{value}</option>)}</select></TextField>
      <TextField label="Learning pace"><select className={field} value={profile.pace} onChange={event => setProfile({ ...profile, pace: event.target.value as LearningData['profile']['pace'] })}>{['Self-paced','Daily','Weekly'].map(value => <option key={value}>{value}</option>)}</select></TextField>
      <div className="sm:col-span-2"><TextField label="Learning goals"><textarea rows={3} className={field} value={profile.goals} onChange={event => setProfile({ ...profile, goals: event.target.value })} /></TextField></div>
      <div><Button type="submit">Save preferences</Button></div>
      {notice && <p role="status" className="text-sm">{notice}</p>}
    </form>
  </Panel>
}
function Backup({ session }: { session: LearningSession }) {
  const [message, setMessage] = useState('')
  const [candidate, setCandidate] = useState<LearningData | null>(null)
  return <Panel title="Learning backup">
    <p className="text-sm text-muted-foreground">The JSON file contains your learning profile, progress, answers and notes. It can replace the local learning data on another browser.</p>
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => downloadText('tradewise-learning-v1.json', JSON.stringify(session.data, null, 2), 'application/json')}>Export learning data</Button>
      {!session.canWrite && <Button variant="outline" onClick={() => {
        try {
          const raw = localStorage.getItem(learningKey)
          if (raw !== null) downloadText('tradewise-original-learning.json', raw, 'application/json')
          else setMessage('No original data was found.')
        } catch { setMessage('The browser denied access to the original data.') }
      }}>Download original data</Button>}
    </div>
    <TextField label="Choose a learning backup file"><input type="file" accept=".json,application/json" className={field} onChange={async event => {
      const file = event.currentTarget.files?.[0]
      event.currentTarget.value = ''
      setCandidate(null)
      if (!file) return
      try {
        const { parseLearningBackup } = await import('@/features/paper-trading/backup')
        const data = parseLearningBackup(await file.text())
        if (!data) { setMessage('Invalid backup or unsupported version. Your learning data is unchanged.'); return }
        setCandidate(data)
        setMessage('Backup validated. Confirm replacement below.')
      } catch { setMessage('Could not read the selected file.') }
    }} /></TextField>
    {candidate && <div className="flex flex-wrap gap-2">
      <Button onClick={() => { setMessage(session.save(candidate, true) ? 'Learning data restored.' : 'Backup loaded for this session. The browser could not save it.'); setCandidate(null) }}>Replace current learning data</Button>
      <Button variant="outline" onClick={() => { setCandidate(null); setMessage('Restore cancelled.') }}>Cancel</Button>
    </div>}
    {message && <p role="status" className="text-sm">{message}</p>}
    <LinkButton to="/paper-trading/settings">Paper Trading and combined backup</LinkButton>
  </Panel>
}
export function ProgressPage({ session }: { session: LearningSession }) {
  const { data, update } = session
  const [settingsVersion, setSettingsVersion] = useState(0)
  const final = attemptSummary(data.attempts.filter(attempt => attempt.quizId === 'day-90'))
  const quizIds = [...new Set(data.attempts.map(attempt => attempt.quizId))]
  return <section className="space-y-4"><h1 className="text-3xl font-semibold">Learning progress</h1>
    <Panel title="Curriculum overview"><ProgressSummary data={data} /><ContinueLearning data={data} />
      <p className="text-sm">Start date: {data.profile.startDate || 'Unscheduled'} · Last activity: {data.lastActivity ? new Date(data.lastActivity).toLocaleString() : 'None yet'}</p>
      <p className="text-sm">{progress(data).pending.length} remaining · {lessons.filter(lesson => data.bookmarks.includes(lesson.id)).length} bookmarks · {lessons.filter(lesson => data.notes[lesson.id]?.trim()).length} lesson notes</p>
    </Panel>
    <Panel title="Phase breakdown">{phases.map(([title], index) => {
      const count = lessons.filter(lesson => lesson.phase === index && data.completed.includes(lesson.id)).length
      return <div key={title} className="space-y-1"><p className="text-sm">{title} · {count}/15 {count === 15 ? 'complete' : ''}</p><Progress value={count / 15 * 100} aria-label={title} /></div>
    })}</Panel>
    <Panel title="Final assessment"><p>{final.latest === null ? 'You have not taken the final assessment.' : `Latest ${final.latest.toFixed(1)}% · Best ${final.best?.toFixed(1)}%`}</p><LinkButton to="/learn/quiz/day-90">Open final assessment</LinkButton></Panel>
    <Panel title="Quiz history">
      {!quizIds.length && <p>No quizzes attempted yet.</p>}
      {quizIds.map(id => {
        const attempts = data.attempts.filter(attempt => attempt.quizId === id)
        const summary = attemptSummary(attempts)
        const lesson = lessonBySlug[id]
        return <details className="rounded-lg border border-border p-3 text-sm" key={id}><summary className="cursor-pointer">{lesson?.title ?? id} · latest {summary.latest?.toFixed(1)}% · best {summary.best?.toFixed(1)}%</summary>
          <ul className="mt-2 list-disc pl-5">{[...attempts].reverse().map(attempt => <li key={attempt.id}>{new Date(attempt.completedAt).toLocaleDateString()} · {attempt.correct}/{attempt.total} · {attempt.score.toFixed(1)}% ({attempt.version})</li>)}</ul>
          {lesson && (summary.latest ?? 100) < 80 && <Link className={softLink} to={'/learn/lesson/' + (id === 'performance-assessment' ? 'day-90' : lesson.slug)}>Review this topic</Link>}
        </details>
      })}
    </Panel>
    <Panel title="Completed practical exercises">{lessons.filter(lesson => data.exercises.includes(lesson.id)).map(lesson => <p key={lesson.id}><Link className={softLink} to={'/learn/lesson/' + lesson.slug}>{lesson.title}</Link></p>)}{!data.exercises.length && <p>No exercises marked complete.</p>}</Panel>
    <LearningSettings key={settingsVersion} session={session} />
    <Backup session={{ ...session, save: (next, replace) => { const saved = session.save(next, replace); setSettingsVersion(version => version + 1); return saved } }} />
    <Panel title="Reset progress"><p className="text-sm">Clear lesson and exercise completion, along with quiz attempts. Profile, notes and bookmarks are kept.</p><Button variant="outline" onClick={() => {
      if (window.confirm('Reset your completion and quiz history?')) {
        const defaults = emptyLearning()
        update({ completed: defaults.completed, exercises: defaults.exercises, attempts: defaults.attempts })
      }
    }}>Reset learning progress</Button></Panel>
  </section>
}

const readinessTopics = [
  ['bills', 'I have reviewed essential expenses.', 2, true],
  ['reserves', 'I have reviewed my emergency savings needs.', 5, true],
  ['debt', 'I have reviewed obligations and high-interest debt.', 6, true],
  ['goals', 'I have reviewed how trading could affect my goals.', 11, true],
  ['capital', 'I have reviewed whether I have discretionary capital.', 13, true],
  ['loss', 'I understand I can lose money.', 61, false],
  ['fees', 'I can explain how transaction fees affect net results.', 27, false],
  ['stop', 'I understand why a stop price may not be the execution price.', 49, false],
  ['quantity', 'I know how capital and modeled loss affect position size.', 54, false],
  ['security', 'I know where to verify brokerage account security requirements.', 23, false],
  ['scams', 'I know how to check investment offers independently.', 74, false],
  ['practice', 'I have reviewed a hypothetical or practice trade.', 58, false],
  ['plan', 'I can describe my entry and exit conditions in a plan.', 46, false],
  ['journal', 'I have used a journal to review a decision.', 59, false],
] as const
export function ReadinessPage({ session }: { session: LearningSession }) {
  const current = session.data.readiness
  return <section className="max-w-3xl space-y-4"><h1 className="text-3xl font-semibold">Financial readiness reflection</h1>
    <p className="text-sm text-muted-foreground">Reflect on each topic or skip it. You can use the lessons without sharing balances. This tool cannot determine individual financial suitability.</p>
    <Panel title="Your reflection">{readinessTopics.map(([id, label, , financial]) => <TextField key={id} label={label}>
      <select className={field} value={current[id] ?? ''} onChange={event => {
        const choice = event.target.value as LearningData['readiness'][string] | ''
        const readiness = { ...current }
        if (choice) readiness[id] = choice
        else delete readiness[id]
        session.update({ readiness })
      }}>
        <option value="">Skip · Information not provided</option><option value="reviewed">Topic reviewed</option>
        <option value={financial ? 'financial' : 'learning'}>{financial ? 'Financial consideration requires review' : 'Further learning suggested'}</option>
      </select>
    </TextField>)}</Panel>
    <Panel title="Topics to revisit">
      {readinessTopics.filter(([id]) => current[id] !== 'reviewed').map(([id, label, day]) => <p key={id}><Link className={softLink} to={'/learn/lesson/day-' + day}>{label}</Link> <span className="text-sm text-muted-foreground">· {current[id] === 'financial' ? 'Financial consideration requires review' : current[id] === 'learning' ? 'Further learning suggested' : 'Information not provided'}</span></p>)}
      {readinessTopics.every(([id]) => current[id] === 'reviewed') && <p>All topics reviewed. Revisit them when your circumstances change.</p>}
      <LinkButton to="/learn/philippine-market">Investor protection guide</LinkButton>
    </Panel>
  </section>
}

const ruleCategories = ['Maximum discretionary trading capital', 'Personal loss budget', 'Research requirements', 'Entry requirements', 'Exit planning', 'Fee review', 'Emotional decisions', 'Trading frequency', 'Journal requirements', 'Conditions for avoiding a trade', 'Review schedule']
export function RulebookPage({ session }: { session: LearningSession }) {
  const [rules, setRules] = useState(session.data.rulebook)
  const [notice, setNotice] = useState('')
  return <section className="max-w-3xl space-y-4"><h1 className="text-3xl font-semibold">Personal trading rulebook</h1>
    <p className="text-sm text-muted-foreground">Write constraints you can explain and refer to while reviewing a hypothetical plan.</p>
    <Panel title="Your rules"><form className="space-y-3" onSubmit={event => { event.preventDefault(); setNotice(session.update({ rulebook: rules }) ? 'Rulebook saved.' : 'Rulebook updated for this session.') }}>
      {ruleCategories.map(category => <TextField key={category} label={category}><textarea rows={2} className={field} value={rules[category] ?? ''} onChange={event => { setRules({ ...rules, [category]: event.target.value }); setNotice('') }} /></TextField>)}
      <div className="flex flex-wrap gap-2"><Button type="submit">Save rulebook</Button><Button type="button" variant="outline" onClick={() => downloadText('tradewise-rulebook.txt', ruleCategories.map(category => category + '\n' + (rules[category]?.trim() || '(Unspecified)')).join('\n\n'))}>Export rulebook</Button><LinkButton to={toolRoutes.planner[0]}>Open Trade Planner</LinkButton></div>
      {notice && <p role="status" className="text-sm">{notice}</p>}
    </form></Panel>
  </section>
}
