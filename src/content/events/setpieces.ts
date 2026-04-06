import type { GameEvent } from '../../game/events/EventManager'

export const setpieceEvents: GameEvent[] = [
  {
    title: '废弃的村庄',
    scenes: {
      start: {
        text: [
          '在荒野中发现了一个被遗弃的小村庄。',
          '房屋已经破败不堪，但也许还能找到些有用的东西。',
        ],
        buttons: {
          search: {
            text: '搜索',
            nextScene: { 0.4: 'supplies', 0.7: 'trap', 1: 'empty' },
          },
          leave: {
            text: '离开',
            nextScene: 'end',
          },
        },
      },
      supplies: {
        text: ['在一间尚存的小屋中找到了一些物资。'],
        reward: { wood: 10, 'cured meat': 5 },
        buttons: {
          leave: { text: '好的', nextScene: 'end' },
        },
      },
      trap: {
        text: ['踩到了一个陷阱！'],
        buttons: {
          leave: { text: '挣脱', nextScene: 'end' },
        },
        onLoad: (sm) => {
          sm.add('character["hp"]', -10, true)
        },
      },
      empty: {
        text: ['什么也没找到。只有空荡荡的房子和灰尘。'],
        buttons: {
          leave: { text: '走吧', nextScene: 'end' },
        },
      },
    },
  },
  {
    title: '被毁的城市',
    isAvailable: (sm) => {
      const progress = sm.get('game["world.explored"]')
      if (!progress || typeof progress !== 'object') return false
      return Object.keys(progress as Record<string, unknown>).length > 10
    },
    scenes: {
      start: {
        text: [
          '一座被毁的城市的废墟矗立在前方。',
          '在残垣断壁中，也许有些值得一探的东西。',
        ],
        buttons: {
          search: {
            text: '深入搜索',
            nextScene: { 0.3: 'lab', 0.6: 'armory', 1: 'rubble' },
          },
          leave: {
            text: '太危险了',
            nextScene: 'end',
          },
        },
      },
      lab: {
        text: ['在一间实验室残骸中找到了外星合金。'],
        reward: { 'alien alloy': 1 },
        buttons: {
          leave: { text: '小心收好', nextScene: 'end' },
        },
      },
      armory: {
        text: ['在一间军械库中找到了一些弹药。'],
        reward: { bullets: 5, 'cured meat': 3 },
        buttons: {
          leave: { text: '带走', nextScene: 'end' },
        },
      },
      rubble: {
        text: ['废墟深处坍塌了。', '勉强爬了出来。'],
        buttons: {
          leave: { text: '...', nextScene: 'end' },
        },
        onLoad: (sm) => {
          sm.add('character["hp"]', -15, true)
        },
      },
    },
  },
  {
    title: '坠毁的飞船',
    isAvailable: (sm) => {
      const found = sm.get('features["foundShip"]')
      return !found
    },
    scenes: {
      start: {
        text: [
          '在一片焦土中发现了一艘坠毁的飞船。',
          '虽然损坏严重，但框架还在。',
        ],
        buttons: {
          examine: {
            text: '检查飞船',
            nextScene: 'examined',
          },
          leave: {
            text: '离开',
            nextScene: 'end',
          },
        },
      },
      examined: {
        text: [
          '飞船的引擎已经损坏，但如果有足够的材料，也许能修好。',
          '这里可以作为制造外星合金设备的基地。',
        ],
        notification: '发现了一艘坠毁的飞船。',
        buttons: {
          leave: { text: '记住位置', nextScene: 'end' },
        },
        onLoad: (sm) => {
          sm.set('features["foundShip"]', true, true)
          sm.set('features["location.spaceShip"]', true, true)
          sm.set('features["location.fabricator"]', true, true)
        },
      },
    },
  },
]
