import { SAVE_KEY, SAVE_VERSION } from './data.js';
import { normalizeCultivator } from './systems/cultivator.js';

export function emptySave() {
  return { saveVersion: SAVE_VERSION, cultivator: null, expedition: null, combat: null };
}

export function loadSave(storage) {
  if (!storage) return emptySave();
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return emptySave();
    const parsed = JSON.parse(raw);
    if (Number(parsed.saveVersion) !== SAVE_VERSION) return emptySave();
    return { ...emptySave(), ...parsed, cultivator: parsed.cultivator ? normalizeCultivator(parsed.cultivator) : null };
  } catch {
    return emptySave();
  }
}

export function saveGame(storage, state) {
  if (!storage) return;
  storage.setItem(SAVE_KEY, JSON.stringify({ saveVersion: SAVE_VERSION, cultivator: state.cultivator, expedition: state.expedition, combat: state.combat }));
}

export function clearSave(storage) {
  if (storage) storage.removeItem(SAVE_KEY);
}
