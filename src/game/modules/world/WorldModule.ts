import type { StateManager } from '../../state/StateManager'
import { t } from '../../../i18n/i18n'

export type CellType = 'empty' | 'forest' | 'field' | 'barrens' | 'swamp' |
  'cave' | 'town' | 'city' | 'outpost' | 'ship' |
  'bear' | 'well' | 'herbs' | 'merchant' |
  'iron mine' | 'coal mine' | 'sulphur mine' | 'house'

export type WorldInit = {
  size: number
  startX: number
  startY: number
}

const WORLD_RADIUS = 30
const WORLD_SIZE = WORLD_RADIUS * 2 + 1
const CENTER = WORLD_RADIUS

const DEFAULT_WORLD: WorldInit = {
  size: WORLD_SIZE,
  startX: CENTER,
  startY: CENTER,
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

// Seeded random number generator
function seededRandom(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    return s / 0x7fffffff
  }
}

export function ensureWorld(stateManager: StateManager) {
  const size = getNumber(stateManager, 'game["world.size"]', DEFAULT_WORLD.size)
  const playerX = getNumber(stateManager, 'game["world.playerX"]', DEFAULT_WORLD.startX)
  const playerY = getNumber(stateManager, 'game["world.playerY"]', DEFAULT_WORLD.startY)

  if (typeof stateManager.get('game["world.size"]') !== 'number') {
    stateManager.set('game["world.size"]', DEFAULT_WORLD.size, true)
  }
  if (typeof stateManager.get('game["world.seed"]') !== 'number') {
    stateManager.set('game["world.seed"]', Math.floor(Math.random() * 999999), true)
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

  const log = stateManager.get('playStats["log"]')
  if (!log || !Array.isArray(log)) {
    stateManager.set('playStats["log"]', [], true)
  }

  // Generate map if not exists
  if (!stateManager.get('game["world.map"]')) {
    const seed = getNumber(stateManager, 'game["world.seed"]', 42)
    const map = generateMap(size, seed)
    stateManager.set('game["world.map"]', map, true)
  }
}

function getNumber(stateManager: StateManager, path: string, fallback: number) {
  const v = stateManager.get(path, true)
  return typeof v === 'number' ? v : fallback
}

function generateMap(size: number, seed: number): string[][] {
  const rng = seededRandom(seed)
  const center = Math.floor(size / 2)
  const map: string[][] = []

  for (let y = 0; y < size; y++) {
    map[y] = []
    for (let x = 0; x < size; x++) {
      const dx = x - center
      const dy = y - center
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (x === center && y === center) {
        map[y][x] = 'house'
        continue
      }

      const r = rng()

      if (dist < 5) {
        map[y][x] = r < 0.6 ? 'forest' : r < 0.85 ? 'field' : 'barrens'
      } else if (dist < 10) {
        if (r < 0.02) map[y][x] = 'cave'
        else if (r < 0.05) map[y][x] = 'town'
        else if (r < 0.45) map[y][x] = 'forest'
        else if (r < 0.7) map[y][x] = 'field'
        else if (r < 0.85) map[y][x] = 'barrens'
        else map[y][x] = 'swamp'
      } else if (dist < 20) {
        if (r < 0.01) map[y][x] = 'city'
        else if (r < 0.04) map[y][x] = 'cave'
        else if (r < 0.08) map[y][x] = 'town'
        else if (r < 0.12) map[y][x] = 'outpost'
        else if (r < 0.35) map[y][x] = 'forest'
        else if (r < 0.55) map[y][x] = 'field'
        else if (r < 0.75) map[y][x] = 'barrens'
        else map[y][x] = 'swamp'
      } else {
        if (r < 0.005) map[y][x] = 'ship'
        else if (r < 0.02) map[y][x] = 'city'
        else if (r < 0.06) map[y][x] = 'cave'
        else if (r < 0.1) map[y][x] = 'outpost'
        else if (r < 0.25) map[y][x] = 'forest'
        else if (r < 0.45) map[y][x] = 'field'
        else if (r < 0.7) map[y][x] = 'barrens'
        else map[y][x] = 'swamp'
      }

      if (dist > size / 2 - 1) {
        map[y][x] = 'empty'
      }
    }
  }

  // Place fixed landmarks
  const placeLandmark = (type: string) => {
    for (let attempts = 0; attempts < 100; attempts++) {
      const lx = Math.floor(rng() * size)
      const ly = Math.floor(rng() * size)
      const ldist = Math.sqrt((lx - center) ** 2 + (ly - center) ** 2)
      if (ldist > 5 && ldist < size / 2 - 2 && map[ly][lx] !== 'house') {
        map[ly][lx] = type
        return
      }
    }
  }

  placeLandmark('iron mine')
  placeLandmark('coal mine')
  placeLandmark('sulphur mine')

  return map
}

export function cellKey(x: number, y: number) {
  return `${x},${y}`
}

export function getCellType(state: unknown, x: number, y: number): CellType {
  if (!state || typeof state !== 'object') return 'empty'
  const gameState = state as Record<string, unknown>
  const game = gameState['game'] as Record<string, unknown> | undefined
  if (!game) return 'empty'

  const map = game['world.map'] as string[][] | undefined
  if (!map || !map[y] || !map[y][x]) return 'empty'

  return map[y][x] as CellType
}

const CELL_CHARS: Record<string, string> = {
  empty: ' ',
  forest: 'T',
  field: ',',
  barrens: '.',
  swamp: '~',
  cave: 'C',
  town: 'T',
  city: 'Y',
  outpost: 'P',
  ship: 'S',
  house: 'H',
  bear: 'B',
  well: 'W',
  herbs: '&',
  merchant: 'M',
  'iron mine': 'I',
  'coal mine': 'O',
  'sulphur mine': 'U',
}

export function getCellChar(type: CellType): string {
  return CELL_CHARS[type] || '?'
}

export function describeCell(type: CellType): string {
  const key = `world.${type}`
  const result = t(key)
  if (result !== key) return result

  switch (type) {
    case 'forest': return t('world.forest')
    case 'field': return t('world.field')
    case 'barrens': return t('world.barrens')
    case 'swamp': return t('world.swamp')
    case 'cave': return t('world.cave')
    case 'town': return t('world.town')
    case 'city': return t('world.city')
    case 'outpost': return t('world.outpost')
    case 'ship': return t('world.ship')
    case 'house': return t('world.house')
    case 'bear': return t('world.bear')
    case 'well': return t('world.well')
    case 'herbs': return t('world.herbs')
    case 'merchant': return t('world.merchant')
    case 'iron mine': return t('world.ironMine')
    case 'coal mine': return t('world.coalMine')
    case 'sulphur mine': return t('world.sulphurMine')
    case 'empty':
    default:
      return t('world.empty')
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
    (explored as Record<string, unknown>)[key] = true
  } else {
    stateManager.set('game["world.explored"]', { [key]: true }, true)
  }

  stateManager.set('game["world.lastCellType"]', cellType, true)
  pushLog(stateManager, `${describeCell(cellType)} (${x},${y})`)

  // Consume food/water on movement
  const outfitMeat = getNumber(stateManager, 'outfit["cured meat"]', 0)
  const outfitWater = getNumber(stateManager, 'outfit["water"]', 0)
  if (outfitMeat > 0) {
    stateManager.add('outfit["cured meat"]', -0.5, true)
  }
  if (outfitWater > 0) {
    stateManager.add('outfit["water"]', -0.3, true)
  }

  switch (cellType) {
    case 'bear': {
      const enemyMax = 10 + getNumber(stateManager, 'game["world.bearLevel"]', 0)
      stateManager.set('game["world.bearLevel"]', getNumber(stateManager, 'game["world.bearLevel"]', 0) + 1, true)
      stateManager.set('combat["enemyMaxHP"]', enemyMax, true)
      stateManager.set('combat["enemyHP"]', enemyMax, true)
      stateManager.set('features["combatActive"]', true, true)
      return
    }
    case 'well':
      stateManager.add('stores["water"]', 2)
      pushLog(stateManager, t('world.log.well'))
      break
    case 'herbs':
      stateManager.add('stores["meat"]', 1, true)
      pushLog(stateManager, t('world.log.herbs'))
      break
    case 'merchant':
      stateManager.add('stores["wood"]', 1)
      pushLog(stateManager, t('world.log.merchant'))
      break
    case 'iron mine':
      stateManager.set('features["location.ironMine"]', true, true)
      pushLog(stateManager, t('world.log.ironMine'))
      break
    case 'coal mine':
      stateManager.set('features["location.coalMine"]', true, true)
      pushLog(stateManager, t('world.log.coalMine'))
      break
    case 'sulphur mine':
      stateManager.set('features["location.sulphurMine"]', true, true)
      pushLog(stateManager, t('world.log.sulphurMine'))
      break
    case 'ship':
      stateManager.set('features["foundShip"]', true, true)
      stateManager.set('features["location.spaceShip"]', true, true)
      stateManager.set('features["location.fabricator"]', true, true)
      pushLog(stateManager, t('world.log.ship'))
      break
    case 'house':
      pushLog(stateManager, t('world.log.home'))
      break
    default:
      stateManager.set('features["combatActive"]', false, true)
      break
  }
}

export function renderMap(stateManager: StateManager, viewRadius = 10): string {
  const size = getNumber(stateManager, 'game["world.size"]', WORLD_SIZE)
  const px = getNumber(stateManager, 'game["world.playerX"]', CENTER)
  const py = getNumber(stateManager, 'game["world.playerY"]', CENTER)
  const explored = stateManager.get('game["world.explored"]') as Record<string, unknown> | null

  const lines: string[] = []

  for (let dy = -viewRadius; dy <= viewRadius; dy++) {
    let line = ''
    for (let dx = -viewRadius; dx <= viewRadius; dx++) {
      const x = px + dx
      const y = py + dy

      if (x < 0 || x >= size || y < 0 || y >= size) {
        line += ' '
        continue
      }

      if (dx === 0 && dy === 0) {
        line += '@'
        continue
      }

      const key = cellKey(x, y)
      if (explored && explored[key]) {
        const type = getCellType(stateManager.getState(), x, y)
        line += getCellChar(type)
      } else {
        line += '?'
      }
    }
    lines.push(line)
  }

  return lines.join('\n')
}

function pushLog(stateManager: StateManager, message: string) {
  const log = stateManager.get('playStats["log"]')
  if (!log || !Array.isArray(log)) {
    stateManager.set('playStats["log"]', [message])
    return
  }

  const next = [...(log as unknown[]), message]
  const trimmed = next.slice(Math.max(0, next.length - 10))
  stateManager.set('playStats["log"]', trimmed)
}
