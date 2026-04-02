export type Locale = 'zh-CN' | 'en'

type Dict = Record<string, string>

const dicts: Record<Locale, Dict> = {
  'zh-CN': {
    'scene.room': '房间',
    'scene.outside': '荒野',
    'scene.fabricator': '制造机',
    'scene.ship': '飞船',
    'scene.space': '太空',

    'menu.saveLoad': '存档',
    'modal.exportImport': '导出 / 导入',
    'modal.export': '导出',
    'modal.import': '导入',
    'modal.copy': '复制',
    'modal.done': '完成',
    'modal.cancel': '取消',
    'modal.importAction': '导入',

    'hint.switchScenes': '使用方向键或按钮切换场景。',
    'hint.footer': '下一步：完善内容与测试。',

    'room.status.gameOver': '你倒下了。',
    'room.status.weak': '你感觉很虚弱。',
    'room.status.ok': '房间仍然能庇护你。',
    'room.tip': '提示：时间流逝会增加饥饿/口渴。保持火堆，别死。',

    'btn.stokeFire': '添柴（-1 木材）',
    'btn.gatherWood': '拾柴（+木材）',
    'btn.hunt': '狩猎（+肉）',
    'btn.eatMeat': '吃肉',
    'btn.drinkWater': '喝水',
    'btn.punch': '出拳',
    'btn.learnBoxer': '学习「拳击手」（-3 肉）',

    'outside.intro': '冷风刺骨。村子在生长。',
    'btn.buildHut': '建造小屋（-5 木材，+人口）',
    'btn.startWoodWorker': '雇佣伐木工（-1 水，持续产木材）',
    'btn.moveUp': '上',
    'btn.moveDown': '下',
    'btn.moveLeft': '左',
    'btn.moveRight': '右',
  },
  en: {
    'scene.room': 'Room',
    'scene.outside': 'Outside',
    'scene.fabricator': 'Fabricator',
    'scene.ship': 'Ship',
    'scene.space': 'Space',
    'menu.saveLoad': 'Save/Load',
    'modal.exportImport': 'Export / Import',
    'modal.export': 'Export',
    'modal.import': 'Import',
    'modal.copy': 'Copy',
    'modal.done': 'Done',
    'modal.cancel': 'Cancel',
    'modal.importAction': 'Import',
    'hint.switchScenes': 'Use arrow keys or buttons to switch scenes.',
    'hint.footer': 'Next: content + tests.',
    'room.status.gameOver': 'GAME OVER.',
    'room.status.weak': 'You feel weak.',
    'room.status.ok': 'The room is still holding.',
    'room.tip': 'Tip: hunger/thirst rise each second. Keep the fire.',
    'btn.stokeFire': 'Stoke fire (-1 wood)',
    'btn.gatherWood': 'Gather wood (+wood)',
    'btn.hunt': 'Hunt (+meat)',
    'btn.eatMeat': 'Eat meat',
    'btn.drinkWater': 'Drink water',
    'btn.punch': 'Punch',
    'btn.learnBoxer': 'Learn Boxer (-3 meat)',
    'outside.intro': 'The cold bites. Your village is growing.',
    'btn.buildHut': 'Build hut (-5 wood, +population)',
    'btn.startWoodWorker': 'Start wood worker (-1 water)',
    'btn.moveUp': 'Up',
    'btn.moveDown': 'Down',
    'btn.moveLeft': 'Left',
    'btn.moveRight': 'Right',
  },
}

let currentLocale: Locale = 'zh-CN'

export function setLocale(locale: Locale) {
  currentLocale = locale
  try {
    localStorage.setItem('locale', locale)
  } catch {
    // ignore
  }
}

export function getLocale(): Locale {
  return currentLocale
}

export function initLocale() {
  try {
    const v = localStorage.getItem('locale') as Locale | null
    if (v === 'zh-CN' || v === 'en') currentLocale = v
  } catch {
    // ignore
  }
}

export function t(key: string): string {
  return dicts[currentLocale][key] ?? dicts.en[key] ?? key
}

