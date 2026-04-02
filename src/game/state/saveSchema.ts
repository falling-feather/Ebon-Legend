import { z } from 'zod'
import type { GameState } from '../types'
import { createInitialState } from './initialState'

const RootRecordUnknown = z.record(z.string(), z.unknown())

export const GameStateSchemaV1 = z
  .object({
    version: z.number(),
    features: RootRecordUnknown.optional().default({}),
    stores: z.record(z.string(), z.number()).optional().default({}),
    character: RootRecordUnknown.optional().default({}),
    income: RootRecordUnknown.optional().default({}),
    timers: RootRecordUnknown.optional().default({}),
    game: RootRecordUnknown.optional().default({}),
    combat: RootRecordUnknown.optional().default({}),
    playStats: RootRecordUnknown.optional().default({}),
    previous: RootRecordUnknown.optional().default({}),
    outfit: RootRecordUnknown.optional().default({}),
    config: RootRecordUnknown.optional().default({}),
    wait: RootRecordUnknown.optional().default({}),
    cooldown: RootRecordUnknown.optional().default({}),
  })
  .passthrough()

export const CurrentGameStateSchema = GameStateSchemaV1

export function mergeWithInitialState(parsed: GameState): GameState {
  const base = createInitialState()
  return {
    ...base,
    ...parsed,
    // Ensure nested roots are always present.
    features: parsed.features ?? {},
    stores: parsed.stores ?? {},
    character: parsed.character ?? {},
    income: parsed.income ?? {},
    timers: parsed.timers ?? {},
    game: parsed.game ?? {},
    combat: parsed.combat ?? {},
    playStats: parsed.playStats ?? {},
    previous: parsed.previous ?? {},
    outfit: parsed.outfit ?? {},
    config: parsed.config ?? {},
    wait: parsed.wait ?? {},
    cooldown: parsed.cooldown ?? {},
  }
}

