import {
  CARD_DEFS, ENEMIES, EVENT, FACILITY_DEFS, INITIAL_DECK, REWARD_POOL, SAVE_KEY, SAVE_VERSION
} from './data.js';

const clone = (value) => JSON.parse(JSON.stringify(value));
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function shuffle(items, random) {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [next[index], next[other]] = [next[other], next[index]];
  }
  return next;
}

function cardInstance(cardId, sequence) {
  return { id: `${cardId}-${sequence}`, cardId };
}

export function initialProfile() {
  return {
    saveVersion: SAVE_VERSION,
    materials: 4,
    merit: 2,
    facilities: { herbGarden: 0, library: 0, trainingHall: 0 },
    deck: [...INITIAL_DECK],
    records: { runs: 0, clears: 0, defeats: 0 },
    journal: ['你被记入青岚宗外山名册，分得一座尚待修葺的小洞府。']
  };
}

export class Game {
  constructor({ storage = null, random = Math.random } = {}) {
    this.storage = storage;
    this.random = random;
    this.state = { view: 'hub', profile: initialProfile(), run: null, notice: '' };
  }

  load() {
    if (!this.storage) return this.state;
    try {
      const raw = this.storage.getItem(SAVE_KEY);
      if (!raw) return this.state;
      const parsed = JSON.parse(raw);
      this.state.profile = this.normalizeProfile(parsed);
      this.state.notice = '旧日洞府记忆已归位。';
    } catch {
      this.state.notice = '存档无法辨识，已启用新的洞府名册。';
    }
    return this.state;
  }

  normalizeProfile(input) {
    const base = initialProfile();
    const profile = { ...base, ...(input || {}) };
    profile.saveVersion = SAVE_VERSION;
    profile.materials = Math.max(0, Number(profile.materials) || 0);
    profile.merit = Math.max(0, Number(profile.merit) || 0);
    profile.facilities = { ...base.facilities, ...(input?.facilities || {}) };
    Object.keys(profile.facilities).forEach((key) => {
      profile.facilities[key] = clamp(Math.round(Number(profile.facilities[key]) || 0), 0, 2);
    });
    profile.deck = Array.isArray(input?.deck) ? input.deck.filter((cardId) => CARD_DEFS[cardId]).slice(0, 18) : [...base.deck];
    if (profile.deck.length < 8) profile.deck = [...base.deck];
    profile.records = { ...base.records, ...(input?.records || {}) };
    profile.journal = Array.isArray(input?.journal) ? input.journal.slice(0, 14) : base.journal;
    return profile;
  }

  persist() {
    if (this.storage) this.storage.setItem(SAVE_KEY, JSON.stringify(this.state.profile));
  }

  reset() {
    if (this.storage) this.storage.removeItem(SAVE_KEY);
    this.state = { view: 'hub', profile: initialProfile(), run: null, notice: '洞府名册已重置。' };
  }

  addJournal(text) {
    this.state.profile.journal.unshift(text);
    this.state.profile.journal = this.state.profile.journal.slice(0, 14);
  }

  addRunLog(text, tone = '') {
    if (!this.state.run) return;
    this.state.run.log.unshift({ text, tone });
    this.state.run.log = this.state.run.log.slice(0, 9);
  }

  dispatch(action, payload = {}) {
    const actions = {
      'start-run': () => this.startRun(),
      'abandon-run': () => this.abandonRun(),
      'upgrade-facility': () => this.upgradeFacility(payload.id),
      'play-card': () => this.playCard(payload.instanceId),
      'end-turn': () => this.endTurn(),
      'pick-reward': () => this.pickReward(payload.cardId),
      'pick-route': () => this.pickRoute(payload.type),
      'pick-event': () => this.pickEvent(payload.id),
      'claim-run': () => this.claimRun(),
      'dismiss-defeat': () => this.dismissDefeat(),
      'reset-profile': () => this.reset()
    };
    if (actions[action]) actions[action]();
    return this.state;
  }

