import { useEffect, useState } from 'react'
import type { Engine } from '../../game/engine/Engine'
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

export function RoomPlaceholder(props: { engine: Engine }) {
  const { engine } = props
  const [renderTick, setRenderTick] = useState(0)

  useEffect(() => {
    const unsub = engine.bus.subscribe('stateUpdate', () => {
      setRenderTick((x) => x + 1)
    })
    return unsub
  }, [engine])

  const state = engine.getState()

  const temperature = getNumber(state.game.temperature)
  const fire = getNumber(state.game.fire)

  const hp = getNumber(state.character.hp)
  const hunger = getNumber(state.character.hunger)
  const thirst = getNumber(state.character.thirst)

  const wood = getNumber(state.stores.wood)
  const water = getNumber(state.stores.water)
  const meat = getNumber(state.stores.meat)

  const enemyHP = getNumber(state.combat.enemyHP)
  const enemyMaxHP = getNumber(state.combat.enemyMaxHP)

  const perksUnknown = state.character['perks']
  const boxer =
    perksUnknown && typeof perksUnknown === 'object' && !Array.isArray(perksUnknown)
      ? Boolean((perksUnknown as Record<string, unknown>)['boxer'])
      : false
  const canBuyBoxer = !boxer && meat >= 3

  const statusLine = state.features['gameOver']
    ? t('room.status.gameOver')
    : hp <= 25
      ? t('room.status.weak')
      : t('room.status.ok')

  return (
    <div className="scene">
      <div className="sceneTitle">{t('scene.room')}</div>
      <p className="sceneParagraph">
        {statusLine}
        {'\n'}
        {t('label.temperature')}: {temperature.toFixed(1)} | {t('label.fire')}: {fire.toFixed(1)}
        {'\n'}
        {t('label.hp')}: {hp.toFixed(1)} | {t('label.hunger')}: {hunger.toFixed(1)} | {t('label.thirst')}: {thirst.toFixed(1)}
        {'\n'}
        {t('label.wood')}: {wood} | {t('label.water')}: {water} | {t('label.meat')}: {meat}
        {'\n'}
        {t('label.enemy')}: {enemyHP}/{enemyMaxHP}
      </p>

      <div style={{ height: 12 }} />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button className="menuBtn" onClick={() => stokeFire(engine.stateManager)}>
          {t('btn.stokeFire')}
        </button>
        <button className="menuBtn" onClick={() => gatherWood(engine.stateManager)}>
          {t('btn.gatherWood')}
        </button>
        <button className="menuBtn" onClick={() => hunt(engine.stateManager)}>
          {t('btn.hunt')}
        </button>
        <button className="menuBtn" onClick={() => eatMeat(engine.stateManager)}>
          {t('btn.eatMeat')}
        </button>
        <button className="menuBtn" onClick={() => drinkWater(engine.stateManager)}>
          {t('btn.drinkWater')}
        </button>
        <button className="menuBtn" onClick={() => punch(engine.stateManager)}>
          {t('btn.punch')}
        </button>
        <button
          className="menuBtn"
          onClick={() => buyBoxerPerk(engine.stateManager)}
          disabled={!canBuyBoxer}
        >
          {t('btn.learnBoxer')}
        </button>
      </div>

      <div style={{ height: 10 }} />

      <p className="sceneParagraph" style={{ color: 'rgba(255,255,255,0.6)' }}>
        {t('room.tip')}
      </p>
      <div style={{ height: 6 }} />
      <div style={{ fontFamily: 'var(--adr-mono)', color: 'rgba(255,255,255,0.55)', fontSize: 12 }}>
        {t('debug.renderSync')}
      </div>
      <div data-render-tick={renderTick} />
    </div>
  )
}

