import type { GameEvent } from '../../game/events/EventManager'

export const roomEvents: GameEvent[] = [
  {
    title: '游牧商人',
    isAvailable: (sm) => {
      const fur = sm.get('stores["fur"]', true)
      return typeof fur === 'number' && fur > 0
    },
    scenes: {
      start: {
        text: ['一个商人带着货物走进了房间。', '"看看有什么需要的吗？"'],
        notification: '一个游牧商人来了。',
        buttons: {
          buyCompass: {
            text: '买指南针',
            cost: { fur: 15, scales: 5 },
            reward: { compass: 1 },
            notification: '买了一个指南针。',
            nextScene: 'end',
          },
          buyMedicine: {
            text: '买药品',
            cost: { fur: 5 },
            reward: { medicine: 2 },
            notification: '买了些药品。',
            nextScene: 'end',
          },
          leave: {
            text: '不用了',
            nextScene: 'end',
          },
        },
      },
    },
  },
  {
    title: '神秘的声响',
    scenes: {
      start: {
        text: ['墙壁后面传来了奇怪的声音。'],
        buttons: {
          investigate: {
            text: '调查',
            nextScene: { 0.5: 'found', 1: 'nothing' },
          },
          ignore: {
            text: '不理会',
            nextScene: 'end',
          },
        },
      },
      found: {
        text: ['在夹壁中发现了一些物资。'],
        reward: { wood: 5 },
        notification: '在隐秘处发现了物资。',
        buttons: {
          leave: { text: '好的', nextScene: 'end' },
        },
      },
      nothing: {
        text: ['什么也没有。也许是风。'],
        buttons: {
          leave: { text: '好吧', nextScene: 'end' },
        },
      },
    },
  },
  {
    title: '陌生人',
    isAvailable: (sm) => {
      const fire = sm.get('game["fire"]', true)
      return typeof fire === 'number' && fire > 5
    },
    scenes: {
      start: {
        text: ['一个衣衫褴褛的陌生人踉跄着走了进来。', '"请...让我待一会儿..."'],
        notification: '一个陌生人出现了。',
        buttons: {
          welcome: {
            text: '欢迎',
            notification: '陌生人安顿了下来。',
            nextScene: 'welcomed',
          },
          drive: {
            text: '赶走',
            nextScene: 'end',
          },
        },
      },
      welcomed: {
        text: ['陌生人感激地坐了下来。', '看起来能帮点忙。'],
        buttons: {
          leave: { text: '好的', nextScene: 'end' },
        },
        onLoad: (sm) => {
          sm.add('game["population"]', 1, true)
          sm.set('features["location.outside"]', true, true)
        },
      },
    },
  },
]
