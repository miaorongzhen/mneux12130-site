import {
  ALCHEMY_RECIPE_RULES, BUILDINGS, ENEMIES, EXPEDITIONS, FORGE_RECIPE_RULES,
  LIBRARY_SPELLS, LIBRARY_TECHNIQUES, SPELL_DEFS, TECHNIQUE_DEFS, TRIAL_EVENTS
} from './data.js';
import { loadSave, saveGame, clearSave } from './save.js';
import { createCultivator, normalizeCultivator, actualStats, currentRealmSummary, newCard } from './systems/cultivator.js';
import { addRealmProgress, advanceRealm, applyBreakthroughFailure, canBreakthrough, realmName, realmRequirement } from './systems/realm.js';
import { craftPill, initializePillRecords, pillStatus } from './systems/alchemy.js';
import { acquireBlueprint, forgeWeapon, toggleWeapon } from './systems/forge.js';
import { advanceRoute, createRoute, currentEvent, expeditionDefinition } from './systems/expedition.js';
import { createCombat, endTurn as combatEndTurn, playCard as combatPlayCard } from './systems/combat.js';

const clone = (value) => JSON.parse(JSON.stringify(value));

export class Game {
  constructor({ storage = null, random = Math.random } = {}) {
    this.storage = storage;
    this.random = random;
    this.state = { view: 'welcome', cultivator: null, expedition: null, combat: null, notice: '' };
  }

  load() {
    const saved = loadSave(this.storage);
    this.state.battleResult = saved.battleResult || null;
    this.state.loadWarning = saved.loadWarning || '';
    if (saved.cultivator) {
      this.state.cultivator = normalizeCultivator(saved.cultivator);
      initializePillRecords(this.state.cultivator);
      this.state.expedition = saved.expedition || null;
      this.state.combat = saved.combat || null;
      if (this.state.combat) this.state.view = 'combat';
      else if (this.state.expedition?.active) this.state.view = 'expedition';
      else this.state.view = 'sect';
      this.state.notice = saved.loadWarning || '本地存档已恢复。';
    }
    return this.state;
  }

  persist() {
    const saved = saveGame(this.storage, this.state);
    this.state.saveError = !saved;
    return saved;
  }

  dispatch(action, payload = {}) {
    const actions = {
      'begin-cultivation': () => this.beginCultivation(),
      'open-building': () => this.openBuilding(payload.id),
      'go-sect': () => this.goSect(),
      'go-expedition': () => this.goExpedition(),
      'start-expedition': () => this.startExpedition(payload.id),
      'continue-expedition': () => this.continueExpedition(),
      'resolve-event': () => this.resolveEvent(payload.choiceId),
      'enter-event-combat': () => this.enterEventCombat(),
      'resume-combat': () => { if (this.state.combat) this.state.view = 'combat'; },
      'go-event': () => { if (this.state.expedition) this.state.view = 'event'; },
      'play-card': () => this.playCard(payload.instanceId),
      'end-turn': () => this.endTurn(),
      'return-sect': () => this.returnToSect(),
      'learn-technique': () => this.learnTechnique(payload.techniqueId),
      'learn-spell': () => this.learnSpell(payload.spellId),
      'move-card': () => this.moveCard(payload.instanceId, payload.target),
      'craft-pill': () => this.craftPill(payload.recipeId),
      'acquire-blueprint': () => this.acquireBlueprint(payload.recipeId),
      'forge-weapon': () => this.forgeWeapon(payload.blueprintId),
      'toggle-weapon': () => this.toggleWeapon(payload.weaponId),
      'breakthrough': () => this.startBreakthrough(),
      'reset-save': () => this.resetSave()
    };
    actions[action]?.();
    return this.state;
  }

  beginCultivation() {
    if (this.state.cultivator) { this.state.view = 'sect'; return; }
    this.state.cultivator = createCultivator();
    initializePillRecords(this.state.cultivator);
    this.state.view = 'sect';
    this.state.notice = '你成为宗门弟子，修行从炼气开始。';
    this.persist();
  }

