import { useState } from 'react'
import { NOW, sessionStatus } from '../data/now'
import { conferenceDays, sessionsByDate } from '../data/sessions'
import { minutes } from '../lib/access'
import type { Route } from '../lib/route'
import type { Session } from '../types'
import { SessionGallery } from './SessionGallery'

interface Slot {
  start: number
  end: number
  sessions: Session[]
}

function timeSlots(date: string) {
  const byStart = new Map<number, Slot>()
  for (const session of sessionsByDate(date)) {
    const start = minutes(session.startTime)
    const end = minutes(session.endTime)
    const slot = byStart.get(start)
    if (slot) {
      slot.end = Math.max(slot.end, end)
      slot.sessions.push(session)
    } else {
      byStart.set(start, { start, end, sessions: [session] })
    }
  }
  return [...byStart.values()].sort((a, b) => a.start - b.start)
}

function TimeRange({ start, end }: { start: number; end: number }) {
  const clock = (time: number) => `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`
  const startTime = clock(start)
  const endTime = clock(end)

  return (
    <span className="schedule-time" dir="ltr">
      <time dateTime={startTime.padStart(5, '0')}>{startTime}</time>
      <span className="sr-only">–</span>
      <time dateTime={endTime.padStart(5, '0')}>{endTime}</time>
    </span>
  )
}

export function ProgramSchedule({ date, topic, onGo }: { date: string; topic: string | null; onGo: (route: Route) => void }) {
  const [showPast, setShowPast] = useState(false)
  const slots = timeSlots(date)
  const isPast = (slot: Slot) => date === NOW.date && slot.sessions.every((session) => sessionStatus(session) === 'ended')
  const earlier = slots.filter(isPast)

  return (
    <section className="program-schedule shell" aria-labelledby="program-schedule-date">
      <h2 className="sr-only" id="program-schedule-date">{conferenceDays.find((day) => day.id === date)?.longDate}</h2>
      <ol className="schedule-timeline" role="list">
        {earlier.length > 0 && (
          <li className="schedule-row schedule-fold">
            <div>{!showPast && <TimeRange start={earlier[0].start} end={Math.max(...earlier.map((slot) => slot.end))} />}</div>
            <span className="schedule-node" aria-hidden="true" />
            <button type="button" aria-expanded={showPast} onClick={() => setShowPast(!showPast)}>
              {showPast ? 'Hide earlier' : 'Earlier today'} <span aria-hidden="true">{showPast ? '↑' : '↓'}</span>
            </button>
          </li>
        )}
        {slots.filter((slot) => showPast || !isPast(slot)).map((slot) => (
          <li className={`schedule-row${isPast(slot) ? ' is-past' : ''}`} key={slot.start}>
            <TimeRange start={slot.start} end={slot.end} />
            <span className="schedule-node" aria-hidden="true" />
            <SessionGallery sessions={slot.sessions} topic={topic} onGo={onGo} />
          </li>
        ))}
      </ol>
    </section>
  )
}
