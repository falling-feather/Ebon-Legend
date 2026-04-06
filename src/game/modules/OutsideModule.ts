import type { GameSceneId } from '../types'
import type { SceneModule } from './RoomModule'
import type { StateManager } from '../state/StateManager'
import { ensureWorld, getCellType, enterCell, describeCell } from './world/WorldModule'
import { moveOnGrid } from './world/PathModule'

// Worker income definitions (matching original outside.js _INCOME)
export const WorkerIncome: Record<string, { delay: number; stores: Record<string, number> }> = {
  gatherer: { delay: 10, stores: { wood: 1 } },
  hunter: { delay: 10, stores: { fur: 0.5, meat: 0.5 } },
  trapper: { delay: 10, stores: { meat: -1, bait: 1 } },
  tanner: { delay: 10, stores: { fur: -5, leather: 1 } },
  charcutier: { delay: 10, stores: { meat: -5, wood: -5, 'cured meat': 1 } },
  'iron miner': { delay: 10, stores: { 'cured meat': -1, iron: 1 } },
  'coal miner': { delay: 10, stores: { 'cured meat': -1, coal: 1 } },
  'sulphur miner': { delay: 10, stores: { 'cured meat': -1, sulphur: 1 } },
  steelworker: { delay: 10, stores: { iron: -1, coal: -1, steel: 1 } },
  armourer: { delay: 10, stores: { steel: -1, sulphur: -1, bullets: 1 } },
}

// Buildings that unlock workers
export const BuildingWorkerMap: Record<string, string[]> = {
  hut: ['gatherer', 'hunter'],
  lodge: ['trapper'],
  tannery: ['tanner'],
  smokehouse: ['charcutier'],
  'iron mine': ['iron miner'],
  'coal mine': ['coal miner'],
  'sulphur mine': ['sulphur miner'],
  steelworks: ['steelworker'],
  armoury: ['armourer'],
}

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
  if (typeof stateManager.get('game["buildings"]') !== 'object') {
    stateManager.set('game["buildings"]', {}, true)
  }
  ensureNumber(stateManager, 'game["buildings"]["hut"]', 0)
  ensureNumber(stateManager, 'game["buildings"]["trap"]', 0)
  ensureNumber(stateManager, 'game["temperature"]', 0)

  ensureNumber(stateManager, 'character["hp"]', 100)
  ensureNumber(stateManager, 'character["hunger"]', 10)
  ensureNumber(stateManager, 'character["thirst"]', 10)

  if (typeof stateManager.get('game["workers"]') !== 'object') {
    stateManager.set('game["workers"]', {}, true)
  }

  const income = stateManager.get('income')
  if (!income || typeof income !== 'object') {
    stateManager.set('income', {}, true)
  }

  ensureWorld(stateManager)
}

function tickOutside(stateManager: StateManager, tickCount: number) {
  if (stateManager.get('features["gameOver"]')) return

  let temperature = num(stateManager, 'game["temperature"]')
  let hunger = num(stateManager, 'character["hunger"]')
  let thirst = num(stateManager, 'character["thirst"]')
  let hp = num(stateManager, 'character["hp"]')

  temperature = clamp(temperature - tickCount * 0.55, 0, 100)
  stateManager.set('game["temperature"]', temperature, true)

  hunger += tickCount * 0.25
  thirst += tickCount * 0.28

  const coldDanger = temperature <= 5 ? 1 : 0
  const hungerDanger = hunger > 80 ? (hunger - 80) / 20 : 0
  const thirstDanger = thirst > 80 ? (thirst - 80) / 20 : 0
  const danger = coldDanger + hungerDanger + thirstDanger

  if (danger > 0) {
    hp = hp - tickCount * (1.4 + danger * 0.9)
  }

  const combatActive = Boolean(stateManager.get('features["combatActive"]'))
  const enemyHP = num(stateManager, 'combat["enemyHP"]')
  const enemyMax = num(stateManager, 'combat["enemyMaxHP"]')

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
  if (wood < 100) return false
  stateManager.add('stores["wood"]', -100)
  stateManager.add('game["population"]', 4)
  stateManager.add('game["buildings"]["hut"]', 1)
  return true
}

export function buildTrap(stateManager: StateManager) {
  const wood = num(stateManager, 'stores["wood"]')
  if (wood < 10) return false
  stateManager.add('stores["wood"]', -10)
  stateManager.add('game["buildings"]["trap"]', 1)
  return true
}

export function checkTraps(stateManager: StateManager) {
  const trapCount = num(stateManager, 'game["buildings"]["trap"]')
  if (trapCount <= 0) return false

  const roll = Math.random()
  if (roll < 0.5) {
    stateManager.add('stores["fur"]', trapCount)
  } else if (roll < 0.8) {
    stateManager.add('stores["meat"]', trapCount)
  } else {
    stateManager.add('stores["scales"]', Math.ceil(trapCount / 2))
  }
  if (Math.random() < 0.1) {
    stateManager.add('stores["teeth"]', 1)
  }
  return true
}

export function gatherOutside(stateManager: StateManager) {
  stateManager.add('stores["wood"]', 1)
}

export function assignWorker(stateManager: StateManager, workerType: string) {
  const incomeDef = WorkerIncome[workerType]
  if (!incomeDef) return false

  const workerCount = num(stateManager, `game["workers"]["${workerType}"]`)
  const pop = num(stateManager, 'game["population"]')
  const totalWorkers = getTotalWorkers(stateManager)

  if (totalWorkers >= pop) return false

  stateManager.set(`game["workers"]["${workerType}"]`, workerCount + 1, true)
  updateIncome(stateManager, workerType)
  return true
}

export function unassignWorker(stateManager: StateManager, workerType: string) {
  const workerCount = num(stateManager, `game["workers"]["${workerType}"]`)
  if (workerCount <= 0) return false

  stateManager.set(`game["workers"]["${workerType}"]`, workerCount - 1, true)
  updateIncome(stateManager, workerType)
  return true
}

function updateIncome(stateManager: StateManager, workerType: string) {
  const incomeDef = WorkerIncome[workerType]
  if (!incomeDef) return

  const count = num(stateManager, `game["workers"]["${workerType}"]`)
  if (count <= 0) {
    stateManager.set(`income["${workerType}"]`, null, true)
    return
  }

  const stores: Record<string, number> = {}
  for (const [k, v] of Object.entries(incomeDef.stores)) {
    stores[k] = v * count
  }

  stateManager.set(`income["${workerType}"]`, {
    delay: incomeDef.delay,
    timeLeft: incomeDef.delay,
    stores,
  })
}

export function getTotalWorkers(stateManager: StateManager): number {
  const workers = stateManager.get('game["workers"]')
  if (!workers || typeof workers !== 'object' || Array.isArray(workers)) return 0

  let total = 0
  for (const v of Object.values(workers as Record<string, unknown>)) {
    if (typeof v === 'number') total += v
  }
  return total
}

export function startWoodProduction(stateManager: StateManager) {
  const water = num(stateManager, 'stores["water"]')
  if (water < 1) return false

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
  enterCell({ stateManager, cellType, x: next.x, y: next.y })
}

export function getCurrentCellDescription(stateManager: StateManager) {
  const x = num(stateManager, 'game["world.playerX"]')
  const y = num(stateManager, 'game["world.playerY"]')
  const cellType = getCellType(stateManager.getState(), x, y)
  return describeCell(cellType)
}
