import { rooms } from '../data/rooms'
import { noAccessInfo, sessionAccess } from '../data/sessionAccess'
import type { Session } from '../types'

export const minutes = (time: string) => {
  const [clock, meridiem] = time.split(' ')
  const [h, m] = clock.split(':').map(Number)
  return ((h % 12) + (meridiem === 'PM' ? 12 : 0)) * 60 + m
}

export function overlapsPlan(session: Session, all: Session[], plannedIds: string[]): boolean {
  if (plannedIds.includes(session.id)) return false
  return all.some((other) =>
    plannedIds.includes(other.id) &&
    other.date === session.date &&
    minutes(other.startTime) < minutes(session.endTime) &&
    minutes(session.startTime) < minutes(other.endTime),
  )
}

export type RoomNoteKey = 'crowded' | 'loud' | 'no-step-free' | 'warm' | 'cool' | 'unknown'
export interface RoomNote { key: RoomNoteKey; label: string }

// Only things worth knowing before going; empty when the room has no issues.
export function getRoomNotes(room: string): RoomNote[] {
  const info = rooms[room]
  if (!info) return [{ key: 'unknown', label: 'Room details unavailable' }]
  const notes: RoomNote[] = []
  if (info.crowding === 'high') notes.push({ key: 'crowded', label: 'Likely crowded' })
  if (!info.sensoryFriendly) notes.push({ key: 'loud', label: 'Not sensory-friendly' })
  if (!info.stepFree) notes.push({ key: 'no-step-free', label: 'No step-free access' })
  if (info.temperature === 'warm') notes.push({ key: 'warm', label: 'Often warm' })
  if (info.temperature === 'cool') notes.push({ key: 'cool', label: 'Often cool' })
  return notes
}

/** The few icons a session card shows: what helps (captions, ASL), then what to watch out for. */
export type AccessKey = 'captions' | 'asl' | 'sensory' | 'flashing' | 'crowded' | 'no-step-free'
export interface AccessIconInfo { key: AccessKey; label: string }

export function accessOf(sessionId: string) { return sessionAccess[sessionId] || noAccessInfo }

/** Access needs chosen at sign-up (profile.needs): stepfree, captions, asl, sensory, time. */
export type Need = 'stepfree' | 'captions' | 'asl' | 'sensory' | 'time'
export function userNeeds(): Need[] {
  try { const p = JSON.parse(localStorage.getItem('chi-profile') || 'null'); return p && Array.isArray(p.needs) ? p.needs : [] } catch { return [] }
}
const NEED_OF: Record<AccessKey, Need> = { captions: 'captions', asl: 'asl', sensory: 'sensory', flashing: 'sensory', crowded: 'sensory', 'no-step-free': 'stepfree' }

export function getAccessIcons(session: { id: string; room: string }): (AccessIconInfo & { match: boolean })[] {
  const a = accessOf(session.id), info = rooms[session.room], needs = userNeeds()
  const out: AccessIconInfo[] = []
  if (a.captions) out.push({ key: 'captions', label: 'Live captions' })
  if (a.asl) out.push({ key: 'asl', label: 'ASL interpretation' })
  const loud = a.sensory.includes('loud') || (info && !info.sensoryFriendly)
  if (loud || a.sensory.includes('flashing')) out.push({ key: loud ? 'sensory' : 'flashing', label: 'Sensory warning' })
  if (info && info.crowding === 'high') out.push({ key: 'crowded', label: 'Likely crowded' })
  if (info && !info.stepFree) out.push({ key: 'no-step-free', label: 'No step-free access' })
  return out.map((i) => ({ ...i, match: needs.includes(NEED_OF[i.key]) }))
}

/** A matched icon is either something you asked for (captions, ASL) or something you asked to avoid. */
export const isWanted = (key: string) => key === 'captions' || key === 'asl'
export const matchNote = (key: string, request = false) => (request ? 'Request it in advance' : isWanted(key) ? 'You asked for this' : 'You asked to avoid this')

/** Matched warnings for a session — shown once when it is added to the plan. */
export function needConflicts(session: { id: string; room: string }): string[] {
  return getAccessIcons(session).filter((i) => i.match && !isWanted(i.key)).map((i) => i.label)
}

