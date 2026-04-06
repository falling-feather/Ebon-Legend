import type { Engine } from '../engine/Engine'
import type { StateManager } from '../state/StateManager'
import type { CombatEnemy } from './CombatManager'

export interface EncounterDef {
  title: string
  isAvailable?: (sm: StateManager) => boolean
  /** 预留：按场景过滤遭遇时可选用 */
  scenes?: Record<string, unknown>
  enemy: CombatEnemy
  notification?: string
  minDistance?: number
  maxDistance?: number
  terrain?: string[]
}

export class EncounterManager {
  private engine: Engine
  private encounters: EncounterDef[] = []

  constructor(engine: Engine) {
    this.engine = engine
  }

  setEncounters(encounters: EncounterDef[]) {
    this.encounters = encounters
  }

  addEncounters(encounters: EncounterDef[]) {
    this.encounters.push(...encounters)
  }

  triggerFight() {
    const sm = this.engine.stateManager
    const playerX = this.getNumber(sm, 'game["world.playerX"]')
    const playerY = this.getNumber(sm, 'game["world.playerY"]')
    const worldSize = this.getNumber(sm, 'game["world.size"]')

    const centerX = Math.floor(worldSize / 2)
    const centerY = Math.floor(worldSize / 2)
    const distance = Math.abs(playerX - centerX) + Math.abs(playerY - centerY)

    const available = this.encounters.filter((e) => {
      if (e.isAvailable && !e.isAvailable(sm)) return false
      if (e.minDistance !== undefined && distance < e.minDistance) return false
      if (e.maxDistance !== undefined && distance > e.maxDistance) return false
      return true
    })

    if (available.length === 0) return false

    const chosen = available[Math.floor(Math.random() * available.length)]
    this.engine.combatManager.startCombat(chosen.enemy)

    if (chosen.notification) {
      this.engine.notify(
        this.engine.router.getActiveScene() || 'room',
        chosen.notification
      )
    }

    return true
  }

  checkFight(fightChance = 0.2): boolean {
    if (Math.random() > fightChance) return false
    return this.triggerFight()
  }

  private getNumber(sm: StateManager, path: string): number {
    const v = sm.get(path, true)
    return typeof v === 'number' ? v : 0
  }
}
