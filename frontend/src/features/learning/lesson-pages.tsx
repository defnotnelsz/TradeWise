
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { featuredExercises, lessonBySlug, phases, toolRoutes, type Lesson } from './content/curriculum'
import { glossary } from './content/glossary'
import { field, LinkButton, Panel, softLink, SourceLink, TextField } from './components'
import { attemptSummary, createAttempt, isCorrect, questionsFor, type Answer, type Attempt, type Question } from './quiz'
import { toggle, type LearningSession } from './storage'

export function LessonView({ lesson, session }: { lesson: Lesson; session: LearningSession }) {
  const { data, update } = session
  const completed = data.completed.includes(lesson.id)
  const exerciseDone = data.exercises.includes(lesson.id)
  const [note, setNote] = useState(data.notes[lesson.id] ?? '')
  const [saved, setSaved] = useState('')
  const terms = glossary.filter(term => term.lesson.id === lesson.id)
  const featured = featuredExercises.find(item => item.day === lesson.day)
  return <article className="max-w-3xl space-y-5">
    <header className="space-y-2">
      <p className="text-xs text-muted-foreground">{phases[lesson.phase][0]} · Day {lesson.day} · {lesson.difficulty} · about {lesson.duration} min</p>
      <h1 className="text-3xl font-semibold">{lesson.title}</h1>
      <p className="text-sm text-muted-foreground">{lesson.jurisdiction}</p>
      <Button variant="outline" aria-pressed={data.bookmarks.includes(lesson.id)} onClick={() => update({ bookmarks: toggle(data.bookmarks, lesson.id) })}>
        {data.bookmarks.includes(lesson.id) ? 'Remove bookmark' : 'Bookmark lesson'}
      </Button>
    </header>
    <Panel title="Learning objective">
      <p className="leading-relaxed">{lesson.explanation}</p>
      <p className="text-sm text-muted-foreground">By the end, explain this concept and apply it to the example below.</p>
    </Panel>
    <Panel title="Worked example · hypothetical">
      <p className="leading-relaxed">{lesson.example}</p>
      <details><summary className="cursor-pointer font-medium">Common misconception</summary><p className="mt-2 text-sm">“{lesson.misconception}”</p><p className="mt-2 text-sm text-muted-foreground">{lesson.explanation}</p></details>
      {terms.length > 0 && <div className="flex flex-wrap gap-2">{terms.map(term => <details key={term.id} className="rounded-lg border border-border px-2 py-1 text-sm"><summary className="cursor-pointer">{term.term}</summary><p className="mt-1 max-w-sm">{term.definition}</p></details>)}</div>}
    </Panel>
    <Panel title="Practical exercise">
      <p>{lesson.exercise}</p>
      <p className="text-sm text-muted-foreground">Use hypothetical inputs and keep practice records separate from actual trades.</p>
      <div className="flex flex-wrap gap-2">{lesson.toolIds.map(tool => {
        const [to, label] = toolRoutes[tool]
        const preset = featured?.exercise && featured.tool === tool ? featured.exercise
          : lesson.day === 54 && tool === 'planner' ? 'fee-inclusive'
          : lesson.day === 57 && tool === 'simulator' ? 'fee-inclusive'
          : tool === 'journal' ? 'practice-journal'
          : tool === 'watch' ? 'research-watch' : null
        return <LinkButton key={tool} to={to + (tool === 'paper' ? '?practice=1' : preset ? '?exercise=' + preset : '')}>{label}</LinkButton>
      })}</div>
      <Button variant="outline" aria-pressed={exerciseDone} onClick={() => update({ exercises: toggle(data.exercises, lesson.id) })}>{exerciseDone ? 'Undo exercise completion' : 'Mark exercise complete'}</Button>
    </Panel>
    <Panel title="Personal learning notes">
      <TextField label="What would you review or do next?"><textarea className={field} value={note} rows={4} onChange={event => { setNote(event.target.value); setSaved('') }} /></TextField>
      <Button variant="outline" onClick={() => setSaved(update({ notes: { ...data.notes, [lesson.id]: note } }) ? 'Notes saved.' : 'Notes updated for this session.')}>Save notes</Button>
      {saved && <p role="status" className="text-sm">{saved}</p>}
    </Panel>
    <Panel title="Takeaways and knowledge check">
      <p>{lesson.explanation}</p>
      <div className="flex flex-wrap gap-2">
        <LinkButton primary to={'/learn/quiz/' + lesson.slug}>{lesson.day === 90 ? 'Final assessment' : lesson.day % 15 === 0 ? 'Phase assessment' : 'Knowledge check'}</LinkButton>
        {lesson.day === 90 && <LinkButton to="/learn/quiz/performance-assessment">Performance phase assessment</LinkButton>}
        <Button variant="outline" aria-pressed={completed} disabled={!completed && lesson.day % 15 === 0 && !data.attempts.some(a => a.quizId === lesson.id)} onClick={() => update({ completed: toggle(data.completed, lesson.id) })}>{completed ? 'Undo lesson completion' : 'Mark as complete'}</Button>
      </div>
      {lesson.day % 15 === 0 && <p className="text-sm text-muted-foreground">Submit the assessment before marking this activity complete. A score does not determine financial suitability.</p>}
    </Panel>
    <Panel title="Sources and related lessons">
      <ul className="space-y-2">{lesson.sourceIds.map(id => <li key={id}><SourceLink id={id} /></li>)}</ul>
      <p className="text-xs text-muted-foreground">{lesson.reviewedOn ? 'Lesson review: ' + lesson.reviewedOn : 'Independent lesson review pending.'}</p>
      <nav aria-label="Adjacent lessons" className="flex flex-wrap gap-3">{lesson.related.map(slug =>
        <LinkButton key={slug} to={'/learn/lesson/' + slug}>{lessonBySlug[slug].day < lesson.day ? 'Previous' : 'Next'} · {lessonBySlug[slug].title}</LinkButton>)}</nav>
    </Panel>
  </article>
}

