import {
  BUILDINGS, CARD_DEFS, COMBAT_CONFIGS, CULTIVATION_STYLES, DAO_STAGES, ENEMIES, FACILITY_DEFS,
  EXPEDITIONS, LIBRARY_CARDS, LIBRARY_TECHNIQUES, SAVE_KEY, SAVE_VERSION, TECHNIQUE_DEFS, TRIAL_EVENTS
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
  return { id: `${cardId}-${sequence}`, cardId, level: 0 };
}

export function initialProfile() {
  return {
    saveVersion: SAVE_VERSION,
    daoPoints: 0,
    records: { lives: 0, lifeEnds: 0, expeditions: 0, challengeFailures: 0 }
  };
}

export class Game {
  constructor({ storage = null, random = Math.random } = {}) {
    this.storage = storage;
    this.random = random;
    this.state = { view: 'entry', profile: initialProfile(), run: null, notice: '' };
  }

  load() {
    if (!this.storage) return this.state;
    try {
      const raw = this.storage.getItem(SAVE_KEY);
      if (!raw) return this.state;
      this.state.profile = this.normalizeProfile(JSON.parse(raw));
      this.state.notice = '道基记忆已归位。';
    } catch {
      this.state.notice = '旧存档无法辨识，已从空白道基开始。';
    }
    return this.state;
  }

  normalizeProfile(input) {
    const base = initialProfile();
    if (!input || Number(input.saveVersion) !== SAVE_VERSION) return base;
    const profile = { ...base, ...input };
    profile.daoPoints = Math.max(0, Math.floor(Number(input.daoPoints) || 0));
    profile.records = { ...base.records, ...(input.records || {}) };
    Object.keys(profile.records).forEach((key) => {
      profile.records[key] = Math.max(0, Math.floor(Number(profile.records[key]) || 0));
    });
    delete profile.journal;
    return profile;
  }

  persist() {
    if (this.storage) this.storage.setItem(SAVE_KEY, JSON.stringify(this.state.profile));
  }

  reset() {
    if (this.storage) this.storage.removeItem(SAVE_KEY);
    this.state = { view: 'entry', profile: initialProfile(), run: null, notice: '道基已归于空白。' };
  }

  daoStage() {
    return [...DAO_STAGES].reverse().find((stage) => this.state.profile.daoPoints >= stage.threshold) || DAO_STAGES[0];
  }

  daoStageIndex() {
    return DAO_STAGES.findIndex((stage) => stage.id === this.daoStage().id);
  }

  addRunLog(text, tone = '') {
    if (!this.state.run) return;
    this.state.run.log.unshift({ text, tone });
    this.state.run.log = this.state.run.log.slice(0, 9);
  }

  dispatch(action, payload = {}) {
    const actions = {
      'start-life': () => this.startRun(payload.style),
      'open-life-choice': () => { this.state.view = 'life-choice'; },
      'go-entry': () => { if (!this.state.run) this.state.view = 'entry'; },
      'open-dao': () => { this.state.view = 'dao'; },
      'open-building': () => this.openBuilding(payload.id),
      'go-sect': () => this.goSect(),
      'go-expedition': () => this.goExpedition(),
      'go-event': () => { if (this.state.run) this.state.view = 'event'; },
      'resume-combat': () => { if (this.state.run?.activity === 'combat') this.state.view = 'combat'; },
      'start-expedition': () => this.startExpedition(payload.id),
      'enter-event-combat': () => this.enterEventCombat(),
      'resolve-event': () => this.resolveEvent(payload.choiceId),
      'learn-technique': () => this.learnTechnique(payload.techniqueId),
      'learn-card': () => this.learnCard(payload.cardId),
      'move-card': () => this.moveCard(payload.instanceId, payload.target),
      'play-card': () => this.playCard(payload.instanceId),
      'end-turn': () => this.endTurn(),
      'end-life': () => this.endLife(),
      'claim-life': () => this.claimLife(),
      'reset-profile': () => this.reset()
    };
    if (actions[action]) actions[action]();
    return this.state;
  }

