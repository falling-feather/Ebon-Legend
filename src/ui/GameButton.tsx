import { useEffect, useState } from 'react'
import type { Engine } from '../game/engine/Engine'
import './gameButton.css'

export interface GameButtonProps {
  label: string
  onClick: () => void
  cooldownKey?: string
  disabled?: boolean
  tooltip?: string
  engine?: Engine
  width?: number
}

export function GameButton(props: GameButtonProps) {
  const { label, onClick, cooldownKey, disabled, tooltip, engine, width } = props
  const [cooldownPct, setCooldownPct] = useState(0)

  useEffect(() => {
    if (!engine || !cooldownKey) return
    const unsub = engine.bus.subscribe('stateUpdate', () => {
      const cd = engine.getState().cooldown[cooldownKey]
      if (typeof cd === 'number' && cd > 0) {
        const max = (engine.getState().cooldown[cooldownKey + '.max'] as number) || cd
        setCooldownPct(Math.min(100, (cd / max) * 100))
      } else {
        setCooldownPct(0)
      }
    })
    return unsub
  }, [engine, cooldownKey])

  const isDisabled = disabled || cooldownPct > 0
  const style = width ? { width: `${width}px` } : undefined

  return (
    <div
      className={'gameButton' + (isDisabled ? ' disabled' : '')}
      onClick={isDisabled ? undefined : onClick}
      style={style}
    >
      {cooldownPct > 0 && (
        <div className="cooldownBar" style={{ width: `${cooldownPct}%` }} />
      )}
      {label}
      {tooltip && (
        <div className="tooltip bottom right">
          {tooltip}
        </div>
      )}
    </div>
  )
}