function QuestionInput({ question, index, answer, setAnswer }: { question: Question; index: number; answer?: Answer; setAnswer: (value: Answer) => void }) {
  if (question.type === 'number') return <TextField label={(index + 1) + '. ' + question.prompt}><input className={field} type="number" step="any" value={typeof answer === 'string' ? answer : ''} onChange={event => setAnswer(event.target.value)} required /></TextField>
  return <fieldset className="space-y-2"><legend className="mb-2 font-medium">{index + 1}. {question.prompt}</legend>
    {question.type === 'multiple' && <p className="text-xs text-muted-foreground">Select all that apply.</p>}
    {question.options.map((option, optionIndex) => {
      const value = String(optionIndex)
      const selected = Array.isArray(answer) ? answer : []
      return <label className="flex min-h-11 items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm has-checked:border-primary" key={value}><input className="accent-primary" name={question.id} type={question.type === 'multiple' ? 'checkbox' : 'radio'} checked={question.type === 'multiple' ? selected.includes(value) : answer === value} required={question.type !== 'multiple'} onChange={() => setAnswer(question.type === 'multiple' ? toggle(selected, value) : value)} />{option}</label>
    })}
  </fieldset>
}
function showAnswer(question: Question, answer?: Answer) {
  if (answer === undefined) return 'No answer'
  if (question.type === 'number') return String(answer)
  return (Array.isArray(answer) ? answer : [answer]).map(id => question.options[Number(id)]).join(', ')
}

export function QuizView({ lesson, session }: { lesson: Lesson; session: LearningSession }) {
  const { data, update } = session
  const questions = questionsFor(lesson)
  const attempts = data.attempts.filter(attempt => attempt.quizId === lesson.id)
  const summary = attemptSummary(attempts)
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [submitted, setSubmitted] = useState<Attempt | null>(null)
  const [error, setError] = useState('')
  return <section className="max-w-3xl space-y-4">
    <header>
      <Link className={softLink} to={'/learn/lesson/' + (lesson.id === 'performance-assessment' ? 'day-90' : lesson.slug)}>Back to lesson</Link>
      <h1 className="mt-2 text-3xl font-semibold">{lesson.title} quiz</h1>
      <p className="mt-1 text-sm text-muted-foreground">{summary.count ? `Latest ${summary.latest?.toFixed(1)}% · Best ${summary.best?.toFixed(1)}% · ${summary.count} attempts` : 'No attempts yet.'}</p>
    </header>
    {submitted ? <Panel title="Results">
      <p role="status">{submitted.correct} of {submitted.total} correct · {submitted.score.toFixed(1)}%</p>
      <ol className="space-y-3">{questions.map(question => <li key={question.id} className="rounded-lg border border-border p-3 text-sm">
        <p className="font-medium">{isCorrect(question, submitted.answers[question.id]) ? 'Correct' : 'Review'} · {question.prompt}</p>
        <p>Your answer: {showAnswer(question, submitted.answers[question.id])}</p>
        <p>Answer: {showAnswer(question, question.type === 'number' ? String(question.correct) : question.correct)}</p>
        <p className="my-1 text-muted-foreground">{question.explanation}</p>
        <SourceLink id={question.sourceId} />
      </li>)}</ol>
      <Button onClick={() => { setSubmitted(null); setAnswers({}) }}>Retake quiz</Button>
    </Panel> : <form className="space-y-4" onSubmit={event => {
      event.preventDefault()
      if (questions.some(question => !answers[question.id]?.length)) { setError('Answer every question before submitting.'); return }
      const attempt = createAttempt(lesson, answers, questions)
      if (!attempt) { setError('This quiz has no graded questions.'); return }
      update({ attempts: [...data.attempts, attempt] })
      setError('')
      setSubmitted(attempt)
    }}>
      {questions.map((question, index) => <Panel title={'Question ' + (index + 1)} key={question.id}>
        <QuestionInput index={index} question={question} answer={answers[question.id]} setAnswer={answer => setAnswers(previous => ({ ...previous, [question.id]: answer }))} />
      </Panel>)}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={!questions.length}>Submit answers</Button>
    </form>}
  </section>
}
