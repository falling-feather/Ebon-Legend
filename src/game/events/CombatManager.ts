import type { Engine } from '../engine/Engine'
import type { StateManager } from '../state/StateManager'

export interface CombatEnemy {
  name: string
  hp: number
  damage: number
  hit: number
  attackDelay: number
  ranged?: boolean
  loot?: Record<string, { min: number; max: number }>
  notification?: string
}

export interface WeaponDef {
  verb: string
  type: 'melee' | 'ranged'
  damage: number
  cooldown: number
  cost?: Record<string, number>
}

export const Weapons: Record<string, WeaponDef> = {
  'fists': { verb: 'punch', type: 'melee', damage: 1, cooldown: 2 },
  'bone spear': { verb: 'stab', type: 'melee', damage: 2, cooldown: 2 },
  'iron sword': { verb: 'swing', type: 'melee', damage: 4, cooldown: 2 },
  'steel sword': { verb: 'slash', type: 'melee', damage: 6, cooldown: 2 },
  'bayonet': { verb: 'thrust', type: 'melee', damage: 8, cooldown: 2 },
  'rifle': { verb: 'shoot', type: 'ranged', damage: 5, cooldown: 1, cost: { bullets: 1 } },
  'laser rifle': { verb: 'blast', type: 'ranged', damage: 8, cooldown: 1, cost: { 'energy cell': 1 } },
  'grenade': { verb: 'lob', type: 'ranged', damage: 15, cooldown: 5, cost: { grenade: 1 } },
}

export class CombatManager {
  private engine: Engine
  private enemy: CombatEnemy | null = null
  private enemyAttackTimer: number | null = null
  private inCombat = false

  constructor(engine: Engine) {
    this.engine = engine
  }

  startCombat(enemy: CombatEnemy) {
    this.enemy = enemy
    this.inCombat = true
    const sm = this.engine.stateManager

    sm.set('combat["enemyHP"]', enemy.hp, true)
    sm.set('combat["enemyMaxHP"]', enemy.hp, true)
    sm.set('combat["enemyName"]', enemy.name, true)
    sm.set('features["combatActive"]', true, true)

    this.startEnemyAttacks(enemy)
  }

  private startEnemyAttacks(enemy: CombatEnemy) {
    if (this.enemyAttackTimer !== null) {
      this.engine.clearInterval(this.enemyAttackTimer)
    }

    this.enemyAttackTimer = this.engine.setInterval(() => {
      if (!this.inCombat) return
      this.enemyAttack(enemy)
    }, enemy.attackDelay * 1000)
  }

  private enemyAttack(enemy: CombatEnemy) {
    const sm = this.engine.stateManager
    const roll = Math.random()
    if (roll > enemy.hit) return

    sm.add('character["hp"]', -enemy.damage, true)

    const hp = this.getNumber(sm, 'character["hp"]')
    if (hp <= 0) {
      this.endCombat(false)
    }
  }

  playerAttack(weaponKey: string) {
    if (!this.inCombat || !this.enemy) return

    const weapon = Weapons[weaponKey] || Weapons['fists']
    const sm = this.engine.stateManager

    // Check ammo cost
    if (weapon.cost) {
      for (const [k, v] of Object.entries(weapon.cost)) {
        const have = this.getNumber(sm, `stores["${k}"]`)
        if (have < v) return
      }
      for (const [k, v] of Object.entries(weapon.cost)) {
        sm.add(`stores["${k}"]`, -v, true)
      }
    }

    // Apply boxer perk for fists
    let damage = weapon.damage
    if (weaponKey === 'fists') {
      const boxer = Boolean(sm.get('character["perks"]["boxer"]'))
      if (boxer) damage = Math.floor(damage * 2)
    }

    const variance = Math.floor(Math.random() * 3)
    damage += variance

    sm.add('combat["enemyHP"]', -damage, true)

    const enemyHP = this.getNumber(sm, 'combat["enemyHP"]')
    if (enemyHP <= 0) {
      this.endCombat(true)
    }
  }

  endCombat(victory: boolean) {
    this.inCombat = false
    const sm = this.engine.stateManager

    if (this.enemyAttackTimer !== null) {
      this.engine.clearInterval(this.enemyAttackTimer)
      this.enemyAttackTimer = null
    }

    sm.set('features["combatActive"]', false, true)

    if (victory && this.enemy?.loot) {
      for (const [item, range] of Object.entries(this.enemy.loot)) {
        const amount = range.min + Math.floor(Math.random() * (range.max - range.min + 1))
        if (amount > 0) {
          sm.add(`stores["${item}"]`, amount, true)
        }
      }
    }

    this.enemy = null
  }

  isActive(): boolean {
    return this.inCombat
  }

  getAvailableWeapons(): string[] {
    const sm = this.engine.stateManager
    const weapons: string[] = ['fists']

    for (const [key, def] of Object.entries(Weapons)) {
      if (key === 'fists') continue
      const have = this.getNumber(sm, `stores["${key}"]`)
      if (have > 0 || (def.cost && this.hasCost(sm, def.cost))) {
        if (key !== 'fists') {
          const outfitHave = this.getNumber(sm, `outfit["${key}"]`)
          if (outfitHave > 0 || have > 0) {
            weapons.push(key)
          }
        }
      }
    }

    return weapons
  }

  private hasCost(sm: StateManager, cost: Record<string, number>): boolean {
    for (const [k, v] of Object.entries(cost)) {
      if (this.getNumber(sm, `stores["${k}"]`) < v) return false
    }
    return true
  }

  private getNumber(sm: StateManager, path: string): number {
    const v = sm.get(path, true)
    return typeof v === 'number' ? v : 0
  }
}
