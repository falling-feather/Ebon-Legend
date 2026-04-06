import type { GameEvent } from '../../game/events/EventManager'

export const globalEvents: GameEvent[] = [
  {
    title: '小偷',
    isAvailable: (sm) => {
      const wood = sm.get('stores["wood"]', true)
      return typeof wood === 'number' && wood > 5
    },
    scenes: {
      start: {
        text: ['半夜被窸窸窣窣的声音惊醒。', '早上发现一些物资不见了。'],
        notification: '夜里来了小偷。',
        buttons: {
          leave: {
            text: '算了',
            nextScene: 'end',
          },
        },
        onLoad: (sm) => {
          const wood = sm.get('stores["wood"]', true)
          const loss = typeof wood === 'number' ? Math.min(Math.floor(wood * 0.3), 10) : 0
          if (loss > 0) sm.add('stores["wood"]', -loss, true)
        },
      },
    },
  },
  {
    title: '瘟疫',
    isAvailable: (sm) => {
      const pop = sm.get('game["population"]', true)
      return typeof pop === 'number' && pop > 3
    },
    scenes: {
      start: {
        text: ['村子里爆发了疾病。', '一些人病倒了。'],
        notification: '瘟疫袭击了村庄。',
        buttons: {
          medicine: {
            text: '用药治疗',
            cost: { medicine: 1 },
            notification: '药品起了作用。',
            nextScene: 'healed',
            available: (sm) => {
              const med = sm.get('stores["medicine"]', true)
              return typeof med === 'number' && med >= 1
            },
          },
          nothing: {
            text: '无能为力',
            nextScene: 'death',
          },
        },
      },
      healed: {
        text: ['疾病得到了控制。'],
        buttons: {
          leave: { text: '好的', nextScene: 'end' },
        },
      },
      death: {
        text: ['一些村民没有撑过去。'],
        buttons: {
          leave: { text: '...', nextScene: 'end' },
        },
        onLoad: (sm) => {
          const pop = sm.get('game["population"]', true)
          if (typeof pop === 'number' && pop > 0) {
            const loss = Math.max(1, Math.floor(pop * 0.3))
            sm.add('game["population"]', -loss, true)
          }
        },
      },
    },
  },
]
