export const SAVE_KEY = 'fan-gu-wen-dao-v4';
export const SAVE_VERSION = 4;

export const DAO_STAGES = [
  { id: 'establish', name: '立道', threshold: 0, desc: '道基初立，下一世从炼气重新开始。', bonus: '无额外起步助力' },
  { id: 'understand', name: '悟道', threshold: 3, desc: '道基留下了可供反复参照的修行痕迹。', bonus: '起步气血上限 +4' },
  { id: 'prove', name: '证道', threshold: 8, desc: '已经有足够的修行经历，能稳定辨认自己的方向。', bonus: '起步真气上限 +1' },
  { id: 'unite', name: '合道', threshold: 15, desc: '道基渐稳，修行拥有更宽的余地。', bonus: '起步气血上限 +4' },
  { id: 'great', name: '成就大道', threshold: 24, desc: '道基已抵达当前阶段的圆满。', bonus: '大道已成' }
];

export const CULTIVATION_STYLES = {
  sword: {
    id: 'sword', name: '剑修', mark: '剑', className: 'sword', title: '以身试剑',
    text: '以主动出手和寻找破绽为修行方向。', technique: '青锋引气',
    techniqueText: '对有破绽的敌人造成伤害时，额外造成 2 点伤害。'
  },
  wood: {
    id: 'wood', name: '木修', mark: '木', className: 'wood', title: '以息养身',
    text: '以调息、护体和恢复为修行方向。', technique: '青木纳息',
    techniqueText: '木道恢复效果额外提高 2 点。'
  }
};

export const COMBAT_CONFIGS = {
  sword: {
    techniqueId: 'swordBreath',
    deck: ['swordSlash', 'swordSlash', 'swordSlash', 'swordStep', 'swordStep', 'bodyGuard', 'bodyGuard', 'qiCirculation', 'qiCirculation', 'swordSlash'],
    rewardPool: ['swordSlash', 'swordStep', 'swordArray', 'qiCirculation']
  },
  wood: {
    techniqueId: 'woodBreath',
    deck: ['woodBreathe', 'woodBreathe', 'woodBreathe', 'woodWard', 'woodWard', 'woodSeed', 'woodThorn', 'bodyGuard', 'bodyGuard', 'qiCirculation'],
    rewardPool: ['woodBreathe', 'woodWard', 'woodSeed', 'woodThorn', 'qiCirculation']
  }
};

export const TECHNIQUE_DEFS = {
  swordBreath: { id: 'swordBreath', name: '青锋引气', school: 'sword', type: '功法', text: '对有破绽的敌人造成伤害时，额外造成 2 点伤害。', source: '剑道根本' },
  woodBreath: { id: 'woodBreath', name: '青木纳息', school: 'wood', type: '功法', text: '木道恢复效果额外提高 2 点。', source: '木道根本' },
  bodyConditioning: { id: 'bodyConditioning', name: '静身养脉', school: 'common', type: '功法', text: '为修士提供基础护持，适合整理初期神通。', source: '藏经阁基础卷' }
};

export const BUILDINGS = [
  { id: 'hall', name: '宗门大殿', mark: '殿', className: 'hall', desc: '查看这一世的宗门状态，决定下一步去向。' },
  { id: 'library', name: '藏经阁', mark: '经', className: 'library', desc: '展示和学习功法、神通。' },
  { id: 'cave', name: '洞府', mark: '府', className: 'cave', desc: '查看修士状态，整理当前功法与神通。' },
  { id: 'alchemy', name: '炼丹阁', mark: '丹', className: 'alchemy', desc: '炼丹内容尚未完善，建筑位置与责任域已保留。' },
  { id: 'forge', name: '炼器阁', mark: '器', className: 'forge', desc: '炼器内容尚未完善，建筑位置与责任域已保留。' }
];

