import { SAVE_KEY, SAVE_VERSION } from './data.js';
import { normalizeCultivator } from './systems/cultivator.js';
import { validateSave } from './save-validation.js';

export const BACKUP_KEY = SAVE_KEY + '-backup';
export const RECOVERY_KEY = SAVE_KEY + '-recovery';

function decode(raw) {
  if (!raw) return null;
  const parsed = JSON.parse(raw);
  if (Number(parsed.saveVersion) !== SAVE_VERSION || !parsed.cultivator) throw new Error('Invalid save');
  const result = { ...emptySave(), ...parsed, cultivator: normalizeCultivator(parsed.cultivator) };
  validateSave(result);
  return result;
}

export function emptySave() {
  return { saveVersion: SAVE_VERSION, cultivator: null, expedition: null, combat: null };
}

export function loadSave(storage) {
  if (!storage) return emptySave();
  let primary;
  try {
    primary = storage.getItem(SAVE_KEY);
    const current = decode(primary);
    if (current) return current;
  } catch { /* Try the previous valid snapshot without modifying the broken source. */ }
  try {
    const previous = decode(storage.getItem(BACKUP_KEY));
    if (previous) return { ...previous, loadWarning: '主存档不可读，已恢复上一次自动备份。建议立即导出存档。' };
  } catch { /* Both snapshots unavailable. */ }
  return { ...emptySave(), loadWarning: primary ? '本地存档不可读，原始数据已保留；开始新修士前请先导出损坏存档。' : '' };
}

export function saveGame(storage, state) {
  if (!storage) return false;
  try {
    // Keep one previous valid snapshot. Preserve unreadable content separately.
    const previous = storage.getItem(SAVE_KEY);
    if (previous) {
      try { decode(previous); storage.setItem(BACKUP_KEY, previous); }
      catch { if (!storage.getItem(RECOVERY_KEY)) storage.setItem(RECOVERY_KEY, previous); }
    }
    storage.setItem(SAVE_KEY, JSON.stringify({ saveVersion: SAVE_VERSION, cultivator: state.cultivator, expedition: state.expedition, combat: state.combat, battleResult: state.battleResult || null }));
    return true;
  } catch { return false; }
}

export function clearSave(storage) {
  if (storage) for (const key of [SAVE_KEY, BACKUP_KEY, RECOVERY_KEY]) storage.removeItem(key);
}
