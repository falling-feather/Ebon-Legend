export type Locale = 'zh-CN' | 'en'

type Dict = Record<string, string>

const dicts: Record<Locale, Dict> = {
  'zh-CN': {
    'scene.room': '小黑屋',
    'scene.outside': '荒野',
    'scene.fabricator': '制造机',
    'scene.ship': '飞船',
    'scene.space': '太空',

    'menu.saveLoad': '存档',
    'menu.restart': '重启',
    'modal.exportImport': '导出 / 导入',
    'modal.export': '导出',
    'modal.import': '导入',
    'modal.copy': '复制',
    'modal.done': '完成',
    'modal.cancel': '取消',
    'modal.importAction': '导入',

    // Room fire/temperature descriptions
    'room.fire.dead': '火堆已经熄灭了。',
    'room.fire.smoldering': '火堆冒着余烟。',
    'room.fire.flickering': '火堆摇曳着。',
    'room.fire.burning': '火堆烧得正旺。',
    'room.fire.roaring': '火堆熊熊燃烧。',
    'room.temp.freezing': '房间像冰窖一样。',
    'room.temp.cold': '房间很冷。',
    'room.temp.mild': '房间温度还行。',
    'room.temp.warm': '房间很暖和。',
    'room.temp.hot': '房间热得发闷。',

    'room.status.gameOver': '你倒下了。',
    'room.status.weak': '你感觉很虚弱。',
    'room.status.ok': '房间仍然能庇护你。',

    'btn.stokeFire': '添柴',
    'btn.gatherWood': '拾柴',
    'btn.hunt': '狩猎',
    'btn.eatMeat': '吃肉',
    'btn.drinkWater': '喝水',
    'btn.punch': '出拳',
    'btn.learnBoxer': '学习拳击',
    'btn.checkTraps': '检查陷阱',
    'btn.buildTrap': '建造陷阱',

    'tooltip.stokeFire': '-1 木材',
    'tooltip.learnBoxer': '-3 肉',

    'outside.desc': '一片荒芜的世界。',
    'outside.village': '村庄',
    'btn.buildHut': '建造小屋',
    'btn.startWoodWorker': '雇佣伐木工',

    'fabricator.desc': '一台古老的制造机器。',
    'btn.fabricateSteel': '炼钢',

    'ship.desc': '一艘古老的飞船。',
    'btn.reinforceHull': '加固船体',
    'btn.upgradeEngine': '升级引擎',
    'btn.liftOff': '起飞',
    'btn.boardShip': '登船',

    'ship.launched': '飞船已经起飞了！',
    'space.desc': '无尽的星空。',
    'space.won': '你逃离了这个世界。',
    'space.crashed': '飞船坠毁了...',
    'space.altitudeLabel': '高度',
    'space.speedLabel': '速度',
    'space.hullLabel': '船体完整性',
    'space.debrisLabel': '碎片碰撞',
    'btn.advanceSpace': '推进',
    'btn.dodgeLeft': '左闪',
    'btn.dodgeRight': '右闪',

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

    'stores.title': '物资',
    'stores.weapons': '武器',

    'item.wood': '木材',
    'item.water': '水',
    'item.meat': '肉',
    'item.iron': '铁',
    'item.steel': '钢',
    'item.fur': '毛皮',
    'item.coal': '煤',
    'item.sulphur': '硫磺',
    'item.cured meat': '腌肉',
    'item.scales': '鳞片',
    'item.teeth': '牙齿',
    'item.leather': '皮革',
    'item.bait': '诱饵',
    'item.torch': '火把',
    'item.cloth': '布',
    'item.bone spear': '骨矛',
    'item.iron sword': '铁剑',
    'item.steel sword': '钢剑',
    'item.bayonet': '刺刀',
    'item.rifle': '步枪',
    'item.laser rifle': '激光枪',
    'item.bullets': '子弹',
    'item.energy cell': '能量核心',
    'item.grenade': '手雷',
    'item.alien alloy': '外星合金',
    'item.compass': '指南针',
    'item.medicine': '药品',

    'btn.punchEnemy': '出拳（攻击敌人）',

    'world.bear': '一头熊挡住了去路。',
    'world.well': '一口破井。',
    'world.herbs': '裂缝中长着药草。',
    'world.merchant': '一支流浪商队的营地。',
    'world.empty': '只有冷风。',
    'world.forest': '密林。',
    'world.field': '荒原。',
    'world.barrens': '贫瘠之地。',
    'world.swamp': '沼泽。',
    'world.cave': '一个阴暗的洞穴。',
    'world.town': '一座荒废的小镇。',
    'world.city': '一座被毁的城市。',
    'world.outpost': '一个废弃的前哨站。',
    'world.ship': '一艘坠毁的飞船。',
    'world.house': '家。',
    'world.ironMine': '一座铁矿。',
    'world.coalMine': '一座煤矿。',
    'world.sulphurMine': '一座硫矿。',
    'world.log.well': '你饮水并储存了一些。（+水）',
    'world.log.herbs': '你采集了药草并晒干。（+肉）',
    'world.log.merchant': '商人与你交换了物资。（+木材）',
    'world.log.ironMine': '发现了一座铁矿！',
    'world.log.coalMine': '发现了一座煤矿！',
    'world.log.sulphurMine': '发现了一座硫矿！',
    'world.log.ship': '发现了一艘坠毁的飞船！',
    'world.log.home': '回到了家。',

    'event.noob': '有人来了',
    'event.noob.start': '一个衣衫褴褛的陌生人踉跄着走了进来。',
    'event.noob.end': '陌生人安顿了下来，看起来他可以帮点忙。',

    'save.error.empty': '存档码为空',
    'save.error.invalid': '存档格式无效',
    'save.error.decode': '解码/导入失败',

    'aria.gameMenu': '游戏菜单',
    'aria.saveLoad': '存档/读档',
    'aria.close': '关闭',

    'notify.fireOut': '火熄灭了。',
    'notify.builderUpdate': '建造者在忙碌着。',
    'notify.saved': '已保存。',
  },
  en: {
    'scene.room': 'A Dark Room',
    'scene.outside': 'A Silent Forest',
    'scene.fabricator': 'A Fabricator',
    'scene.ship': 'An Old Starship',
    'scene.space': 'Space',

    'menu.saveLoad': 'save',
    'menu.restart': 'restart',
    'modal.exportImport': 'Export / Import',
    'modal.export': 'Export',
    'modal.import': 'Import',
    'modal.copy': 'Copy',
    'modal.done': 'Done',
    'modal.cancel': 'Cancel',
    'modal.importAction': 'Import',

    'room.fire.dead': 'the fire is dead.',
    'room.fire.smoldering': 'the fire is smoldering.',
    'room.fire.flickering': 'the fire is flickering.',
    'room.fire.burning': 'the fire is burning.',
    'room.fire.roaring': 'the fire is roaring.',
    'room.temp.freezing': 'the room is freezing.',
    'room.temp.cold': 'the room is cold.',
    'room.temp.mild': 'the room is mild.',
    'room.temp.warm': 'the room is warm.',
    'room.temp.hot': 'the room is hot.',

    'room.status.gameOver': 'GAME OVER.',
    'room.status.weak': 'You feel weak.',
    'room.status.ok': 'The room is still holding.',

    'btn.stokeFire': 'stoke fire',
    'btn.gatherWood': 'gather wood',
    'btn.hunt': 'hunt',
    'btn.eatMeat': 'eat meat',
    'btn.drinkWater': 'drink water',
    'btn.punch': 'punch',
    'btn.learnBoxer': 'learn boxing',
    'btn.checkTraps': 'check traps',
    'btn.buildTrap': 'build trap',

    'tooltip.stokeFire': '-1 wood',
    'tooltip.learnBoxer': '-3 meat',

    'outside.desc': 'the sky is grey and the wind blows.',
    'outside.village': 'village',
    'btn.buildHut': 'build hut',
    'btn.startWoodWorker': 'start wood worker',

    'fabricator.desc': 'an old fabrication machine.',
    'btn.fabricateSteel': 'fabricate steel',

    'ship.desc': 'an old starship.',
    'btn.reinforceHull': 'reinforce hull',
    'btn.upgradeEngine': 'upgrade engine',
    'btn.liftOff': 'lift off',
    'btn.boardShip': 'board ship',

    'ship.launched': 'the ship has launched!',
    'space.desc': 'the stars are endless.',
    'space.won': 'you escaped this world.',
    'space.crashed': 'the ship crashed...',
    'space.altitudeLabel': 'altitude',
    'space.speedLabel': 'speed',
    'space.hullLabel': 'hull integrity',
    'space.debrisLabel': 'debris hits',
    'btn.advanceSpace': 'advance',
    'btn.dodgeLeft': 'dodge left',
    'btn.dodgeRight': 'dodge right',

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

    'stores.title': 'stores',
    'stores.weapons': 'weapons',

    'item.wood': 'wood',
    'item.water': 'water',
    'item.meat': 'meat',
    'item.iron': 'iron',
    'item.steel': 'steel',
    'item.fur': 'fur',
    'item.coal': 'coal',
    'item.sulphur': 'sulphur',
    'item.cured meat': 'cured meat',
    'item.scales': 'scales',
    'item.teeth': 'teeth',
    'item.leather': 'leather',
    'item.bait': 'bait',
    'item.torch': 'torch',
    'item.cloth': 'cloth',
    'item.bone spear': 'bone spear',
    'item.iron sword': 'iron sword',
    'item.steel sword': 'steel sword',
    'item.bayonet': 'bayonet',
    'item.rifle': 'rifle',
    'item.laser rifle': 'laser rifle',
    'item.bullets': 'bullets',
    'item.energy cell': 'energy cell',
    'item.grenade': 'grenade',
    'item.alien alloy': 'alien alloy',
    'item.compass': 'compass',
    'item.medicine': 'medicine',

    'btn.punchEnemy': 'punch (damage enemy)',

    'world.bear': 'A bear blocks the path.',
    'world.well': 'A broken well.',
    'world.herbs': 'Herbs grow in the cracks.',
    'world.merchant': 'A wandering merchant camp.',
    'world.empty': 'Nothing but cold air.',
    'world.forest': 'Dense forest.',
    'world.field': 'Open field.',
    'world.barrens': 'Barren wasteland.',
    'world.swamp': 'A murky swamp.',
    'world.cave': 'A dark cave.',
    'world.town': 'An abandoned town.',
    'world.city': 'A destroyed city.',
    'world.outpost': 'An abandoned outpost.',
    'world.ship': 'A crashed starship.',
    'world.house': 'Home.',
    'world.ironMine': 'An iron mine.',
    'world.coalMine': 'A coal mine.',
    'world.sulphurMine': 'A sulphur mine.',
    'world.log.well': 'You drink and store water. (+water)',
    'world.log.herbs': 'You gather herbs and dry them. (+meat)',
    'world.log.merchant': 'The merchant trades you supplies. (+wood)',
    'world.log.ironMine': 'Found an iron mine!',
    'world.log.coalMine': 'Found a coal mine!',
    'world.log.sulphurMine': 'Found a sulphur mine!',
    'world.log.ship': 'Found a crashed starship!',
    'world.log.home': 'Back home.',

    'event.noob': 'A Stranger',
    'event.noob.start': 'a ragged stranger stumbles in.',
    'event.noob.end': 'the stranger settles in. seems like they could help.',

    'save.error.empty': 'Empty code',
    'save.error.invalid': 'Invalid save format',
    'save.error.decode': 'Failed to decode/import',

    'aria.gameMenu': 'Game menu',
    'aria.saveLoad': 'Save/Load',
    'aria.close': 'Close',

    'notify.fireOut': 'the fire has gone out.',
    'notify.builderUpdate': 'the builder is busy.',
    'notify.saved': 'saved.',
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
