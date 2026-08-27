export const SAVE_KEY = 'fan-gu-wen-dao-v5';
export const SAVE_VERSION = 5;

export const BUILDINGS = [
  { id: 'hall', name: '宗门大殿', mark: '殿', className: 'hall', desc: '宗门总览与修行入口。' },
  { id: 'cave', name: '洞府', mark: '府', className: 'cave', desc: '查看修士状态，整理功法、神通与器物。' },
  { id: 'library', name: '藏经阁', mark: '经', className: 'library', desc: '展示并学习功法与神通。' },
  { id: 'alchemy', name: '炼丹阁', mark: '丹', className: 'alchemy', desc: '炼制丹药，提升修士个人属性。' },
  { id: 'forge', name: '炼器阁', mark: '器', className: 'forge', desc: '查看器谱，配置战斗辅助器物。' }
];

export const REALM_NAMES = ['炼气', '筑基', '金丹', '元婴', '化神', '炼虚', '合体', '大乘'];

export const PILL_CATEGORIES = {
  attack: { id: 'attack', label: '攻', name: '攻元丹', stat: 'attack', ratio: 0.30, material: 'herb', color: 'red' },
  defense: { id: 'defense', label: '防', name: '护脉丹', stat: 'defense', ratio: 0.30, material: 'ore', color: 'jade' },
  health: { id: 'health', label: '血', name: '养元丹', stat: 'maxHp', ratio: 0.40, material: 'root', color: 'gold' }
};

export const ALCHEMY_RECIPE_RULES = [
  { id: 'attackPill', category: 'attack', name: '攻元丹方', materialCost: { herb: 2, ore: 1 }, minRealm: 0, desc: '以灵草与矿粉凝炼攻击根基。' },
  { id: 'defensePill', category: 'defense', name: '护脉丹方', materialCost: { ore: 2, root: 1 }, minRealm: 0, desc: '稳固经脉，提升修士防御。' },
  { id: 'healthPill', category: 'health', name: '养元丹方', materialCost: { root: 2, herb: 1 }, minRealm: 0, desc: '补益元气，提升最大生命。' }
];

export const TECHNIQUE_DEFS = {
  qiCultivation: { id: 'qiCultivation', name: '引气诀', type: '功法', source: '基础卷', minRealm: 0, cost: {}, desc: '调动真气，战斗中每回合首次抽牌额外获得 1 张。' },
  ironBody: { id: 'ironBody', name: '金身篇', type: '功法', source: '基础卷', minRealm: 0, cost: { spirit: 5 }, desc: '护体类神通结算时额外获得 2 点护体。' },
  sharpIntent: { id: 'sharpIntent', name: '锋芒篇', type: '功法', source: '剑道卷', minRealm: 0, cost: { spirit: 6, herb: 1 }, desc: '攻击类神通结算时额外造成 2 点伤害。' },
  rejuvenation: { id: 'rejuvenation', name: '回春篇', type: '功法', source: '木道卷', minRealm: 1, cost: { spirit: 10, root: 2 }, desc: '恢复类神通结算时额外恢复 3 点气血。' }
};

export const SPELL_DEFS = {
  basicStrike: { id: 'basicStrike', name: '基础剑诀', school: 'common', cost: 1, mark: '锋', role: '基础攻击', minRealm: 0, source: '基础卷', desc: '造成 70% 攻击的伤害。', effects: [{ type: 'damage', ratio: 0.70 }] },
  bodyGuard: { id: 'bodyGuard', name: '护体术', school: 'common', cost: 1, mark: '守', role: '基础防守', minRealm: 0, source: '基础卷', desc: '获得 80% 防御 + 3 点护体。', effects: [{ type: 'block', ratio: 0.80, flat: 3 }] },
  qiCirculation: { id: 'qiCirculation', name: '引气周天', school: 'common', cost: 0, mark: '气', role: '调整手牌', minRealm: 0, source: '基础卷', desc: '抽 1 张神通。', effects: [{ type: 'draw', amount: 1 }] },
  lightStep: { id: 'lightStep', name: '踏云步', school: 'sword', cost: 1, mark: '步', role: '攻守转换', minRealm: 0, source: '剑道卷', desc: '造成 55% 攻击的伤害，并获得 45% 防御的护体。', effects: [{ type: 'damage', ratio: 0.55 }, { type: 'block', ratio: 0.45 }] },
  heavyStrike: { id: 'heavyStrike', name: '沉锋斩', school: 'sword', cost: 2, mark: '斩', role: '重击', minRealm: 0, source: '剑道卷', desc: '造成 140% 攻击的伤害。', effects: [{ type: 'damage', ratio: 1.40 }] },
  meditate: { id: 'meditate', name: '静息诀', school: 'wood', cost: 1, mark: '息', role: '恢复', minRealm: 0, source: '木道卷', desc: '恢复最大生命的 12%，并抽 1 张神通。', effects: [{ type: 'heal', ratio: 0.12 }, { type: 'draw', amount: 1 }] },
  piercingLight: { id: 'piercingLight', name: '破妄光', school: 'sword', cost: 1, mark: '破', role: '穿透', minRealm: 1, source: '破妄卷', desc: '造成 90% 攻击的伤害，无视敌方护体。', effects: [{ type: 'damage', ratio: 0.90, piercing: true }] },
  thunderCall: { id: 'thunderCall', name: '引雷术', school: 'common', cost: 2, mark: '雷', role: '爆发', minRealm: 1, source: '雷法卷', desc: '造成 180% 攻击的伤害。', effects: [{ type: 'damage', ratio: 1.80 }] }
};

