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
import type { NotificationManager } from '../../ui/Notifications'
import { EventManager } from '../events/EventManager'
import { CombatManager } from '../events/CombatManager'
import { EncounterManager } from '../events/EncounterManager'

const SAVE_KEY = SAVE_STORAGE_KEY

export class Engine {
  readonly bus = new EventBus<GameEvents>()
  readonly stateManager: StateManager
  readonly router: Router
  readonly eventManager: EventManager
  readonly combatManager: CombatManager
  readonly encounterManager: EncounterManager
  private readonly tickScheduler: TickScheduler

  private autoSaveEnabled = true
  private initialized = false
  private _doubleTime = false
  notifications: NotificationManager | null = null

  private timers: Map<number, { fn: () => void; remaining: number }> = new Map()
  private intervals: Map<number, { fn: () => void; delay: number; remaining: number }> = new Map()
  private nextTimerId = 1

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

    this.tickScheduler = new TickScheduler()
    this.eventManager = new EventManager(this)
    this.combatManager = new CombatManager(this)
    this.encounterManager = new EncounterManager(this)
  }

  get doubleTime() {
    return this._doubleTime
  }

  set doubleTime(v: boolean) {
    this._doubleTime = v
  }

  init() {
    if (this.initialized) return
    this.initialized = true

    this.loadGame()

    if (this.router.getActiveScene() === null) {
      this.router.travelTo('room', this.stateManager.getState(), this.stateManager)
    }

    this.tickScheduler.start((tickCount) => {
      this.tick(tickCount)
    })

    this.loadEventPools()
    this.eventManager.init()
  }

  private loadEventPools() {
    import('../../content/events/globalEvents').then(({ globalEvents }) => {
      this.eventManager.addToPool(globalEvents)
    })
    import('../../content/events/roomEvents').then(({ roomEvents }) => {
      this.eventManager.addToPool(roomEvents)
    })
    import('../../content/events/outsideEvents').then(({ outsideEvents }) => {
      this.eventManager.addToPool(outsideEvents)
    })
    import('../../content/events/encounters').then(({ encounterDefs }) => {
      this.encounterManager.addEncounters(encounterDefs)
    })
  }

  getState(): GameState {
    return this.stateManager.getState()
  }

  travelTo(scene: GameSceneId) {
    this.router.travelTo(scene, this.stateManager.getState(), this.stateManager)
    if (this.notifications) {
      this.notifications.setActiveModule(scene)
      this.notifications.printQueue(scene)
    }
  }

  notify(module: string, text: string, noQueue = false) {
    this.notifications?.notify(module, text, noQueue)
  }

  // Engine-level setTimeout with doubleTime support
  setTimeout(fn: () => void, ms: number, skipDouble = false): number {
    const effective = (!skipDouble && this._doubleTime) ? ms / 2 : ms
    const id = this.nextTimerId++
    this.timers.set(id, { fn, remaining: effective })
    return id
  }

  clearTimeout(id: number) {
    this.timers.delete(id)
  }

  setInterval(fn: () => void, ms: number, skipDouble = false): number {
    const effective = (!skipDouble && this._doubleTime) ? ms / 2 : ms
    const id = this.nextTimerId++
    this.intervals.set(id, { fn, delay: effective, remaining: effective })
    return id
  }

  clearInterval(id: number) {
    this.intervals.delete(id)
  }

  saveGame() {
    if (!this.autoSaveEnabled) return
    if (typeof Storage === 'undefined' || typeof localStorage === 'undefined') return

    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.stateManager.getState()))
    } catch {
      // ignore quota errors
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
      this.stateManager.setState(createInitialState())
    }
  }

  setAutoSaveEnabled(enabled: boolean) {
    this.autoSaveEnabled = enabled
  }

  exportSaveCode(): string {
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
    const tickMs = tickCount * 1000

    // Process engine timers
    for (const [id, timer] of this.timers) {
      timer.remaining -= tickMs
      if (timer.remaining <= 0) {
        this.timers.delete(id)
        timer.fn()
      }
    }

    // Process engine intervals
    for (const [, interval] of this.intervals) {
      interval.remaining -= tickMs
      while (interval.remaining <= 0) {
        interval.fn()
        interval.remaining += interval.delay
      }
    }

    this.router.tick(tickCount, this.stateManager)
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

      while (timeLeft <= 0) {
        if (!storesRecord) {
          timeLeft = 0
          changed = true
          break
        }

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

        if (delay == null || delay <= 0) {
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
