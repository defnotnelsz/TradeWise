
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { brokers, marketReference, resourceEntries, verifiedFeeSchedule, type Broker } from './content/references'
import { glossary } from './content/glossary'
import { toolRoutes } from './content/curriculum'
import { External, field, LinkButton, Panel, softLink, SourceLink, TextField, tileGrid } from './components'
import { toggle, type LearningSession } from './storage'

export function GlossaryPage({ session }: { session: LearningSession }) {
  const [word, setWord] = useState('')
  const [category, setCategory] = useState('')
  const [letter, setLetter] = useState('')
  const [savedOnly, setSavedOnly] = useState(false)
  const filtered = glossary.filter(term =>
    (!category || term.category === category) && term.term.toUpperCase().startsWith(letter) &&
    (!savedOnly || session.data.terms.includes(term.id)) &&
    (term.term + ' ' + term.definition).toLowerCase().includes(word.trim().toLowerCase()))
  return <section className="space-y-4">
    <h1 className="text-3xl font-semibold">Trading glossary</h1>
    <div className="grid gap-3 sm:grid-cols-2">
      <TextField label="Search terms"><input className={field} type="search" value={word} onChange={event => setWord(event.target.value)} /></TextField>
      <TextField label="Category"><select className={field} value={category} onChange={event => setCategory(event.target.value)}><option value="">All categories</option>{[...new Set(glossary.map(term => term.category))].sort().map(group => <option key={group}>{group}</option>)}</select></TextField>
    </div>
    <nav aria-label="Filter terms by first letter" className="flex flex-wrap gap-1">
      {['', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(value => <Button key={value} size="sm" variant={value === letter ? 'default' : 'outline'} aria-pressed={value === letter} onClick={() => setLetter(value)}>{value || 'All'}</Button>)}
    </nav>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={savedOnly} onChange={event => setSavedOnly(event.target.checked)} />Bookmarked terms only</label>
    <p role="status" className="text-sm text-muted-foreground">{filtered.length} terms found</p>
    <div className={tileGrid}>{filtered.map(term => <Panel title={term.term} key={term.id}>
      <p className="text-xs text-muted-foreground">{term.category}</p><p>{term.definition}</p>
      <details><summary className="cursor-pointer text-sm font-medium">Lesson example and related terms</summary>
        <p className="my-2 text-sm">{term.lesson.example}</p>
        <ul className="space-y-1">{glossary.filter(other => other.id !== term.id && (term.lesson.id === other.lesson.id || other.category === term.category)).slice(0, 3).map(other => <li key={other.id}><button className={softLink} type="button" onClick={() => { setLetter(''); setWord(other.term); setSavedOnly(false); setCategory('') }}>{other.term}</button></li>)}</ul>
      </details>
      <p className="text-sm"><Link className={softLink} to={'/learn/lesson/' + term.lesson.slug}>{term.lesson.title}</Link></p>
      <p className="text-sm"><SourceLink id={term.lesson.sourceIds[0]} /></p>
      {term.lesson.toolIds.slice(0, 1).map(tool => <p key={tool} className="text-sm"><Link className={softLink} to={toolRoutes[tool][0]}>{toolRoutes[tool][1]}</Link></p>)}
      <Button size="sm" variant="outline" aria-pressed={session.data.terms.includes(term.id)} onClick={() => session.update({ terms: toggle(session.data.terms, term.id) })}>{session.data.terms.includes(term.id) ? 'Remove bookmark' : 'Bookmark term'}</Button>
    </Panel>)}</div>
  </section>
}
export function ResourcesPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const shown = resourceEntries.filter(([, source]) =>
    (!category || source.category === category) &&
    (source.title + ' ' + source.publisher + ' ' + source.description + ' ' + source.category).toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="space-y-4"><h1 className="text-3xl font-semibold">Official learning resources</h1>
    <div className="grid gap-3 sm:grid-cols-2">
      <TextField label="Search resources"><input type="search" className={field} value={query} onChange={event => setQuery(event.target.value)} /></TextField>
      <TextField label="Category"><select className={field} value={category} onChange={event => setCategory(event.target.value)}><option value="">All categories</option>{[...new Set(resourceEntries.map(([, source]) => source.category))].sort().map(value => <option key={value}>{value}</option>)}</select></TextField>
    </div>
    {!shown.length && <p>No matching resources.</p>}
    <div className={tileGrid}>{shown.map(([id, source]) => <Panel title={source.title} key={id}>
      <p className="text-xs text-muted-foreground">{source.publisher} · {source.jurisdiction} · {source.type}</p>
      <p>{source.description}</p><p className="text-xs">{source.category} · {source.checkedOn ? 'Source checked ' + source.checkedOn : 'Access requires review'}{source.published ? ' · Published ' + source.published : ''}</p>
      <External href={source.url}>Open official source</External>
    </Panel>)}</div>
  </section>
}
const scamChecks = [
  'Pause when an offer promises guaranteed returns, unusually high profits or pressures you to act immediately.',
  'Open the official site independently. Check the exact domain and legal entity to avoid copied platforms, impersonation and fake influencer accounts.',
  'Check the entity’s authority for the specific offer. Treat unsolicited messages, referral-first schemes and recruitment payments as reasons to investigate.',
  'Keep passwords and one-time verification codes private. Do not follow sign-in links from unsolicited messages.',
  'Treat requests to pay an unverified “release”, “tax” or withdrawal fee as a reason to stop and seek official guidance.',
  'Save relevant evidence and use an official reporting channel if you suspect fraud.',
]
export function MarketPage() {
  return <section className="space-y-4"><h1 className="text-3xl font-semibold">Philippine stock market guide</h1>
    <div className={tileGrid}>
      <Panel title="Exchange, regulator and brokers"><p>The PSE organizes the stock market and publishes market information and participant listings. The Philippine SEC provides regulatory and investor protection resources. Research the broker’s legal entity and relevant authority before opening an account.</p><SourceLink id="participants" /><p><SourceLink id="eramp" /></p></Panel>
      <Panel title="Securities, symbols and indices"><p>Confirm the issuer, security class and ticker before using a quote. Indexes summarize a selected set of securities, so changes in an index may differ from changes in an individual holding.</p><SourceLink id="pse" /></Panel>
      <Panel title="Disclosures and dividends"><p>Use official company filings for results, corporate actions and dividend details. Read the publication date, eligible share class, key dates and payment terms.</p><SourceLink id="edge" /></Panel>
    </div>
    <Panel title="Rules and schedules to confirm">
      <p className="text-sm text-muted-foreground">The app keeps changing numerical values unavailable until their rules and effective dates are verified.</p>
      <dl className="divide-y divide-border">{marketReference.rules.map(rule => <div key={rule.category} className="py-2"><dt className="font-medium">{rule.category} · {rule.status === 'verified' ? 'Verified against official source' : 'Requires review'}</dt><dd className="text-sm">{rule.value && <><strong>{rule.value} {rule.unit}</strong> · Effective {rule.effectiveDate} · Checked {rule.verificationDate}. </>}{rule.guidance} <SourceLink id={rule.source} /></dd></div>)}</dl>
    </Panel>
    <Panel title="Investment scam awareness">
      <p>A Ponzi scheme uses funds from new participants to pay earlier ones. A pyramid scheme rewards recruitment. Independently verify the offer and how the business claims to earn money.</p>
      <ul className="list-disc space-y-2 pl-5">{scamChecks.map(check => <li key={check}>{check}</li>)}</ul>
      <div className="flex flex-wrap gap-3 text-sm"><SourceLink id="sec" /><SourceLink id="fraud" /><SourceLink id="complaints" /><External href="https://imessage.sec.gov.ph/">SEC iMessage reporting portal</External></div>
    </Panel>
  </section>
}

const brokerChecks = ['Checked the official website', 'Checked relevant registration', 'Read the current fee schedule', 'Reviewed funding and withdrawal procedures', 'Reviewed account security', 'Checked relevant SEC advisories']
function BrokerNotes({ broker, session }: { broker: Broker; session: LearningSession }) {
  const [notes, setNotes] = useState(session.data.brokerNotes[broker.id] ?? '')
  const [message, setMessage] = useState('')
  return <div className="space-y-2">
    <TextField label={broker.name + ' research notes'}><textarea rows={2} className={field} value={notes} onChange={event => { setNotes(event.target.value); setMessage('') }} /></TextField>
    <Button size="sm" variant="outline" onClick={() => setMessage(session.update({ brokerNotes: { ...session.data.brokerNotes, [broker.id]: notes } }) ? 'Saved on this device.' : 'Notes updated for this session.')}>Save notes</Button>
    {message && <p role="status" className="text-xs">{message}</p>}
  </div>
}
export function BrokerPages({ compare, session }: { compare: boolean; session: LearningSession }) {
  const [selected, setSelected] = useState<string[]>([])
  const navigate = useNavigate()
  function openFeeExample() {
    if (window.confirm('Open a temporary FirstMetroSec fee example? It models the published online schedule with no extra minimum or fixed charges. Your regular calculator inputs will be kept.')) {
      navigate('/calculators/trading-fees?exercise=first-metro-schedule')
    }
  }
  const picked = brokers.filter(broker => selected.includes(broker.id))
  const unknown = (value: string | number | null) => value ?? 'Requires verification'
  const metrics: [string, (broker: Broker) => string | number][] = [
    ['Legal entity', broker => broker.legalName], ['Market', broker => broker.market], ['PSE participant listing', broker => broker.participantStatus],
    ['SEC registration', broker => broker.registrationStatus], ['PSE source checked', broker => broker.verificationDate],
    ['Minimum initial deposit', broker => unknown(broker.minimumDeposit)], ['Commission (%)', broker => unknown(broker.commissionPercent)],
    ['Minimum commission (PHP)', broker => unknown(broker.minimumCommission)],
    ['Asset classes', broker => unknown(broker.assetClasses)], ['Platforms', broker => unknown(broker.platforms)],
    ['Funding', broker => unknown(broker.funding)], ['Withdrawals', broker => unknown(broker.withdrawals)],
    ['Education', broker => unknown(broker.education)], ['Support', broker => unknown(broker.support)],
  ]
  return <section className="space-y-4">
    <div><h1 className="text-3xl font-semibold">{compare ? 'Compare brokers' : 'Broker directory'}</h1><p className="mt-2 text-sm text-muted-foreground">Research Philippine trading participants using official sources. Recheck terms and registration before making a decision.</p></div>
    <div className="flex flex-wrap gap-2"><LinkButton to="/learn">Learning Center</LinkButton><LinkButton to={compare ? '/brokers' : '/brokers/compare'}>{compare ? 'Broker Directory' : 'Compare brokers'}</LinkButton></div>
    {compare ? <Panel title="Select up to three brokers">
      <div className="flex flex-wrap gap-3">{brokers.map(broker => <label key={broker.id} className="flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm"><input type="checkbox" checked={selected.includes(broker.id)} disabled={selected.length >= 3 && !selected.includes(broker.id)} onChange={() => setSelected(toggle(selected, broker.id))} />{broker.name}</label>)}</div>
      {picked.length ? <div className="overflow-x-auto"><table className="w-full min-w-[22rem] text-left text-sm"><caption className="sr-only">Broker research comparison</caption><thead><tr><th scope="col" className="p-2">Research item</th>{picked.map(broker => <th scope="col" key={broker.id} className="p-2">{broker.name}</th>)}</tr></thead><tbody>
        {metrics.map(([label, getter]) => <tr key={label} className="border-t border-border"><th scope="row" className="p-2 font-medium">{label}</th>{picked.map(broker => <td key={broker.id} className="p-2">{getter(broker)}</td>)}</tr>)}
        <tr className="border-t border-border"><th scope="row" className="p-2">Official references</th>{picked.map(broker => <td className="p-2" key={broker.id}><External href={broker.participantUrl}>PSE listing</External><br/><External href={broker.website}>Official website</External>{broker.feeScheduleUrl && <p><External href={broker.feeScheduleUrl}>Fee schedule</External></p>}{verifiedFeeSchedule(broker) && <Button size="sm" variant="outline" onClick={openFeeExample}>Open fee example</Button>}</td>)}</tr>
      </tbody></table></div> : <p className="text-sm text-muted-foreground">Choose a broker to start comparing official information.</p>}
    </Panel> : <div className={tileGrid}>{brokers.map(broker => <Panel title={broker.name} key={broker.id}>
      <p>{broker.legalName}</p><p className="text-sm">{broker.participantStatus} · Checked {broker.verificationDate}</p>
      <p className="text-sm text-muted-foreground">SEC registration and deposit terms require independent verification.</p>
      <div className="flex flex-wrap gap-3 text-sm"><External href={broker.website}>Official website</External><External href={broker.participantUrl}>PSE participant record</External></div>
      {broker.feeScheduleUrl && <p className="text-sm"><External href={broker.feeScheduleUrl}>Official fee schedule</External> · {broker.feeStatus}</p>}
      {verifiedFeeSchedule(broker) && <Button size="sm" variant="outline" onClick={openFeeExample}>Open fee example</Button>}
      <BrokerNotes broker={broker} session={session} />
    </Panel>)}</div>}
    <Panel title="Broker research checklist">
      {brokerChecks.map(check => <label key={check} className="flex items-center gap-2 text-sm"><input type="checkbox" />{check}</label>)}
      <p><SourceLink id="eramp" /></p><p><SourceLink id="sec" /></p>
      <p className="text-sm text-muted-foreground">The FirstMetroSec calculator example uses its published peso online stock schedule. The model assumes no separate minimum or extra charges. Confirm terms and rounding with the broker.</p>
    </Panel>
  </section>
}
