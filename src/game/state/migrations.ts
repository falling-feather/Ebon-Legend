import type { GameState } from '../types'
import { CURRENT_SAVE_VERSION } from './initialState'
import { mergeWithInitialState } from './saveSchema'

export function migrateSave(input: GameState): GameState {
  // For now, we only support v1 as a baseline; this function exists to keep the pipeline stable.
  // When future versions appear, migrate them to CURRENT_SAVE_VERSION here.
  let state = input

  if (typeof state.version !== 'number' || Number.isNaN(state.version)) {
    state = { ...state, version: CURRENT_SAVE_VERSION }
  }

  // Normalize required roots.
  state = mergeWithInitialState(state)
  state.version = CURRENT_SAVE_VERSION
  return state
}

