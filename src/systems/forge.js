import { FORGE_RECIPE_RULES, WEAPON_CATEGORIES, WEAPON_EFFECT_COMPONENTS } from '../data.js';
import { realmBaseStats } from './realm.js';

function randomInt(random, min, max) {
  if (max <= min) return min;
  return min + Math.floor(random() * (max - min + 1));
}

function randomValue(random, range) {
  if (Number.isInteger(range[0]) && Number.isInteger(range[1])) return randomInt(random, range[0], range[1]);
  return Number((range[0] + (range[1] - range[0]) * random()).toFixed(3));
}

function canAfford(cultivator, cost) {
  return Object.entries(cost).every(([key, amount]) => (cultivator.resources[key] || 0) >= amount);
}

function spend(cultivator, cost) {
  Object.entries(cost).forEach(([key, amount]) => { cultivator.resources[key] -= amount; });
}

export function componentSlots(realmIndex) {
  return Math.min(3, 1 + Math.floor(Math.max(0, realmIndex) / 3));
}

function lockedComponents(cultivator, recipe, random) {
  const category = WEAPON_CATEGORIES[recipe.category];
  const base = realmBaseStats(cultivator.realmIndex);
  const pool = [...category.componentPool];
  const components = [];
  for (let index = 0; index < componentSlots(cultivator.realmIndex) && pool.length; index += 1) {
    const componentId = pool.splice(Math.floor(random() * pool.length), 1)[0];
    const definition = WEAPON_EFFECT_COMPONENTS[componentId];
    components.push({ componentId, value: randomValue(random, definition.range) });
  }
  return { category, base, components };
}

export function acquireBlueprint(cultivator, recipeId, random = Math.random, { free = false } = {}) {
  const recipe = FORGE_RECIPE_RULES.find((entry) => entry.id === recipeId);
  if (!recipe || cultivator.realmIndex < recipe.minRealm) return { ok: false, reason: 'blueprint' };
  if (cultivator.blueprints.some((blueprint) => blueprint.recipeId === recipeId)) return { ok: false, reason: 'known' };
  if (!free) {
    if (!canAfford(cultivator, recipe.materialCost)) return { ok: false, reason: 'materials' };
    spend(cultivator, recipe.materialCost);
  }
  const locked = lockedComponents(cultivator, recipe, random);
  const blueprint = {
    id: `blueprint-${Date.now()}-${Math.floor(random() * 100000)}`,
    recipeId: recipe.id,
    name: recipe.name,
    categoryId: recipe.category,
    realmIndex: cultivator.realmIndex,
    baseStats: locked.base,
    components: locked.components,
    forged: false
  };
  cultivator.blueprints.push(blueprint);
  cultivator.discoveredBlueprints.push(recipe.id);
  return { ok: true, blueprint };
}

export function forgeWeapon(cultivator, blueprintId) {
  const blueprint = cultivator.blueprints.find((entry) => entry.id === blueprintId);
  const recipe = FORGE_RECIPE_RULES.find((entry) => entry.id === blueprint?.recipeId);
  if (!blueprint || !recipe || blueprint.forged) return { ok: false, reason: 'blueprint' };
  if (!canAfford(cultivator, recipe.materialCost)) return { ok: false, reason: 'materials' };
  spend(cultivator, recipe.materialCost);
  const category = WEAPON_CATEGORIES[blueprint.categoryId];
  const result = {
    id: `weapon-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    blueprintId: blueprint.id,
    name: `${category.name}·${recipe.name.replace('器谱', '')}`,
    categoryId: category.id,
    realmIndex: blueprint.realmIndex,
    baseStats: blueprint.baseStats,
    components: blueprint.components,
    equipped: false
  };
  blueprint.forged = true;
  cultivator.weaponResults.push(result);
  return { ok: true, weapon: result };
}

export function toggleWeapon(cultivator, weaponId) {
  const weapon = cultivator.weaponResults.find((entry) => entry.id === weaponId);
  if (!weapon) return { ok: false, reason: 'weapon' };
  const equippedIndex = cultivator.equippedWeapons.indexOf(weaponId);
  if (equippedIndex >= 0) {
    cultivator.equippedWeapons.splice(equippedIndex, 1);
    weapon.equipped = false;
    return { ok: true, equipped: false };
  }
  if (cultivator.equippedWeapons.length >= 3) return { ok: false, reason: 'slots' };
  if (cultivator.equippedWeapons.some((id) => cultivator.weaponResults.find((entry) => entry.id === id)?.categoryId === weapon.categoryId)) return { ok: false, reason: 'duplicate' };
  cultivator.equippedWeapons.push(weaponId);
  weapon.equipped = true;
  return { ok: true, equipped: true };
}

export function equippedWeapons(cultivator) {
  return cultivator.equippedWeapons.map((id) => cultivator.weaponResults.find((weapon) => weapon.id === id)).filter(Boolean);
}
