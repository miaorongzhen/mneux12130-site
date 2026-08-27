import { SPELL_DEFS } from '../data.js';
import { actualStats } from './cultivator.js';
import { realmMultiplier } from './realm.js';
import { equippedWeapons } from './forge.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function shuffle(items, random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function drawOne(combat, random) {
  if (!combat.drawPile.length && combat.discard.length) {
    combat.drawPile = shuffle(combat.discard, random);
    combat.discard = [];
  }
  const card = combat.drawPile.pop();
  if (card) combat.hand.push(card);
  return Boolean(card);
}

function draw(combat, count, random) {
  for (let index = 0; index < count; index += 1) drawOne(combat, random);
}

function weaponValue(weapon, component) {
  const definition = weapon.components.find((entry) => entry.componentId === component);
  return definition?.value || 0;
}

function startTurn(combat, cultivator, random, messages) {
  const stats = actualStats(cultivator);
  combat.qi = 3;
  equippedWeapons(cultivator).forEach((weapon) => weapon.components.forEach((entry) => {
    const component = entry.componentId;
    if (component === 'blockOnTurn') {
      combat.block += Math.floor(weapon.baseStats.defense * entry.value);
      messages.push(`「${weapon.name}」提供护持。`);
    }
    if (component === 'healOnTurn') combat.hp = clamp(combat.hp + Math.floor(weapon.baseStats.maxHp * entry.value), 0, combat.maxHp);
    if (component === 'energyOnTurn') combat.qi += entry.value;
    if (component === 'drawOnTurn') draw(combat, entry.value, random);
  }));
  if (cultivator.learnedTechniques.includes('qiCultivation')) draw(combat, 1, random);
  if (combat.hand.length < 4) draw(combat, 4 - combat.hand.length, random);
  combat.turn += 1;
  if (stats.maxHp < combat.hp) combat.hp = stats.maxHp;
}

export function scaledEnemy(enemy, realmIndex) {
  const multiplier = realmMultiplier(realmIndex);
  return {
    ...enemy,
    maxHp: Math.floor(enemy.hp * multiplier),
    hp: Math.floor(enemy.hp * multiplier),
    intents: enemy.intents.map((intent) => ({ ...intent, value: Math.max(1, Math.floor(intent.value * multiplier)) })),
    block: 0,
    exposed: 0,
    currentIntent: 0
  };
}

export function createCombat(cultivator, enemy, kind = 'expedition', random = Math.random) {
  const stats = actualStats(cultivator);
  const preparedEnemy = kind === 'breakthrough'
    ? { ...enemy, maxHp: enemy.hp, hp: enemy.hp, block: 0, exposed: 0, currentIntent: 0 }
    : scaledEnemy(enemy, cultivator.realmIndex);
  const combat = {
    kind,
    hp: Math.min(stats.maxHp, cultivator.hp || stats.maxHp),
    maxHp: stats.maxHp,
    qi: 3,
    block: 0,
    turn: 0,
    hand: [],
    drawPile: shuffle(cultivator.deck, random),
    discard: [],
    enemy: preparedEnemy,
    log: []
  };
  const messages = [];
  startTurn(combat, cultivator, random, messages);
  combat.log.push(...messages);
  return combat;
}

function isAttack(definition) {
  return definition.effects.some((effect) => effect.type === 'damage');
}

function addWeaponAttackEffects(combat, cultivator, damage, piercing) {
  const weapons = equippedWeapons(cultivator);
  weapons.forEach((weapon) => weapon.components.forEach((entry) => {
    if (entry.componentId === 'extraDamage' || entry.componentId === 'damageOnSpell') damage.value += Math.floor(weapon.baseStats.attack * entry.value);
    if (entry.componentId === 'exposeOnAttack') combat.enemy.exposed += entry.value;
  }));
  const techniqueBonus = cultivator.learnedTechniques.includes('sharpIntent') ? 2 : 0;
  damage.value += techniqueBonus;
  damage.piercing = piercing;
}

export function playCard(combat, cultivator, instanceId, random = Math.random) {
  const index = combat.hand.findIndex((card) => card.id === instanceId);
  if (index < 0) return { ok: false, reason: 'card' };
  const card = combat.hand[index];
  const definition = SPELL_DEFS[card.spellId];
  if (!definition || combat.qi < definition.cost) return { ok: false, reason: 'qi' };
  combat.qi -= definition.cost;
  combat.hand.splice(index, 1);
  combat.discard.push(card);
  const messages = [`施展「${definition.name}」。`];
  definition.effects.forEach((effect) => {
    if (effect.type === 'damage') {
      const damage = { value: Math.max(1, Math.floor(actualStats(cultivator).attack * effect.ratio)), piercing: Boolean(effect.piercing) };
      addWeaponAttackEffects(combat, cultivator, damage, damage.piercing);
      const blocked = damage.piercing ? 0 : Math.min(combat.enemy.block, damage.value);
      combat.enemy.block = Math.max(0, combat.enemy.block - damage.value);
      const dealt = Math.max(0, damage.value - blocked);
      combat.enemy.hp -= dealt;
      messages.push(`${combat.enemy.name}受到 ${dealt} 点伤害。`);
    }
    if (effect.type === 'block') {
      const bonus = cultivator.learnedTechniques.includes('ironBody') ? 2 : 0;
      combat.block += Math.floor(actualStats(cultivator).defense * effect.ratio) + effect.flat + bonus;
    }
    if (effect.type === 'heal') {
      const bonus = cultivator.learnedTechniques.includes('rejuvenation') ? 3 : 0;
      combat.hp = clamp(combat.hp + Math.floor(actualStats(cultivator).maxHp * effect.ratio) + bonus, 0, combat.maxHp);
    }
    if (effect.type === 'draw') draw(combat, effect.amount, random);
  });
  combat.log.unshift(...messages);
  return { ok: true, won: combat.enemy.hp <= 0, messages };
}

export function endTurn(combat, cultivator, random = Math.random) {
  const intent = combat.enemy.intents[combat.enemy.currentIntent % combat.enemy.intents.length];
  const messages = [];
  if (intent.type === 'attack') {
    const dealt = Math.max(0, intent.value - combat.block);
    combat.block = Math.max(0, combat.block - intent.value);
    combat.hp -= dealt;
    messages.push(`${combat.enemy.name}施展「${intent.text}」，你受到 ${dealt} 点伤害。`);
  } else {
    combat.enemy.block += intent.value;
    messages.push(`${combat.enemy.name}施展「${intent.text}」，获得 ${intent.value} 点护体。`);
  }
  if (combat.hp <= 0) {
    combat.log.unshift(...messages);
    return { won: false, lost: true, messages };
  }
  combat.enemy.currentIntent += 1;
  combat.enemy.exposed = Math.max(0, combat.enemy.exposed - 1);
  combat.block = 0;
  combat.hand.splice(0).forEach((card) => combat.discard.push(card));
  startTurn(combat, cultivator, random, messages);
  combat.log.unshift(...messages);
  return { won: false, lost: false, messages };
}
