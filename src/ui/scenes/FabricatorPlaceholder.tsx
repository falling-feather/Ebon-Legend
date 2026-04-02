import { useEffect, useState } from 'react'
import type { Engine } from '../../game/engine/Engine'
import './scene.css'
import { fabricateSteel } from '../../game/modules/FabricatorModule'
import { t } from '../../i18n/i18n'

function getNumber(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

export function FabricatorPlaceholder(props: { engine: Engine }) {
  const { engine } = props
  const [renderTick, setRenderTick] = useState(0)

  useEffect(() => {
    const unsub = engine.bus.subscribe('stateUpdate', () => {
      setRenderTick((x) => x + 1)
    })
    return unsub
  }, [engine])

  const state = engine.getState()
  const wood = getNumber(state.stores.wood)
  const iron = getNumber((state.stores as Record<string, unknown>)['iron'])
  const steel = getNumber((state.stores as Record<string, unknown>)['steel'])

  const canCraft = wood >= 2 && iron >= 1

  return (
    <div className="scene">
      <div className="sceneTitle">{t('scene.fabricator')}</div>
      <p className="sceneParagraph">
        {t('label.supplies')}:
        {'\n'}
        {t('label.wood')}: {wood} | {t('label.iron')}: {iron} | {t('label.steel')}: {steel}
      </p>
      <div style={{ height: 12 }} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button
          className="menuBtn"
          onClick={() => fabricateSteel(engine.stateManager)}
          disabled={!canCraft}
        >
          {t('btn.fabricateSteel')}
        </button>
      </div>
      <div style={{ height: 10 }} />
      <div style={{ fontFamily: 'var(--adr-mono)', color: 'rgba(255,255,255,0.55)', fontSize: 12 }}>
        {t('debug.renderSync')}
      </div>
      <div data-render-tick={renderTick} />
    </div>
  )
}

