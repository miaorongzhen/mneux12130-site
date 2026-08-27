import { SPELL_DEFS, TECHNIQUE_DEFS, FORGE_RECIPE_RULES, ALCHEMY_RECIPE_RULES } from '../data.js';
import { realmBaseStats, realmName } from './realm.js';

const clone = (value) => JSON.parse(JSON.stringify(value));

function cardInstance(spellId, sequence) {
  return { id: `${spellId}-${sequence}`, spellId };
}

export function createCultivator() {
  const deckIds = ['basicStrike', 'basicStrike', 'bodyGuard', 'bodyGuard', 'qiCirculation', 'lightStep'];
  return {
    name: '问道弟子',
    realmIndex: 0,
    realmProgress: 0,
    permanentGrowth: { maxHp: 0, attack: 0, defense: 0 },
    permanentPenalty: { hpMultiplier: 1, attackMultiplier: 1, failures: 0 },
    hp: 100,
    resources: { spirit: 16, herb: 8, ore: 8, root: 8 },
    learnedTechniques: ['qiCultivation'],
    learnedSpells: [...new Set(deckIds)],
    deck: deckIds.map((spellId, index) => cardInstance(spellId, index + 1)),
    reserve: [],
    pillProgressByRealm: {},
    discoveredRecipes: ALCHEMY_RECIPE_RULES.map((recipe) => recipe.id),
    discoveredBlueprints: [],
    blueprints: [],
    weaponResults: [],
    equippedWeapons: [],
    records: { expeditions: 0, battles: 0, breakthroughs: 0 }
  };
}

export function normalizeCultivator(input) {
  const base = createCultivator();
  if (!input || typeof input !== 'object') return base;
  const result = { ...base, ...clone(input) };
  const realmValue = Number(input.realmIndex);
  result.realmIndex = Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Number.isFinite(realmValue) ? realmValue : 0)));
  result.realmProgress = Math.max(0, Math.floor(Number(input.realmProgress) || 0));
  result.permanentGrowth = { ...base.permanentGrowth, ...(input.permanentGrowth || {}) };
  result.permanentPenalty = { ...base.permanentPenalty, ...(input.permanentPenalty || {}) };
  ['maxHp', 'attack', 'defense'].forEach((key) => {
    result.permanentGrowth[key] = Math.max(0, Math.floor(Number(result.permanentGrowth[key]) || 0));
  });
  result.permanentPenalty.hpMultiplier = Math.max(0.01, Number(result.permanentPenalty.hpMultiplier) || 1);
  result.permanentPenalty.attackMultiplier = Math.max(0.01, Number(result.permanentPenalty.attackMultiplier) || 1);
  result.permanentPenalty.failures = Math.max(0, Math.floor(Number(result.permanentPenalty.failures) || 0));
  result.resources = { ...base.resources, ...(input.resources || {}) };
  Object.keys(result.resources).forEach((key) => { result.resources[key] = Math.max(0, Math.floor(Number(result.resources[key]) || 0)); });
  result.learnedTechniques = [...new Set((input.learnedTechniques || base.learnedTechniques).filter((id) => TECHNIQUE_DEFS[id]))];
  result.learnedSpells = [...new Set((input.learnedSpells || base.learnedSpells).filter((id) => SPELL_DEFS[id]))];
  result.deck = Array.isArray(input.deck) ? input.deck.filter((card) => card && SPELL_DEFS[card.spellId]).map((card, index) => ({ id: card.id || `${card.spellId}-${index + 1}`, spellId: card.spellId })) : clone(base.deck);
  result.reserve = Array.isArray(input.reserve) ? input.reserve.filter((card) => card && SPELL_DEFS[card.spellId]).map((card, index) => ({ id: card.id || `${card.spellId}-r${index + 1}`, spellId: card.spellId })) : [];
  if (result.deck.length < 4) result.deck = clone(base.deck);
  result.pillProgressByRealm = input.pillProgressByRealm && typeof input.pillProgressByRealm === 'object' ? input.pillProgressByRealm : {};
  result.discoveredRecipes = [...new Set((input.discoveredRecipes || base.discoveredRecipes).filter((id) => ALCHEMY_RECIPE_RULES.some((recipe) => recipe.id === id)))];
  result.discoveredBlueprints = [...new Set((input.discoveredBlueprints || base.discoveredBlueprints).filter((id) => FORGE_RECIPE_RULES.some((recipe) => recipe.id === id)))];
  result.blueprints = Array.isArray(input.blueprints) ? input.blueprints : [];
  result.weaponResults = Array.isArray(input.weaponResults) ? input.weaponResults : [];
  result.equippedWeapons = Array.isArray(input.equippedWeapons) ? result.weaponResults.filter((weapon) => input.equippedWeapons.includes(weapon.id)).map((weapon) => weapon.id) : [];
  result.records = { ...base.records, ...(input.records || {}) };
  Object.keys(result.records).forEach((key) => { result.records[key] = Math.max(0, Math.floor(Number(result.records[key]) || 0)); });
  const maxHp = actualStats(result).maxHp;
  result.hp = Math.max(1, Math.min(maxHp, Math.floor(Number(input.hp) || maxHp)));
  return result;
}

export function actualStats(cultivator) {
  const base = realmBaseStats(cultivator.realmIndex);
  return {
    maxHp: Math.max(1, Math.floor((base.maxHp + cultivator.permanentGrowth.maxHp) * cultivator.permanentPenalty.hpMultiplier)),
    attack: Math.max(1, Math.floor((base.attack + cultivator.permanentGrowth.attack) * cultivator.permanentPenalty.attackMultiplier)),
    defense: Math.max(0, base.defense + cultivator.permanentGrowth.defense)
  };
}

export function currentRealmSummary(cultivator) {
  const base = realmBaseStats(cultivator.realmIndex);
  const actual = actualStats(cultivator);
  return { name: realmName(cultivator.realmIndex), base, actual };
}

export function nextCardId(cultivator) {
  const all = [...cultivator.deck, ...cultivator.reserve];
  return `${all.length + 1}`;
}

export function newCard(cultivator, spellId) {
  return cardInstance(spellId, `${nextCardId(cultivator)}-${Date.now()}`);
}
