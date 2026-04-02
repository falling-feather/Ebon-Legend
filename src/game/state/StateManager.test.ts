import { describe, expect, it } from 'vitest'
import { EventBus } from '../events/EventBus'
import type { GameEvents } from '../events/gameEvents'
import { createInitialState } from './initialState'
import { StateManager } from './StateManager'

describe('StateManager', () => {
  it('prevents negative stores', () => {
    const bus = new EventBus<GameEvents>()
    const sm = new StateManager({
      initialState: createInitialState(),
      bus,
      requestSave: () => {},
    })

    sm.set('stores["wood"]', 1, true)
    sm.add('stores["wood"]', -5, true)
    expect(sm.get('stores["wood"]', true)).toBe(0)
  })
})