export const FACILITY_DEFS = {
  alchemy: { id: 'alchemy', name: '炼丹阁', domain: 'alchemy', status: 'placeholder', desc: '炼丹设施已登记，配方与炼制规则暂未开放。' },
  forge: { id: 'forge', name: '炼器阁', domain: 'forge', status: 'placeholder', desc: '炼器设施已登记，图纸与锻造规则暂未开放。' }
};

export const LIBRARY_CARDS = [
  { cardId: 'swordArray', school: 'sword', source: '剑道卷' },
  { cardId: 'woodThorn', school: 'wood', source: '木道卷' },
  { cardId: 'woodSeed', school: 'wood', source: '木道卷' },
  { cardId: 'swordStep', school: 'sword', source: '剑道卷' },
  { cardId: 'bodyGuard', school: 'common', source: '基础卷' },
  { cardId: 'qiCirculation', school: 'common', source: '基础卷' }
];

export const LIBRARY_TECHNIQUES = [
  { techniqueId: 'swordBreath', school: 'sword', source: '剑道根本' },
  { techniqueId: 'woodBreath', school: 'wood', source: '木道根本' },
  { techniqueId: 'bodyConditioning', school: 'common', source: '基础卷' }
];

export const CARD_DEFS = {
  swordSlash: {
    id: 'swordSlash', name: '青锋一式', school: 'sword', cost: 1, mark: '锋', role: '收割破绽',
    text: '造成 8 点伤害。若敌方有破绽，额外造成 4 点伤害。',
    effects: [{ type: 'damage', value: 8 }, { type: 'damage', value: 4, when: 'exposed' }],
    upgrade: { name: '青锋一式·熟', text: '造成 10 点伤害。若敌方有破绽，额外造成 6 点伤害。', effects: [{ type: 'damage', value: 10 }, { type: 'damageIfExpose', value: 6 }] }
  },
  swordStep: {
    id: 'swordStep', name: '踏云回锋', school: 'sword', cost: 1, mark: '步', role: '制造破绽',
    text: '造成 5 点伤害，使敌方产生 2 回合破绽，并抽 1 张术法。',
    effects: [{ type: 'damage', value: 5 }, { type: 'expose', value: 2 }, { type: 'draw', value: 1 }],
    upgrade: { name: '踏云回锋·熟', text: '造成 7 点伤害，使敌方产生 3 回合破绽，并抽 1 张术法。', effects: [{ type: 'damage', value: 7 }, { type: 'expose', value: 3 }, { type: 'draw', value: 1 }] }
  },
  swordArray: {
    id: 'swordArray', name: '小周天剑阵', school: 'sword', cost: 2, mark: '阵', role: '爆发收束',
    text: '造成 16 点伤害。若敌方有破绽，额外造成 6 点伤害。',
    effects: [{ type: 'damage', value: 16 }, { type: 'damage', value: 6, when: 'exposed' }],
    upgrade: { name: '小周天剑阵·熟', text: '造成 20 点伤害。若敌方有破绽，额外造成 8 点伤害。', effects: [{ type: 'damage', value: 20 }, { type: 'damageIfExpose', value: 8 }] }
  },
  woodBreathe: {
    id: 'woodBreathe', name: '青木吐纳', school: 'wood', cost: 0, mark: '息', role: '续航转换',
    text: '恢复 4 点气血。若气血已满，改为获得 4 点护体。',
    effects: [{ type: 'healOrBlock', value: 4 }],
    upgrade: { name: '青木吐纳·熟', text: '恢复 6 点气血。若气血已满，改为获得 6 点护体。', effects: [{ type: 'healOrBlock', value: 6 }] }
  },
  woodWard: {
    id: 'woodWard', name: '春生护脉', school: 'wood', cost: 1, mark: '生', role: '积累护体',
    text: '获得 9 点护体。', effects: [{ type: 'block', value: 9 }],
    upgrade: { name: '春生护脉·熟', text: '获得 13 点护体。', effects: [{ type: 'block', value: 13 }] }
  },
  woodSeed: {
    id: 'woodSeed', name: '回春灵种', school: 'wood', cost: 1, mark: '芽', role: '恢复过牌',
    text: '恢复 6 点气血，并抽 1 张术法。', effects: [{ type: 'heal', value: 6 }, { type: 'draw', value: 1 }],
    upgrade: { name: '回春灵种·熟', text: '恢复 8 点气血，并抽 1 张术法。', effects: [{ type: 'heal', value: 8 }, { type: 'draw', value: 1 }] }
  },
  woodThorn: {
    id: 'woodThorn', name: '荆棘回生', school: 'wood', cost: 1, mark: '棘', role: '先守后攻',
    text: '造成 6 点伤害。若你有护体，额外造成 5 点伤害。', effects: [{ type: 'damage', value: 6 }, { type: 'damage', value: 5, when: 'guarded' }],
    upgrade: { name: '荆棘回生·熟', text: '造成 8 点伤害。若你有护体，额外造成 6 点伤害。', effects: [{ type: 'damage', value: 8 }, { type: 'damage', value: 6, when: 'guarded' }] }
  },
  bodyGuard: {
    id: 'bodyGuard', name: '静身诀', school: 'common', cost: 1, mark: '身', role: '基础防守',
    text: '获得 7 点护体。', effects: [{ type: 'block', value: 7 }],
    upgrade: { name: '静身诀·熟', text: '获得 10 点护体。', effects: [{ type: 'block', value: 10 }] }
  },
  qiCirculation: {
    id: 'qiCirculation', name: '引气周天', school: 'common', cost: 0, mark: '气', role: '调整手牌',
    text: '抽 1 张术法。', effects: [{ type: 'draw', value: 1 }],
    upgrade: { name: '引气周天·熟', text: '抽 2 张术法。', effects: [{ type: 'draw', value: 2 }] }
  }
};

