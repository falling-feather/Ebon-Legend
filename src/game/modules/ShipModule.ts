import type { SceneModule } from './RoomModule'
import type { StateManager } from '../state/StateManager'
import type { GameSceneId } from '../types'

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

export function boardShip(stateManager: StateManager) {
  // Placeholder: no gating yet.
  stateManager.set('game["spaceShip.seenShip"]', 1, false)
  stateManager.set('playStats["lastAction"]', 'boardShip')
  return true
}

