import { useEffect, useState } from 'react'
import type { Engine } from '../../game/engine/Engine'
import './scene.css'
import { boardShip } from '../../game/modules/ShipModule'

function getNumber(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

export function ShipPlaceholder(props: { engine: Engine }) {
  const { engine } = props
  const [renderTick, setRenderTick] = useState(0)

  useEffect(() => {
    const unsub = engine.bus.subscribe('stateUpdate', () => {
      setRenderTick((x) => x + 1)
    })
    return unsub
  }, [engine])

  const state = engine.getState()
  const hull = getNumber(state.game['spaceShip.hull'])
  const thrusters = getNumber(state.game['spaceShip.thrusters'])
  const seenShip = getNumber(state.game['spaceShip.seenShip'])

  return (
    <div className="scene">
      <div className="sceneTitle">Ship</div>
      <p className="sceneParagraph">
        hull: {hull}
        {'\n'}
        thrusters: {thrusters}
        {'\n'}
        seenShip: {seenShip}
      </p>
      <div style={{ height: 12 }} />
      <button className="menuBtn" onClick={() => boardShip(engine.stateManager)}>
        Board ship
      </button>
      <div style={{ height: 10 }} />
      <div style={{ fontFamily: 'var(--adr-mono)', color: 'rgba(255,255,255,0.55)', fontSize: 12 }}>
        (Render sync: stateUpdate bus, renderTick={renderTick})
      </div>
    </div>
  )
}

