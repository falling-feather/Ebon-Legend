export type ItemId = string
export type PerkId = 'boxer'

export const items = {
  wood: { id: 'wood', name: '木材' },
  water: { id: 'water', name: '水' },
  meat: { id: 'meat', name: '肉' },
  iron: { id: 'iron', name: '铁' },
  steel: { id: 'steel', name: '钢' },
  compass: { id: 'compass', name: '指南针' },
} as const

export const perks = {
  boxer: { id: 'boxer', name: '拳击手', description: '拳头造成更多伤害。' },
} satisfies Record<string, { id: PerkId; name: string; description: string }>

export const recipes = {
  stokeFire: {
    costs: { wood: 1 } as Record<string, number>,
    effects: {
      fire: { add: 10, clamp: [0, 100] },
      temperature: { add: 8, clamp: [0, 100] },
    },
  },
  gatherWood: {
    costs: {},
    effects: {
      wood: { add: 1 },
      hunger: { add: 2 },
      thirst: { add: 1 },
    },
  },
  drinkWater: {
    costs: { water: 1 },
    effects: {
      thirst: { add: -30, clamp: [0, 9999999] },
    },
  },
  eatMeat: {
    costs: { meat: 1 },
    effects: {
      hunger: { add: -35, clamp: [0, 9999999] },
      hp: { add: 8, clamp: [0, 100] },
    },
  },
  hunt: {
    costs: { wood: 1 },
    effects: {
      meat: { add: 1 },
      hunger: { add: 4 },
      thirst: { add: 3 },
    },
  },
  punch: {
    baseDamage: { normal: 4, boxer: 6 },
    variance: 3, // random floor(0..variance-1)
    enemyDamageBase: 2, // 2 + random(0..2)
    enemyDamageVariance: 3,
  },
} as const

export const workers = {
  woodGatherer: {
    id: 'woodGatherer',
    delay: 4,
    output: { wood: 1 },
    // simplified: require water to start only; outside module consumes upfront.
    // input is omitted here intentionally.
  },
} as const

export const locations = {
  room: { id: 'room', name: '房间' },
  outside: { id: 'outside', name: '荒野' },
} as const

export const worldLandmarks = {
  well: { id: 'well', name: '枯井' },
  bear: { id: 'bear', name: '熊' },
  herbs: { id: 'herbs', name: '药草' },
  merchant: { id: 'merchant', name: '商队' },
} as const