export const LIBRARY_TECHNIQUES = Object.keys(TECHNIQUE_DEFS);
export const LIBRARY_SPELLS = Object.keys(SPELL_DEFS);

export const WEAPON_CATEGORIES = {
  attack: { id: 'attack', name: '攻击辅助', mark: '锋', color: 'red', componentPool: ['extraDamage', 'exposeOnAttack'] },
  defense: { id: 'defense', name: '防御辅助', mark: '护', color: 'jade', componentPool: ['blockOnTurn', 'healOnTurn'] },
  qi: { id: 'qi', name: '灵力与行动辅助', mark: '气', color: 'sky', componentPool: ['energyOnTurn', 'drawOnTurn'] },
  control: { id: 'control', name: '状态与控制辅助', mark: '缚', color: 'violet', componentPool: ['exposeOnAttack', 'drawOnTurn'] },
  synergy: { id: 'synergy', name: '神通协同', mark: '应', color: 'gold', componentPool: ['damageOnSpell', 'blockOnTurn'] }
};

export const WEAPON_EFFECT_COMPONENTS = {
  extraDamage: { id: 'extraDamage', name: '附锋', timing: 'onAttack', base: 'attack', range: [0.18, 0.30], desc: '攻击神通额外造成攻击比例伤害。' },
  exposeOnAttack: { id: 'exposeOnAttack', name: '破绽', timing: 'onAttack', range: [1, 2], desc: '攻击命中后使敌方获得破绽。' },
  blockOnTurn: { id: 'blockOnTurn', name: '护持', timing: 'startTurn', base: 'defense', range: [0.55, 0.90], desc: '每回合开始获得防御比例护体。' },
  healOnTurn: { id: 'healOnTurn', name: '回元', timing: 'startTurn', base: 'maxHp', range: [0.04, 0.07], desc: '每回合开始恢复最大生命比例。' },
  energyOnTurn: { id: 'energyOnTurn', name: '聚灵', timing: 'startTurn', range: [1, 1], desc: '每回合开始额外获得 1 点灵力。' },
  drawOnTurn: { id: 'drawOnTurn', name: '引脉', timing: 'startTurn', range: [1, 1], desc: '每回合开始额外抽 1 张神通。' },
  damageOnSpell: { id: 'damageOnSpell', name: '应神', timing: 'onAttack', base: 'attack', range: [0.10, 0.18], desc: '使用攻击神通时追加攻击比例伤害。' }
};

export const FORGE_RECIPE_RULES = [
  { id: 'edgeBlueprint', name: '青锋器谱', category: 'attack', minRealm: 0, materialCost: { ore: 2, herb: 1 }, desc: '以锋锐之器辅助主动攻击。' },
  { id: 'wardBlueprint', name: '护脉器谱', category: 'defense', minRealm: 0, materialCost: { ore: 3, root: 1 }, desc: '以护脉之器稳定战斗续航。' },
  { id: 'qiBlueprint', name: '聚灵器谱', category: 'qi', minRealm: 0, materialCost: { ore: 2, herb: 2 }, desc: '以聚灵之器改善每回合行动。' },
  { id: 'bindBlueprint', name: '缚灵器谱', category: 'control', minRealm: 1, materialCost: { ore: 4, root: 2 }, desc: '以禁制之器制造战斗窗口。' },
  { id: 'responseBlueprint', name: '应神器谱', category: 'synergy', minRealm: 1, materialCost: { ore: 4, herb: 2 }, desc: '以神通协同增强出牌结算。' }
];

