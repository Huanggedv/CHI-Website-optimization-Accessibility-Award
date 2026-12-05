import { sessions as allSessions } from '../data/sessions'
import { getSessionsByTopic } from '../lib/relevance'
import type { Route } from '../lib/route'
import type { Session } from '../types'
import { SessionCard } from './SessionCard'

interface Props {
  sessions: Session[]
  topic: string | null
  onGo: (route: Route) => void
}

export function SessionGallery({ sessions, topic, onGo }: Props) {
  const matchIds = new Set(topic ? getSessionsByTopic(allSessions, topic).map((session) => session.id) : [])

  return (
    <div className="session-gallery">
      {sessions.map((session) => (
        <SessionCard
          key={session.id}
          session={session}
          topicState={!topic ? 'none' : matchIds.has(session.id) ? 'match' : 'dim'}
          onGo={onGo}
        />
      ))}
    </div>
  )
}
