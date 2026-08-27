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
const url = `http://127.0.0.1:${process.env.PORT || 4174}/`;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitForServer() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // The local server may still be binding.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error('local game server did not start');
}

async function clickFirst(page, selector) {
  const locator = page.locator(selector).first();
  assert(await locator.count() === 1, `missing control: ${selector}`);
  await locator.click();
}

async function goSect(page) {
  await clickFirst(page, '[data-action="go-sect"]');
  assert(await page.locator('.sect-scene').count() === 1, 'did not return to sect');
}

async function goExpedition(page) {
  await clickFirst(page, '[data-action="go-expedition"]');
}

async function finishCombat(page) {
  await page.evaluate(() => {
    window.fanGu.state.run.enemy.hp = 1;
    window.fanGu.state.run.enemy.block = 0;
  });
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (await page.locator('.event-page').count() || await page.locator('.expedition-page').count()) return;
    const playable = page.locator('.spell-card:not([disabled])');
    if (await playable.count()) await playable.first().click();
    else await clickFirst(page, '[data-action="end-turn"]');
  }
  throw new Error('combat event did not resolve within the action limit');
}

async function resolveCurrentEvent(page) {
  if (await page.locator('.event-choice').count()) {
    await clickFirst(page, '.event-choice');
    return 'choice';
  }
  assert(await page.locator('[data-action="enter-event-combat"]').count() === 1, 'event did not expose its combat entry');
  await page.locator('[data-action="enter-event-combat"]').click();
  assert(await page.locator('.enemy-unit').count() === 1, 'combat event did not open combat');
  return 'combat';
}

