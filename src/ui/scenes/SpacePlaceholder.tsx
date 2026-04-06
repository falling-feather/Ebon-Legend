import { useEffect, useState } from 'react'
import type { Engine } from '../../game/engine/Engine'
import { GameButton } from '../GameButton'
import './scene.css'
import { advanceSpace } from '../../game/modules/SpaceModule'
import { t } from '../../i18n/i18n'

function getNumber(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

const ALTITUDE_LABELS = [
  { min: 0, label: 'ground' },
  { min: 10, label: 'low atmosphere' },
  { min: 30, label: 'high atmosphere' },
  { min: 50, label: 'low orbit' },
  { min: 70, label: 'mid orbit' },
  { min: 90, label: 'high orbit' },
  { min: 100, label: 'escape velocity' },
]

function getAltitudeLabel(altitude: number): string {
  let label = ALTITUDE_LABELS[0].label
  for (const entry of ALTITUDE_LABELS) {
    if (altitude >= entry.min) label = entry.label
  }
  return label
}

export function SpacePlaceholder(props: { engine: Engine }) {
  const { engine } = props
  const [, setRenderTick] = useState(0)

  useEffect(() => {
    return engine.bus.subscribe('stateUpdate', () => setRenderTick((x) => x + 1))
  }, [engine])

  const state = engine.getState()
  const sm = engine.stateManager
  const altitude = getNumber(state.game['space.altitude'])
  const speed = getNumber(state.game['space.speed'])
  const shipHP = getNumber(state.game['space.shipHP'])
  const debris = getNumber(state.game['space.debris'])
  const launched = Boolean(state.game['spaceShip.launched'])
  const won = Boolean(state.features['spaceWon'])
  const crashed = Boolean(state.features['spaceCrashed'])

  return (
    <div className="spacePanel">
      <div>{t('space.desc')}</div>

      {won && (
        <div style={{ marginTop: 20, fontWeight: 'bold' }}>
          {t('space.won')}
        </div>
      )}

      {crashed && (
        <div style={{ marginTop: 20, fontWeight: 'bold' }}>
          {t('space.crashed')}
        </div>
      )}

      {launched && !won && !crashed && (
        <>
          <div style={{ marginTop: 10 }}>
            <div>{t('space.altitudeLabel')}: {getAltitudeLabel(altitude)} ({altitude.toFixed(0)})</div>
            <div>{t('space.speedLabel')}: {speed.toFixed(1)}</div>
            <div>{t('space.hullLabel')}: {shipHP.toFixed(0)}</div>
            <div>{t('space.debrisLabel')}: {debris}</div>
          </div>

          <div style={{ marginTop: 20 }}>
            <GameButton
              label={t('btn.dodgeLeft')}
              onClick={() => sm.set('game["space.dodgeDir"]', 'left', true)}
              engine={engine}
            />
            <GameButton
              label={t('btn.dodgeRight')}
              onClick={() => sm.set('game["space.dodgeDir"]', 'right', true)}
              engine={engine}
            />
          </div>
        </>
      )}

      {!launched && !won && (
        <div style={{ marginTop: 20 }}>
          <GameButton
            label={t('btn.advanceSpace')}
            onClick={() => advanceSpace(sm)}
            engine={engine}
          />
        </div>
      )}
    </div>
  )
}
