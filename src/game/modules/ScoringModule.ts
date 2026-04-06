import type { StateManager } from '../state/StateManager'

const SCORE_WEIGHTS: Record<string, number> = {
  wood: 1,
  fur: 1.5,
  meat: 1,
  iron: 2,
  coal: 2,
  sulphur: 3,
  steel: 3,
  'cured meat': 1,
  scales: 2,
  teeth: 2,
  leather: 2,
  bait: 1,
  cloth: 1.5,
  'bone spear': 5,
  'iron sword': 10,
  'steel sword': 20,
  bayonet: 30,
  rifle: 25,
  'laser rifle': 50,
  bullets: 1,
  'energy cell': 5,
  grenade: 5,
  'alien alloy': 10,
  compass: 5,
  medicine: 3,
  water: 0.5,
}

function num(sm: StateManager, path: string): number {
  const v = sm.get(path, true)
  return typeof v === 'number' ? v : 0
}

export function calculateScore(sm: StateManager): number {
  let score = 0

  const stores = sm.getState().stores
  for (const [k, v] of Object.entries(stores)) {
    if (typeof v !== 'number') continue
    const weight = SCORE_WEIGHTS[k] || 1
    score += v * weight
  }

  const hull = num(sm, 'game["spaceShip.hull"]')
  const thrusters = num(sm, 'game["spaceShip.thrusters"]')
  score += hull * 50
  score += thrusters * 50

  if (sm.get('features["spaceWon"]')) {
    score += 1000
  }

  const explored = sm.get('game["world.explored"]')
  if (explored && typeof explored === 'object') {
    score += Object.keys(explored as Record<string, unknown>).length * 2
  }

  return Math.floor(score)
}

export function saveScore(sm: StateManager) {
  const score = calculateScore(sm)
  sm.set('playStats["score"]', score, true)

  const totalScore = num(sm, 'playStats["totalScore"]')
  sm.set('playStats["totalScore"]', totalScore + score, true)
}
