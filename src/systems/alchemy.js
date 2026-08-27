import { ALCHEMY_RECIPE_RULES, PILL_CATEGORIES } from '../data.js';
import { realmBaseStats } from './realm.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function recordFor(cultivator, realmIndex = cultivator.realmIndex) {
  const key = String(realmIndex);
  if (!cultivator.pillProgressByRealm[key]) cultivator.pillProgressByRealm[key] = {};
  Object.keys(PILL_CATEGORIES).forEach((categoryId) => {
    cultivator.pillProgressByRealm[key][categoryId] ||= { uses: 0, gain: 0 };
  });
  return cultivator.pillProgressByRealm[key];
}

export function pillLimit(cultivator, categoryId, realmIndex = cultivator.realmIndex) {
  const category = PILL_CATEGORIES[categoryId];
  const base = realmBaseStats(realmIndex);
  return category ? Math.floor(base[category.stat] * category.ratio) : 0;
}

export function pillMaxUses(cultivator, categoryId, realmIndex = cultivator.realmIndex) {
  const category = PILL_CATEGORIES[categoryId];
  const base = realmBaseStats(realmIndex);
  if (!category) return 0;
  const limit = pillLimit(cultivator, categoryId, realmIndex);
  const reference = Math.max(1, Math.floor(base[category.stat] * 0.10));
  return clamp(Math.round(limit / reference), 2, 5);
}

export function pillStatus(cultivator, categoryId) {
  const record = recordFor(cultivator)[categoryId];
  return { ...record, limit: pillLimit(cultivator, categoryId), maxUses: pillMaxUses(cultivator, categoryId), remaining: Math.max(0, pillLimit(cultivator, categoryId) - record.gain) };
}

function canAfford(cultivator, cost) {
  return Object.entries(cost).every(([key, amount]) => (cultivator.resources[key] || 0) >= amount);
}

function spend(cultivator, cost) {
  Object.entries(cost).forEach(([key, amount]) => { cultivator.resources[key] -= amount; });
}

function randomInt(random, min, max) {
  if (max <= min) return min;
  return min + Math.floor(random() * (max - min + 1));
}

export function craftPill(cultivator, recipeId, random = Math.random) {
  const recipe = ALCHEMY_RECIPE_RULES.find((entry) => entry.id === recipeId && cultivator.discoveredRecipes.includes(entry.id));
  if (!recipe) return { ok: false, reason: 'recipe' };
  const category = PILL_CATEGORIES[recipe.category];
  const status = pillStatus(cultivator, recipe.category);
  if (cultivator.realmIndex < recipe.minRealm) return { ok: false, reason: 'realm' };
  if (status.uses >= status.maxUses || status.remaining <= 0) return { ok: false, reason: 'limit' };
  if (!canAfford(cultivator, recipe.materialCost)) return { ok: false, reason: 'materials' };
  spend(cultivator, recipe.materialCost);
  const record = recordFor(cultivator)[recipe.category];
  const usesLeft = status.maxUses - record.uses;
  const remaining = status.remaining;
  let gain;
  if (usesLeft === 1) gain = remaining;
  else {
    const average = Math.max(1, Math.floor(remaining / usesLeft));
    const low = Math.max(1, Math.floor(average * 0.75));
    const high = Math.min(Math.ceil(average * 1.25), remaining - usesLeft + 1);
    gain = randomInt(random, low, Math.max(low, high));
  }
  record.uses += 1;
  record.gain += gain;
  cultivator.permanentGrowth[category.stat] += gain;
  return { ok: true, category: category.id, name: category.name, gain, uses: record.uses, maxUses: status.maxUses };
}

export function initializePillRecords(cultivator) {
  recordFor(cultivator);
  return cultivator;
}
