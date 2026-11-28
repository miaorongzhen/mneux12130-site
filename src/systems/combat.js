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
  combat.turnPlays = 0;
  combat.firstAttackUsed = false;
  combat.firstBlockUsed = false;
  if(combat.companion==='elder'){combat.block+=3;messages.push('顾长老的护身书：护体 +3。');}
  if(combat.companion==='healer'){combat.hp=Math.min(combat.maxHp,combat.hp+3);messages.push('沈苓的药囊：恢复3气血。');}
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
    companion: cultivator.chronicle?.completedBonds?.includes(cultivator.chronicle?.companion)?cultivator.chronicle.companion:null,
    style: cultivator.combatStyle || 'balanced',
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
  if(combat.companion==='swordsman'){combat.enemy.exposed+=2;messages.push('陆衡的剑穗：敌方破绽 +2。');}
  startTurn(combat, cultivator, random, messages);
  combat.log.push(...messages);
  return combat;
}

function isAttack(definition) {
  return definition.effects.some((effect) => effect.type === 'damage');
}

function awaken(combat){if(combat.enemy.id==='skyAltarBoss'&&!combat.enemy.awakened&&combat.enemy.hp>0&&combat.enemy.hp<=combat.enemy.maxHp/2){combat.enemy.awakened=true;combat.enemy.intents=combat.enemy.intents.map(i=>i.type==='attack'?{...i,value:i.value+4}:i);combat.log.unshift('阵心失序：守山人进入第二阶段，后续攻击提高4点。');}}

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
  // Resolve before discarding: a zero-cost draw card must not redraw itself.
  const messages = [`施展「${definition.name}」。`];
  const firstAttack = !combat.firstAttackUsed;
  const firstBlock = !combat.firstBlockUsed;
  if (isAttack(definition)) combat.firstAttackUsed = true;
  if (definition.effects.some(e=>e.type==='block')) combat.firstBlockUsed = true;
  combat.turnPlays = (combat.turnPlays || 0) + 1;
  definition.effects.forEach((effect) => {
    if (effect.type === 'damage') {
      const damage = { value: Math.max(1, Math.floor(actualStats(cultivator).attack * effect.ratio)), piercing: Boolean(effect.piercing) };
      addWeaponAttackEffects(combat, cultivator, damage, damage.piercing);
      if(combat.style==='sword'&&firstAttack)damage.value=Math.floor(damage.value*1.35);
      if(combat.style==='ward')damage.value=Math.floor(damage.value*.85);
      if(effect.blockRatio)damage.value+=Math.floor(combat.block*effect.blockRatio);
      if(combat.enemy.exposed>0){damage.value=Math.floor(damage.value*1.3);combat.enemy.exposed-=1;messages.push('命中破绽：伤害提高30%，消耗1层。');}
      const blocked = damage.piercing ? 0 : Math.min(combat.enemy.block, damage.value);
      if(!damage.piercing)combat.enemy.block = Math.max(0, combat.enemy.block - damage.value);
      const dealt = Math.max(0, damage.value - blocked);
      combat.enemy.hp -= dealt;
      messages.push(`${combat.enemy.name}受到 ${dealt} 点伤害。`);
    }
    if (effect.type === 'block') {
      const bonus = cultivator.learnedTechniques.includes('ironBody') ? 2 : 0;
      let gain=Math.floor(actualStats(cultivator).defense*effect.ratio)+(effect.flat||0)+bonus;
      if(combat.style==='sword')gain=Math.floor(gain*.75);
      if(combat.style==='ward'&&firstBlock)gain+=5;
      combat.block+=gain;
    }
    if (effect.type === 'heal') {
      const bonus = cultivator.learnedTechniques.includes('rejuvenation') ? 3 : 0;
      const gain=Math.floor((Math.floor(actualStats(cultivator).maxHp*effect.ratio)+bonus)*(combat.style==='flow'?.7:1));
      combat.hp=clamp(combat.hp+gain,0,combat.maxHp);
    }
    if(effect.type==='expose'){combat.enemy.exposed+=effect.amount;messages.push('施加破绽 '+effect.amount+' 层。');}
    if (effect.type === 'draw') draw(combat, effect.amount, random);
  });
  combat.discard.push(card);
  combat.log.unshift(...messages);
  if(combat.style==='flow'&&combat.turnPlays===3){combat.qi+=1;combat.log.unshift('周流：第三次施法返还1真气。');}
  awaken(combat);
  return { ok: true, won: combat.enemy.hp <= 0, messages };
}

export function endTurn(combat, cultivator, random = Math.random) {
  awaken(combat);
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
