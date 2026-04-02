import type { StateManager } from '../../state/StateManager'

export type CellType = 'empty' | 'bear' | 'well' | 'herbs' | 'merchant'

export type WorldInit = {
  size: number
  startX: number
  startY: number
}

const DEFAULT_WORLD: WorldInit = {
  size: 7,
  startX: 3,
  startY: 3,
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export function ensureWorld(stateManager: StateManager) {
  const size = getNumber(stateManager, 'game["world.size"]', DEFAULT_WORLD.size)
  const playerX = getNumber(
    stateManager,
    'game["world.playerX"]',
    DEFAULT_WORLD.startX,
  )
  const playerY = getNumber(
    stateManager,
    'game["world.playerY"]',
    DEFAULT_WORLD.startY,
  )

  if (typeof stateManager.get('game["world.size"]') !== 'number') {
    stateManager.set('game["world.size"]', DEFAULT_WORLD.size, true)
  }
  stateManager.set('game["world.playerX"]', clamp(playerX, 0, size - 1), true)
  stateManager.set('game["world.playerY"]', clamp(playerY, 0, size - 1), true)

  const explored = stateManager.get('game["world.explored"]')
  if (!explored || typeof explored !== 'object' || Array.isArray(explored)) {
    stateManager.set('game["world.explored"]', {}, true)
  }

  if (typeof stateManager.get('game["world.lastCellType"]') !== 'string') {
    stateManager.set('game["world.lastCellType"]', 'empty', true)
  }

  // Ensure log array exists.
  const log = stateManager.get('playStats["log"]')
  if (!log || !Array.isArray(log)) {
    stateManager.set('playStats["log"]', [], true)
  }
}

function getNumber(stateManager: StateManager, path: string, fallback: number) {
  const v = stateManager.get(path, true)
  return typeof v === 'number' ? v : fallback
}

export function cellKey(x: number, y: number) {
  return `${x},${y}`
}

export function getCellType(_state: unknown, x: number, y: number): CellType {
  // Keep deterministic landmark layout; no randomness needed for persistence.
  // You can later replace this with seeded generation using `state.game.world.seed`.
  if (x === 1 && y === 5) return 'well'
  if (x === 5 && y === 1) return 'bear'
  if (x === 2 && y === 2) return 'herbs'
  if (x === 4 && y === 4) return 'merchant'
  return 'empty'
}

export function describeCell(type: CellType): string {
  switch (type) {
    case 'bear':
      return 'A bear blocks the path.'
    case 'well':
      return 'A broken well.'
    case 'herbs':
      return 'Herbs grow in the cracks.'
    case 'merchant':
      return 'A wandering merchant camp.'
    case 'empty':
    default:
      return 'Nothing but cold air.'
  }
}

export function enterCell(args: {
  stateManager: StateManager
  cellType: CellType
  x: number
  y: number
}) {
  const { stateManager, cellType, x, y } = args

  const key = cellKey(x, y)
  const explored = stateManager.get('game["world.explored"]')
  if (explored && typeof explored === 'object' && !Array.isArray(explored)) {
    ;(explored as Record<string, unknown>)[key] = true
  } else {
    stateManager.set('game["world.explored"]', { [key]: true }, true)
  }

  stateManager.set('game["world.lastCellType"]', cellType, true)
  pushLog(stateManager, `${describeCell(cellType)} (${x},${y})`)

  if (cellType === 'bear') {
    // Start combat: use the same `combat.*` fields as RoomModule.
    const enemyMax = 10 + getNumber(stateManager, 'game["world.bearLevel"]', 0)
    stateManager.set('game["world.bearLevel"]', getNumber(stateManager, 'game["world.bearLevel"]', 0) + 1, true)
    stateManager.set('combat["enemyMaxHP"]', enemyMax, true)
    stateManager.set('combat["enemyHP"]', enemyMax, true)
    stateManager.set('features["combatActive"]', true, true)
    return
  }

  // Non-combat cells clear combat flag.
  stateManager.set('features["combatActive"]', false, true)

  if (cellType === 'well') {
    stateManager.add('stores["water"]', 2)
    pushLog(stateManager, 'You drink and store water. (+water)')
  } else if (cellType === 'herbs') {
    stateManager.add('stores["meat"]', 1, true)
    // Herbs are approximated as food.
    pushLog(stateManager, 'You gather herbs and dry them. (+meat)')
  } else if (cellType === 'merchant') {
    stateManager.add('stores["wood"]', 1)
    pushLog(stateManager, 'The merchant trades you supplies. (+wood)')
  } else {
    // empty: nothing
  }
}

function pushLog(stateManager: StateManager, message: string) {
  const log = stateManager.get('playStats["log"]')
  if (!log || !Array.isArray(log)) {
    stateManager.set('playStats["log"]', [message])
    return
  }

  const next = [...(log as unknown[]), message]
  // Keep log small for performance.
  const trimmed = next.slice(Math.max(0, next.length - 10))
  stateManager.set('playStats["log"]', trimmed)
}

