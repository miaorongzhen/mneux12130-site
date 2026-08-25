import { Game } from './game.js';
import { render } from './render.js';

const game = new Game({ storage: window.localStorage });
const app = document.querySelector('#app');

function update() {
  app.innerHTML = render(game.state);
}

app.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control || control.disabled) return;
  event.preventDefault();
  const { action, instanceId, id, cardId, type } = control.dataset;
  game.dispatch(action, { instanceId, id, cardId, type });
  update();
});

game.load();
update();

window.fanGu = game;