/** How well a session fits the user's needs: + for captions/ASL they asked for, − for rooms that work against them. */
export function needsFit(session: { id: string; room: string }): number {
  const needs = userNeeds(); if (!needs.length) return 0
  return getAccessIcons(session).reduce((sum, i) => !i.match ? sum : sum + (i.key === 'captions' || i.key === 'asl' ? 1 : -1), 0)
}

/** Full text list for the session page. */
/** Grey (off) = this session does not have it. `request` = available if asked for in advance (black, not grey). */
type DetailRow = { key: AccessKey | 'recorded' | 'none'; label: string; off?: boolean; request?: boolean; match?: boolean }
export function getAccessDetails(session: { id: string; room: string }): DetailRow[] {
  const a = accessOf(session.id)
  const rows: DetailRow[] = [
    a.captions ? { key: 'captions', label: 'Live captions on screen' } : { key: 'captions', label: 'No live captions', off: true },
    a.asl ? { key: 'asl', label: 'ASL interpreters booked' } : { key: 'asl', label: 'ASL on request (by March 12)', request: true },
    a.recorded ? { key: 'recorded', label: 'Recorded, with captions afterwards' } : { key: 'recorded', label: 'Not recorded', off: true },
  ]
  if (a.sensory.includes('loud')) rows.push({ key: 'sensory', label: 'Loud sound during demos' })
  if (a.sensory.includes('flashing')) rows.push({ key: 'flashing', label: 'Flashing lights' })
  const needs = userNeeds()
  return rows.map((r) => ({ ...r, match: !r.off && r.key !== 'recorded' && r.key !== 'none' && needs.includes(NEED_OF[r.key as AccessKey]) }))
}

/** Static pages (Map, My, Awards) get the same icons as HTML via window.CHI.accessIconsHTML. */
export const ACCESS_ICON_SVG: Record<AccessKey | 'recorded', string> = {
  captions: '<rect x="3" y="5.5" width="18" height="13"/><path d="M10.6 10.3a2.3 2.3 0 1 0 0 3.4M17.1 10.3a2.3 2.3 0 1 0 0 3.4"/>',
  asl: '<path d="M8.2 12.6V6.4a1.15 1.15 0 0 1 2.3 0v5M10.5 11V5.2a1.15 1.15 0 0 1 2.3 0V11M12.8 11V6.1a1.15 1.15 0 0 1 2.3 0V12M15.1 12V8.6a1.15 1.15 0 0 1 2.3 0v5.3a6 6 0 0 1-6 6h-.4a5 5 0 0 1-4-2l-2.6-3.6a1.25 1.25 0 0 1 1.9-1.6l1.9 2"/>',
  sensory: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  flashing: '<path d="M13.5 3 5.5 13.5h6L10.5 21l8-10.5h-6z"/>',
  crowded: '<circle cx="8" cy="8" r="2.5"/><path d="M3 19c0-3 2.2-5 5-5s5 2 5 5"/><circle cx="16.5" cy="9" r="2"/><path d="M15 14.3c3-.6 6 1.2 6 4.7"/>',
  'no-step-free': '<path d="M3 19h4v-4h4v-4h4V7h6"/><path d="M4 4l16 16"/>',
  recorded: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
}

const svg = (key: AccessKey | 'recorded', size = 16) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ACCESS_ICON_SVG[key]}</svg>`

/** onlyMatch: show just the icons that concern the visitor's own access needs (Recommendations). */
export function accessIconsHTML(sessionId: string, room: string, onlyMatch = false): string {
  const icons = getAccessIcons({ id: sessionId, room }).filter((i) => !onlyMatch || i.match)
  if (!icons.length) return ''
  return '<ul class="acc-icons" aria-label="Access">' + icons.map((i) => {
    const tip = i.match ? `${i.label} · ${matchNote(i.key)}` : i.label
    return `<li class="acc-${i.key}${i.match ? ' is-match' : ''}" data-tip="${tip}"><span class="sr-only">${tip}</span>${svg(i.key)}</li>`
  }).join('') + '</ul>'
}
export const accessIconSVG = svg
export function accessLabels(sessionId: string, room: string): string[] { return getAccessIcons({ id: sessionId, room }).map((i) => i.label) }
