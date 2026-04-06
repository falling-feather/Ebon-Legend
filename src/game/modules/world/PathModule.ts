import type { StateManager } from '../../state/StateManager'

export type Direction = 'up' | 'down' | 'left' | 'right'

export const DEFAULT_BAG_SPACE = 10

export const BagUpgrades: Record<string, number> = {
  rucksack: 10,
  wagon: 30,
  'cargo drone': 60,
}

export const CarryableItems = [
  'cured meat', 'water', 'medicine',
  'torch', 'bone spear', 'iron sword', 'steel sword',
  'bayonet', 'rifle', 'laser rifle', 'bullets', 'energy cell',
  'grenade', 'bait', 'compass',
]

export function moveOnGrid(args: {
  x: number
  y: number
  dir: Direction
  size: number
}): { x: number; y: number } {
  const { x, y, dir, size } = args

  switch (dir) {
    case 'up':
      return { x, y: Math.max(0, y - 1) }
    case 'down':
      return { x, y: Math.min(size - 1, y + 1) }
    case 'left':
      return { x: Math.max(0, x - 1), y }
    case 'right':
      return { x: Math.min(size - 1, x + 1), y }
  }
}

function num(stateManager: StateManager, path: string): number {
  const v = stateManager.get(path, true)
  return typeof v === 'number' ? v : 0
}

export function getBagCapacity(stateManager: StateManager): number {
  let cap = DEFAULT_BAG_SPACE
  for (const [item, bonus] of Object.entries(BagUpgrades)) {
    const have = num(stateManager, `stores["${item}"]`)
    if (have > 0) cap += bonus
  }
  return cap
}

export function getWeight(stateManager: StateManager): number {
  let weight = 0
  const outfit = stateManager.get('outfit')
  if (!outfit || typeof outfit !== 'object' || Array.isArray(outfit)) return 0

  for (const v of Object.values(outfit as Record<string, unknown>)) {
    if (typeof v === 'number') weight += v
  }
  return weight
}

export function getFreeSpace(stateManager: StateManager): number {
  return getBagCapacity(stateManager) - getWeight(stateManager)
}

export function setOutfit(stateManager: StateManager, item: string, count: number) {
  stateManager.set(`outfit["${item}"]`, Math.max(0, count), true)
}

export function embark(stateManager: StateManager): boolean {
  const curMeat = num(stateManager, 'outfit["cured meat"]')
  if (curMeat <= 0) return false

  // Deduct outfit from stores
  const outfit = stateManager.get('outfit')
  if (outfit && typeof outfit === 'object' && !Array.isArray(outfit)) {
    for (const [k, v] of Object.entries(outfit as Record<string, unknown>)) {
      if (typeof v === 'number' && v > 0) {
        stateManager.add(`stores["${k}"]`, -v, true)
      }
    }
  }

  return true
}

export function returnHome(stateManager: StateManager) {
  // Return remaining outfit items to stores
  const outfit = stateManager.get('outfit')
  if (outfit && typeof outfit === 'object' && !Array.isArray(outfit)) {
    for (const [k, v] of Object.entries(outfit as Record<string, unknown>)) {
      if (typeof v === 'number' && v > 0) {
        stateManager.add(`stores["${k}"]`, v, true)
      }
    }
  }
  stateManager.set('outfit', {}, true)
}