  upgradeFacility(id) {
    if (this.state.view !== 'hub') return;
    const def = FACILITY_DEFS[id];
    if (!def) return;
    const level = this.state.profile.facilities[id];
    const cost = def.costs[level];
    if (!cost) {
      this.state.notice = `${def.name}已达外山洞府当前的修缮极限。`;
      return;
    }
    const profile = this.state.profile;
    if (profile.materials < cost.materials || profile.merit < cost.merit) {
      this.state.notice = `修缮${def.name}需要灵材 ${cost.materials}、门贡 ${cost.merit}。`;
      return;
    }
    profile.materials -= cost.materials;
    profile.merit -= cost.merit;
    profile.facilities[id] += 1;
    this.addJournal(`${def.name}修缮至 ${profile.facilities[id]} 阶，${def.effect}。`);
    this.state.notice = `${def.name}的阵纹重新亮起。`;
    this.persist();
  }

  startRun() {
    if (this.state.view !== 'hub') return;
    const profile = this.state.profile;
    const maxHp = 42;
    const deck = profile.deck.map((cardId, index) => cardInstance(cardId, index + 1));
    this.state.run = {
      phase: 'combat', stage: 0, nodeType: 'battle', nodeName: '古松坡',
      maxHp, hp: maxHp, maxQi: 3, qi: 3, block: 0,
      counter: 0, focus: 0, demon: 0, drawBonus: 0, bossWard: 0,
      deck, drawPile: shuffle(deck, this.random), hand: [], discard: [], enemy: null,
      routeChoices: [], rewardChoices: [], rewardNext: '', discoveries: [],
      loot: { materials: 0, merit: 0 }, log: [], currentEvent: null
    };
    profile.records.runs += 1;
    this.state.view = 'run';
    this.addRunLog('你携术法离开外山洞府，踏入云雾未散的古松坡。', 'good');
    this.startCombat('pineWolf');
  }

  startCombat(enemyId) {
    const run = this.state.run;
    const base = ENEMIES[enemyId];
    if (!run || !base) return;
    run.hand.splice(0).forEach((card) => run.discard.push(card));
    run.phase = 'combat';
    run.enemy = { ...clone(base), maxHp: base.hp, currentIntent: 0, block: 0, exposed: 0 };
    run.qi = run.maxQi;
    run.block = this.state.profile.facilities.trainingHall * 3;
    if (enemyId === 'redMoonApe') run.block += run.bossWard;
    run.counter = 0;
    this.drawToHand(5 + run.drawBonus);
    this.addRunLog(`${base.name}从雾中现身：${base.title}。`, 'danger');
  }

  drawOne() {
    const run = this.state.run;
    if (!run) return false;
    if (run.drawPile.length === 0 && run.discard.length > 0) {
      run.drawPile = shuffle(run.discard, this.random);
      run.discard = [];
      this.addRunLog('弃置的术法重新归入卷册。');
    }
    const card = run.drawPile.pop();
    if (!card) return false;
    run.hand.push(card);
    return true;
  }

  drawToHand(target) {
    while (this.state.run.hand.length < target && this.drawOne()) {
      // Draw until the hand reaches the state-defined cap.
    }
  }

  drawCards(amount) {
    for (let index = 0; index < amount; index += 1) this.drawOne();
  }

  intent() {
    const enemy = this.state.run?.enemy;
    return enemy ? enemy.intents[enemy.currentIntent % enemy.intents.length] : null;
  }

  playCard(instanceId) {
    const run = this.state.run;
    if (!run || run.phase !== 'combat') return;
    const index = run.hand.findIndex((entry) => entry.id === instanceId);
    if (index < 0) return;
    const card = run.hand[index];
    const def = CARD_DEFS[card.cardId];
    if (!def || run.qi < def.cost) {
      this.addRunLog('真气不足，无法催动此术法。', 'danger');
      return;
    }
    run.qi -= def.cost;
    run.hand.splice(index, 1);
    run.discard.push(card);
    this.addRunLog(`施展「${def.name}」。`, def.school);
    def.effects.forEach((effect) => this.applyEffect(effect));
    if (run.enemy?.hp <= 0) this.finishCombat();
  }

