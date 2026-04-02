import type { GameState } from '../types'

export const CURRENT_SAVE_VERSION = 1.0
export const SAVE_STORAGE_KEY = 'gameState'

export function createInitialState(): GameState {
  return {
    version: CURRENT_SAVE_VERSION,
    features: {},
    stores: {},
    character: {},
    income: {},
    timers: {},
    game: {},
    combat: {},
    playStats: {},
    previous: {},
    outfit: {},
    config: {},
    wait: {},
    cooldown: {},
  }
}

