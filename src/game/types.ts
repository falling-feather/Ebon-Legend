export type GameSceneId = 'room' | 'outside' | 'fabricator' | 'ship' | 'space'

export type JsonPrimitive = string | number | boolean | null
export type JsonValue = JsonPrimitive | JsonValue[] | { [k: string]: JsonValue }

// This shape intentionally stays permissive; stricter validation happens in the save system.
export interface GameState {
  version: number
  features: Record<string, unknown>
  stores: Record<string, number>
  character: Record<string, unknown>
  income: Record<string, unknown>
  timers: Record<string, unknown>
  game: Record<string, unknown>
  combat: Record<string, unknown>
  playStats: Record<string, unknown>
  previous: Record<string, unknown>
  outfit: Record<string, unknown>
  config: Record<string, unknown>
  wait: Record<string, unknown>
  cooldown: Record<string, unknown>
}

