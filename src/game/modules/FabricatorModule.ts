import type { SceneModule } from './RoomModule'
import type { StateManager } from '../state/StateManager'
import type { GameSceneId } from '../types'

export interface FabricatorRecipe {
  name: string
  cost: Record<string, number>
  output: Record<string, number>
  unlocked?: (sm: StateManager) => boolean
}

export const FabricatorRecipes: Record<string, FabricatorRecipe> = {
  steel: {
    name: '钢',
    cost: { wood: 2, iron: 1 },
    output: { steel: 1 },
  },
  bullets: {
    name: '子弹',
    cost: { steel: 1, sulphur: 1 },
    output: { bullets: 5 },
  },
  'energy cell': {
    name: '能量核心',
    cost: { 'alien alloy': 1, steel: 2 },
    output: { 'energy cell': 1 },
    unlocked: (sm) => Boolean(sm.get('features["foundShip"]')),
  },
  'laser rifle': {
    name: '激光枪',
    cost: { 'alien alloy': 3, 'energy cell': 5 },
    output: { 'laser rifle': 1 },
    unlocked: (sm) => Boolean(sm.get('features["foundShip"]')),
  },
  'alien alloy sword': {
    name: '合金剑',
    cost: { 'alien alloy': 2, steel: 5 },
    output: { bayonet: 1 },
    unlocked: (sm) => Boolean(sm.get('features["foundShip"]')),
  },
  grenade: {
    name: '手雷',
    cost: { steel: 2, sulphur: 3 },
    output: { grenade: 1 },
  },
  medicine: {
    name: '药品',
    cost: { 'cured meat': 3, cloth: 1 },
    output: { medicine: 1 },
  },
}

export const FabricatorModule: SceneModule = {
  id: 'fabricator' satisfies GameSceneId,
  getTitle: () => 'Fabricator',
  onEnter: ({ stateManager }) => {
    ensureDefaults(stateManager)
    stateManager.set('features["location.fabricator"]', true, true)
  },
  onTick: ({ stateManager }) => {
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

function num(stateManager: StateManager, path: string): number {
  const v = stateManager.get(path, true)
  return typeof v === 'number' ? v : 0
}

export function fabricate(stateManager: StateManager, recipeKey: string): boolean {
  const recipe = FabricatorRecipes[recipeKey]
  if (!recipe) return false

  if (recipe.unlocked && !recipe.unlocked(stateManager)) return false

  // Check cost
  for (const [resource, amount] of Object.entries(recipe.cost)) {
    if (num(stateManager, `stores["${resource}"]`) < amount) return false
  }

  // Deduct cost
  for (const [resource, amount] of Object.entries(recipe.cost)) {
    stateManager.add(`stores["${resource}"]`, -amount, true)
  }

  // Add output
  for (const [resource, amount] of Object.entries(recipe.output)) {
    stateManager.add(`stores["${resource}"]`, amount)
  }

  stateManager.add('playStats["logCounter"]', 1, true)
  stateManager.set('playStats["lastAction"]', `fabricate:${recipeKey}`)
  return true
}

export function fabricateSteel(stateManager: StateManager) {
  return fabricate(stateManager, 'steel')
}