  goSect() {
    if (!this.state.cultivator) return;
    if (this.state.expedition?.active || this.state.combat) {
      this.returnToSect();
      return;
    }
    this.state.view = 'sect';
  }

  openBuilding(id) {
    if (!this.state.cultivator || this.state.combat || this.state.expedition?.active || !BUILDINGS.some((building) => building.id === id)) return;
    this.state.view = id === 'hall' ? 'sect' : id;
    this.state.notice = '';
  }

  goExpedition() {
    if (!this.state.cultivator) return;
    if (this.state.combat) this.state.view = 'combat';
    else if (this.state.expedition?.active) this.state.view = 'event';
    else this.state.view = 'expedition';
  }

  startExpedition(id = EXPEDITIONS[0].id) {
    if (!this.state.cultivator || this.state.combat) return;
    if (!this.state.expedition || this.state.expedition.completed) this.state.expedition = createRoute(id, this.random);
    this.state.expedition.active = true;
    this.state.view = 'event';
    this.state.notice = '历练路线已经建立，事件会即时出现。';
    this.persist();
  }

  continueExpedition() {
    if (!this.state.expedition?.active) return;
    this.state.view = this.state.combat ? 'combat' : 'event';
  }

  currentEvent() { return currentEvent(this.state.expedition); }

  resolveEvent(choiceId) {
    const event = this.currentEvent();
    if (!event || event.kind !== 'choice' || this.state.combat) return;
    const choice = event.choices.find((entry) => entry.id === choiceId);
    if (!choice) return;
    const cultivator = this.state.cultivator;
    const effect = choice.effect || {};
    if (effect.spirit) cultivator.resources.spirit += effect.spirit;
    if (effect.cultivation) addRealmProgress(cultivator, effect.cultivation);
    if (effect.heal) cultivator.hp = actualStats(cultivator).maxHp;
    if (effect.materials) Object.entries(effect.materials).forEach(([key, amount]) => { cultivator.resources[key] += amount; });
    if (effect.blueprint) this.acquireBlueprint(effect.blueprint, true);
    this.state.notice = `${event.title}：${choice.text}`;
    this.finishEvent();
  }

  enterEventCombat() {
    const event = this.currentEvent();
    if (!event || event.kind !== 'combat' || this.state.combat) return;
    this.state.combat = createCombat(this.state.cultivator, ENEMIES[event.enemy], 'expedition', this.random);
    this.state.view = 'combat';
    this.state.notice = `${ENEMIES[event.enemy].name}挡住了去路。`;
    this.persist();
  }

  finishEvent() {
    advanceRoute(this.state.expedition);
    if (this.state.expedition.completed) {
      this.state.cultivator.records.expeditions += 1;
      this.state.cultivator.hp = actualStats(this.state.cultivator).maxHp;
      this.state.view = 'expedition';
      this.state.notice = '完整历练已完成，修士成长已经记入存档。';
    } else {
      this.state.view = 'event';
    }
    this.persist();
  }

  playCard(instanceId) {
    if (!this.state.combat) return;
    const result = combatPlayCard(this.state.combat, this.state.cultivator, instanceId, this.random);
    if (!result.ok) { this.state.notice = result.reason === 'qi' ? '真气不足，无法催动此神通。' : '这张神通不在当前手牌。'; return; }
    if (result.won) this.finishCombat();
    else this.persist();
  }

  endTurn() {
    if (!this.state.combat) return;
    const result = combatEndTurn(this.state.combat, this.state.cultivator, this.random);
    if (result.lost) this.loseCombat();
    else this.persist();
  }

