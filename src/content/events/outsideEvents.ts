import type { GameEvent } from '../../game/events/EventManager'

export const outsideEvents: GameEvent[] = [
  {
    title: '野兽袭击',
    isAvailable: (sm) => {
      const pop = sm.get('game["population"]', true)
      return typeof pop === 'number' && pop > 0
    },
    scenes: {
      start: {
        text: ['一群野兽从树林中冲出来！', '它们看起来很饿。'],
        notification: '野兽袭击了村庄！',
        buttons: {
          fight: {
            text: '战斗',
            nextScene: 'fought',
          },
          hide: {
            text: '躲避',
            nextScene: 'hid',
          },
        },
      },
      fought: {
        text: ['赶走了野兽，但损失了一些物资。'],
        buttons: {
          leave: { text: '好的', nextScene: 'end' },
        },
        onLoad: (sm) => {
          sm.add('stores["meat"]', 3, true)
          sm.add('stores["fur"]', 2, true)
        },
      },
      hid: {
        text: ['野兽在村子里肆虐一通后离开了。', '一些存储被毁坏了。'],
        buttons: {
          leave: { text: '...', nextScene: 'end' },
        },
        onLoad: (sm) => {
          const wood = sm.get('stores["wood"]', true)
          if (typeof wood === 'number' && wood > 0) {
            sm.add('stores["wood"]', -Math.min(5, wood), true)
          }
        },
      },
    },
  },
  {
    title: '流浪者',
    scenes: {
      start: {
        text: ['远处看到几个人影在走近。', '他们看起来很疲惫。'],
        notification: '有人从远方来了。',
        buttons: {
          accept: {
            text: '收留',
            nextScene: 'joined',
          },
          reject: {
            text: '拒绝',
            nextScene: 'end',
          },
        },
      },
      joined: {
        text: ['流浪者感激地加入了村庄。'],
        buttons: {
          leave: { text: '好的', nextScene: 'end' },
        },
        onLoad: (sm) => {
          const count = 1 + Math.floor(Math.random() * 3)
          sm.add('game["population"]', count, true)
        },
      },
    },
  },
]
