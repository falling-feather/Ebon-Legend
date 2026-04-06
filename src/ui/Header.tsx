import type { GameSceneId } from '../game/types'
import './header.css'

export interface HeaderLocation {
  id: GameSceneId
  label: string
}

export function Header(props: {
  locations: HeaderLocation[]
  activeScene: GameSceneId
  onTravel: (scene: GameSceneId) => void
}) {
  const { locations, activeScene, onTravel } = props

  if (locations.length <= 1) return null

  return (
    <div className="header">
      {locations.map((loc, i) => (
        <div
          key={loc.id}
          className={
            'headerButton' +
            (loc.id === activeScene ? ' selected' : '') +
            (i === 0 ? ' first' : '')
          }
          onClick={() => {
            if (loc.id !== activeScene) onTravel(loc.id)
          }}
        >
          {loc.label}
        </div>
      ))}
      <div className="clear" />
    </div>
  )
}
