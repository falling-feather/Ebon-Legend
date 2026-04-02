import type { SceneModule } from './RoomModule'
import type { StateManager } from '../state/StateManager'
import type { GameSceneId } from '../types'

export const SpaceModule: SceneModule = {
  id: 'space' satisfies GameSceneId,
  getTitle: () => 'Space',
  onEnter: ({ stateManager }) => {
    ensureDefaults(stateManager)
  },
  onTick: ({ stateManager }) => {
    ensureDefaults(stateManager)
  },
}

function ensureDefaults(stateManager: StateManager) {
  ensureNumber(stateManager, 'game["space.progress"]', 0)
}

function ensureNumber(stateManager: StateManager, path: string, def: number) {
  const v = stateManager.get(path)
  if (typeof v !== 'number') stateManager.set(path, def, true)
}

export function advanceSpace(stateManager: StateManager) {
  const p = stateManager.get('game["space.progress"]', true)
  const cur = typeof p === 'number' ? p : 0
  stateManager.set('game["space.progress"]', cur + 1, false)
  stateManager.set('playStats["lastAction"]', 'advanceSpace')
  return true
}

