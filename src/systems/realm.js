import { REALM_NAMES } from '../data.js';

export const BASE_STATS = Object.freeze({ maxHp: 100, attack: 20, defense: 10 });
const MAX_SAFE = Number.MAX_SAFE_INTEGER;
const MAX_SAFE_REALM_FOR_CURVE = Math.floor(Math.sqrt(MAX_SAFE / 0.002));

export function realmMultiplier(realmIndex) {
  const value = Number(realmIndex);
  const r = Math.min(MAX_SAFE_REALM_FOR_CURVE, Math.max(0, Math.floor(Number.isFinite(value) ? value : 0)));
  return Math.min(MAX_SAFE, 1 + (0.10 * r) + (0.002 * r * r));
}

export function realmName(realmIndex) {
  const index = Math.max(0, Math.floor(Number(realmIndex) || 0));
  return REALM_NAMES[index] || `第${index + 1}境`;
}

export function realmBaseStats(realmIndex) {
  const multiplier = realmMultiplier(realmIndex);
  return {
    maxHp: safeProduct(BASE_STATS.maxHp, multiplier),
    attack: safeProduct(BASE_STATS.attack, multiplier),
    defense: safeProduct(BASE_STATS.defense, multiplier)
  };
}

export function realmRequirement(realmIndex) {
  return safeProduct(100, realmMultiplier(realmIndex));
}

function safeProduct(base, multiplier) {
  const result = base * multiplier;
  return Number.isFinite(result) ? Math.min(MAX_SAFE, Math.floor(result)) : MAX_SAFE;
}

export function addRealmProgress(cultivator, amount) {
  const gain = Math.max(0, Math.floor(Number(amount) || 0));
  const requirement = realmRequirement(cultivator.realmIndex);
  cultivator.realmProgress = Math.min(requirement, cultivator.realmProgress + gain);
  return gain;
}

export function canBreakthrough(cultivator) {
  return cultivator.realmProgress >= realmRequirement(cultivator.realmIndex);
}

export function advanceRealm(cultivator) {
  if (!canBreakthrough(cultivator)) return false;
  cultivator.realmIndex += 1;
  cultivator.realmProgress = 0;
  return true;
}

export function applyBreakthroughFailure(cultivator) {
  cultivator.permanentPenalty.failures += 1;
  cultivator.permanentPenalty.hpMultiplier *= 0.80;
  cultivator.permanentPenalty.attackMultiplier *= 0.90;
}
