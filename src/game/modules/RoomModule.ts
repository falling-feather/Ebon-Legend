import type { GameState, GameSceneId } from '../types'
import type { StateManager } from '../state/StateManager'

export interface SceneModule {
  id: GameSceneId
  getTitle: () => string
  onEnter?: (ctx: { state: GameState; stateManager: StateManager }) => void
  onTick?: (ctx: { stateManager: StateManager; tickCount: number }) => void
}

// --- Fire & Temperature levels (matching original) ---
export const FireEnum = { Dead: 0, Smoldering: 1, Flickering: 2, Burning: 3, Roaring: 4 }
export const TempEnum = { Freezing: 0, Cold: 1, Mild: 2, Warm: 3, Hot: 4 }

// --- Craftable definitions (matches original room.js Craftables structure) ---
export interface CraftableDef {
  name: string
  type: 'building' | 'tool' | 'upgrade' | 'weapon'
  cost: Record<string, number>
  maximum?: number
  availableMsg?: string
  buildMsg?: string
  unlocked?: (sm: StateManager) => boolean
}

export const Craftables: Record<string, CraftableDef> = {
  trap: {
    name: '陷阱',
    type: 'building',
    cost: { wood: 10 },
    maximum: 10,
  },
  cart: {
    name: '推车',
    type: 'building',
    cost: { wood: 30 },
    maximum: 1,
  },
  hut: {
    name: '小屋',
    type: 'building',
    cost: { wood: 100 },
    maximum: 20,
  },
  lodge: {
    name: '旅社',
    type: 'building',
    cost: { wood: 200, fur: 10, meat: 5 },
    maximum: 1,
  },
  'trading post': {
    name: '交易站',
    type: 'building',
    cost: { wood: 400, fur: 100 },
    maximum: 1,
  },
  tannery: {
    name: '制革坊',
    type: 'building',
    cost: { wood: 500, fur: 50 },
    maximum: 1,
  },
  smokehouse: {
    name: '熏制室',
    type: 'building',
    cost: { wood: 600, meat: 50 },
    maximum: 1,
  },
  workshop: {
    name: '工坊',
    type: 'building',
    cost: { wood: 800, leather: 100, scales: 10 },
    maximum: 1,
  },
  steelworks: {
    name: '炼钢厂',
    type: 'building',
    cost: { wood: 1500, iron: 100, coal: 100 },
    maximum: 1,
  },
  armoury: {
    name: '军械库',
    type: 'building',
    cost: { wood: 3000, steel: 100, sulphur: 50 },
    maximum: 1,
  },
  torch: {
    name: '火把',
    type: 'tool',
    cost: { wood: 1, cloth: 1 },
  },
  waterskin: {
    name: '水袋',
    type: 'tool',
    cost: { leather: 5 },
  },
  cask: {
    name: '酒桶',
    type: 'tool',
    cost: { leather: 10, iron: 2 },
  },
  'bone spear': {
    name: '骨矛',
    type: 'weapon',
    cost: { wood: 100, teeth: 5 },
  },
  rucksack: {
    name: '背包',
    type: 'tool',
    cost: { leather: 200 },
    maximum: 1,
  },
  wagon: {
    name: '马车',
    type: 'tool',
    cost: { wood: 500, iron: 100 },
    maximum: 1,
  },
  'iron sword': {
    name: '铁剑',
    type: 'weapon',
    cost: { wood: 200, leather: 50, iron: 20 },
  },
  'steel sword': {
    name: '钢剑',
    type: 'weapon',
    cost: { wood: 500, leather: 100, steel: 20 },
  },
  'iron armour': {
    name: '铁甲',
    type: 'tool',
    cost: { leather: 200, iron: 100 },
    maximum: 1,
  },
  'steel armour': {
    name: '钢甲',
    type: 'tool',
    cost: { leather: 200, steel: 100 },
    maximum: 1,
  },
  rifle: {
    name: '步枪',
    type: 'weapon',
    cost: { wood: 200, steel: 50, sulphur: 50 },
  },
}

export const RoomModule: SceneModule = {
  id: 'room',
  getTitle: () => 'A Dark Room',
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
    if (typeof v !== 'number') stateManager.set(path, def, true)
  }

  ensureNumber('stores["wood"]', 2)
  ensureNumber('stores["water"]', 2)
  ensureNumber('stores["meat"]', 0)

  ensureNumber('character["hp"]', 100)
  ensureNumber('character["hunger"]', 10)
  ensureNumber('character["thirst"]', 10)

  ensureNumber('game["fire"]', 0)
  ensureNumber('game["temperature"]', 0)
  ensureNumber('game["fireValue"]', FireEnum.Dead)
  ensureNumber('game["tempValue"]', TempEnum.Freezing)

  ensureNumber('combat["enemyHP"]', 0)
  ensureNumber('combat["enemyMaxHP"]', 10)

  if (typeof stateManager.get('character["perks"]') !== 'object') {
    stateManager.set('character["perks"]', {}, true)
  }
  if (typeof stateManager.get('character["perks"]["boxer"]') !== 'boolean') {
    stateManager.set('character["perks"]["boxer"]', false, true)
  }
  if (typeof stateManager.get('features["combatActive"]') !== 'boolean') {
    stateManager.set('features["combatActive"]', false, true)
  }
  if (typeof stateManager.get('game["buildings"]') !== 'object') {
    stateManager.set('game["buildings"]', {}, true)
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

  if (fire > 0) {
    fire = Math.max(0, fire - tickCount * 1)
    temperature = clamp(temperature + tickCount * 0.6, 0, 100)
  } else {
    temperature = clamp(temperature - tickCount * 0.35, 0, 100)
  }

  // Update fire/temp enum values
  let fireValue = FireEnum.Dead
  if (fire > 60) fireValue = FireEnum.Roaring
  else if (fire > 35) fireValue = FireEnum.Burning
  else if (fire > 15) fireValue = FireEnum.Flickering
  else if (fire > 0) fireValue = FireEnum.Smoldering

  let tempValue = TempEnum.Freezing
  if (temperature > 75) tempValue = TempEnum.Hot
  else if (temperature > 50) tempValue = TempEnum.Warm
  else if (temperature > 30) tempValue = TempEnum.Mild
  else if (temperature > 10) tempValue = TempEnum.Cold

  stateManager.set('game["fireValue"]', fireValue, true)
  stateManager.set('game["tempValue"]', tempValue, true)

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

// --- Actions ---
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
  const wood = num(stateManager, 'stores["wood"]')
  if (wood <= 0) return

  stateManager.add('stores["wood"]', -1)
  stateManager.add('stores["meat"]', 1)
  stateManager.add('character["hunger"]', 4)
  stateManager.add('character["thirst"]', 3)
}

export function punch(stateManager: StateManager) {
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

export function buildCraftable(stateManager: StateManager, key: string): boolean {
  const def = Craftables[key]
  if (!def) return false

  // Check maximum
  if (def.maximum !== undefined) {
    const current = num(stateManager, `game["buildings"]["${key}"]`)
    if (current >= def.maximum) return false
  }

  // Check cost
  for (const [resource, amount] of Object.entries(def.cost)) {
    if (num(stateManager, `stores["${resource}"]`) < amount) return false
  }

  // Deduct cost
  for (const [resource, amount] of Object.entries(def.cost)) {
    stateManager.add(`stores["${resource}"]`, -amount, true)
  }

  // Add building/item
  if (def.type === 'building') {
    stateManager.add(`game["buildings"]["${key}"]`, 1)
  } else {
    stateManager.add(`stores["${key}"]`, 1)
  }

  return true
}
