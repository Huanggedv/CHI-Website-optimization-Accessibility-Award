import { useState, type CSSProperties } from 'react'
import { conferenceDays, sessions } from '../data/sessions'
import { getSavedLinks, getSessionsByTopic } from '../lib/relevance'
import type { Route } from '../lib/route'
import type { Session } from '../types'
import { togglePlan, usePlan, useSavedPapers } from '../lib/store'
import { overlapsPlan } from '../lib/access'
import { roomLabel } from '../data/venue'
import { sessionImage } from '../data/images'
import { RoomNotes } from './RoomNotes'
import { AccessDetails } from './AccessIcons'
import { ContentItem } from './ContentItem'
import { SessionComments } from './SessionComments'

export function SessionDetail({ session, onBack, onGo, topic, onTopic }: { session: Session; onBack: () => void; onGo: (route: Route) => void; topic: string | null; onTopic: (keyword: string) => void }) {
  // The topic is shared with the Program page. Only dim papers here if this session actually touches it.
  const touches = topic !== null && session.contents.some((content) => content.keywords.some((keyword) => keyword.toLowerCase() === topic))
  const activeKeyword = touches ? topic : null
  const elsewhere = topic ? getSessionsByTopic(sessions, topic).filter((other) => other.id !== session.id) : []
  const day = conferenceDays.find((item) => item.id === session.date)
  const savedContentIds = useSavedPapers()
  const plan = usePlan()
  const planned = plan.includes(session.id)
  const clash = !planned && overlapsPlan(session, sessions, plan)
  const cover = sessionImage(session.id, 2400)
  // Opened from Recommended on a phone (?from=recommendations): Back returns there instead of to Program.
  const [fromRecommendations] = useState(() => new URLSearchParams(window.location.search).get('from') === 'recommendations')
  const backToRecommendations = () => {
    if (document.referrer.includes('/people/') && window.history.length > 1) window.history.back()
    else window.location.href = '../people/#recommendations'
  }

  return (
    <main className="detail-page">
      <header className={`detail-hero ${cover ? 'has-cover' : ''}`} style={cover ? ({ '--cover': `url("${cover}")` } as CSSProperties) : undefined}>
        {/* Back link and the Day/Classic switch sit on the photo itself, not in a separate strip. */}
        <div className="detail-hero-top shell">
          {fromRecommendations
            ? <button type="button" className="back-button" onClick={backToRecommendations}><span aria-hidden="true">←</span> Recommended</button>
            : <button type="button" className="back-button" onClick={onBack}><span aria-hidden="true">←</span> Program</button>}
        </div>
        <div className="shell">
          <p className="eyebrow">{session.category}</p>
          <h1>{session.title}</h1>
          <p className="detail-description">{session.description}</p>
        </div>
      </header>

      <div className="detail-layout shell">
        <aside className="detail-meta" aria-label="Session information">
          <dl>
            <div><dt>Date</dt><dd>{day?.longDate}</dd></div>
            <div><dt>Time</dt><dd>{session.startTime}–{session.endTime}</dd></div>
            <div><dt>Room</dt><dd><button type="button" className="room-link" onClick={() => onGo({ view: 'map', room: session.room })}>{roomLabel(session.room)}</button><RoomNotes room={session.room} labeled /></dd></div>
            <div><dt>Access</dt><dd><AccessDetails session={session} /></dd></div>
          </dl>
          <button type="button" className={`plan-toggle ${planned ? 'is-planned' : ''}`} aria-pressed={planned} onClick={() => togglePlan(session.id)}>
            {planned ? '✓ In My plan' : '+ Add to My plan'}
          </button>
          {clash && <p className="plan-clash">Overlaps a session already in your plan.</p>}
          {elsewhere.length > 0 && (
            <ul className="link-list elsewhere">
              {elsewhere.map((other) => (
                <li key={other.id}>
                  <button type="button" onClick={() => onGo({ view: 'session', id: other.id })}>
                    <strong>{other.title}</strong>
                    <span>{new Date(`${other.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' })} {other.startTime}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className="contents-list" aria-labelledby="contents-title">
          <h2 id="contents-title" className="sr-only">Contents</h2>
          {session.contents.map((content, index) => <ContentItem
            key={content.id}
            content={content}
            index={index}
            sessionId={session.id}
            savedLink={getSavedLinks(sessions, content.id, savedContentIds)[0]}
            onGo={onGo}
            activeKeyword={activeKeyword}
            onKeyword={onTopic}
          />)}
        </section>
      </div>

      <SessionComments key={session.id} session={session} index={sessions.indexOf(session)} />
    </main>
  )
}
