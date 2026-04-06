import { useEffect, useState } from 'react'
import type { Engine } from '../../game/engine/Engine'
import { GameButton } from '../GameButton'
import './scene.css'
import { reinforceHull, upgradeThrusters, liftOff, canLiftOff, MAX_HULL, MAX_THRUSTERS } from '../../game/modules/ShipModule'
import { t } from '../../i18n/i18n'

function getNumber(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

export function ShipPlaceholder(props: { engine: Engine }) {
  const { engine } = props
  const [, setRenderTick] = useState(0)

  useEffect(() => {
    return engine.bus.subscribe('stateUpdate', () => setRenderTick((x) => x + 1))
  }, [engine])

  const state = engine.getState()
  const sm = engine.stateManager
  const hull = getNumber(state.game['spaceShip.hull'])
  const thrusters = getNumber(state.game['spaceShip.thrusters'])
  const alloy = getNumber((state.stores as Record<string, unknown>)['alien alloy'])
  const launched = Boolean(state.game['spaceShip.launched'])

  return (
    <div className="shipPanel">
      <div>{t('ship.desc')}</div>
      <div style={{ marginTop: 10 }}>
        <div>{t('label.hull')}: {hull} / {MAX_HULL}</div>
        <div>{t('label.thrusters')}: {thrusters} / {MAX_THRUSTERS}</div>
        <div>{t('item.alien alloy')}: {alloy}</div>
      </div>
      <div style={{ marginTop: 20 }}>
        <GameButton
          label={t('btn.reinforceHull')}
          onClick={() => reinforceHull(sm)}
          disabled={alloy < 1 || hull >= MAX_HULL || launched}
          tooltip={`-1 ${t('item.alien alloy')}`}
          engine={engine}
          cooldownKey="reinforceHull"
        />
        <GameButton
          label={t('btn.upgradeEngine')}
          onClick={() => upgradeThrusters(sm)}
          disabled={alloy < 1 || thrusters >= MAX_THRUSTERS || launched}
          tooltip={`-1 ${t('item.alien alloy')}`}
          engine={engine}
          cooldownKey="upgradeEngine"
        />
        <GameButton
          label={t('btn.liftOff')}
          onClick={() => liftOff(sm)}
          disabled={!canLiftOff(sm) || launched}
          engine={engine}
          cooldownKey="liftOff"
        />
      </div>
      {launched && (
        <div style={{ marginTop: 10, fontWeight: 'bold' }}>
          {t('ship.launched')}
        </div>
      )}
    </div>
  )
}
