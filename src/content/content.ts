export type ItemId = string
export type PerkId = 'boxer' | 'martial artist' | 'unarmed master' | 'barbarian' | 'slow metabolism' |
  'desert rat' | 'evasive' | 'precise' | 'scout' | 'stealthy' | 'gastronome'

export const items: Record<string, { id: string; name: string; description?: string }> = {
  wood: { id: 'wood', name: '木材' },
  fur: { id: 'fur', name: '毛皮' },
  meat: { id: 'meat', name: '肉' },
  iron: { id: 'iron', name: '铁' },
  coal: { id: 'coal', name: '煤' },
  sulphur: { id: 'sulphur', name: '硫磺' },
  steel: { id: 'steel', name: '钢' },
  'cured meat': { id: 'cured meat', name: '腌肉' },
  scales: { id: 'scales', name: '鳞片' },
  teeth: { id: 'teeth', name: '牙齿' },
  leather: { id: 'leather', name: '皮革' },
  bait: { id: 'bait', name: '诱饵' },
  torch: { id: 'torch', name: '火把' },
  cloth: { id: 'cloth', name: '布' },
  'bone spear': { id: 'bone spear', name: '骨矛', description: '锋利的骨头磨成的矛。' },
  'iron sword': { id: 'iron sword', name: '铁剑', description: '简陋但有效。' },
  'steel sword': { id: 'steel sword', name: '钢剑', description: '精良的钢制武器。' },
  bayonet: { id: 'bayonet', name: '刺刀', description: '致命的近战武器。' },
  rifle: { id: 'rifle', name: '步枪', description: '消耗子弹。' },
  'laser rifle': { id: 'laser rifle', name: '激光枪', description: '消耗能量核心。' },
  bullets: { id: 'bullets', name: '子弹' },
  'energy cell': { id: 'energy cell', name: '能量核心' },
  grenade: { id: 'grenade', name: '手雷', description: '爆炸性武器。' },
  'alien alloy': { id: 'alien alloy', name: '外星合金', description: '神秘的金属。' },
  compass: { id: 'compass', name: '指南针', description: '指示方向。' },
  medicine: { id: 'medicine', name: '药品', description: '可以恢复生命。' },
  water: { id: 'water', name: '水' },
}

export const perks: Record<string, { id: PerkId; name: string; description: string; cost?: Record<string, number> }> = {
  boxer: { id: 'boxer', name: '拳击手', description: '拳头造成更多伤害。', cost: { meat: 3 } },
  'martial artist': { id: 'martial artist', name: '武术家', description: '拳头更加致命。', cost: { meat: 10 } },
  'unarmed master': { id: 'unarmed master', name: '无双', description: '赤手空拳，无人能敌。', cost: { meat: 25 } },
  barbarian: { id: 'barbarian', name: '野蛮人', description: '近战武器伤害增加。', cost: { fur: 100 } },
  'slow metabolism': { id: 'slow metabolism', name: '慢代谢', description: '饥饿速度减慢。', cost: { meat: 5 } },
  'desert rat': { id: 'desert rat', name: '沙漠鼠', description: '口渴速度减慢。', cost: { water: 10 } },
  evasive: { id: 'evasive', name: '闪避', description: '更容易闪避攻击。', cost: { scales: 15 } },
  precise: { id: 'precise', name: '精准', description: '远程武器更加精准。', cost: { teeth: 20 } },
  scout: { id: 'scout', name: '侦察', description: '地图视野更大。', cost: { fur: 50, scales: 30 } },
  stealthy: { id: 'stealthy', name: '潜行', description: '减少遭遇战概率。', cost: { cloth: 10 } },
  gastronome: { id: 'gastronome', name: '美食家', description: '食物恢复效果更好。', cost: { 'cured meat': 10 } },
}

export const workers: Record<string, { id: string; name: string; delay: number; output: Record<string, number> }> = {
  gatherer: { id: 'gatherer', name: '采集者', delay: 10, output: { wood: 1 } },
  hunter: { id: 'hunter', name: '猎人', delay: 10, output: { fur: 0.5, meat: 0.5 } },
  trapper: { id: 'trapper', name: '陷阱猎手', delay: 10, output: { meat: -1, bait: 1 } },
  tanner: { id: 'tanner', name: '制革匠', delay: 10, output: { fur: -5, leather: 1 } },
  charcutier: { id: 'charcutier', name: '腌肉师', delay: 10, output: { meat: -5, wood: -5, 'cured meat': 1 } },
  'iron miner': { id: 'iron miner', name: '铁矿工', delay: 10, output: { 'cured meat': -1, iron: 1 } },
  'coal miner': { id: 'coal miner', name: '煤矿工', delay: 10, output: { 'cured meat': -1, coal: 1 } },
  'sulphur miner': { id: 'sulphur miner', name: '硫矿工', delay: 10, output: { 'cured meat': -1, sulphur: 1 } },
  steelworker: { id: 'steelworker', name: '炼钢工', delay: 10, output: { iron: -1, coal: -1, steel: 1 } },
  armourer: { id: 'armourer', name: '军械师', delay: 10, output: { steel: -1, sulphur: -1, bullets: 1 } },
}

export const locations: Record<string, { id: string; name: string }> = {
  room: { id: 'room', name: '小黑屋' },
  outside: { id: 'outside', name: '荒野' },
  path: { id: 'path', name: '小径' },
  world: { id: 'world', name: '世界' },
  fabricator: { id: 'fabricator', name: '制造机' },
  ship: { id: 'ship', name: '飞船' },
  space: { id: 'space', name: '太空' },
}

export const worldLandmarks: Record<string, { id: string; name: string; char: string }> = {
  forest: { id: 'forest', name: '密林', char: 'T' },
  field: { id: 'field', name: '荒原', char: ',' },
  barrens: { id: 'barrens', name: '贫瘠之地', char: '.' },
  swamp: { id: 'swamp', name: '沼泽', char: '~' },
  cave: { id: 'cave', name: '洞穴', char: 'C' },
  town: { id: 'town', name: '小镇', char: 'T' },
  city: { id: 'city', name: '城市废墟', char: 'Y' },
  outpost: { id: 'outpost', name: '前哨站', char: 'P' },
  ship: { id: 'ship', name: '坠毁飞船', char: 'S' },
  house: { id: 'house', name: '家', char: 'H' },
  'iron mine': { id: 'iron mine', name: '铁矿', char: 'I' },
  'coal mine': { id: 'coal mine', name: '煤矿', char: 'O' },
  'sulphur mine': { id: 'sulphur mine', name: '硫矿', char: 'U' },
}
