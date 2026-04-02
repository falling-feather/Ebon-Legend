import { useEffect, useState } from 'react'
import type { Engine } from '../../game/engine/Engine'
import './scene.css'
import { buildHut, getCurrentCellDescription, movePlayer, startWoodProduction } from '../../game/modules/OutsideModule'
import { punch } from '../../game/modules/RoomModule'
import { t, tf } from '../../i18n/i18n'

function getNumber(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

export function OutsidePlaceholder(props: { engine: Engine }) {
  const { engine } = props
  const [renderTick, setRenderTick] = useState(0)

  useEffect(() => {
    const unsub = engine.bus.subscribe('stateUpdate', () => {
      setRenderTick((x) => x + 1)
    })
    return unsub
  }, [engine])

  const state = engine.getState()
  const population = getNumber(state.game['population'])
  const hutCount = (() => {
    const buildings = state.game['buildings']
    if (!buildings || typeof buildings !== 'object' || Array.isArray(buildings)) return 0
    const hut = (buildings as Record<string, unknown>)['hut']
    return getNumber(hut)
  })()

  const wood = getNumber(state.stores.wood)
  const water = getNumber(state.stores.water)
  const meat = getNumber(state.stores.meat)

  const temperature = getNumber(state.game.temperature)
  const hp = getNumber(state.character.hp)
  const hunger = getNumber(state.character.hunger)
  const thirst = getNumber(state.character.thirst)

  const worldX = getNumber(state.game['world.playerX'])
  const worldY = getNumber(state.game['world.playerY'])

  const cellDesc = getCurrentCellDescription(engine.stateManager)

  const incomeRecord = state.income as Record<string, unknown>
  const woodGatherer = incomeRecord['woodGatherer']
  const woodGathererTimeLeft = (() => {
    if (!woodGatherer || typeof woodGatherer !== 'object' || Array.isArray(woodGatherer)) return null
    const v = (woodGatherer as Record<string, unknown>)['timeLeft']
    return typeof v === 'number' ? v : null
  })()

  const combat = state.combat as Record<string, unknown>
  const enemyHP = getNumber(combat.enemyHP)
  const enemyMaxHP = getNumber(combat.enemyMaxHP)

  const combatActive = Boolean(state.features['combatActive'])

  const lastLog = (() => {
    const log = (state.playStats as Record<string, unknown>)['log']
    if (!log || !Array.isArray(log)) return ''
    const last = log.length ? log[log.length - 1] : ''
    return typeof last === 'string' ? last : ''
  })()

  return (
    <div className="scene">
      <div className="sceneTitle">{t('scene.outside')}</div>
      <p className="sceneParagraph">
        {t('outside.intro')}
        {'\n'}
        {t('label.population')}: {population} | {t('label.huts')}: {hutCount}
        {'\n'}
        {t('label.temperature')}: {temperature.toFixed(1)}
        {'\n'}
        {t('label.hp')}: {hp.toFixed(1)} | {t('label.hunger')}: {hunger.toFixed(1)} | {t('label.thirst')}: {thirst.toFixed(1)}
        {'\n'}
        {t('label.wood')}: {wood} | {t('label.water')}: {water} | {t('label.meat')}: {meat}
        {'\n'}
        {t('label.woodGatherer')}: {woodGathererTimeLeft == null ? t('label.off') : tf('label.inSeconds', woodGathererTimeLeft.toFixed(0))}
        {'\n'}
        {t('label.position')}: ({worldX}, {worldY}) | {t('label.cell')}: {cellDesc}
        {combatActive ? `\n${t('label.combat')}: ${t('label.enemy')} ${enemyHP.toFixed(0)}/${enemyMaxHP.toFixed(0)}` : ''}
        {lastLog ? `\nlog: ${lastLog}` : ''}
      </p>

      <div style={{ height: 12 }} />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button className="menuBtn" onClick={() => buildHut(engine.stateManager)}>
          {t('btn.buildHut')}
        </button>
        <button className="menuBtn" onClick={() => startWoodProduction(engine.stateManager)}>
          {t('btn.startWoodWorker')}
        </button>
      </div>

      <div style={{ height: 10 }} />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <button className="menuBtn" onClick={() => movePlayer(engine.stateManager, 'up')}>
          {t('btn.moveUp')}
        </button>
        <button className="menuBtn" onClick={() => movePlayer(engine.stateManager, 'left')}>
          {t('btn.moveLeft')}
        </button>
        <button className="menuBtn" onClick={() => movePlayer(engine.stateManager, 'right')}>
          {t('btn.moveRight')}
        </button>
        <button className="menuBtn" onClick={() => movePlayer(engine.stateManager, 'down')}>
          {t('btn.moveDown')}
        </button>

        {combatActive ? (
          <button className="menuBtn" onClick={() => punch(engine.stateManager)}>
            {t('btn.punchEnemy')}
          </button>
        ) : null}
      </div>

      <div style={{ height: 10 }} />

      <div style={{ fontFamily: 'var(--adr-mono)', color: 'rgba(255,255,255,0.55)', fontSize: 12 }}>
        {t('debug.renderSync')}
      </div>
      <div data-render-tick={renderTick} />
    </div>
  )
}