  startRun(styleId) {
    if (this.state.run || !CULTIVATION_STYLES[styleId]) return;
    const style = CULTIVATION_STYLES[styleId];
    const combat = COMBAT_CONFIGS[styleId];
    const stageIndex = this.daoStageIndex();
    const deck = combat.deck.map((cardId, index) => cardInstance(cardId, index + 1));
    const maxHp = 42 + (stageIndex === 1 || stageIndex === 3 ? 4 : 0);
    const maxQi = 3 + (stageIndex >= 2 ? 1 : 0);
    this.state.run = {
      lifeNumber: this.state.profile.records.lives + 1,
      style: style.id, styleName: style.name, styleTitle: style.title, styleText: style.text,
      realm: '炼气', technique: style.technique, techniqueText: style.techniqueText,
      maxHp, hp: maxHp, maxQi, qi: maxQi, block: 0, spirit: 4,
      deck, reserve: [], collection: [...new Set(deck.map((card) => card.cardId))],
      learnedTechniques: [style.id === 'sword' ? 'swordBreath' : 'woodBreath'],
      facilities: Object.fromEntries(Object.entries(FACILITY_DEFS).map(([id, definition]) => [id, { ...definition, uses: 0 }])),
      log: [], discoveries: [], expedition: { id: EXPEDITIONS[0].id, eventIndex: 0, eventOrder: [], started: false, completed: false },
      activity: 'sect', challengeFailures: 0, daoGain: 0,
      hand: [], drawPile: [], discard: [], enemy: null, currentEventId: '', nextCombatFocus: 0, nextCombatDraw: 0
    };
    this.state.profile.records.lives += 1;
    this.persist();
    this.state.view = 'sect';
    this.state.notice = `第 ${this.state.run.lifeNumber} 世开始。宗门已为你打开。`;
    this.addRunLog(`你以${style.name}入世，当前根本功法为「${style.technique}」。`, 'good');
  }

  openBuilding(id) {
    if (!this.state.run || !BUILDINGS.some((building) => building.id === id)) return;
    this.state.view = id;
    this.state.notice = this.state.run.activity === 'combat'
      ? '你回到宗门查看内容。战斗事件仍在原处，状态不会被清除。'
      : '';
  }

  goSect() {
    if (!this.state.run || this.state.run.activity === 'lifeResult') return;
    this.state.view = 'sect';
    this.state.notice = '你回到宗门。历练进度和事件状态没有改变。';
  }

  goExpedition() {
    const run = this.state.run;
    if (!run || run.activity === 'lifeResult') return;
    if (run.activity === 'combat') this.state.view = 'combat';
    else if (run.activity === 'event') this.state.view = 'event';
    else this.state.view = 'expedition';
  }

  currentExpedition() {
    return EXPEDITIONS.find((expedition) => expedition.id === this.state.run?.expedition.id) || EXPEDITIONS[0];
  }

  currentEvent() {
    const expedition = this.currentExpedition();
    const order = this.state.run?.expedition.eventOrder?.length ? this.state.run.expedition.eventOrder : expedition.eventIds;
    const eventId = order[this.state.run?.expedition.eventIndex];
    return TRIAL_EVENTS[eventId] || null;
  }

  startExpedition(expeditionId) {
    const run = this.state.run;
    const expedition = EXPEDITIONS.find((entry) => entry.id === expeditionId);
    if (!run || !expedition || run.expedition.completed) return;
    if (!run.expedition.started) run.expedition.eventOrder = shuffle(expedition.eventIds, this.random);
    run.expedition.started = true;
    run.activity = 'event';
    this.state.view = 'event';
    this.openCurrentEvent();
  }

  openCurrentEvent() {
    const run = this.state.run;
    const event = this.currentEvent();
    if (!run || !event) return;
    run.currentEventId = event.id;
    run.activity = 'event';
    this.state.view = 'event';
    this.state.notice = `历练进行中：${event.title}。`;
  }

  enterEventCombat() {
    const event = this.currentEvent();
    if (!event || event.kind !== 'combat' || this.state.run?.activity !== 'event') return;
    this.startCombat(event.enemy);
  }

  resolveEvent(choiceId) {
    const run = this.state.run;
    const event = this.currentEvent();
    if (!run || run.activity !== 'event' || !event || event.kind !== 'choice') return;
    const choice = event.choices.find((entry) => entry.id === choiceId);
    if (!choice) return;
    const effect = choice.effect || {};
    if (effect.spirit) run.spirit += effect.spirit;
    if (effect.heal) run.hp = run.maxHp;
    if (effect.card) this.addDiscoveryCard();
    this.addRunLog(`${event.title}：${choice.text}`, effect.card ? 'rare' : 'good');
    this.advanceEvent();
  }

  addDiscoveryCard() {
    const pool = COMBAT_CONFIGS[this.state.run.style].rewardPool;
    const cardId = pool.find((id) => !this.state.run.collection.includes(id)) || pool[0];
    const card = cardInstance(cardId, this.state.run.deck.length + this.state.run.reserve.length + 40);
    this.state.run.collection = [...new Set([...this.state.run.collection, cardId])];
    this.state.run.reserve.push(card);
    this.state.run.discoveries.push(cardId);
  }

