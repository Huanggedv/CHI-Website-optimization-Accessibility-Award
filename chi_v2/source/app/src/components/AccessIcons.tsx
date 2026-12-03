import { accessIconSVG, getAccessDetails, getAccessIcons, isWanted, matchNote } from '../lib/access'
import type { Session } from '../types'

/** A session's access icons: captions, ASL, sensory warning, crowding, step-free. Only what applies. */
export function AccessIcons({ session }: { session: Session }) {
  const icons = getAccessIcons(session)
  if (!icons.length) return null
  return (
    <ul className="acc-icons" aria-label="Access">
      {icons.map((icon) => {
        const tip = icon.match ? `${icon.label} · ${matchNote(icon.key)}` : icon.label
        return (
          <li key={icon.key} className={`acc-${icon.key}${icon.match ? ' is-match' : ''}`} data-tip={tip}>
            <span className="sr-only">{tip}</span>
            <span dangerouslySetInnerHTML={{ __html: accessIconSVG(icon.key) }} />
          </li>
        )
      })}
    </ul>
  )
}

/** Session page: every access detail in words. */
export function AccessDetails({ session }: { session: Session }) {
  return (
    <ul className="acc-details">
      {getAccessDetails(session).map((row) => (
        <li key={row.key + row.label} className={row.off ? 'is-off' : row.match ? 'is-match' : ''}>
          <span className="acc-glyph" dangerouslySetInnerHTML={{ __html: accessIconSVG(row.key === 'none' ? 'captions' : row.key, 18) }} />
          <span>{row.label}{row.match && <NeedMark wanted={isWanted(row.key) && !row.request} note={matchNote(row.key, row.request)} />}</span>
        </li>
      ))}
    </ul>
  )
}

/** After the words on the session page: lime tick = you asked for this; black ! = you asked to avoid this. */
export function NeedMark({ wanted, note: given }: { wanted: boolean; note?: string }) {
  const note = given || (wanted ? 'You asked for this' : 'You asked to avoid this')
  return (
    <span className={`acc-mark ${wanted ? 'is-yes' : 'is-no'}`} title={note}>
      <svg viewBox="0 0 12 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {wanted ? <path d="M3 6.2 5 8.2 9 4" /> : <path d="M6 3v3.6M6 9h.01" />}
      </svg>
      <span className="sr-only"> · {note}</span>
    </span>
  )
}