  finishCombat() {
    if (this.state.combat?.kind === 'breakthrough') {
      this.finishBreakthrough();
      return;
    }
    const event = this.currentEvent();
    const enemy = ENEMIES[event.enemy];
    const cultivator = this.state.cultivator;
    cultivator.records.battles += 1;
    cultivator.resources.spirit += enemy.reward.spirit;
    addRealmProgress(cultivator, enemy.reward.cultivation);
    Object.entries(enemy.reward.materials || {}).forEach(([key, amount]) => { cultivator.resources[key] += amount; });
    cultivator.hp = Math.max(1, this.state.combat.hp);
    this.state.combat = null;
    this.state.notice = `击败${enemy.name}，获得修为 ${enemy.reward.cultivation}。`;
    this.finishEvent();
  }

  loseCombat() {
    const cultivator = this.state.cultivator;
    if (this.state.combat?.kind === 'breakthrough') {
      applyBreakthroughFailure(cultivator);
      this.state.combat = null;
      cultivator.hp = actualStats(cultivator).maxHp;
      this.state.view = 'cave';
      this.state.notice = '渡劫失败，修士元气大伤。境界未变，可以重新准备后再次突破。';
      this.persist();
      return;
    }
    cultivator.hp = actualStats(cultivator).maxHp;
    this.state.combat = null;
    this.state.expedition = null;
    this.state.view = 'sect';
    this.state.notice = '本次战斗失败，历练路线结束。已获得的修为和资源保留。';
    this.persist();
  }

  returnToSect() {
    if (!this.state.cultivator) return;
    if (this.state.expedition) this.state.expedition = null;
    this.state.combat = null;
    this.state.cultivator.hp = actualStats(this.state.cultivator).maxHp;
    this.state.view = 'sect';
    this.state.notice = '返回宗门，当前历练路线已经结束。修士成长保留。';
    this.persist();
  }

  learnTechnique(techniqueId) {
    const cultivator = this.state.cultivator;
    const definition = TECHNIQUE_DEFS[techniqueId];
    if (!cultivator || !definition || cultivator.learnedTechniques.includes(techniqueId)) return;
    if (cultivator.realmIndex < definition.minRealm || !this.canPay(definition.cost)) { this.state.notice = '尚不满足这门功法的学习条件。'; return; }
    this.pay(definition.cost);
    cultivator.learnedTechniques.push(techniqueId);
    this.state.notice = `已学习「${definition.name}」。`;
    this.persist();
  }

  learnSpell(spellId) {
    if(['stillMountain','springRain','partingBlade','cloudReturn','rootWard','rainSword'].includes(spellId)){this.state.notice='这门神通须通过宗门行记或故人托付获得。';return;}
    const cultivator = this.state.cultivator;
    const definition = SPELL_DEFS[spellId];
    if (!cultivator || !definition || cultivator.learnedSpells.includes(spellId)) return;
    if (cultivator.realmIndex < definition.minRealm || !this.canPay({ spirit: definition.minRealm ? 12 : 3 })) { this.state.notice = '尚不满足这门神通的学习条件。'; return; }
    this.pay({ spirit: definition.minRealm ? 12 : 3 });
    cultivator.learnedSpells.push(spellId);
    cultivator.reserve.push(newCard(cultivator, spellId));
    this.state.notice = `已学习「${definition.name}」，请到洞府整理牌组。`;
    this.persist();
  }

  moveCard(instanceId, target) {
    const cultivator = this.state.cultivator;
    if (!cultivator || !['deck', 'reserve'].includes(target)) return;
    const from = target === 'deck' ? 'reserve' : 'deck';
    const index = cultivator[from].findIndex((card) => card.id === instanceId);
    if (index < 0 || (from === 'deck' && cultivator.deck.length <= 4)) return;
    const [card] = cultivator[from].splice(index, 1);
    cultivator[target].push(card);
    this.state.notice = target === 'deck' ? '神通已带入当前牌组。' : '神通已从当前牌组撤下。';
    this.persist();
  }