  advanceEvent() {
    const run = this.state.run;
    if (!run) return;
    run.expedition.eventIndex += 1;
    run.enemy = null;
    run.hand.splice(0).forEach((card) => run.discard.push(card));
    const expedition = this.currentExpedition();
    const eventCount = run.expedition.eventOrder.length || expedition.eventIds.length;
    if (run.expedition.eventIndex >= eventCount) {
      run.expedition.completed = true;
      run.activity = 'sect';
      this.state.view = 'expedition';
      this.state.notice = '完整历练已完成。你可以继续留在这一世，也可以回到宗门。';
      this.addRunLog(`「${expedition.title}」已经走完。`, 'good');
      return;
    }
    run.activity = 'event';
    this.state.view = 'event';
    this.openCurrentEvent();
  }

  libraryCards() {
    const style = this.state.run?.style;
    return LIBRARY_CARDS.filter((entry) => entry.school === 'common' || entry.school === style);
  }

  learnTechnique(techniqueId) {
    const run = this.state.run;
    const entry = LIBRARY_TECHNIQUES.find((item) => item.techniqueId === techniqueId && (item.school === 'common' || item.school === run?.style));
    if (!run || !entry || run.learnedTechniques.includes(techniqueId)) {
      this.state.notice = '这门功法已经掌握。';
      return;
    }
    run.learnedTechniques.push(techniqueId);
    this.state.notice = `已学习「${TECHNIQUE_DEFS[techniqueId].name}」。`;
    this.addRunLog(`你在藏经阁学习了「${TECHNIQUE_DEFS[techniqueId].name}」。`, 'rare');
  }

  learnCard(cardId) {
    const run = this.state.run;
    const entry = this.libraryCards().find((item) => item.cardId === cardId);
    if (!run || !entry || run.collection.includes(cardId)) {
      this.state.notice = '这页神通已经掌握。';
      return;
    }
    run.collection.push(cardId);
    run.reserve.push(cardInstance(cardId, run.deck.length + run.reserve.length + 10));
    run.discoveries.push(cardId);
    this.state.notice = `已学习「${CARD_DEFS[cardId].name}」，请在洞府整理后带入历练。`;
    this.addRunLog(`你在藏经阁学习了「${CARD_DEFS[cardId].name}」。`, 'rare');
  }

  moveCard(instanceId, target) {
    const run = this.state.run;
    if (!run || !['deck', 'reserve'].includes(target)) return;
    const from = target === 'deck' ? 'reserve' : 'deck';
    const index = run[from].findIndex((card) => card.id === instanceId);
    if (index < 0 || (from === 'deck' && run.deck.length <= 4)) return;
    const [card] = run[from].splice(index, 1);
    run[target].push(card);
    this.state.notice = target === 'deck' ? '神通已整理入当前牌组。' : '神通已从当前牌组撤下。';
  }

  resolvedCard(card) {
    const base = CARD_DEFS[card.cardId];
    if (!base || card.level === 0) return base;
    return { ...base, ...base.upgrade, effects: base.upgrade.effects };
  }

  startCombat(enemyId) {
    const run = this.state.run;
    const base = ENEMIES[enemyId];
    if (!run || !base) return;
    run.activity = 'combat';
    run.hand.splice(0).forEach((card) => run.discard.push(card));
    run.enemy = { ...clone(base), maxHp: base.hp, currentIntent: 0, block: 0, exposed: 0 };
    run.qi = run.maxQi;
    run.block = 0;
    const deck = [...run.deck];
    run.drawPile = shuffle(deck, this.random);
    run.hand = [];
    run.discard = [];
    this.drawToHand(4);
    this.state.view = 'combat';
    this.addRunLog(`${base.name}现身：${base.title}。`, 'danger');
  }

  drawOne() {
    const run = this.state.run;
    if (!run) return false;
    if (run.drawPile.length === 0 && run.discard.length > 0) {
      run.drawPile = shuffle(run.discard, this.random);
      run.discard = [];
      this.addRunLog('弃置的神通重新归入卷册。');
    }
    const card = run.drawPile.pop();
    if (!card) return false;
    run.hand.push(card);
    return true;
  }

  drawToHand(target) { while (this.state.run.hand.length < target && this.drawOne()) {} }
  drawCards(amount) { for (let index = 0; index < amount; index += 1) this.drawOne(); }

  intent() {
    const enemy = this.state.run?.enemy;
    return enemy ? enemy.intents[enemy.currentIntent % enemy.intents.length] : null;
  }

  playCard(instanceId) {
    const run = this.state.run;
    if (!run || run.activity !== 'combat') return;
    const index = run.hand.findIndex((entry) => entry.id === instanceId);
    if (index < 0) return;
    const card = run.hand[index];
    const def = this.resolvedCard(card);
    if (!def || run.qi < def.cost) {
      this.addRunLog('真气不足，无法催动此神通。', 'danger');
      return;
    }
    run.qi -= def.cost;
    run.hand.splice(index, 1);
    run.discard.push(card);
    this.addRunLog(`施展「${def.name}」。`, def.school);
    this.applyEffects(def.effects);
    if (run.enemy?.hp <= 0) this.finishCombat();
  }

