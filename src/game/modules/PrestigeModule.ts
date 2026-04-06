import type { StateManager } from '../state/StateManager'
import { createInitialState } from '../state/initialState'
import { calculateScore } from './ScoringModule'

const PRESTIGE_STORE_RATIO = 0.5
const MAX_PRESTIGE_CARRY = 100

function num(sm: StateManager, path: string): number {
  const v = sm.get(path, true)
  return typeof v === 'number' ? v : 0
}

export function savePrestige(sm: StateManager) {
  const score = calculateScore(sm)
  sm.set('previous["score"]', score, true)

  const stores = sm.getState().stores
  const carried: Record<string, number> = {}
  for (const [k, v] of Object.entries(stores)) {
    if (typeof v !== 'number' || v <= 0) continue
    const carry = Math.min(
      Math.floor(v * PRESTIGE_STORE_RATIO * Math.random()),
      MAX_PRESTIGE_CARRY
    )
    if (carry > 0) carried[k] = carry
  }
  sm.set('previous["stores"]', carried, true)
}

export function collectPrestige(sm: StateManager) {
  const previousStores = sm.get('previous["stores"]')
  if (!previousStores || typeof previousStores !== 'object') return

  for (const [k, v] of Object.entries(previousStores as Record<string, unknown>)) {
    if (typeof v === 'number' && v > 0) {
      sm.add(`stores["${k}"]`, v, true)
    }
  }

  sm.set('previous["stores"]', {}, true)
}

export function newGamePlus(sm: StateManager) {
  savePrestige(sm)
  const previous = sm.getState().previous

  const fresh = createInitialState()
  fresh.previous = previous
  sm.setState(fresh)

  collectPrestige(sm)
}

export function getPrestigeScore(sm: StateManager): number {
  return num(sm, 'previous["score"]')
}
