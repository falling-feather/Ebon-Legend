import type { GameState, GameSceneId } from '../types'
import type { StateManager } from '../state/StateManager'

export interface SceneModule {
  id: GameSceneId
  getTitle: () => string
  onEnter?: (ctx: { state: GameState; stateManager: StateManager }) => void
  onTick?: (ctx: { stateManager: StateManager; tickCount: number }) => void
}

export const RoomModule: SceneModule = {
  id: 'room',
  getTitle: () => 'Room',
  onEnter: ({ stateManager }) => {
    ensureRoomDefaults(stateManager)
  },
  onTick: ({ stateManager, tickCount }) => {
    tickRoom(stateManager, tickCount)
  },
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function ensureRoomDefaults(stateManager: StateManager) {
  const ensureNumber = (path: string, def: number) => {
    const v = stateManager.get(path)
    if (typeof v !== 'number') {
      stateManager.set(path, def, true)
    }
  }

  // Resources
  ensureNumber('stores["wood"]', 2)
  ensureNumber('stores["water"]', 2)
  ensureNumber('stores["meat"]', 0)

  // Survival stats
  ensureNumber('character["hp"]', 100)
  ensureNumber('character["hunger"]', 10)
  ensureNumber('character["thirst"]', 10)

  // Fire / comfort
  ensureNumber('game["fire"]', 0)
  ensureNumber('game["temperature"]', 0)

  // Combat
  ensureNumber('combat["enemyHP"]', 0)
  ensureNumber('combat["enemyMaxHP"]', 10)

  // Perks
  if (typeof stateManager.get('character["perks"]') !== 'object') {
    stateManager.set('character["perks"]', {}, true)
  }
  if (typeof stateManager.get('character["perks"]["boxer"]') !== 'boolean') {
    stateManager.set('character["perks"]["boxer"]', false, true)
  }
  if (typeof stateManager.get('features["combatActive"]') !== 'boolean') {
    stateManager.set('features["combatActive"]', false, true)
  }
}

function num(stateManager: StateManager, path: string): number {
  const v = stateManager.get(path, true)
  return typeof v === 'number' ? v : 0
}

function tickRoom(stateManager: StateManager, tickCount: number) {
  if (stateManager.get('features["gameOver"]')) return

  let fire = num(stateManager, 'game["fire"]')
  let temperature = num(stateManager, 'game["temperature"]')
  let hunger = num(stateManager, 'character["hunger"]')
  let thirst = num(stateManager, 'character["thirst"]')
  let hp = num(stateManager, 'character["hp"]')

  // Very simple fire model: fire burns down each second, temperature follows it.
  if (fire > 0) {
    fire = Math.max(0, fire - tickCount * 1)
    temperature = clamp(temperature + tickCount * 0.6, 0, 100)
  } else {
    temperature = clamp(temperature - tickCount * 0.35, 0, 100)
  }

  // Hunger and thirst rise with time.
  hunger = hunger + tickCount * 0.18
  thirst = thirst + tickCount * 0.22

  const hungerDanger = hunger > 80 ? (hunger - 80) / 20 : 0
  const thirstDanger = thirst > 80 ? (thirst - 80) / 20 : 0
  const danger = hungerDanger + thirstDanger

  if (danger > 0) {
    hp = hp - tickCount * (1.2 + danger * 0.8)
  }

  fire = clamp(fire, 0, 9999999)
  hunger = clamp(hunger, 0, 9999999)
  thirst = clamp(thirst, 0, 9999999)
  hp = clamp(hp, 0, 100)

  stateManager.set('game["fire"]', fire, true)
  stateManager.set('game["temperature"]', temperature, true)
  stateManager.set('character["hunger"]', hunger, true)
  stateManager.set('character["thirst"]', thirst, true)
  stateManager.set('character["hp"]', hp, true)

  if (hp <= 0) {
    stateManager.set('features["gameOver"]', true, true)
  }
}

// Actions (UI can call them directly).
export function stokeFire(stateManager: StateManager) {
  const wood = num(stateManager, 'stores["wood"]')
  if (wood <= 0) return

  const fire = num(stateManager, 'game["fire"]')
  const temperature = num(stateManager, 'game["temperature"]')

  stateManager.set('stores["wood"]', wood - 1)
  stateManager.set('game["fire"]', clamp(fire + 10, 0, 100))
  stateManager.set('game["temperature"]', clamp(temperature + 8, 0, 100))
}

export function gatherWood(stateManager: StateManager) {
  stateManager.add('stores["wood"]', 1)
  // Working in the dark makes you hungrier.
  stateManager.add('character["hunger"]', 2)
  stateManager.add('character["thirst"]', 1)
}

export function drinkWater(stateManager: StateManager) {
  const water = num(stateManager, 'stores["water"]')
  if (water <= 0) return
  const thirst = num(stateManager, 'character["thirst"]')

  stateManager.set('stores["water"]', water - 1)
  stateManager.set('character["thirst"]', clamp(thirst - 30, 0, 9999999))
}

export function eatMeat(stateManager: StateManager) {
  const meat = num(stateManager, 'stores["meat"]')
  if (meat <= 0) return
  const hunger = num(stateManager, 'character["hunger"]')

  stateManager.set('stores["meat"]', meat - 1)
  stateManager.set('character["hunger"]', clamp(hunger - 35, 0, 9999999))
  stateManager.add('character["hp"]', 8)
}

export function hunt(stateManager: StateManager) {
  // Simplified: one click gives you some meat but risks hunger/thirst.
  const wood = num(stateManager, 'stores["wood"]')
  if (wood <= 0) return

  stateManager.add('stores["wood"]', -1)
  stateManager.add('stores["meat"]', 1)
  stateManager.add('character["hunger"]', 4)
  stateManager.add('character["thirst"]', 3)
}

export function punch(stateManager: StateManager) {
  // Minimal combat: damage enemy, enemy damages back if still alive.
  const enemyMax = num(stateManager, 'combat["enemyMaxHP"]')
  let enemyHP = num(stateManager, 'combat["enemyHP"]')
  if (enemyHP <= 0) enemyHP = enemyMax

  const boxer = Boolean(stateManager.get('character["perks"]["boxer"]'))
  const base = boxer ? 6 : 4
  const variance = Math.floor(Math.random() * 3)
  const damage = base + variance

  enemyHP = Math.max(0, enemyHP - damage)
  stateManager.set('combat["enemyHP"]', enemyHP)

  if (enemyHP <= 0) {
    stateManager.set('features["combatActive"]', false, false)
    stateManager.add('stores["meat"]', 1)
    stateManager.set('combat["enemyHP"]', 0, true)
    // Keep enemyMaxHP as-is; next enemy comes from world/encounter.
    return
  }

  const enemyDmg = 2 + Math.floor(Math.random() * 3)
  stateManager.add('character["hp"]', -enemyDmg)
}

export function buyBoxerPerk(stateManager: StateManager) {
  const already = Boolean(stateManager.get('character["perks"]["boxer"]'))
  if (already) return false

  const meat = num(stateManager, 'stores["meat"]')
  if (meat < 3) return false

  stateManager.add('stores["meat"]', -3)
  stateManager.set('character["perks"]["boxer"]', true)
  stateManager.add('character["hp"]', 5)
  return true
}