  effectConditionMet(condition) {
    const run = this.state.run;
    if (!run) return false;
    if (condition === 'exposed') return Boolean(run.enemy?.exposed > 0);
    if (condition === 'guarded') return Boolean(run.block > 0);
    return true;
  }

  recoveryValue(value) { return value + (this.state.run?.style === 'wood' ? 2 : 0); }
  applyEffects(effects = []) { effects.forEach((effect) => this.applyEffect(effect)); }

  applyEffect(effect) {
    const run = this.state.run;
    const enemy = run?.enemy;
    if (!run || (effect.when && !this.effectConditionMet(effect.when))) return;
    if (effect.type === 'damageIfExpose') {
      this.applyEffect({ ...effect, type: 'damage', when: 'exposed' });
      return;
    }
    if (effect.type === 'damage') {
      const focusBonus = run.focus > 0 ? 2 : 0;
      const techniqueBonus = run.style === 'sword' && effect.when === 'exposed' ? 2 : 0;
      this.damageEnemy(effect.value + focusBonus + techniqueBonus);
      if (run.focus > 0) run.focus -= 1;
      return;
    }
    if (effect.type === 'block') run.block += effect.value;
    if (effect.type === 'healOrBlock') {
      const amount = this.recoveryValue(effect.value);
      if (run.hp < run.maxHp) run.hp = clamp(run.hp + amount, 0, run.maxHp);
      else run.block += amount;
    }
    if (effect.type === 'heal') run.hp = clamp(run.hp + this.recoveryValue(effect.value), 0, run.maxHp);
    if (effect.type === 'draw') this.drawCards(effect.value);
    if (effect.type === 'expose' && enemy) enemy.exposed += effect.value;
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

  endTurn() {
    const run = this.state.run;
    if (!run || run.activity !== 'combat' || !run.enemy) return;
    const intent = this.intent();
    if (intent.type === 'attack') {
      const damage = Math.max(0, intent.value - run.block);
      run.block = Math.max(0, run.block - intent.value);
      run.hp -= damage;
      this.addRunLog(`${run.enemy.name}施展「${intent.text}」，你受到 ${damage} 点伤害。`, 'danger');
    } else if (intent.type === 'guard') {
      run.enemy.block += intent.value;
      this.addRunLog(`${run.enemy.name}施展「${intent.text}」，获得 ${intent.value} 点护体。`, 'danger');
    }
    if (run.hp <= 0) {
      this.loseCombat();
      return;
    }
    if (run.enemy.hp <= 0) {
      this.finishCombat();
      return;
    }
    run.enemy.currentIntent += 1;
    run.enemy.exposed = Math.max(0, run.enemy.exposed - 1);
    run.block = 0;
    run.qi = run.maxQi;
    run.hand.splice(0).forEach((card) => run.discard.push(card));
    this.drawToHand(4);
    this.addRunLog('你重新调息，真气回复，神通归手。');
  }

  finishCombat() {
    const run = this.state.run;
    if (!run || !run.enemy) return;
    run.spirit += run.enemy.reward.spirit;
    this.addRunLog(`击败${run.enemy.name}，获得灵石 ${run.enemy.reward.spirit}。`, 'good');
    run.enemy = null;
    this.advanceEvent();
  }

  loseCombat() {
    const run = this.state.run;
    if (!run || run.activity !== 'combat') return;
    run.activity = 'event';
    run.enemy = null;
    run.hand.splice(0).forEach((card) => run.discard.push(card));
    run.hp = 1;
    run.block = 0;
    run.challengeFailures += 1;
    this.state.profile.records.challengeFailures += 1;
    this.addRunLog('战斗事件失败，但这一世没有结束。可以回宗门整理后再次进入。', 'danger');
    this.state.view = 'event';
    this.state.notice = '战斗事件失败，当前历练仍然保留。';
    this.persist();
  }

  endLife() {
    const run = this.state.run;
    if (!run || run.activity !== 'sect' || this.state.view !== 'sect') return;
    run.activity = 'lifeResult';
    run.daoGain = run.expedition.completed ? 1 : 0;
    this.state.view = 'lifeResult';
  }

  claimLife() {
    const run = this.state.run;
    if (!run || run.activity !== 'lifeResult') return;
    this.state.profile.records.lifeEnds += 1;
    if (run.expedition.completed) this.state.profile.records.expeditions += 1;
    this.state.profile.daoPoints += run.daoGain;
    this.persist();
    this.state.run = null;
    this.state.view = 'entry';
    this.state.notice = `第 ${run.lifeNumber} 世结束，道基获得 ${run.daoGain} 点。`;
  }
}