export const SCHOOL_META = {
  sword: { name: '剑', label: '剑道', color: '#a9d6e8', className: 'sword' },
  wood: { name: '木', label: '木道', color: '#83d5a2', className: 'wood' },
  common: { name: '身', label: '基础', color: '#d6b36e', className: 'common' }
};

export const ENEMIES = {
  pineWolf: {
    id: 'pineWolf', name: '松影妖狼', title: '炼气境 · 青松谷猎食者', mark: '狼', hp: 38,
    reward: { spirit: 3 },
    intents: [{ type: 'attack', value: 7, text: '扑咬 7' }, { type: 'attack', value: 10, text: '撕咬 10' }, { type: 'guard', value: 6, text: '伏低蓄势 6' }]
  }
};

export const TRIAL_EVENTS = {
  mistTrail: {
    id: 'mistTrail', title: '雾中石径', mark: '径', kind: 'choice',
    text: '雾气沿着石径流动，前方的灵息时隐时现。',
    choices: [
      { id: 'search', label: '循息查探', text: '找到灵石，获得 2 枚灵石。', effect: { spirit: 2 } },
      { id: 'rest', label: '原地调息', text: '稳住状态，恢复气血。', effect: { heal: true } }
    ]
  },
  oldPavilion: {
    id: 'oldPavilion', title: '古亭残卷', mark: '卷', kind: 'choice',
    text: '半塌的古亭里留着一页没有落款的神通残卷。',
    choices: [
      { id: 'take', label: '收下残卷', text: '带回一页未整理的神通。', effect: { card: true } },
      { id: 'leave', label: '记下气息', text: '不取残卷，获得 1 枚灵石。', effect: { spirit: 1 } }
    ]
  },
  pineWolfEvent: {
    id: 'pineWolfEvent', title: '松影拦路', mark: '战', kind: 'combat', enemy: 'pineWolf',
    text: '松影妖狼守在谷口。这里是一次战斗事件，神通卡牌只在此处进入行动。'
  }
};

export const EXPEDITIONS = [
  { id: 'pineTrial', title: '青松谷历练', mark: '行', text: '由三个随机事件组成。完成全部事件后，本次历练才算完成；任何时候都可以返回宗门。', eventIds: ['mistTrail', 'oldPavilion', 'pineWolfEvent'] }
];
