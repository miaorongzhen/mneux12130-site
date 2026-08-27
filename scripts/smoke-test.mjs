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
    } catch { /* local server may still be binding */ }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error('local game server did not start');
}

async function click(page, selector) {
  const locator = page.locator(selector).first();
  assert(await locator.count() === 1, `missing control: ${selector}`);
  await locator.click();
}

async function goSect(page) { await click(page, '[data-action="go-sect"]'); assert(await page.locator('.sect-scene').count() === 1, 'did not return to sect'); }
async function goLibrary(page) { await click(page, '[data-action="open-building"][data-id="library"]'); }
async function goCave(page) { await goSect(page); await click(page, '[data-action="open-building"][data-id="cave"]'); }

async function finishCombat(page) {
  await page.evaluate(() => { window.fanGu.state.combat.enemy.hp = 1; window.fanGu.state.combat.enemy.block = 0; });
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (await page.locator('.event-page').count() || await page.locator('.expedition-page').count() || await page.locator('.cave-layout').count()) return;
    const playable = page.locator('.spell-card:not([disabled])');
    if (await playable.count()) await playable.first().click();
    else await click(page, '[data-action="end-turn"]');
  }
  throw new Error('combat did not resolve within the action limit');
}

async function resolveEvent(page) {
  if (await page.locator('.event-choice').count()) { await click(page, '.event-choice'); return 'choice'; }
  await click(page, '[data-action="enter-event-combat"]');
  assert(await page.locator('.enemy-unit').count() === 1, 'combat event did not open');
  return 'combat';
}

async function reachCombat(page) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    if (await page.locator('.enemy-unit').count()) return;
    await resolveEvent(page);
  }
  throw new Error('route did not reach a combat event');
}

async function forceCombatLoss(page) {
  await page.evaluate(() => {
    window.fanGu.state.combat.hp = 1;
    window.fanGu.state.combat.block = 0;
    window.fanGu.state.combat.enemy.intents = [{ type: 'attack', value: 99, text: '审计攻击' }];
    window.fanGu.state.combat.enemy.currentIntent = 0;
  });
  await click(page, '[data-action="end-turn"]');
}

