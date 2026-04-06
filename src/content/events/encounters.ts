import type { EncounterDef } from '../../game/events/EncounterManager'

export const encounterDefs: EncounterDef[] = [
  {
    title: '饥饿的野兽',
    enemy: {
      name: '野兽',
      hp: 8,
      damage: 1,
      hit: 0.8,
      attackDelay: 2,
      loot: {
        fur: { min: 1, max: 3 },
        meat: { min: 1, max: 2 },
      },
    },
    notification: '一头饥饿的野兽扑了过来！',
    maxDistance: 5,
  },
  {
    title: '流浪的蜥蜴人',
    enemy: {
      name: '蜥蜴人',
      hp: 12,
      damage: 2,
      hit: 0.8,
      attackDelay: 2,
      loot: {
        scales: { min: 1, max: 3 },
        teeth: { min: 1, max: 2 },
      },
    },
    notification: '一个蜥蜴人挡住了去路！',
    minDistance: 3,
    maxDistance: 10,
  },
  {
    title: '游荡的拾荒者',
    enemy: {
      name: '拾荒者',
      hp: 15,
      damage: 3,
      hit: 0.7,
      attackDelay: 2,
      loot: {
        cloth: { min: 1, max: 3 },
        leather: { min: 0, max: 2 },
      },
    },
    notification: '一个敌意的拾荒者出现了！',
    minDistance: 5,
  },
  {
    title: '巨型老鼠',
    enemy: {
      name: '巨鼠',
      hp: 5,
      damage: 1,
      hit: 0.8,
      attackDelay: 1,
      loot: {
        meat: { min: 1, max: 2 },
      },
    },
    notification: '一只巨大的老鼠冲了出来！',
    maxDistance: 3,
  },
  {
    title: '士兵',
    enemy: {
      name: '士兵',
      hp: 25,
      damage: 4,
      hit: 0.8,
      attackDelay: 2,
      ranged: true,
      loot: {
        bullets: { min: 1, max: 5 },
        'cured meat': { min: 1, max: 3 },
      },
    },
    notification: '一个武装士兵发现了你！',
    minDistance: 10,
  },
  {
    title: '凶猛的熊',
    enemy: {
      name: '熊',
      hp: 20,
      damage: 3,
      hit: 0.9,
      attackDelay: 2,
      loot: {
        fur: { min: 3, max: 6 },
        meat: { min: 2, max: 5 },
      },
    },
    notification: '一头凶猛的熊发现了你！',
    minDistance: 5,
    maxDistance: 15,
  },
]
