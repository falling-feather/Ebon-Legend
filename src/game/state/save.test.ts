import { describe, expect, it } from 'vitest'
import { createInitialState } from './initialState'
import { exportSaveCode, importSaveCode } from './save'

describe('save import/export', () => {
  it('exports then imports back', () => {
    const state = createInitialState()
    state.stores.wood = 7
    ;(state.character as Record<string, unknown>)['hp'] = 42

    const code = exportSaveCode(state)
    const result = importSaveCode(code)
    expect(result.ok).toBe(true)
    if (!result.ok) return

    expect(result.state.stores.wood).toBe(7)
    expect(result.state.version).toBe(state.version)
  })

  it('rejects garbage code', () => {
    const result = importSaveCode('not-a-valid-code')
    expect(result.ok).toBe(false)
  })
})