  craftPill(recipeId) {
    const result = craftPill(this.state.cultivator, recipeId, this.random);
    const reasons = { recipe: '丹方不可用。', realm: '境界不足。', limit: '当前境界的该类丹药成长空间已用尽。', materials: '材料不足。' };
    this.state.notice = result.ok ? `炼制${result.name}成功，修士${result.category === 'health' ? '最大生命' : result.category === 'attack' ? '攻击' : '防御'}提升 ${result.gain}。` : reasons[result.reason];
    if (result.ok) { this.state.cultivator.hp = actualStats(this.state.cultivator).maxHp; this.persist(); }
  }

  acquireBlueprint(recipeId, fromEvent = false) {
    const result = acquireBlueprint(this.state.cultivator, recipeId, this.random, { free: fromEvent });
    if (!result.ok) {
      this.state.notice = result.reason === 'known' ? '这份器谱已经掌握。' : result.reason === 'materials' ? '材料不足。' : '当前境界无法获得这份器谱。';
      return result;
    }
    this.state.notice = `获得「${result.blueprint.name}」，组件已按当前境界确定。`;
    if (!fromEvent) this.persist();
    return result;
  }

  forgeWeapon(blueprintId) {
    const result = forgeWeapon(this.state.cultivator, blueprintId);
    const reasons = { blueprint: '这份器谱不可炼制。', materials: '材料不足。' };
    this.state.notice = result.ok ? `炼制${result.weapon.name}成功。` : reasons[result.reason];
    if (result.ok) this.persist();
  }

  toggleWeapon(weaponId) {
    const result = toggleWeapon(this.state.cultivator, weaponId);
    const reasons = { weapon: '器物不存在。', slots: '最多同时配置三件器物。', duplicate: '同类器物不可同时配置。' };
    this.state.notice = result.ok ? (result.equipped ? '器物已配置。' : '器物已卸下。') : reasons[result.reason];
    if (result.ok) this.persist();
  }

  startBreakthrough() {
    const cultivator = this.state.cultivator;
    if (this.state.expedition?.active || this.state.combat) { this.state.notice = '请先结束当前历练，再整理修士。'; return; }
    if (!canBreakthrough(cultivator)) { this.state.notice = `当前境界还需 ${realmRequirement(cultivator.realmIndex) - cultivator.realmProgress} 点修为。`; return; }
    const enemy = { id: 'tribulation', name: '天雷劫', title: `${realmName(cultivator.realmIndex)}突破 · 独立渡劫`, mark: '雷', hp: Math.floor(actualStats(cultivator).maxHp * 0.85), attack: Math.floor(actualStats(cultivator).attack * 0.55), intents: [{ type: 'attack', value: Math.floor(actualStats(cultivator).attack * 0.45), text: '天雷落下' }, { type: 'attack', value: Math.floor(actualStats(cultivator).attack * 0.65), text: '雷火交汇' }, { type: 'guard', value: Math.floor(actualStats(cultivator).defense * 0.8), text: '劫云聚势' }] };
    this.state.combat = createCombat(cultivator, enemy, 'breakthrough', this.random);
    this.state.view = 'combat';
    this.state.notice = '突破渡劫开始，渡劫是一场独立战斗。';
    this.persist();
  }

  finishBreakthrough() {
    const cultivator = this.state.cultivator;
    advanceRealm(cultivator);
    cultivator.records.breakthroughs += 1;
    cultivator.hp = actualStats(cultivator).maxHp;
    this.state.combat = null;
    this.state.view = 'cave';
    this.state.notice = `渡劫成功，进入${realmName(cultivator.realmIndex)}。`;
    this.persist();
  }

  canPay(cost) { return Object.entries(cost || {}).every(([key, amount]) => (this.state.cultivator.resources[key] || 0) >= amount); }
  pay(cost) { Object.entries(cost || {}).forEach(([key, amount]) => { this.state.cultivator.resources[key] -= amount; }); }

  resetSave() {
    clearSave(this.storage);
    this.state = { view: 'welcome', cultivator: null, expedition: null, combat: null, notice: '存档已重置。' };
  }
}
