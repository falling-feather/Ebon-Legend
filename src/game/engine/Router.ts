import type { GameSceneId, GameState } from '../types'
import type { SceneModule } from '../modules/RoomModule'
import type { StateManager } from '../state/StateManager'

export class Router {
  private activeModule: SceneModule | null = null
  private readonly modules: Record<GameSceneId, SceneModule>

  constructor(modules: Record<GameSceneId, SceneModule>) {
    this.modules = modules
  }

  getActiveScene(): GameSceneId | null {
    return this.activeModule?.id ?? null
  }

  travelTo(scene: GameSceneId, state: GameState, stateManager: StateManager) {
    const next = this.modules[scene]
    this.activeModule = next
    next.onEnter?.({ state, stateManager })
  }

  getActiveTitle(): string {
    return this.activeModule?.getTitle() ?? ''
  }

  tick(tickCount: number, stateManager: StateManager) {
    this.activeModule?.onTick?.({ stateManager, tickCount })
  }
}

