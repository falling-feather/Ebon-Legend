import type { SceneModule } from './RoomModule'
import type { StateManager } from '../state/StateManager'
import type { GameSceneId } from '../types'

export const FabricatorModule: SceneModule = {
  id: 'fabricator' satisfies GameSceneId,
  getTitle: () => 'Fabricator',
  onEnter: ({ stateManager }) => {
    ensureDefaults(stateManager)
    stateManager.set('features["location.fabricator"]', true, true)
  },
  onTick: ({ stateManager }) => {
    // Minimal placeholder: no continuous simulation yet.
    ensureDefaults(stateManager)
  },
}

function ensureDefaults(stateManager: StateManager) {
  ensureNumber(stateManager, 'stores["wood"]', 0)
  ensureNumber(stateManager, 'stores["water"]', 0)
  ensureNumber(stateManager, 'stores["iron"]', 0)
  ensureNumber(stateManager, 'stores["steel"]', 0)
}

function ensureNumber(stateManager: StateManager, path: string, def: number) {
  const v = stateManager.get(path)
  if (typeof v !== 'number') stateManager.set(path, def, true)
}

export function fabricateSteel(stateManager: StateManager) {
  const wood = getNumber(stateManager, 'stores["wood"]')
  const iron = getNumber(stateManager, 'stores["iron"]')
  if (wood < 2 || iron < 1) return false
  stateManager.add('stores["wood"]', -2)
  stateManager.add('stores["iron"]', -1)
  stateManager.add('stores["steel"]', 1)
  stateManager.add('playStats["logCounter"]', 1, true)
  stateManager.set('playStats["lastAction"]', 'fabricateSteel')
  return true
}

function getNumber(stateManager: StateManager, path: string): number {
  const v = stateManager.get(path, true)
  return typeof v === 'number' ? v : 0
}

