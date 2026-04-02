import { EventBus } from '../events/EventBus'
import type { GameEvents } from '../events/gameEvents'
import type { GameSceneId, GameState } from '../types'
import { StateManager } from '../state/StateManager'
import { Router } from './Router'
import { RoomModule } from '../modules/RoomModule'
import { OutsideModule } from '../modules/OutsideModule'
import { TickScheduler } from '../tick/TickScheduler'
import { FabricatorModule } from '../modules/FabricatorModule'
import { ShipModule } from '../modules/ShipModule'
import { SpaceModule } from '../modules/SpaceModule'
import {
  SAVE_STORAGE_KEY,
  createInitialState,
} from '../state/initialState'
import { exportSaveCode as exportSaveCodeFn, importSaveCode as importSaveCodeFn } from '../state/save'
import { CurrentGameStateSchema } from '../state/saveSchema'
import { migrateSave } from '../state/migrations'

const SAVE_KEY = SAVE_STORAGE_KEY

export class Engine {
  readonly bus = new EventBus<GameEvents>()
  readonly stateManager: StateManager
  readonly router: Router
  private readonly tickScheduler = new TickScheduler()

  private autoSaveEnabled = true
  private initialized = false

  constructor() {
    const initialState = createInitialState()
    this.stateManager = new StateManager({
      initialState,
      bus: this.bus,
      requestSave: () => this.saveGame(),
    })

    this.router = new Router({
      room: RoomModule,
      outside: OutsideModule,
      fabricator: FabricatorModule,
      ship: ShipModule,
      space: SpaceModule,
    })
  }

  init() {
    if (this.initialized) return
    this.initialized = true

    this.loadGame()

    // Default: enter Room on first boot.
    if (this.router.getActiveScene() === null) {
      this.router.travelTo('room', this.stateManager.getState(), this.stateManager)
    }

    // Start time-driven mechanics (income, timers, cooldowns).
    this.tickScheduler.start((tickCount) => {
      this.tick(tickCount)
    })
  }

  getState(): GameState {
    return this.stateManager.getState()
  }

  travelTo(scene: GameSceneId) {
    this.router.travelTo(scene, this.stateManager.getState(), this.stateManager)
  }

  saveGame() {
    if (!this.autoSaveEnabled) return
    if (typeof Storage === 'undefined' || typeof localStorage === 'undefined') return

    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.stateManager.getState()))
    } catch {
      // ignore quota errors for now
    }
  }

  loadGame() {
    if (typeof Storage === 'undefined' || typeof localStorage === 'undefined') return

    try {
      const raw = localStorage.getItem(SAVE_KEY)
      if (!raw) return

      const parsedUnknown = JSON.parse(raw) as unknown
      const validated = CurrentGameStateSchema.safeParse(parsedUnknown)
      if (!validated.success) {
        this.stateManager.setState(createInitialState())
        return
      }

      this.stateManager.setState(migrateSave(validated.data))
    } catch {
      // corrupted save => start fresh
      this.stateManager.setState(createInitialState())
    }
  }

  // Expose for UI / future save-import-export.
  setAutoSaveEnabled(enabled: boolean) {
    this.autoSaveEnabled = enabled
  }

  exportSaveCode(): string {
    // Keep storage in sync before exporting.
    this.saveGame()
    return exportSaveCodeFn(this.getState())
  }

  importSaveCode(code: string): { ok: true } | { ok: false; error: string } {
    const result = importSaveCodeFn(code)
    if (!result.ok) return { ok: false, error: result.error }

    this.stateManager.setState(result.state)
    this.saveGame()
    this.bus.publish('stateUpdate', { category: 'all', statePath: 'import' })
    return { ok: true }
  }

  resetSave(): void {
    this.stateManager.setState(createInitialState())
    try {
      localStorage.removeItem(SAVE_KEY)
    } catch {
      // ignore
    }
    this.bus.publish('stateUpdate', { category: 'all', statePath: 'reset' })
  }

  private tick(tickCount: number) {
    this.router.tick(tickCount, this.stateManager)
    // Income production is the earliest required loop to make the game feel alive.
    // It processes when `income[source].timeLeft <= 0` then applies `stores` delta.
    this.collectIncome(tickCount)
    this.decrementRecordNumbers('timers', tickCount)
    this.decrementRecordNumbers('cooldown', tickCount)

    this.saveGame()
    this.bus.publish('stateUpdate', { category: 'all', statePath: 'tick' })
  }

  private collectIncome(tickCount: number) {
    const incomeUnknown = this.stateManager.get('income')
    if (!incomeUnknown || typeof incomeUnknown !== 'object' || Array.isArray(incomeUnknown)) {
      return
    }

    const incomeRecord = incomeUnknown as Record<string, unknown>

    for (const source of Object.keys(incomeRecord)) {
      const entryUnknown = incomeRecord[source]
      if (!entryUnknown || typeof entryUnknown !== 'object' || Array.isArray(entryUnknown)) {
        continue
      }

      const entry = entryUnknown as Record<string, unknown>
      const storesUnknown = entry['stores']

      const storesRecord =
        storesUnknown && typeof storesUnknown === 'object' && !Array.isArray(storesUnknown)
          ? (storesUnknown as Record<string, unknown>)
          : null

      const delayVal = entry['delay']
      const delay = typeof delayVal === 'number' ? delayVal : null

      const timeLeftVal = entry['timeLeft']
      let timeLeft = typeof timeLeftVal === 'number' ? timeLeftVal : 0

      timeLeft -= tickCount
      let changed = false

      // When timeLeft is <= 0, attempt collection and then reschedule.
      while (timeLeft <= 0) {
        if (!storesRecord) {
          // If there's no stores definition, stop rescheduling to avoid an infinite loop.
          timeLeft = 0
          changed = true
          break
        }

        // Replicate original behavior: only apply the store delta if it won't make stores negative.
        let canApply = true
        const deltas: Record<string, number> = {}

        for (const k of Object.keys(storesRecord)) {
          const v = storesRecord[k]
          if (typeof v !== 'number') continue
          deltas[k] = v

          const haveVal = this.stateManager.get(`stores["${k}"]`, true)
          const have = typeof haveVal === 'number' ? haveVal : 0
          if (have + v < 0) {
            canApply = false
            break
          }
        }

        if (canApply) {
          for (const k of Object.keys(deltas)) {
            this.stateManager.add(`stores["${k}"]`, deltas[k], true)
          }
        }

        if (delay == null) {
          timeLeft = 0
          changed = true
          break
        }

        if (delay <= 0) {
          timeLeft = 0
          changed = true
          break
        }

        timeLeft += delay
        changed = true
      }

      if (changed) {
        this.stateManager.set(`income["${source}"].timeLeft`, timeLeft, true)
      }
    }
  }

  private decrementRecordNumbers(root: 'timers' | 'cooldown', tickCount: number) {
    const rootUnknown = this.stateManager.get(root)
    if (!rootUnknown || typeof rootUnknown !== 'object' || Array.isArray(rootUnknown)) return

    const record = rootUnknown as Record<string, unknown>
    for (const k of Object.keys(record)) {
      const v = record[k]
      if (typeof v !== 'number') continue

      const next = Math.max(0, v - tickCount)
      if (next !== v) {
        this.stateManager.set(`${root}["${k}"]`, next, true)
      }
    }
  }
}

