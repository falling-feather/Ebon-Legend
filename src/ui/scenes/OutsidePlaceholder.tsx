import { useEffect, useState } from 'react'
import type { Engine } from '../../game/engine/Engine'
import { GameButton } from '../GameButton'
import './scene.css'
import { buildHut, startWoodProduction } from '../../game/modules/OutsideModule'
import { t } from '../../i18n/i18n'

function getNumber(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

export function OutsidePlaceholder(props: { engine: Engine }) {
  const { engine } = props
  const [, setRenderTick] = useState(0)

  useEffect(() => {
    return engine.bus.subscribe('stateUpdate', () => setRenderTick((x) => x + 1))
  }, [engine])

  const state = engine.getState()
  const sm = engine.stateManager

  const population = getNumber(state.game['population'])
  const hutCount = (() => {
    const buildings = state.game['buildings']
    if (!buildings || typeof buildings !== 'object' || Array.isArray(buildings)) return 0
    const hut = (buildings as Record<string, unknown>)['hut']
    return getNumber(hut)
  })()

  const wood = getNumber(state.stores.wood)
  const water = getNumber(state.stores.water)

  const gameOver = Boolean(state.features['gameOver'])

  return (
    <div className="outsidePanel">
      <div>
        {t('outside.desc')}
      </div>

      <div style={{ marginTop: 20 }}>
        <GameButton
          label={t('btn.gatherWood')}
          onClick={() => {
            sm.add('stores["wood"]', 1)
          }}
          disabled={gameOver}
          engine={engine}
          cooldownKey="gatherOutside"
        />
        <GameButton
          label={t('btn.checkTraps')}
          onClick={() => {
            sm.add('stores["meat"]', 1)
          }}
          disabled={gameOver}
          engine={engine}
          cooldownKey="checkTraps"
        />
      </div>

      <div style={{ marginTop: 20 }}>
        <GameButton
          label={t('btn.buildHut')}
          onClick={() => buildHut(sm)}
          disabled={wood < 5 || gameOver}
          tooltip={`-5 ${t('item.wood')}`}
          engine={engine}
          cooldownKey="buildHut"
        />
        <GameButton
          label={t('btn.buildTrap')}
          onClick={() => {
            /* TODO: build trap */
          }}
          disabled={wood < 10 || gameOver}
          tooltip={`-10 ${t('item.wood')}`}
          engine={engine}
          cooldownKey="buildTrap"
        />
        <GameButton
          label={t('btn.startWoodWorker')}
          onClick={() => startWoodProduction(sm)}
          disabled={water < 1 || gameOver}
          tooltip={`-1 ${t('item.water')}`}
          engine={engine}
        />
      </div>

      <div className="villageBox" data-legend={t('outside.village')}>
        <div className="storeRow">
          <div className="row_key">{t('label.huts')}</div>
          <div className="row_val">{hutCount}</div>
          <div className="clear" />
        </div>
        <div className="storeRow">
          <div className="row_key">{t('label.population')}</div>
          <div className="row_val">{population}</div>
          <div className="clear" />
        </div>
      </div>
    </div>
  )
}