async function run() {
  await waitForServer();
  const browser = await chromium.launch({ headless: true, executablePath: edgeExecutable });
  const page = await browser.newPage({ viewport: { width: 1440, height: 920 } });
  const errors = [];
  await page.addInitScript(() => {
    let seed = 17;
    Math.random = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });

  assert((await page.locator('h1').textContent()).includes('凡骨问道'), 'welcome screen did not render');
  assert(await page.locator('[data-action="begin-cultivation"]').count() === 1, 'welcome screen missing entry');
  await click(page, '[data-action="begin-cultivation"]');
  assert((await page.locator('h1').textContent()).includes('宗门大殿'), 'cultivation did not land in sect hall');
  assert(await page.locator('.building-node').count() === 5, 'sect did not render hall plus four building nodes');
  for (const name of ['宗门大殿', '藏经阁', '洞府', '炼丹阁', '炼器阁']) assert((await page.locator('body').textContent()).includes(name), `missing sect structure: ${name}`);

  await goLibrary(page);
  assert(await page.locator('.technique-row').count() === 4, 'library technique directory incomplete');
  assert(await page.locator('.library-card').count() === 8, 'library spell directory incomplete');
  await click(page, '[data-action="learn-technique"][data-technique-id="ironBody"]');
  await click(page, '[data-action="learn-spell"][data-spell-id="heavyStrike"]');
  assert(await page.evaluate(() => window.fanGu.state.cultivator.learnedTechniques.includes('ironBody')), 'technique did not persist');
  assert(await page.evaluate(() => window.fanGu.state.cultivator.learnedSpells.includes('heavyStrike')), 'spell did not persist');

  await goCave(page);
  assert(await page.locator('.realm-progress-band').count() === 1, 'cave did not expose realm progress');
  await click(page, '[data-action="move-card"][data-target="deck"]');
  assert(await page.evaluate(() => window.fanGu.state.cultivator.deck.length === 7), 'cave did not organize learned spell');

  await goSect(page);
  await click(page, '[data-action="open-building"][data-id="alchemy"]');
  assert(await page.locator('.alchemy-row').count() === 3, 'alchemy did not expose three pill categories');
  await click(page, '[data-action="craft-pill"][data-recipe-id="healthPill"]');
  const pillState = await page.evaluate(() => window.fanGu.state.cultivator.pillProgressByRealm['0'].health);
  assert(pillState.uses === 1 && pillState.gain > 0 && pillState.gain <= 40, 'alchemy result violated current realm cap');

  await goSect(page);
  await click(page, '[data-action="open-building"][data-id="forge"]');
  assert(await page.locator('.blueprint-row').count() === 5, 'forge did not expose blueprint rules');
  await click(page, '[data-action="acquire-blueprint"][data-recipe-id="edgeBlueprint"]');
  const blueprintState = await page.evaluate(() => window.fanGu.state.cultivator.blueprints[0]);
  assert(blueprintState.realmIndex === 0 && blueprintState.components.length === 1, 'blueprint was not locked at acquisition realm');
  await click(page, '[data-action="forge-weapon"]');
  await click(page, '[data-action="toggle-weapon"]');
  assert(await page.evaluate(() => window.fanGu.state.cultivator.equippedWeapons.length === 1), 'weapon was not equipped');

  await goSect(page);
  await click(page, '[data-action="go-expedition"]');
  await click(page, '[data-action="start-expedition"]');
  assert(await page.locator('.event-page').count() === 1, 'expedition did not enter an event');
  const routeBeforeReturn = await page.evaluate(() => ({ ids: window.fanGu.state.expedition.eventIds, index: window.fanGu.state.expedition.eventIndex }));
  await click(page, '[data-action="return-sect"]');
  assert(await page.locator('.sect-scene').count() === 1, 'return did not reach sect');
  assert(await page.evaluate(() => window.fanGu.state.expedition === null), 'return did not destroy active route');
  assert(await page.evaluate((before) => window.fanGu.state.cultivator.pillProgressByRealm['0'].health.gain === before.gain, { gain: pillState.gain }), 'return did not preserve cultivator growth');

  await click(page, '[data-action="go-expedition"]');
  await click(page, '[data-action="start-expedition"]');
  let sawCombat = false;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    if (await page.locator('.expedition-page').count()) break;
    if (await page.locator('.enemy-unit').count()) { sawCombat = true; await finishCombat(page); continue; }
    await resolveEvent(page);
    if (await page.locator('.enemy-unit').count()) { sawCombat = true; await finishCombat(page); }
  }
  assert(sawCombat, 'fixed test route did not reach a combat event');
  for (let attempt = 0; attempt < 12 && !(await page.locator('.expedition-page').count()); attempt += 1) await resolveEvent(page);
  assert(await page.locator('.expedition-page').count() === 1, 'complete expedition did not return to expedition page');
  assert(await page.evaluate(() => window.fanGu.state.expedition.completed === true), 'route completion was not saved');

  await goSect(page);
  await click(page, '[data-action="go-expedition"]');
  await click(page, '[data-action="start-expedition"]');
  await reachCombat(page);
  await forceCombatLoss(page);
  assert(await page.locator('.sect-scene').count() === 1, 'ordinary combat loss did not return to sect');
  const ordinaryLoss = await page.evaluate(() => ({
    route: window.fanGu.state.expedition,
    failures: window.fanGu.state.cultivator.permanentPenalty.failures,
    hp: window.fanGu.state.cultivator.hp,
    spirit: window.fanGu.state.cultivator.resources.spirit
  }));
  assert(ordinaryLoss.route === null && ordinaryLoss.failures === 0 && ordinaryLoss.hp === 100 + pillState.gain && ordinaryLoss.spirit > 16, 'ordinary combat loss applied the wrong persistence rules');

  await page.evaluate(() => { window.fanGu.state.cultivator.realmProgress = 100; window.fanGu.persist(); });
  await goCave(page);
  await click(page, '[data-action="breakthrough"]');
  assert(await page.locator('.combat-shell').count() === 1, 'breakthrough did not open independent combat');
  await forceCombatLoss(page);
  assert(await page.locator('.cave-layout').count() === 1, 'failed breakthrough did not return to cave');
  const failedBreakthrough = await page.evaluate(() => ({
    realmIndex: window.fanGu.state.cultivator.realmIndex,
    progress: window.fanGu.state.cultivator.realmProgress,
    failures: window.fanGu.state.cultivator.permanentPenalty.failures,
    stats: window.fanGu.state.cultivator ? window.fanGu.state.cultivator.permanentPenalty : null
  }));
  assert(failedBreakthrough.realmIndex === 0 && failedBreakthrough.progress === 100 && failedBreakthrough.failures === 1, 'breakthrough failure did not preserve realm progress and apply one penalty');
  assert(failedBreakthrough.stats.hpMultiplier === 0.8 && failedBreakthrough.stats.attackMultiplier === 0.9, 'breakthrough failure penalty was incorrect');

  await click(page, '[data-action="breakthrough"]');
  assert(await page.locator('.combat-shell').count() === 1, 'failed breakthrough could not be retried');
  await finishCombat(page);
  assert(await page.evaluate(() => window.fanGu.state.cultivator.realmIndex === 1), 'successful breakthrough did not advance realm');

  await page.reload({ waitUntil: 'networkidle' });
  assert(await page.locator('.sect-scene').count() === 1, 'local save did not restore sect');
  assert(await page.evaluate(() => window.fanGu.state.cultivator.realmIndex === 1), 'realm did not survive reload');
  assert(await page.evaluate(() => window.fanGu.state.cultivator.permanentPenalty.failures === 1), 'breakthrough penalty did not survive reload');
  assert(errors.length === 0, `page errors: ${errors.join('; ')}`);
  await browser.close();
  console.log('smoke test ok (cultivator, sect domains, library, cave, alchemy, forge, expedition, combat, breakthrough, and local save)');
}

run().catch((error) => { console.error(error); process.exit(1); });
