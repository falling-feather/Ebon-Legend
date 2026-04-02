import type { GameSceneId } from '../types'
import type { SceneModule } from './RoomModule'
import type { StateManager } from '../state/StateManager'
import { ensureWorld, describeCell, enterCell, getCellType } from './world/WorldModule'
import { moveOnGrid } from './world/PathModule'

export const OutsideModule: SceneModule = {
  id: 'outside' satisfies GameSceneId,
  getTitle: () => 'Outside',
  onEnter: ({ stateManager }) => {
    ensureOutsideDefaults(stateManager)
  },
  onTick: ({ stateManager, tickCount }) => {
    tickOutside(stateManager, tickCount)
  },
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function ensureNumber(stateManager: StateManager, path: string, def: number) {
  const v = stateManager.get(path)
  if (typeof v !== 'number') stateManager.set(path, def, true)
}

function num(stateManager: StateManager, path: string): number {
  const v = stateManager.get(path, true)
  return typeof v === 'number' ? v : 0
}

function ensureOutsideDefaults(stateManager: StateManager) {
  ensureNumber(stateManager, 'game["population"]', 0)
  ensureNumber(stateManager, 'game["buildings"]["hut"]', 0)
  ensureNumber(stateManager, 'game["temperature"]', 0)

  // If switching from Room, ensure survival stats exist (Room should set them onEnter).
  ensureNumber(stateManager, 'character["hp"]', 100)
  ensureNumber(stateManager, 'character["hunger"]', 10)
  ensureNumber(stateManager, 'character["thirst"]', 10)

  // Stop with a clean income table; UI will add workers.
  const income = stateManager.get('income')
  if (!income || typeof income !== 'object') {
    stateManager.set('income', {}, true)
  }

  ensureWorld(stateManager)
}

function tickOutside(stateManager: StateManager, tickCount: number) {
  if (stateManager.get('features["gameOver"]')) return

  const combatActive = Boolean(stateManager.get('features["combatActive"]'))
  const enemyHP = num(stateManager, 'combat["enemyHP"]')
  const enemyMax = num(stateManager, 'combat["enemyMaxHP"]')

  let temperature = num(stateManager, 'game["temperature"]')
  let hunger = num(stateManager, 'character["hunger"]')
  let thirst = num(stateManager, 'character["thirst"]')
  let hp = num(stateManager, 'character["hp"]')

  // Outside is colder, temperature decays faster.
  temperature = clamp(temperature - tickCount * 0.55, 0, 100)
  stateManager.set('game["temperature"]', temperature, true)

  // Hunger/thirst rise faster outdoors.
  hunger += tickCount * 0.25
  thirst += tickCount * 0.28

  const coldDanger = temperature <= 5 ? 1 : 0
  const hungerDanger = hunger > 80 ? (hunger - 80) / 20 : 0
  const thirstDanger = thirst > 80 ? (thirst - 80) / 20 : 0
  const danger = coldDanger + hungerDanger + thirstDanger

  if (danger > 0) {
    hp = hp - tickCount * (1.4 + danger * 0.9)
  }

  if (combatActive && enemyHP > 0) {
    const enemyDmg = 1 + Math.floor(enemyMax / 10)
    hp = hp - tickCount * enemyDmg
  }

  hp = clamp(hp, 0, 100)
  stateManager.set('character["hp"]', hp, true)
  stateManager.set('character["hunger"]', clamp(hunger, 0, 9999999), true)
  stateManager.set('character["thirst"]', clamp(thirst, 0, 9999999), true)

  if (hp <= 0) {
    stateManager.set('features["gameOver"]', true, true)
  }
}

export function buildHut(stateManager: StateManager) {
  const wood = num(stateManager, 'stores["wood"]')
  if (wood < 5) return false
  stateManager.add('stores["wood"]', -5)
  stateManager.add('game["population"]', 1)
  stateManager.add('game["buildings"]["hut"]', 1)
  return true
}

export function startWoodProduction(stateManager: StateManager) {
  const water = num(stateManager, 'stores["water"]')
  if (water < 1) return false

  // Worker produces wood continuously. We consume a small amount of water up-front.
  stateManager.add('stores["water"]', -1)
  stateManager.set('income["woodGatherer"]', {
    delay: 4,
    timeLeft: 4,
    stores: { wood: 1 },
  })
  return true
}

export function movePlayer(stateManager: StateManager, dir: 'up' | 'down' | 'left' | 'right') {
  const size = num(stateManager, 'game["world.size"]')
  const x = num(stateManager, 'game["world.playerX"]')
  const y = num(stateManager, 'game["world.playerY"]')

  const next = moveOnGrid({ x, y, dir, size })

  stateManager.set('game["world.playerX"]', next.x)
  stateManager.set('game["world.playerY"]', next.y)

  const cellType = getCellType(stateManager.getState(), next.x, next.y)
  // Note: we don't need full state for deterministic layout; `getCellType` ignores state.
  enterCell({ stateManager, cellType, x: next.x, y: next.y })
}

export function getCurrentCellType(stateManager: StateManager) {
  const x = num(stateManager, 'game["world.playerX"]')
  const y = num(stateManager, 'game["world.playerY"]')
  return getCellType(stateManager.getState(), x, y)
}

export function getCurrentCellDescription(stateManager: StateManager) {
  const t = getCurrentCellType(stateManager)
  return describeCell(t)
}


