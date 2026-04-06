import type { SceneModule } from './RoomModule'
import type { StateManager } from '../state/StateManager'
import type { GameSceneId } from '../types'

export const ALLOY_PER_HULL = 1
export const ALLOY_PER_THRUSTER = 1
export const MAX_HULL = 10
export const MAX_THRUSTERS = 10
export const LIFTOFF_COOLDOWN = 120

export const ShipModule: SceneModule = {
  id: 'ship' satisfies GameSceneId,
  getTitle: () => 'Ship',
  onEnter: ({ stateManager }) => {
    ensureDefaults(stateManager)
    stateManager.set('features["location.spaceShip"]', true, true)
  },
  onTick: ({ stateManager }) => {
    ensureDefaults(stateManager)
  },
}

function ensureDefaults(stateManager: StateManager) {
  ensureNumber(stateManager, 'game["spaceShip.hull"]', 0)
  ensureNumber(stateManager, 'game["spaceShip.thrusters"]', 0)
  ensureNumber(stateManager, 'game["spaceShip.seenWarning"]', 0)
  ensureNumber(stateManager, 'game["spaceShip.seenShip"]', 0)
}

function ensureNumber(stateManager: StateManager, path: string, def: number) {
  const v = stateManager.get(path)
  if (typeof v !== 'number') stateManager.set(path, def, true)
}

function num(stateManager: StateManager, path: string): number {
  const v = stateManager.get(path, true)
  return typeof v === 'number' ? v : 0
}

export function reinforceHull(stateManager: StateManager): boolean {
  const alloy = num(stateManager, 'stores["alien alloy"]')
  const hull = num(stateManager, 'game["spaceShip.hull"]')
  if (alloy < ALLOY_PER_HULL || hull >= MAX_HULL) return false

  stateManager.add('stores["alien alloy"]', -ALLOY_PER_HULL)
  stateManager.add('game["spaceShip.hull"]', 1)
  return true
}

export function upgradeThrusters(stateManager: StateManager): boolean {
  const alloy = num(stateManager, 'stores["alien alloy"]')
  const thrusters = num(stateManager, 'game["spaceShip.thrusters"]')
  if (alloy < ALLOY_PER_THRUSTER || thrusters >= MAX_THRUSTERS) return false

  stateManager.add('stores["alien alloy"]', -ALLOY_PER_THRUSTER)
  stateManager.add('game["spaceShip.thrusters"]', 1)
  return true
}

export function boardShip(stateManager: StateManager) {
  stateManager.set('game["spaceShip.seenShip"]', 1, false)
  stateManager.set('playStats["lastAction"]', 'boardShip')
  return true
}

export function canLiftOff(stateManager: StateManager): boolean {
  const hull = num(stateManager, 'game["spaceShip.hull"]')
  const thrusters = num(stateManager, 'game["spaceShip.thrusters"]')
  return hull >= 1 && thrusters >= 1
}

export function liftOff(stateManager: StateManager): boolean {
  if (!canLiftOff(stateManager)) return false

  stateManager.set('game["spaceShip.launched"]', true)
  stateManager.set('features["location.space"]', true)
  stateManager.set('playStats["lastAction"]', 'liftOff')
  return true
}
