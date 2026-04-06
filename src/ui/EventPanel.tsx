import { GameButton } from './GameButton'
import type { Engine } from '../game/engine/Engine'
import './eventPanel.css'

export interface EventScene {
  text?: string[]
  buttons?: EventButton[]
  combat?: boolean
}

export interface EventButton {
  label: string
  onClick: () => void
  disabled?: boolean
  tooltip?: string
  cooldownKey?: string
}

export interface ActiveEvent {
  title: string
  scene: EventScene
}

export function EventPanel(props: {
  event: ActiveEvent | null
  engine: Engine
  darkMode?: boolean
}) {
  const { event, engine, darkMode } = props
  if (!event) return null

  return (
    <div className={'eventPanel' + (darkMode ? ' noMask' : '')}>
      <div className="eventTitle">{event.title}</div>
      <div id="description">
        {event.scene.text?.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
      <div id="buttons" className="clear">
        {event.scene.buttons?.map((btn, i) => (
          <GameButton
            key={i}
            label={btn.label}
            onClick={btn.onClick}
            disabled={btn.disabled}
            tooltip={btn.tooltip}
            cooldownKey={btn.cooldownKey}
            engine={engine}
          />
        ))}
      </div>
      <div className="clear" />
    </div>
  )
}
