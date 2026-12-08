
import { Route, Routes, useLocation, useParams } from 'react-router-dom'
import { lessonBySlug } from './content/curriculum'
import { LearningNav, LinkButton } from './components'
import { LessonView, QuizView } from './lesson-pages'
import { BrokerPages, GlossaryPage, MarketPage, ResourcesPage } from './reference-pages'
import { BookmarksPage, LearningHome, ProgressPage, ReadinessPage, Roadmap, RulebookPage } from './study-pages'
import { useLearning, type LearningSession } from './storage'

function LessonRoute({ quiz, session }: { quiz?: boolean; session: LearningSession }) {
  const { slug = '' } = useParams()
  const lesson = Object.hasOwn(lessonBySlug, slug) ? lessonBySlug[slug] : undefined
  if (!lesson || (!quiz && slug === 'performance-assessment')) return <NotFound />
  return quiz ? <QuizView key={lesson.id} lesson={lesson} session={session} /> : <LessonView key={lesson.id} lesson={lesson} session={session} />
}
function NotFound() {
  return <section className="space-y-3"><h1 className="text-2xl font-semibold">Learning page unavailable</h1><LinkButton to="/learn">Return to Learning Center</LinkButton></section>
}

export function LearningPage({ broker = false }: { broker?: boolean }) {
  const session = useLearning()
  const { pathname } = useLocation()
  return <div className="min-w-0 space-y-5 pb-16">
    {!broker && <LearningNav />}
    {session.warning && <p role="status" className="rounded-lg border border-border p-3 text-sm">{session.warning}</p>}
    {broker ? <Routes>
      <Route index element={<BrokerPages key={pathname} compare={false} session={session} />} />
      <Route path="compare" element={<BrokerPages key={pathname} compare session={session} />} />
      <Route path="*" element={<NotFound />} />
    </Routes> : <Routes>
      <Route index element={<LearningHome session={session} />} />
      <Route path="roadmap" element={<Roadmap modules={false} session={session} />} />
      <Route path="modules" element={<Roadmap modules session={session} />} />
      <Route path="lesson/:slug" element={<LessonRoute session={session} />} />
      <Route path="quiz/:slug" element={<LessonRoute quiz session={session} />} />
      <Route path="glossary" element={<GlossaryPage session={session} />} />
      <Route path="resources" element={<ResourcesPage />} />
      <Route path="progress" element={<ProgressPage session={session} />} />
      <Route path="bookmarks" element={<BookmarksPage data={session.data} />} />
      <Route path="philippine-market" element={<MarketPage />} />
      <Route path="readiness" element={<ReadinessPage session={session} />} />
      <Route path="rulebook" element={<RulebookPage session={session} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>}
  </div>
}
