export const SAVE_KEY = 'fan-gu-wen-dao-v1';
export const SAVE_VERSION = 1;

export const CARD_DEFS = {
  swordSlash: {
    id: 'swordSlash', name: '青锋一式', school: 'sword', cost: 1, mark: '剑',
    text: '造成 8 点伤害。若敌方有破绽，额外造成 4 点伤害。',
    effects: [{ type: 'damage', value: 8 }, { type: 'damageIfExpose', value: 4 }]
  },
  swordStep: {
    id: 'swordStep', name: '踏云回锋', school: 'sword', cost: 1, mark: '步',
    text: '造成 5 点伤害。抽 1 张术法。',
    effects: [{ type: 'damage', value: 5 }, { type: 'draw', value: 1 }]
  },
  swordArray: {
    id: 'swordArray', name: '小周天剑阵', school: 'sword', cost: 2, mark: '阵',
    text: '造成 15 点伤害。若手牌不多于 3 张，获得 5 点护体。',
    effects: [{ type: 'damage', value: 15 }, { type: 'blockIfHandMax', value: 5, max: 3 }]
  },
  woodBreathe: {
    id: 'woodBreathe', name: '青木吐纳', school: 'wood', cost: 0, mark: '木',
    text: '恢复 4 点气血。若气血已满，获得 4 点护体。',
    effects: [{ type: 'healOrBlock', value: 4 }]
  },
  woodWard: {
    id: 'woodWard', name: '春生护脉', school: 'wood', cost: 1, mark: '生',
    text: '获得 9 点护体。',
    effects: [{ type: 'block', value: 9 }]
  },
  woodSeed: {
    id: 'woodSeed', name: '回春灵种', school: 'wood', cost: 1, mark: '芽',
    text: '恢复 7 点气血，并抽 1 张术法。',
    effects: [{ type: 'heal', value: 7 }, { type: 'draw', value: 1 }]
  },
  stoneShell: {
    id: 'stoneShell', name: '山石护体', school: 'stone', cost: 1, mark: '山',
    text: '获得 11 点护体。',
    effects: [{ type: 'block', value: 11 }]
  },
  stoneCounter: {
    id: 'stoneCounter', name: '山纹反照', school: 'stone', cost: 1, mark: '印',
    text: '获得 6 点护体。下次受击时反震 7 点伤害。',
    effects: [{ type: 'block', value: 6 }, { type: 'counter', value: 7 }]
  },
  stoneSeal: {
    id: 'stoneSeal', name: '镇岳封势', school: 'stone', cost: 2, mark: '镇',
    text: '获得 16 点护体，并使敌方破绽 2 回合。',
    effects: [{ type: 'block', value: 16 }, { type: 'expose', value: 2 }]
  },
  bloodFlash: {
    id: 'bloodFlash', name: '血玉蚀光', school: 'blood', cost: 2, mark: '血',
    text: '造成 20 点伤害，心魔 +2。',
    effects: [{ type: 'damage', value: 20 }, { type: 'demon', value: 2 }]
  },
  bloodMark: {
    id: 'bloodMark', name: '残法裂痕', school: 'blood', cost: 1, mark: '痕',
    text: '造成 7 点伤害，使敌方破绽 2 回合，心魔 +1。',
    effects: [{ type: 'damage', value: 7 }, { type: 'expose', value: 2 }, { type: 'demon', value: 1 }]
  },
  bloodEcho: {
    id: 'bloodEcho', name: '血玉回响', school: 'blood', cost: 0, mark: '响',
    text: '弃置 1 张手牌。获得 2 点真气，心魔 +1。',
    effects: [{ type: 'discard', value: 1 }, { type: 'qi', value: 2 }, { type: 'demon', value: 1 }]
  }
};

export const SCHOOL_META = {
  sword: { name: '剑', label: '剑修', color: '#a9d6e8', className: 'sword' },
  wood: { name: '木', label: '青木', color: '#83d5a2', className: 'wood' },
  stone: { name: '山', label: '山石', color: '#d8b77b', className: 'stone' },
  blood: { name: '血', label: '血玉', color: '#ee7c76', className: 'blood' }
};

export const ENEMIES = {
  pineWolf: {
    id: 'pineWolf', name: '松影妖狼', title: '古松坡的猎食者', mark: '狼', hp: 38,
    reward: { materials: 2, merit: 1 },
    intents: [
      { type: 'attack', value: 7, text: '扑咬 7' },
      { type: 'attack', value: 10, text: '撕咬 10' },
      { type: 'guard', value: 6, text: '伏低蓄势 6' }
    ]
  },
  stoneWarden: {
    id: 'stoneWarden', name: '残碑守影', title: '残碑幻境的守门者', mark: '碑', hp: 56,
    reward: { materials: 4, merit: 3 },
    intents: [
      { type: 'guard', value: 8, text: '石甲 8' },
      { type: 'attack', value: 12, text: '镇压 12' },
      { type: 'attack', value: 15, text: '碑落 15' }
    ]
  },
  redMoonApe: {
    id: 'redMoonApe', name: '赤月山魈', title: '黑风岭的试炼首领', mark: '魈', hp: 82,
    reward: { materials: 7, merit: 6 },
    intents: [
      { type: 'attack', value: 11, text: '裂爪 11' },
      { type: 'attack', value: 16, text: '山啸 16' },
      { type: 'guard', value: 9, text: '吞月护身 9' },
      { type: 'attack', value: 20, text: '赤月扑杀 20' }
    ]
  }
};

export const FACILITY_DEFS = {
  herbGarden: {
    id: 'herbGarden', name: '药圃', mark: '药', desc: '让休整节点恢复更多气血。',
    effect: '休整额外恢复', costs: [{ materials: 3, merit: 1 }, { materials: 7, merit: 4 }]
  },
  library: {
    id: 'library', name: '藏经阁', mark: '卷', desc: '历练胜利时多见一页可选术法。',
    effect: '术法奖励 +1', costs: [{ materials: 3, merit: 2 }, { materials: 7, merit: 5 }]
  },
  trainingHall: {
    id: 'trainingHall', name: '演武台', desc: '进入战斗时预备真气与护体。', mark: '阵',
    effect: '开战获得护体', costs: [{ materials: 4, merit: 2 }, { materials: 8, merit: 5 }]
  }
};

export const INITIAL_DECK = [
  'swordSlash', 'swordSlash', 'swordSlash', 'swordStep',
  'woodBreathe', 'woodBreathe', 'woodWard', 'woodWard',
  'stoneShell', 'stoneShell'
];

export const REWARD_POOL = [
  'swordArray', 'woodSeed', 'stoneCounter', 'stoneSeal',
  'bloodMark', 'bloodFlash', 'bloodEcho', 'swordStep', 'woodWard'
];

export const EVENT = {
  title: '山门旧灯',
  body: '雨幕里有一座半塌的山门。灯下坐着一位守夜杂役，手中攥着一枚沾血的玉扣。',
  choices: [
    { id: 'meditate', title: '借灯静观', text: '获得 2 层凝神，首领战抽牌时额外抽 1 张。', type: 'focus' },
    { id: 'aid', title: '留下药材', text: '恢复 12 点气血，首领战初始护体 +5。', type: 'heal' },
    { id: 'blood', title: '收下血玉', text: '将“血玉蚀光”带入本次历练，心魔 +3。', type: 'blood' }
  ]
};

export const NODE_META = {
  battle: { label: '遭遇', mark: '战' },
  rest: { label: '静修', mark: '息' },
  event: { label: '奇遇', mark: '遇' },
  elite: { label: '残碑', mark: '碑' },
  boss: { label: '首领', mark: '魈' }
};