  applyEffect(effect) {
    const run = this.state.run;
    const enemy = run?.enemy;
    if (!run) return;
    if (effect.type === 'damage' || effect.type === 'damageIfExpose') {
      if (effect.type === 'damageIfExpose' && !(enemy?.exposed > 0)) return;
      const bonus = run.focus > 0 ? 2 : 0;
      const amount = effect.value + bonus;
      this.damageEnemy(amount);
      if (run.focus > 0) run.focus -= 1;
      return;
    }
    if (effect.type === 'block') run.block += effect.value;
    if (effect.type === 'blockIfHandMax' && run.hand.length <= effect.max) run.block += effect.value;
    if (effect.type === 'heal') run.hp = clamp(run.hp + effect.value, 0, run.maxHp);
    if (effect.type === 'healOrBlock') {
      if (run.hp < run.maxHp) run.hp = clamp(run.hp + effect.value, 0, run.maxHp);
      else run.block += effect.value;
    }
    if (effect.type === 'draw') this.drawCards(effect.value);
    if (effect.type === 'counter') run.counter += effect.value;
    if (effect.type === 'expose' && enemy) enemy.exposed += effect.value;
    if (effect.type === 'demon') run.demon += effect.value;
    if (effect.type === 'qi') run.qi = clamp(run.qi + effect.value, 0, run.maxQi + 2);
    if (effect.type === 'discard') this.discardFromHand(effect.value);
  }

  damageEnemy(baseDamage) {
    const run = this.state.run;
    const enemy = run?.enemy;
    if (!enemy) return;
    const damage = Math.max(0, baseDamage - enemy.block);
    enemy.block = Math.max(0, enemy.block - baseDamage);
    enemy.hp -= damage;
    this.addRunLog(`${enemy.name}受到 ${damage} 点伤害。`, 'good');
  }

  discardFromHand(amount) {
    const run = this.state.run;
    for (let index = 0; index < amount && run.hand.length > 0; index += 1) {
      const discarded = run.hand.shift();
      run.discard.push(discarded);
      this.addRunLog('一页术法被血玉余响震落。', 'blood');
    }
  }

  endTurn() {
    const run = this.state.run;
    if (!run || run.phase !== 'combat' || !run.enemy) return;
    const intent = this.intent();
    if (intent.type === 'attack') {
      const demonTax = Math.floor(run.demon / 3);
      const incoming = intent.value + demonTax;
      const damage = Math.max(0, incoming - run.block);
      run.block = Math.max(0, run.block - incoming);
      run.hp -= damage;
      this.addRunLog(`${run.enemy.name}施展「${intent.text}」，你受到 ${damage} 点伤害。`, 'danger');
      if (run.counter > 0 && run.enemy.hp > 0) {
        this.damageEnemy(run.counter);
        this.addRunLog(`山纹反照震回 ${run.counter} 点伤害。`, 'stone');
      }
    } else if (intent.type === 'guard') {
      run.enemy.block += intent.value;
      this.addRunLog(`${run.enemy.name}施展「${intent.text}」，获得 ${intent.value} 点护体。`, 'danger');
    }
    if (run.hp <= 0) {
      this.loseRun();
      return;
    }
    if (run.enemy.hp <= 0) {
      this.finishCombat();
      return;
    }
    run.enemy.currentIntent += 1;
    run.enemy.exposed = Math.max(0, run.enemy.exposed - 1);
    run.block = 0;
    run.counter = 0;
    run.qi = run.maxQi;
    run.hand.splice(0).forEach((card) => run.discard.push(card));
    this.drawToHand(5 + run.drawBonus);
    this.addRunLog('你重新调息，真气回复，术法归手。');
  }

  finishCombat() {
    const run = this.state.run;
    const reward = run.enemy.reward;
    run.loot.materials += reward.materials;
    run.loot.merit += reward.merit;
    this.addRunLog(`击败${run.enemy.name}，获得灵材 ${reward.materials}、门贡 ${reward.merit}。`, 'good');
    run.enemy = null;
    if (run.stage === 2) {
      run.phase = 'complete';
      this.addRunLog('赤月山魈伏地，外山的雾终于散开。', 'rare');
      return;
    }
    run.rewardNext = run.stage === 0 ? 'route' : 'boss';
    run.phase = 'reward';
    run.rewardChoices = this.rollRewards();
  }

  rollRewards() {
    const count = 3 + this.state.profile.facilities.library;
    const candidates = shuffle(REWARD_POOL, this.random);
    return candidates.slice(0, count);
  }

