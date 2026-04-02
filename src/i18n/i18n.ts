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

    'label.temperature': '温度',
    'label.fire': '火堆',
    'label.hp': '生命',
    'label.hunger': '饥饿',
    'label.thirst': '口渴',
    'label.wood': '木材',
    'label.water': '水',
    'label.meat': '肉',
    'label.iron': '铁',
    'label.steel': '钢',
    'label.enemy': '敌人',
    'label.population': '人口',
    'label.huts': '小屋',
    'label.woodGatherer': '伐木工',
    'label.off': '未启动',
    'label.inSeconds': '{0}秒后',
    'label.position': '坐标',
    'label.cell': '地形',
    'label.combat': '战斗',
    'label.hull': '船体',
    'label.thrusters': '推进器',
    'label.seenShip': '已登船',
    'label.supplies': '物资',
    'label.progress': '进度',

    'btn.punchEnemy': '出拳（攻击敌人）',
    'btn.fabricateSteel': '炼钢（-2 木材，-1 铁，+1 钢）',
    'btn.boardShip': '登船',
    'btn.advanceSpace': '推进（+1 进度）',

    'space.placeholder': '极简终局占位——后续扩展剧情与事件。',

    'world.bear': '一头熊挡住了去路。',
    'world.well': '一口破井。',
    'world.herbs': '裂缝中长着药草。',
    'world.merchant': '一支流浪商队的营地。',
    'world.empty': '只有冷风。',
    'world.log.well': '你饮水并储存了一些。（+水）',
    'world.log.herbs': '你采集了药草并晒干。（+肉）',
    'world.log.merchant': '商人与你交换了物资。（+木材）',

    'save.error.empty': '存档码为空',
    'save.error.invalid': '存档格式无效',
    'save.error.decode': '解码/导入失败',

    'aria.gameMenu': '游戏菜单',
    'aria.saveLoad': '存档/读档',
    'aria.close': '关闭',

    'debug.renderSync': '（渲染同步：stateUpdate 总线）',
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

    'label.temperature': 'Temperature',
    'label.fire': 'Fire',
    'label.hp': 'HP',
    'label.hunger': 'Hunger',
    'label.thirst': 'Thirst',
    'label.wood': 'Wood',
    'label.water': 'Water',
    'label.meat': 'Meat',
    'label.iron': 'Iron',
    'label.steel': 'Steel',
    'label.enemy': 'Enemy',
    'label.population': 'Population',
    'label.huts': 'Huts',
    'label.woodGatherer': 'Wood gatherer',
    'label.off': 'off',
    'label.inSeconds': 'in {0}s',
    'label.position': 'Position',
    'label.cell': 'Cell',
    'label.combat': 'Combat',
    'label.hull': 'Hull',
    'label.thrusters': 'Thrusters',
    'label.seenShip': 'Seen ship',
    'label.supplies': 'Supplies',
    'label.progress': 'Progress',

    'btn.punchEnemy': 'Punch (damage enemy)',
    'btn.fabricateSteel': 'Fabricate steel (-2 wood, -1 iron, +1 steel)',
    'btn.boardShip': 'Board ship',
    'btn.advanceSpace': 'Advance (+1 progress)',

    'space.placeholder': 'Minimal endgame placeholder — extend story/events later.',

    'world.bear': 'A bear blocks the path.',
    'world.well': 'A broken well.',
    'world.herbs': 'Herbs grow in the cracks.',
    'world.merchant': 'A wandering merchant camp.',
    'world.empty': 'Nothing but cold air.',
    'world.log.well': 'You drink and store water. (+water)',
    'world.log.herbs': 'You gather herbs and dry them. (+meat)',
    'world.log.merchant': 'The merchant trades you supplies. (+wood)',

    'save.error.empty': 'Empty code',
    'save.error.invalid': 'Invalid save format',
    'save.error.decode': 'Failed to decode/import',

    'aria.gameMenu': 'Game menu',
    'aria.saveLoad': 'Save/Load',
    'aria.close': 'Close',

    'debug.renderSync': '(Render sync: stateUpdate bus.)',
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

export function tf(key: string, ...args: (string | number)[]): string {
  let result = t(key)
  args.forEach((arg, i) => {
    result = result.replace(`{${i}}`, String(arg))
  })
  return result
}

