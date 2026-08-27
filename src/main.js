import { Game } from './game.js';
import { render } from './render.js';

const app = document.querySelector('#app');

function availableStorage() {
  try {
    const storage = window.localStorage;
    const probe = '__fan_gu_storage_probe__';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

const game = new Game({ storage: availableStorage() });

function update() {
  app.innerHTML = render(game.state);
}

app.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control || control.disabled) return;
  event.preventDefault();
  const { action, instanceId, id, cardId, type, style, techniqueId, spellId, choiceId, recipeId, blueprintId, weaponId, target } = control.dataset;
  game.dispatch(action, { instanceId, id, cardId, type, style, techniqueId, spellId, choiceId, recipeId, blueprintId, weaponId, target });
  update();
});

game.load();
update();

window.fanGu = game;
