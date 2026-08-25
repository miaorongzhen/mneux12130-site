import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function loadPlaywright() {
  try { return require('playwright'); }
  catch (firstError) {
    const bundled = 'C:/Users/31617/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright';
    try { return require(bundled); }
    catch { throw firstError; }
  }
}

const { chromium } = loadPlaywright();
const edgeExecutable = process.env.EDGE_EXECUTABLE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const url = 'http://127.0.0.1:4174/';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitForServer() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // The background server has not bound yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error('local game server did not start');
}

async function selectAffordableCard(page) {
  const card = page.locator('.spell-card:not([disabled])').first();
  await card.click();
}

async function clearCombat(page, maxActions = 80) {
  for (let actionCount = 0; actionCount < maxActions; actionCount += 1) {
    const reward = page.locator('[data-action="pick-reward"]');
    const route = page.locator('[data-action="pick-route"]');
    const complete = page.locator('[data-action="claim-run"]');
    const defeat = page.locator('[data-action="dismiss-defeat"]');
    if (await reward.count()) return 'reward';
    if (await route.count()) return 'route';
    if (await complete.count()) return 'complete';
    if (await defeat.count()) return 'defeat';
    const playable = page.locator('.spell-card:not([disabled])');
    if (await playable.count()) {
      await selectAffordableCard(page);
      continue;
    }
    await page.locator('[data-action="end-turn"]').click();
  }
  throw new Error('combat did not resolve within the action limit');
}

async function clearRun(page, routeType = 'rest') {
  await page.locator('[data-action="start-run"]').click();
  assert(await page.locator('.enemy-unit').count() === 1, 'first combat did not render an enemy');
  assert((await page.locator('.journey-node.active').first().textContent()).includes('战'), 'first node was not the encounter');
  assert(await clearCombat(page) === 'reward', 'first combat did not open a spell reward');
  await page.locator('[data-action="pick-reward"]').first().click();
  assert(await page.locator('[data-action="pick-route"]').count() === 3, 'route choice did not render after the spell reward');
  await page.locator(`[data-action="pick-route"][data-type="${routeType}"]`).click();
  if (routeType === 'rest') {
    const transitionState = await page.evaluate(() => {
      const { hand, block, counter } = window.fanGu.state.run;
      return { hand: hand.length, block, counter };
    });
    assert(transitionState.hand === 5, 'next combat did not deal a fresh five-card hand');
    assert(transitionState.block === 0 && transitionState.counter === 0, 'combat-only defense carried into the next encounter');
  }
  if (routeType === 'event') {
    assert(await page.locator('[data-action="pick-event"]').count() === 3, 'event choices did not render');
    await page.locator('[data-action="pick-event"][data-id="meditate"]').click();
  }
  if (routeType === 'elite') {
    assert(await clearCombat(page) === 'reward', 'elite combat did not reward a spell');
    await page.locator('[data-action="pick-reward"]').first().click();
  }
  assert(await clearCombat(page) === 'complete', 'boss combat did not reach completion');
  await page.locator('[data-action="claim-run"]').click();
}

async function run() {
  await waitForServer();
  const browser = await chromium.launch({ headless: true, executablePath: edgeExecutable });
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });

  assert((await page.locator('h1').textContent()).includes('雾未散尽'), 'hub did not render the new courtyard hero');
  assert(await page.locator('.facility').count() === 3, 'three facility decisions did not render');
  assert(await page.locator('.deck-row').count() === 8, 'initial deck preview did not render');
  assert(await page.locator('img[src="assets/scenes/courtyard.svg"]').count() === 1, 'courtyard scene asset did not render');

  await page.locator('[data-action="upgrade-facility"][data-id="herbGarden"]').click();
  assert((await page.locator('.herbGarden .eyebrow').textContent()).includes('第 1 阶'), 'facility upgrade did not update its persistent level');

  await clearRun(page, 'rest');
  assert((await page.locator('.notice').textContent()).includes('历练所得'), 'completed run did not return loot to the hub');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('fan-gu-wen-dao-v1')));
  assert(saved.records.clears === 1, 'completed run did not persist its clear count');
  assert(saved.deck.length > 10, 'completed run did not persist a discovered spell');

  await clearRun(page, 'event');
  assert((await page.locator('.notice').textContent()).includes('历练所得'), 'event route did not return loot to the hub');

  await clearRun(page, 'elite');
  assert((await page.locator('.notice').textContent()).includes('历练所得'), 'elite route did not return loot to the hub');

  await page.locator('[data-action="start-run"]').click();
  await page.evaluate(() => {
    const run = window.fanGu.state.run;
    run.hp = 1;
    run.qi = 0;
    run.hand = [];
    run.enemy.currentIntent = 0;
  });
  await page.locator('[data-action="end-turn"]').click();
  assert(await page.locator('[data-action="dismiss-defeat"]').count() === 1, 'loss did not enter the recovery outcome');
  await page.locator('[data-action="dismiss-defeat"]').click();
  assert((await page.locator('h1').textContent()).includes('雾未散尽'), 'loss recovery did not return to the hub');
  assert(errors.length === 0, `page errors: ${errors.join('; ')}`);

  await browser.close();
  console.log('smoke test ok');
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
