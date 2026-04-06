import type { SceneModule } from './RoomModule'
import type { StateManager } from '../state/StateManager'
import type { GameSceneId } from '../types'

const STARS_PER_FRAME = 3
const MAX_SPEED = 5
const DEBRIS_CHANCE = 0.15
const WIN_ALTITUDE = 100

export const SpaceModule: SceneModule = {
  id: 'space' satisfies GameSceneId,
  getTitle: () => 'Space',
  onEnter: ({ stateManager }) => {
    ensureDefaults(stateManager)
  },
  onTick: ({ stateManager, tickCount }) => {
    tickSpace(stateManager, tickCount)
  },
}

function ensureDefaults(stateManager: StateManager) {
  ensureNumber(stateManager, 'game["space.progress"]', 0)
  ensureNumber(stateManager, 'game["space.altitude"]', 0)
  ensureNumber(stateManager, 'game["space.speed"]', 1)
  ensureNumber(stateManager, 'game["space.debris"]', 0)
  ensureNumber(stateManager, 'game["space.shipHP"]', 0)
}

function ensureNumber(stateManager: StateManager, path: string, def: number) {
  const v = stateManager.get(path)
  if (typeof v !== 'number') stateManager.set(path, def, true)
}

function num(stateManager: StateManager, path: string): number {
  const v = stateManager.get(path, true)
  return typeof v === 'number' ? v : 0
}

function tickSpace(stateManager: StateManager, tickCount: number) {
  const launched = stateManager.get('game["spaceShip.launched"]')
  if (!launched) return

  const won = stateManager.get('features["spaceWon"]')
  const crashed = stateManager.get('features["spaceCrashed"]')
  if (won || crashed) return

  let altitude = num(stateManager, 'game["space.altitude"]')
  const thrusters = num(stateManager, 'game["spaceShip.thrusters"]')
  const hull = num(stateManager, 'game["spaceShip.hull"]')
  let shipHP = num(stateManager, 'game["space.shipHP"]')

  if (shipHP <= 0) shipHP = hull * 10

  const speed = Math.min(MAX_SPEED, 1 + thrusters * 0.3)

  altitude += tickCount * speed
  stateManager.set('game["space.altitude"]', altitude, true)
  stateManager.set('game["space.speed"]', speed, true)

  // Debris collision
  if (Math.random() < DEBRIS_CHANCE * tickCount) {
    const damage = 1 + Math.floor(Math.random() * 3)
    shipHP -= damage
    stateManager.set('game["space.shipHP"]', shipHP, true)
    stateManager.add('game["space.debris"]', 1, true)
  }

  if (shipHP <= 0) {
    stateManager.set('features["spaceCrashed"]', true, true)
    stateManager.set('game["spaceShip.launched"]', false, true)
    return
  }

  if (altitude >= WIN_ALTITUDE) {
    stateManager.set('features["spaceWon"]', true, true)
    stateManager.set('game["space.progress"]', WIN_ALTITUDE, true)
  }
}

export function advanceSpace(stateManager: StateManager) {
  const p = stateManager.get('game["space.progress"]', true)
  const cur = typeof p === 'number' ? p : 0
  stateManager.set('game["space.progress"]', cur + 1, false)
  stateManager.set('playStats["lastAction"]', 'advanceSpace')
  return true
}

export function dodgeLeft(stateManager: StateManager) {
  stateManager.set('game["space.dodgeDir"]', 'left', true)
}

export function dodgeRight(stateManager: StateManager) {
  stateManager.set('game["space.dodgeDir"]', 'right', true)
}
