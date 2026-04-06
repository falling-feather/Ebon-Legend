import { useEffect, useState } from 'react'
import type { Engine } from '../../game/engine/Engine'
import { GameButton } from '../GameButton'
import { StoresPanel } from '../StoresPanel'
import './scene.css'
import {
  eatMeat,
  buyBoxerPerk,
  drinkWater,
  gatherWood,
  hunt,
  punch,
  stokeFire,
} from '../../game/modules/RoomModule'
import { t } from '../../i18n/i18n'

function getNumber(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

const FIRE_LABELS = ['dead', 'smoldering', 'flickering', 'burning', 'roaring']
function fireLabel(fire: number): string {
  if (fire <= 0) return FIRE_LABELS[0]
  if (fire <= 15) return FIRE_LABELS[1]
  if (fire <= 40) return FIRE_LABELS[2]
  if (fire <= 70) return FIRE_LABELS[3]
  return FIRE_LABELS[4]
}

const TEMP_LABELS = ['freezing', 'cold', 'mild', 'warm', 'hot']
function tempLabel(temp: number): string {
  if (temp <= 10) return TEMP_LABELS[0]
  if (temp <= 30) return TEMP_LABELS[1]
  if (temp <= 50) return TEMP_LABELS[2]
  if (temp <= 75) return TEMP_LABELS[3]
  return TEMP_LABELS[4]
}

export function RoomPlaceholder(props: { engine: Engine }) {
  const { engine } = props
  const [, setRenderTick] = useState(0)

  useEffect(() => {
    return engine.bus.subscribe('stateUpdate', () => setRenderTick((x) => x + 1))
  }, [engine])

  const state = engine.getState()
  const sm = engine.stateManager

  const temperature = getNumber(state.game.temperature)
  const fire = getNumber(state.game.fire)
  const wood = getNumber(state.stores.wood)
  const gameOver = Boolean(state.features['gameOver'])

  const perksUnknown = state.character['perks']
  const boxer =
    perksUnknown && typeof perksUnknown === 'object' && !Array.isArray(perksUnknown)
      ? Boolean((perksUnknown as Record<string, unknown>)['boxer'])
      : false
  const meat = getNumber(state.stores.meat)
  const canBuyBoxer = !boxer && meat >= 3

  return (
    <div className="roomPanel">
      <div className="roomDescription">
        {gameOver ? (
          <div>{t('room.status.gameOver')}</div>
        ) : (
          <>
            <div>
              {t('room.fire.' + fireLabel(fire))}
            </div>
            <div>
              {t('room.temp.' + tempLabel(temperature))}
            </div>
          </>
        )}
      </div>

      <div className="roomButtons buildButtons">
        <GameButton
          label={t('btn.stokeFire')}
          onClick={() => stokeFire(sm)}
          disabled={wood <= 0 || gameOver}
          tooltip={t('tooltip.stokeFire')}
          engine={engine}
          cooldownKey="stokeFire"
        />
        <GameButton
          label={t('btn.gatherWood')}
          onClick={() => gatherWood(sm)}
          disabled={gameOver}
          engine={engine}
          cooldownKey="gatherWood"
        />
        <GameButton
          label={t('btn.hunt')}
          onClick={() => hunt(sm)}
          disabled={wood <= 0 || gameOver}
          engine={engine}
          cooldownKey="hunt"
        />
      </div>

      <div className="roomButtons craftButtons">
        <GameButton
          label={t('btn.eatMeat')}
          onClick={() => eatMeat(sm)}
          disabled={meat <= 0 || gameOver}
          engine={engine}
        />
        <GameButton
          label={t('btn.drinkWater')}
          onClick={() => drinkWater(sm)}
          disabled={getNumber(state.stores.water) <= 0 || gameOver}
          engine={engine}
        />
      </div>

      <div className="roomButtons buyButtons">
        <GameButton
          label={t('btn.punch')}
          onClick={() => punch(sm)}
          disabled={gameOver}
          engine={engine}
        />
        <GameButton
          label={t('btn.learnBoxer')}
          onClick={() => buyBoxerPerk(sm)}
          disabled={!canBuyBoxer || gameOver}
          tooltip={t('tooltip.learnBoxer')}
          engine={engine}
        />
      </div>

      <StoresPanel engine={engine} />
    </div>
  )
}
