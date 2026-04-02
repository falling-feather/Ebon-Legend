import { encodeBase64Utf8, decodeBase64Utf8 } from './base64'
import type { GameState } from '../types'
import { CURRENT_SAVE_VERSION } from './initialState'
import { CurrentGameStateSchema, mergeWithInitialState } from './saveSchema'
import { migrateSave } from './migrations'
import { t } from '../../i18n/i18n'

const EXPORT_FORMAT_CLEAN = (input: string) =>
  input.replace(/\s/g, '').replace(/\./g, '').replace(/\n/g, '')

export function exportSaveCode(state: GameState): string {
  const json = JSON.stringify(state)
  const b64 = encodeBase64Utf8(json)
  // keep export stable with original format - remove whitespace and dots.
  return b64.replace(/\./g, '').replace(/\s/g, '').replace(/\n/g, '')
}

export function importSaveCode(code: string): { ok: true; state: GameState } | { ok: false; error: string } {
  try {
    const cleaned = EXPORT_FORMAT_CLEAN(code)
    if (!cleaned) return { ok: false, error: t('save.error.empty') }

    const decoded = decodeBase64Utf8(cleaned)
    const parsedUnknown = JSON.parse(decoded) as unknown
    const validated = CurrentGameStateSchema.safeParse(parsedUnknown)
    if (!validated.success) {
      return { ok: false, error: t('save.error.invalid') }
    }

    const migrated = migrateSave(validated.data)
    const normalized = mergeWithInitialState(migrated)
    normalized.version = CURRENT_SAVE_VERSION
    return { ok: true, state: normalized }
  } catch {
    return { ok: false, error: t('save.error.decode') }
  }
}