  pickReward(cardId) {
    const run = this.state.run;
    if (!run || run.phase !== 'reward' || !run.rewardChoices.includes(cardId)) return;
    const nextId = `${cardId}-${run.deck.length + run.discoveries.length + 30}`;
    const card = cardInstance(cardId, nextId);
    run.discard.push(card);
    run.deck.push(card);
    run.discoveries.push(cardId);
    this.addRunLog(`你将「${CARD_DEFS[cardId].name}」记入术法录。`, 'rare');
    if (run.rewardNext === 'route') {
      run.phase = 'route';
      run.routeChoices = ['rest', 'event', 'elite'];
      return;
    }
    this.startBoss();
  }

  pickRoute(type) {
    const run = this.state.run;
    if (!run || run.phase !== 'route' || !run.routeChoices.includes(type)) return;
    run.stage = 1;
    run.nodeType = type;
    if (type === 'rest') {
      const heal = 13 + this.state.profile.facilities.herbGarden * 6;
      run.hp = clamp(run.hp + heal, 0, run.maxHp);
      run.nodeName = '灵泉静室';
      this.addRunLog(`你在灵泉旁调息，恢复 ${heal} 点气血。`, 'good');
      this.startBoss();
      return;
    }
    if (type === 'event') {
      run.nodeName = EVENT.title;
      run.phase = 'event';
      run.currentEvent = EVENT;
      this.addRunLog('山雨里有灯火，奇遇正在等你裁决。', 'rare');
      return;
    }
    run.nodeName = '残碑幻境';
    this.startCombat('stoneWarden');
  }

  pickEvent(id) {
    const run = this.state.run;
    if (!run || run.phase !== 'event') return;
    if (id === 'meditate') {
      run.focus += 2;
      run.drawBonus = 1;
      this.addRunLog('旧灯照见经脉，你带着两层凝神走向岭上。', 'good');
    }
    if (id === 'aid') {
      run.hp = clamp(run.hp + 12, 0, run.maxHp);
      run.bossWard += 5;
      this.addRunLog('杂役收下药材，以一枚护身符为你送行。', 'good');
    }
    if (id === 'blood') {
      const card = cardInstance('bloodFlash', `bloodFlash-event-${run.deck.length + 50}`);
      run.deck.push(card);
      run.discard.push(card);
      run.discoveries.push('bloodFlash');
      run.demon += 3;
      this.addRunLog('血玉在掌心跳动，你得到术法，也背上心魔。', 'blood');
    }
    this.startBoss();
  }

  startBoss() {
    const run = this.state.run;
    run.stage = 2;
    run.nodeType = 'boss';
    run.nodeName = '黑风岭';
    this.startCombat('redMoonApe');
  }

  loseRun() {
    const run = this.state.run;
    run.phase = 'defeat';
    this.state.profile.records.defeats += 1;
    this.addRunLog('你从崩裂的山道退回洞府，尚可再整行装。', 'danger');
  }

  claimRun() {
    const run = this.state.run;
    if (!run || run.phase !== 'complete') return;
    const profile = this.state.profile;
    profile.materials += run.loot.materials;
    profile.merit += run.loot.merit;
    run.discoveries.forEach((cardId) => {
      if (profile.deck.length < 18) profile.deck.push(cardId);
    });
    profile.records.clears += 1;
    this.addJournal(`你完成黑风岭历练，带回灵材 ${run.loot.materials}、门贡 ${run.loot.merit}。`);
    if (run.discoveries.length) this.addJournal(`术法录新增：${run.discoveries.map((id) => CARD_DEFS[id].name).join('、')}。`);
    this.state.view = 'hub';
    this.state.run = null;
    this.state.notice = '历练所得已归入洞府。';
    this.persist();
  }

  dismissDefeat() {
    const run = this.state.run;
    if (!run || run.phase !== 'defeat') return;
    this.addJournal('黑风岭一役受挫。你回到洞府，重新整理术法与心绪。');
    this.state.view = 'hub';
    this.state.run = null;
    this.state.notice = '山道仍在，下一次准备得更充分些。';
    this.persist();
  }

  abandonRun() {
    if (this.state.view !== 'run') return;
    this.addJournal('你主动结束了一次外山历练。');
    this.state.view = 'hub';
    this.state.run = null;
    this.state.notice = '你从半途折返，洞府的灯还亮着。';
    this.persist();
  }
}