export const ENEMIES = {
  pineWolf: {
    id: 'pineWolf', name: '松影妖狼', title: '青松谷 · 猎食者', mark: '狼', hp: 38, attack: 7,
    reward: { spirit: 4, cultivation: 24, materials: { herb: 1 } },
    intents: [{ type: 'attack', value: 7, text: '扑咬' }, { type: 'attack', value: 10, text: '撕咬' }, { type: 'guard', value: 6, text: '伏低蓄势' }]
  },
  stoneSpirit: {
    id: 'stoneSpirit', name: '守谷石灵', title: '青松谷 · 山石精怪', mark: '石', hp: 46, attack: 6,
    reward: { spirit: 5, cultivation: 28, materials: { ore: 2 } },
    intents: [{ type: 'guard', value: 9, text: '凝石护身' }, { type: 'attack', value: 8, text: '碎岩' }, { type: 'attack', value: 8, text: '山压' }]
  },
  wanderingCultivator: {
    id: 'wanderingCultivator', name: '迷途散修', title: '青松谷 · 争路者', mark: '客', hp: 42, attack: 8,
    reward: { spirit: 7, cultivation: 30, materials: { root: 1 } },
    intents: [{ type: 'attack', value: 8, text: '符刃' }, { type: 'guard', value: 5, text: '护身' }, { type: 'attack', value: 11, text: '追击' }]
  }
};

export const TRIAL_EVENTS = {
  mistStone: { id: 'mistStone', title: '雾中石径', mark: '径', kind: 'choice', text: '雾气沿着石径流动，前方有两股不同的灵息。', choices: [
    { id: 'search', label: '循息查探', text: '找到灵石，获得 6 枚灵石。', effect: { spirit: 6 } },
    { id: 'rest', label: '原地调息', text: '稳住状态，恢复当前气血。', effect: { heal: true } }
  ] },
  herbGrove: { id: 'herbGrove', title: '青藤药圃', mark: '药', kind: 'choice', text: '石缝间生着尚未枯萎的灵草，附近留下了人为采摘的痕迹。', choices: [
    { id: 'gather', label: '采集灵草', text: '获得灵草材料。', effect: { materials: { herb: 3 } } },
    { id: 'root', label: '挖取灵根', text: '获得灵根材料，并恢复当前气血。', effect: { materials: { root: 2 }, heal: true } }
  ] },
  ancientWell: { id: 'ancientWell', title: '古井回声', mark: '井', kind: 'choice', text: '井底传来一声迟到的回响，像是某种功法留下的提示。', choices: [
    { id: 'listen', label: '静听回声', text: '获得 20 点修为。', effect: { cultivation: 20 } },
    { id: 'stone', label: '取出井石', text: '获得矿石材料。', effect: { materials: { ore: 3 } } }
  ] },
  pineWolfEvent: { id: 'pineWolfEvent', title: '松影拦路', mark: '战', kind: 'combat', enemy: 'pineWolf', text: '松影妖狼守在谷口，只有击败它才能继续深入。' },
  stoneSpiritEvent: { id: 'stoneSpiritEvent', title: '石灵守关', mark: '战', kind: 'combat', enemy: 'stoneSpirit', text: '山石在路中央站起，古老的守关意志正在苏醒。' },
  wanderingCultivatorEvent: { id: 'wanderingCultivatorEvent', title: '同道争路', mark: '战', kind: 'combat', enemy: 'wanderingCultivator', text: '一名散修挡住去路，双方都不愿先让步。' },
  brokenBlueprint: { id: 'brokenBlueprint', title: '残炉器痕', mark: '器', kind: 'choice', text: '残炉旁留着一页尚可辨认的器谱，禁制正在消散。', choices: [
    { id: 'take', label: '收取器谱', text: '获得一份器谱，结果将在此刻按当前境界确定。', effect: { blueprint: 'wardBlueprint' } },
    { id: 'leave', label: '取走矿料', text: '获得矿石材料。', effect: { materials: { ore: 4 } } }
  ] }
};

export const EXPEDITIONS = [
  { id: 'pineValley', title: '青松谷历练', mark: '行', length: 5, eventPool: Object.keys(TRIAL_EVENTS), desc: '从固定内容库中即时组合一条临时路线。事件完成后继续，完整走完路线才算完成历练。' }
];

export const SCHOOL_META = {
  common: { label: '基础', color: '#d8b86f', className: 'common' },
  sword: { label: '剑道', color: '#a9d6e8', className: 'sword' },
  wood: { label: '木道', color: '#86d0a0', className: 'wood' }
};
