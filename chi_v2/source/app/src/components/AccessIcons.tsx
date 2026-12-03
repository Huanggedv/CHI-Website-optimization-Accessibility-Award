import { accessIconSVG, getAccessDetails, getAccessIcons } from '../lib/access'
import type { Session } from '../types'

/** A session's access icons: captions, ASL, sensory warning, crowding, step-free. Only what applies. */
export function AccessIcons({ session }: { session: Session }) {
  const icons = getAccessIcons(session)
  if (!icons.length) return null
  return (
    <ul className="acc-icons" aria-label="Access">
      {icons.map((icon) => (
        <li key={icon.key} className={`acc-${icon.key}${icon.match ? ' is-match' : ''}`} data-tip={icon.label}>
          <span className="sr-only">{icon.label}</span>
          <span dangerouslySetInnerHTML={{ __html: accessIconSVG(icon.key) }} />
        </li>
      ))}
    </ul>
  )
}

/** Session page: every access detail in words. */
export function AccessDetails({ session }: { session: Session }) {
  return (
    <ul className="acc-details">
      {getAccessDetails(session).map((row) => (
        <li key={row.key + row.label} className={row.off ? 'is-off' : ''}>
          <span dangerouslySetInnerHTML={{ __html: accessIconSVG(row.key === 'none' ? 'captions' : row.key, 18) }} />
          <span>{row.label}</span>
        </li>
      ))}
    </ul>
  )
}
