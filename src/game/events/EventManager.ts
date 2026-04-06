import type { Engine } from '../engine/Engine'
import type { StateManager } from '../state/StateManager'

export interface EventButton {
  text: string
  nextScene?: string | Record<number, string>
  cost?: Record<string, number>
  reward?: Record<string, number>
  notification?: string
  available?: (sm: StateManager) => boolean
  onClick?: (sm: StateManager) => void
}

export interface EventScene {
  text?: string[]
  notification?: string
  buttons?: Record<string, EventButton>
  loot?: Record<string, { min: number; max: number }>
  combat?: boolean
  enemy?: string
  enemyName?: string
  deathMessage?: string
  chara?: string
  damage?: number
  hit?: number
  attackDelay?: number
  ranged?: boolean
  reward?: Record<string, number>
  onLoad?: (sm: StateManager) => void
}

export interface GameEvent {
  title: string
  isAvailable?: (sm: StateManager) => boolean
  scenes: Record<string, EventScene>
  audio?: unknown
}

export class EventManager {
  private engine: Engine
  private eventPool: GameEvent[] = []
  private eventStack: { event: GameEvent; sceneName: string }[] = []
  private eventTimer: number | null = null

  private _EVENT_TIME_RANGE = [3, 6] // minutes

  constructor(engine: Engine) {
    this.engine = engine
  }

  init() {
    this.scheduleNextEvent()
  }

  setPool(pool: GameEvent[]) {
    this.eventPool = pool
  }

  addToPool(events: GameEvent[]) {
    this.eventPool.push(...events)
  }

  private scheduleNextEvent() {
    const [min, max] = this._EVENT_TIME_RANGE
    const minutes = min + Math.random() * (max - min)
    const ms = minutes * 60 * 1000

    if (this.eventTimer !== null) {
      this.engine.clearTimeout(this.eventTimer)
    }

    this.eventTimer = this.engine.setTimeout(() => {
      this.triggerEvent()
    }, ms)
  }

  triggerEvent() {
    const sm = this.engine.stateManager
    const available = this.eventPool.filter(
      (e) => !e.isAvailable || e.isAvailable(sm)
    )

    if (available.length === 0) {
      this.scheduleNextEvent()
      return
    }

    const chosen = available[Math.floor(Math.random() * available.length)]
    this.startEvent(chosen)
    this.scheduleNextEvent()
  }

  startEvent(event: GameEvent, sceneName = 'start') {
    this.eventStack.unshift({ event, sceneName })
    this.loadScene(sceneName)
  }

  private loadScene(sceneName: string) {
    if (this.eventStack.length === 0) return
    const current = this.eventStack[0]
    const scene = current.event.scenes[sceneName]
    if (!scene) {
      this.endEvent()
      return
    }

    current.sceneName = sceneName
    const sm = this.engine.stateManager

    if (scene.onLoad) {
      scene.onLoad(sm)
    }

    if (scene.notification) {
      this.engine.notify(
        this.engine.router.getActiveScene() || 'room',
        scene.notification
      )
    }

    if (scene.reward) {
      for (const [k, v] of Object.entries(scene.reward)) {
        sm.add(`stores["${k}"]`, v, true)
      }
    }

    // Build button list for the UI
    const buttons = scene.buttons
      ? Object.entries(scene.buttons).map(([, btn]) => ({
          label: btn.text,
          onClick: () => this.handleButton(btn),
          disabled: btn.available ? !btn.available(sm) : false,
          tooltip: btn.cost
            ? Object.entries(btn.cost).map(([k, v]) => `-${v} ${k}`).join(', ')
            : undefined,
        }))
      : []

    const textLines = scene.text || []

    // Publish event state for the UI
    sm.set('game["currentEvent"]', {
      title: current.event.title,
      scene: {
        text: textLines,
        buttons,
        combat: scene.combat || false,
      },
    }, true)

    this.engine.bus.publish('stateUpdate', { category: 'game', statePath: 'event.start' })
  }

  private handleButton(btn: EventButton) {
    const sm = this.engine.stateManager

    if (btn.cost) {
      for (const [k, v] of Object.entries(btn.cost)) {
        const have = sm.get(`stores["${k}"]`, true)
        if (typeof have === 'number' && have < v) return
      }
      for (const [k, v] of Object.entries(btn.cost)) {
        sm.add(`stores["${k}"]`, -v, true)
      }
    }

    if (btn.reward) {
      for (const [k, v] of Object.entries(btn.reward)) {
        sm.add(`stores["${k}"]`, v, true)
      }
    }

    if (btn.notification) {
      this.engine.notify(
        this.engine.router.getActiveScene() || 'room',
        btn.notification
      )
    }

    if (btn.onClick) {
      btn.onClick(sm)
    }

    if (btn.nextScene) {
      const next = this.resolveNextScene(btn.nextScene)
      if (next === 'end') {
        this.endEvent()
      } else {
        this.loadScene(next)
      }
    } else {
      this.endEvent()
    }
  }

  private resolveNextScene(nextScene: string | Record<number, string>): string {
    if (typeof nextScene === 'string') return nextScene

    // Weighted random: keys are cumulative probabilities
    const roll = Math.random()
    const entries = Object.entries(nextScene)
      .map(([k, v]) => [parseFloat(k), v] as [number, string])
      .sort((a, b) => a[0] - b[0])

    for (const [threshold, scene] of entries) {
      if (roll < threshold) return scene
    }

    return entries[entries.length - 1]?.[1] ?? 'end'
  }

  endEvent() {
    this.eventStack.shift()

    if (this.eventStack.length > 0) {
      const next = this.eventStack[0]
      this.loadScene(next.sceneName)
    } else {
      this.engine.stateManager.set('game["currentEvent"]', null, true)
      this.engine.bus.publish('stateUpdate', { category: 'game', statePath: 'event.end' })
    }
  }

  isEventActive(): boolean {
    return this.eventStack.length > 0
  }

  getCurrentEvent(): { event: GameEvent; sceneName: string } | null {
    return this.eventStack[0] || null
  }
}
