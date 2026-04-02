import { useEffect, useState } from 'react'
import type { Engine } from '../../game/engine/Engine'
import './scene.css'
import { advanceSpace } from '../../game/modules/SpaceModule'

function getNumber(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

export function SpacePlaceholder(props: { engine: Engine }) {
  const { engine } = props
  const [renderTick, setRenderTick] = useState(0)

  useEffect(() => {
    const unsub = engine.bus.subscribe('stateUpdate', () => {
      setRenderTick((x) => x + 1)
    })
    return unsub
  }, [engine])

  const state = engine.getState()
  const progress = getNumber(state.game['space.progress'])

  return (
    <div className="scene">
      <div className="sceneTitle">Space</div>
      <p className="sceneParagraph">
        progress: {progress}
        {'\n'}
        Minimal endgame placeholder—extend story/events later.
      </p>
      <div style={{ height: 12 }} />
      <button className="menuBtn" onClick={() => advanceSpace(engine.stateManager)}>
        Advance (+1 progress)
      </button>
      <div style={{ height: 10 }} />
      <div style={{ fontFamily: 'var(--adr-mono)', color: 'rgba(255,255,255,0.55)', fontSize: 12 }}>
        (Render sync: stateUpdate bus, renderTick={renderTick})
      </div>
    </div>
  )
}