async function run() {
  await waitForServer();
  const browser = await chromium.launch({ headless: true, executablePath: edgeExecutable });
  const page = await browser.newPage({ viewport: { width: 1440, height: 920 } });
  const errors = [];
  await page.addInitScript(() => {
    let seed = 17;
    Math.random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });

  assert((await page.locator('h1').textContent()).includes('第 1 世'), 'pre-life entry did not render');
  assert(await page.locator('.entry-gate').count() === 2, 'pre-life page did not expose exactly two gates');
  assert(await page.locator('.building-node').count() === 0, 'sect buildings leaked into pre-life page');
  assert(!(await page.locator('body').textContent()).includes('宗门大殿'), 'sect content leaked before entering a life');

  await page.locator('[data-action="open-dao"]').click();
  assert(await page.locator('.dao-panel').count() === 1, 'dao page did not render its dao panel');
  assert(await page.locator('.journal-panel').count() === 0, 'journal content remained on dao page');
  assert(!(await page.locator('body').textContent()).includes('札记'), 'journal text remained on dao page');
  await page.locator('[data-action="open-life-choice"]').click();

  assert(await page.locator('.life-path').count() === 2, 'life choice did not render two starts');
  await page.locator('[data-action="start-life"][data-style="sword"]').click();
  assert((await page.locator('h1').textContent()).includes('宗门大殿'), 'life did not land in sect hall');
  assert(await page.locator('.building-node').count() === 5, 'sect did not render hall plus four building nodes');
  for (const name of ['宗门大殿', '藏经阁', '洞府', '炼丹阁', '炼器阁']) {
    assert((await page.locator('body').textContent()).includes(name), `missing sect structure: ${name}`);
  }

  await page.locator('[data-action="open-building"][data-id="library"]').click();
  assert((await page.locator('h1').textContent()).includes('展示与学习'), 'library did not open');
  assert(await page.locator('.technique-row').count() === 2, 'library technique view did not render style plus common');
  assert(await page.locator('.library-card').count() === 4, 'library card view did not render style plus common cards');
  await clickFirst(page, '[data-action="learn-technique"]');
  await clickFirst(page, '[data-action="learn-card"]');
  const afterLearning = await page.evaluate(() => ({
    techniques: window.fanGu.state.run.learnedTechniques.length,
    collection: window.fanGu.state.run.collection.length,
    reserve: window.fanGu.state.run.reserve.length
  }));
  assert(afterLearning.techniques === 2 && afterLearning.collection === 5 && afterLearning.reserve === 1, 'library learning wrote to the wrong run domains');

  await goSect(page);
  await page.locator('[data-action="open-building"][data-id="cave"]').click();
  assert((await page.locator('h1').textContent()).includes('修士状态与整理'), 'cave did not open');
  assert(await page.locator('.status-band').count() === 1 && await page.locator('.deck-manager').count() === 1, 'cave did not own status and deck organization');
  await clickFirst(page, '[data-action="move-card"][data-target="deck"]');
  assert(await page.evaluate(() => window.fanGu.state.run.deck.length === 11), 'cave did not move learned card into active deck');

  for (const id of ['alchemy', 'forge']) {
    await goSect(page);
    await page.locator(`[data-action="open-building"][data-id="${id}"]`).click();
    assert(await page.locator('.unfinished-page').count() === 1, `${id} page did not render`);
    assert(await page.locator('.facility-status').count() === 1, `${id} did not expose facility status`);
    assert(await page.evaluate((facilityId) => Boolean(window.fanGu.state.run.facilities[facilityId]), id), `${id} missing run state domain`);
  }

  await goSect(page);
  await goExpedition(page);
  assert((await page.locator('h1').textContent()).includes('青松谷历练'), 'expedition did not open from sect');
  assert(await page.locator('.event-step').count() === 3, 'expedition did not expose its event sequence');
  await page.locator('[data-action="start-expedition"]').click();
  const initialEventIndex = await page.evaluate(() => window.fanGu.state.run.expedition.eventIndex);
  assert(await page.locator('.event-page').count() === 1, 'expedition did not enter an event page');

  await goSect(page);
  assert(await page.evaluate((expected) => window.fanGu.state.run.expedition.eventIndex === expected, initialEventIndex), 'returning to sect changed expedition progress');
  await goExpedition(page);
  assert(await page.locator('.event-page').count() === 1, 'current event did not restore after returning');

  let combatReturnChecked = false;
  for (let eventCount = 0; eventCount < 6; eventCount += 1) {
    if (await page.locator('.expedition-page').count()) break;
    if (await page.locator('.enemy-unit').count()) {
      combatReturnChecked = true;
      await goSect(page);
      assert(await page.evaluate(() => window.fanGu.state.run.activity === 'combat'), 'returning from combat destroyed combat state');
      await goExpedition(page);
      assert(await page.locator('.enemy-unit').count() === 1, 'combat did not restore after returning from sect');
      await page.locator('[data-action="go-event"]').click();
      assert(await page.locator('[data-action="resume-combat"]').count() === 1, 'event page did not expose combat resume');
      await page.locator('[data-action="resume-combat"]').click();
      await finishCombat(page);
      break;
    }
    const resolved = await resolveCurrentEvent(page);
    if (resolved === 'combat') {
      combatReturnChecked = true;
      await goSect(page);
      assert(await page.evaluate(() => window.fanGu.state.run.activity === 'combat'), 'returning from combat destroyed combat state');
      await goExpedition(page);
      assert(await page.locator('.enemy-unit').count() === 1, 'combat did not restore after returning from sect');
      await page.locator('[data-action="go-event"]').click();
      assert(await page.locator('[data-action="resume-combat"]').count() === 1, 'event page did not expose combat resume');
      await page.locator('[data-action="resume-combat"]').click();
      await finishCombat(page);
      break;
    }
  }
  assert(combatReturnChecked, 'randomized expedition path never reached a combat event');
  for (let eventCount = 0; eventCount < 6 && !(await page.locator('.expedition-page').count()); eventCount += 1) {
    await resolveCurrentEvent(page);
  }
  assert(await page.locator('.expedition-page').count() === 1, 'full expedition did not complete');
  assert(await page.evaluate(() => window.fanGu.state.run.expedition.completed === true), 'expedition completion did not enter run state');

  await goSect(page);
  await page.locator('[data-action="end-life"]').click();
  assert(await page.locator('[data-action="claim-life"]').count() === 1, 'life result did not remain independent from sect');
  await page.locator('[data-action="claim-life"]').click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('fan-gu-wen-dao-v4')));
  assert(saved.daoPoints === 1, 'completed expedition did not grant one dao point');
  assert(saved.records.lifeEnds === 1 && saved.records.expeditions === 1, 'life result records did not persist');
  assert(!('deck' in saved) && !('facilities' in saved), 'temporary life state leaked into profile save');
  assert((await page.locator('h1').textContent()).includes('第 2 世'), 'life settlement did not return to pre-life entry');
  assert(errors.length === 0, `page errors: ${errors.join('; ')}`);

  await browser.close();
  console.log('smoke test ok (pre-life gates, sect buildings, library/cave boundaries, event expedition, return path, and life settlement)');
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
