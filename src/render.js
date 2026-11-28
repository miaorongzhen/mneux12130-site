import { illustration } from './illustrations.js';
import {
  ALCHEMY_RECIPE_RULES, BUILDINGS, FORGE_RECIPE_RULES, PILL_CATEGORIES, SCHOOL_META,
  SPELL_DEFS, TECHNIQUE_DEFS, TRIAL_EVENTS, WEAPON_CATEGORIES, WEAPON_EFFECT_COMPONENTS
} from './data.js';
import { actualStats, currentRealmSummary } from './systems/cultivator.js';
import { canBreakthrough, realmName, realmRequirement } from './systems/realm.js';
import { pillStatus } from './systems/alchemy.js';
import { equippedWeapons } from './systems/forge.js';
import { expeditionDefinition, currentEvent } from './systems/expedition.js';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&#38;', '<': '&#60;', '>': '&#62;', "'": '&#39;', '"': '&#34;' }[char]));
const button = (action, label, attrs = '', className = 'text-button') => `<button class="${className}" data-action="${action}" ${attrs}>${label}</button>`;
const costText = (cost = {}, resources = {}) => Object.entries(cost).map(([key, value]) => `${key === 'spirit' ? '灵石' : key === 'herb' ? '灵草' : key === 'ore' ? '矿石' : '灵根'} ${resources[key] || 0}/${value}`).join(' · ');
const statLabel = { maxHp: '最大生命', attack: '攻击', defense: '防御' };

function notice(state) { return `<p class="notice ${state.notice ? 'visible' : ''}">${escapeHtml(state.notice || '')}</p>`; }

function topbar(state, active = 'sect') {
  const { cultivator } = state;
  if (!cultivator) return `<header class="topbar"><div class="brand"><span class="brand-seal">问</span><span><strong>凡骨问道</strong><small>单机修士养成</small></span></div></header>`;
  const stats = actualStats(cultivator);
  const entries = [['sect', '宗门'], ['cave', '洞府'], ['library', '藏经阁'], ['alchemy', '炼丹阁'], ['forge', '炼器阁'], ['expedition', '历练']];
  return `<header class="topbar"><div class="brand"><span class="brand-seal">问</span><span><strong>凡骨问道</strong><small>${realmName(cultivator.realmIndex)} · ${escapeHtml(cultivator.name)}</small></span></div><nav class="main-nav-group" aria-label="宗门功能">${entries.map(([id, label]) => button(id === 'sect' ? 'go-sect' : id === 'expedition' ? 'go-expedition' : 'open-building', label, id === 'sect' || id === 'expedition' ? '' : `data-id="${id}"`, `main-nav ${active === id ? 'active' : ''}`)).join('')}</nav><div class="top-resources"><span>灵石 <b>${cultivator.resources.spirit}</b></span><span>气血 <b>${cultivator.hp}/${stats.maxHp}</b></span></div></header>`;
}

function pageHeader(label, title, state) {
  const { cultivator } = state;
  const stats = actualStats(cultivator);
  return `<section class="subpage-header"><div><p class="eyebrow">${label}</p><h1>${title}</h1></div><div class="header-stats"><span>${realmName(cultivator.realmIndex)}</span><span>修为 ${cultivator.realmProgress}/${realmRequirement(cultivator.realmIndex)}</span><span>攻 ${stats.attack} · 防 ${stats.defense}</span></div></section>`;
}

function meter(label, value, max, tone = 'player') {
  const percent = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return `<div class="meter ${tone}"><div><span>${label}</span><b>${value}/${max}</b></div><i style="width:${percent}%"></i></div>`;
}

function buildingCard(building) { return `<button class="building-node ${building.className}" data-action="open-building" data-id="${building.id}"><span class="building-mark">${building.mark}</span><strong>${building.name}</strong><small>${building.desc}</small></button>`; }

function welcomeView(state) {
  return `<div class="game-shell welcome-shell">${topbar(state)}<section class="welcome-scene"><img src="assets/scenes/courtyard.svg" alt="云海中的宗门山门。"><div class="scene-shade"></div><div class="welcome-copy"><p class="eyebrow">桌面 Web · 本地存档</p><h1>凡骨问道</h1><p>从宗门弟子开始，培养一名修士，历练、修行、突破，继续走向更高境界。</p><button class="primary-command" data-action="begin-cultivation"><span>进入宗门</span><i>开始修行</i></button></div></section>${notice(state)}</div>`;
}

function resourceStrip(cultivator) { return `<div class="resource-strip"><span><b>${cultivator.resources.spirit}</b>灵石</span><span><b>${cultivator.resources.herb}</b>灵草</span><span><b>${cultivator.resources.ore}</b>矿石</span><span><b>${cultivator.resources.root}</b>灵根</span></div>`; }

function sectView(state) {
  const { cultivator } = state;
  const summary = currentRealmSummary(cultivator);
  const route = state.expedition;
  const expeditionAction = route?.active ? button('go-expedition', '继续当前历练', '', 'primary-command') : button('go-expedition', '进入历练', '', 'primary-command');
  return `<div class="game-shell sect-shell">${topbar(state, 'sect')}<section class="sect-scene"><img src="assets/scenes/courtyard.svg" alt="云海中的宗门山门与大殿。"><div class="scene-shade"></div><div class="sect-title"><p class="eyebrow">宗门大殿 · 修士归处</p><h1>宗门大殿</h1><p>所有养成内容都归属于修士，宗门只提供空间与功能入口。</p></div><div class="sect-center-seal">门</div>${BUILDINGS.filter((building) => building.id !== 'hall').map(buildingCard).join('')}<button class="building-node hall center-building" data-action="open-building" data-id="hall"><span class="building-mark">殿</span><strong>宗门大殿</strong><small>当前所在 · 总览</small></button></section>${notice(state)}<section class="sect-lower"><main><section class="cultivator-brief"><div class="brief-seal">${realmName(cultivator.realmIndex).slice(-1)}</div><div><p class="eyebrow">当前修士</p><h2>${escapeHtml(cultivator.name)}</h2><p>${realmName(cultivator.realmIndex)} · 境界进度 ${cultivator.realmProgress}/${realmRequirement(cultivator.realmIndex)}</p>${meter('气血', cultivator.hp, summary.actual.maxHp)}<div class="stat-inline"><span>攻击 <b>${summary.actual.attack}</b></span><span>防御 <b>${summary.actual.defense}</b></span><span>功法 <b>${cultivator.learnedTechniques.length}</b></span><span>神通 <b>${cultivator.learnedSpells.length}</b></span></div></div></section>${resourceStrip(cultivator)}<section class="expedition-entrance"><div><p class="eyebrow">宗门外行动</p><h2>青松谷历练</h2><p>${route?.active ? '当前路线仍在进行，事件完成后可以继续深入。' : '从固定内容库即时组合路线，获得修为、材料和修行内容。'}</p></div>${expeditionAction}</section></main><aside><section class="realm-panel"><div class="panel-heading"><div><p class="eyebrow">境界</p><h2>${realmName(cultivator.realmIndex)}</h2></div><span>${cultivator.realmIndex + 1} 境</span></div>${meter('本境界修为', cultivator.realmProgress, realmRequirement(cultivator.realmIndex), 'gold')}<p>${canBreakthrough(cultivator) ? '境界进度已满，可在洞府发起突破。' : '通过历练事件与战斗积累修为。'}</p>${canBreakthrough(cultivator) ? button('open-building', '前往洞府突破', 'data-id="cave"', 'small-command') : ''}</section><section class="run-record"><p class="eyebrow">修行记录</p><h2>持续培养同一名修士</h2><p>已完成历练 ${cultivator.records.expeditions} 次 · 已完成突破 ${cultivator.records.breakthroughs} 次</p></section></aside></section></div>`;
}

function techniqueRow(state, id) {
  const { cultivator } = state; const definition = TECHNIQUE_DEFS[id]; const known = cultivator.learnedTechniques.includes(id); const canLearn = cultivator.realmIndex >= definition.minRealm && Object.entries(definition.cost).every(([key, value]) => cultivator.resources[key] >= value);
  return `<article class="technique-row ${known ? 'known' : ''}"><span class="archive-mark">功</span><div><strong>${definition.name}</strong><small>${definition.type} · ${definition.source}</small><p>${definition.desc}</p></div>${known ? '<em>已掌握</em>' : button('learn-technique', canLearn ? '学习' : '条件不足', `data-technique-id="${id}"`, 'small-command')}</article>`;
}

function librarySpell(state, id) {
  if(['stillMountain','springRain','partingBlade','cloudReturn','rootWard','rainSword'].includes(id))return '';
  const { cultivator } = state; const definition = SPELL_DEFS[id]; const known = cultivator.learnedSpells.includes(id); const canLearn = cultivator.realmIndex >= definition.minRealm && cultivator.resources.spirit >= (definition.minRealm ? 12 : 3);
  return `<article class="library-card ${definition.school} ${known ? 'known' : ''}"><div class="library-card-top"><span>${SCHOOL_META[definition.school].label}</span><b>${definition.mark}</b></div><h3>${definition.name}</h3><p>${definition.desc}</p><small>${definition.source} · ${definition.cost} 灵力</small>${known ? '<em>已掌握</em>' : button('learn-spell', canLearn ? '学习神通' : '条件不足', `data-spell-id="${id}"`, 'small-command')}</article>`;
}

function libraryView(state) {
  return `<div class="game-shell interior-shell">${topbar(state, 'library')}${pageHeader('藏经阁 · 学习来源', '功法与神通', state)}${notice(state)}<section class="interior-grid"><main class="library-main"><section class="content-band"><div class="panel-heading"><div><p class="eyebrow">功法</p><h2>可学习的功法</h2></div><span>学习结果归属于修士</span></div><div class="technique-list">${Object.keys(TECHNIQUE_DEFS).map((id) => techniqueRow(state, id)).join('')}</div></section><section class="content-band"><div class="panel-heading"><div><p class="eyebrow">神通</p><h2>可学习的神通</h2></div><span>学习后到洞府整理牌组</span></div><div class="library-card-grid">${Object.keys(SPELL_DEFS).map((id) => librarySpell(state, id)).join('')}</div></section></main><aside><section class="side-note"><p class="eyebrow">职责</p><h2>藏经阁</h2><p>这里只展示与学习功法、神通。牌组配置归洞府，战斗结算归历练中的战斗。</p></section>${resourceStrip(state.cultivator)}</aside></section></div>`;
}

function cardRow(card, target) { const definition = SPELL_DEFS[card.spellId]; const school = SCHOOL_META[definition.school]; return `<article class="deck-manage-row"><span class="deck-mark ${school.className}">${definition.mark}</span><div><strong>${definition.name}</strong><small>${school.label} · ${definition.role}</small></div>${button('move-card', target === 'deck' ? '带入' : '撤下', `data-instance-id="${card.id}" data-target="${target}"`, 'small-command')}</article>`; }

function weaponDetails(weapon) { return weapon.components.map((entry) => { const def = WEAPON_EFFECT_COMPONENTS[entry.componentId]; return `<span>${def.name} ${typeof entry.value === 'number' && entry.value < 1 ? `${Math.round(entry.value * 100)}%` : entry.value}</span>`; }).join(''); }

function caveView(state) {
  const { cultivator } = state; const summary = currentRealmSummary(cultivator); const breakthrough = canBreakthrough(cultivator);
  return `<div class="game-shell interior-shell">${topbar(state, 'cave')}${pageHeader('洞府 · 修士状态与配置', '修士状态', state)}${notice(state)}<section class="cave-layout"><main><section class="status-band"><div class="status-portrait">${realmName(cultivator.realmIndex).slice(-1)}</div><div><p class="eyebrow">唯一养成对象</p><h2>${escapeHtml(cultivator.name)}</h2><p>${realmName(cultivator.realmIndex)} · 境界序号 ${cultivator.realmIndex}</p><div class="status-values"><span><b>${summary.actual.maxHp}</b>最大生命</span><span><b>${summary.actual.attack}</b>攻击</span><span><b>${summary.actual.defense}</b>防御</span><span><b>${cultivator.permanentPenalty.failures}</b>元气大伤</span></div></div></section><section class="content-band realm-progress-band"><div class="panel-heading"><div><p class="eyebrow">境界推进</p><h2>${realmName(cultivator.realmIndex)} · 修为</h2></div><span>${cultivator.realmProgress}/${realmRequirement(cultivator.realmIndex)}</span></div>${meter('当前进度', cultivator.realmProgress, realmRequirement(cultivator.realmIndex), 'gold')}<p class="muted-copy">修为来自历练中的事件与战斗，多余修为达到上限后直接清除。</p>${breakthrough ? button('breakthrough', '发起突破', '', 'primary-command') : '<span class="disabled-note">进度达到上限后可发起突破</span>'}</section><section class="content-band"><div class="panel-heading"><div><p class="eyebrow">当前功法</p><h2>${cultivator.learnedTechniques.map((id) => TECHNIQUE_DEFS[id]?.name).filter(Boolean).join(' · ')}</h2></div><span>来源：藏经阁</span></div><div class="active-techniques">${cultivator.learnedTechniques.map((id) => techniqueRow(state, id)).join('')}</div></section><section class="content-band"><div class="panel-heading"><div><p class="eyebrow">战斗器物</p><h2>${cultivator.equippedWeapons.length}/3 已配置</h2></div><span>来源：炼器阁</span></div><div class="weapon-chip-list">${equippedWeapons(cultivator).map((weapon) => `<span>${escapeHtml(weapon.name)}</span>`).join('') || '<p class="muted-copy">尚未配置器物。</p>'}</div></section></main><aside class="deck-manager"><div class="panel-heading"><div><p class="eyebrow">神通牌组</p><h2>${cultivator.deck.length} 张</h2></div><span>至少 4 张</span></div><div class="deck-column"><h3>已整理入牌组</h3>${cultivator.deck.map((card) => cardRow(card, 'reserve')).join('')}</div><div class="deck-column"><h3>已学习待整理</h3>${cultivator.reserve.map((card) => cardRow(card, 'deck')).join('') || '<p class="muted-copy">暂无待整理神通。</p>'}</div><p class="muted-copy">洞府负责配置，卡牌只在历练战斗中使用。</p></aside></section></div>`;
}

function pillRow(state, recipe) {
  const { cultivator } = state; const category = PILL_CATEGORIES[recipe.category]; const status = pillStatus(cultivator, recipe.category); const affordable = Object.entries(recipe.materialCost).every(([key, value]) => cultivator.resources[key] >= value); const disabled = status.uses >= status.maxUses || !affordable;
  return `<article class="alchemy-row ${category.color}"><span class="alchemy-mark">${category.label}</span><div><strong>${recipe.name}</strong><small>${statLabel[category.stat]} · 当前境界成长</small><p>${recipe.desc}</p><div class="alchemy-progress"><span>已提升 ${status.gain}/${status.limit}</span><span>已用 ${status.uses}/${status.maxUses}</span></div></div><div class="row-action"><small>${costText(recipe.materialCost, cultivator.resources)}</small><button class="small-command" data-action="craft-pill" data-recipe-id="${recipe.id}" ${disabled ? 'disabled' : ''}>${status.uses >= status.maxUses ? '本境界已满' : affordable ? '炼制并服用' : '材料不足'}</button></div></article>`;
}

function alchemyView(state) {
  return `<div class="game-shell interior-shell">${topbar(state, 'alchemy')}${pageHeader('炼丹阁 · 个人属性成长', '丹药炼制', state)}${notice(state)}<section class="craft-page"><section class="craft-intro"><div class="craft-seal">丹</div><div><p class="eyebrow">固定三类</p><h2>攻 · 防 · 血</h2><p>丹药直接提升修士个人属性。上限按当前境界基础数值计算，进入更高境界后重新获得新的成长空间。</p></div></section><div class="alchemy-list">${ALCHEMY_RECIPE_RULES.map((recipe) => pillRow(state, recipe)).join('')}</div><section class="rule-note"><p><b>计算基点：</b>当前境界基础数值，不以已提升后的实际数值递归放大。</p><p><b>使用次数：</b>由当前境界最大提升空间反推为少量整数，随机结果在炼制时确定。</p></section></section></div>`;
}

function blueprintRow(state, recipe) {
  const { cultivator } = state; const known = cultivator.blueprints.some((blueprint) => blueprint.recipeId === recipe.id); const acquired = cultivator.realmIndex >= recipe.minRealm; const affordable = Object.entries(recipe.materialCost).every(([key, value]) => cultivator.resources[key] >= value); const category = WEAPON_CATEGORIES[recipe.category];
  return `<article class="blueprint-row ${known ? 'known' : ''}"><span class="blueprint-mark ${category.color}">${category.mark}</span><div><strong>${recipe.name}</strong><small>${category.name} · ${acquired ? '当前境界可获得' : `需${recipe.minRealm + 1}境`}</small><p>${recipe.desc}</p></div>${known ? '<em>已获得</em>' : button('acquire-blueprint', acquired && affordable ? '获得器谱' : acquired ? '材料不足' : '境界不足', `data-recipe-id="${recipe.id}"`, 'small-command')}</article>`;
}

function weaponRow(weapon, cultivator) { const category = WEAPON_CATEGORIES[weapon.categoryId]; const equipped = cultivator.equippedWeapons.includes(weapon.id); return `<article class="weapon-row ${equipped ? 'equipped' : ''}"><span class="weapon-mark ${category.color}">${category.mark}</span><div><strong>${escapeHtml(weapon.name)}</strong><small>${category.name} · ${weapon.realmIndex + 1}境器物</small><p>${weaponDetails(weapon)}</p></div>${button('toggle-weapon', equipped ? '卸下' : '配置', `data-weapon-id="${weapon.id}"`, 'small-command')}</article>`; }

function forgeView(state) {
  const { cultivator } = state;
  return `<div class="game-shell interior-shell">${topbar(state, 'forge')}${pageHeader('炼器阁 · 战斗辅助', '器谱与器物', state)}${notice(state)}<section class="forge-layout"><main><section class="content-band"><div class="panel-heading"><div><p class="eyebrow">器谱</p><h2>获得时确定随机结果</h2></div><span>器谱等级与获得时境界一致</span></div><div class="blueprint-list">${FORGE_RECIPE_RULES.map((recipe) => blueprintRow(state, recipe)).join('')}</div></section><section class="content-band"><div class="panel-heading"><div><p class="eyebrow">已获得器谱</p><h2>生成器物</h2></div><span>每份器谱只生成一次</span></div><div class="owned-blueprints">${cultivator.blueprints.map((blueprint) => { const category = WEAPON_CATEGORIES[blueprint.categoryId]; return `<article class="owned-blueprint"><div><strong>${escapeHtml(blueprint.name)}</strong><small>${category.name} · ${blueprint.realmIndex + 1}境 · ${blueprint.forged ? '已炼制' : '可炼制'}</small><p>${weaponDetails(blueprint)}</p></div>${blueprint.forged ? '<em>已生成器物</em>' : button('forge-weapon', '炼制器物', `data-blueprint-id="${blueprint.id}"`, 'small-command')}</article>`; }).join('') || '<p class="muted-copy">尚未获得器谱。</p>'}</div></section></main><aside><section class="side-note"><p class="eyebrow">配置限制</p><h2>${cultivator.equippedWeapons.length}/3 器物</h2><p>同类器物不可同时配置。器物只辅助战斗，不直接成为修士个人属性。</p></section><div class="weapon-list">${cultivator.weaponResults.map((weapon) => weaponRow(weapon, cultivator)).join('') || '<p class="muted-copy">尚未炼成器物。</p>'}</div></aside></section></div>`;
}

function routeSteps(state) { const route = state.expedition; return (route?.eventIds || []).map((id, index) => { const event = TRIAL_EVENTS[id]; return `<span class="event-step ${index < route.eventIndex ? 'done' : ''} ${index === route.eventIndex && !route.completed ? 'current' : ''}"><b>${event.mark}</b><small>${event.title}</small></span>`; }).join(''); }

function expeditionView(state) {
  const route = state.expedition; const definition = expeditionDefinition(route); const status = route?.completed ? '路线完成' : route?.active ? `当前事件 ${route.eventIndex + 1}/${route.eventIds.length}` : '准备出发';
  return `<div class="game-shell expedition-shell">${topbar(state, 'expedition')}${pageHeader('历练 · 长期即时随机过程', definition.title, state)}${notice(state)}<section class="expedition-page"><div class="expedition-map-strip">${routeSteps(state) || '<span class="route-empty">进入后即时建立临时路线</span>'}</div><section class="expedition-detail"><div class="expedition-symbol">行</div><div><p class="eyebrow">${status}</p><h2>${route?.completed ? '完整历练已完成' : '当前历练路线'}</h2><p>${definition.desc}</p></div>${route?.completed ? button('start-expedition', '再次历练', `data-id="${definition.id}"`, 'primary-command') : route?.active ? button('continue-expedition', '继续历练', '', 'primary-command') : button('start-expedition', '开始历练', `data-id="${definition.id}"`, 'primary-command')}</section><button class="quiet-command" data-action="return-sect">随时返回宗门</button></section></div>`;
}

function eventView(state) {
  const event = currentEvent(state.expedition); const action = state.combat ? button('resume-combat', '返回战斗', '', 'primary-command') : event.kind === 'choice' ? `<div class="event-choices">${event.choices.map((choice) => `<button class="event-choice" data-action="resolve-event" data-choice-id="${choice.id}"><strong>${choice.label}</strong><small>${choice.text}</small></button>`).join('')}</div>` : button('enter-event-combat', '进入战斗', '', 'primary-command');
  return `<div class="game-shell expedition-shell">${topbar(state, 'expedition')}${pageHeader('历练事件', event.title, state)}${notice(state)}<section class="event-page"><div class="event-emblem">${event.mark}</div><p class="eyebrow">事件 ${state.expedition.eventIndex + 1}/${state.expedition.eventIds.length}</p><h2>${event.title}</h2><p class="event-text">${event.text}</p>${action}<button class="quiet-command" data-action="return-sect">返回宗门，结束当前路线</button></section></div>`;
}

function enemyMarkup(enemy) { const intent = enemy.intents[enemy.currentIntent % enemy.intents.length]; return `<section class="enemy-unit"><div class="enemy-intent"><small>下一式</small><strong>${intent.text} ${intent.value}</strong></div><div class="enemy-portrait">${illustration(enemy.id)}</div><p>${enemy.title}</p><h2>${enemy.name}</h2>${meter('气血', Math.max(0, enemy.hp), enemy.maxHp, 'enemy')}<div class="unit-status">${enemy.block ? `<span>护体 ${enemy.block}</span>` : ''}${enemy.exposed ? `<span class="danger">破绽 ${enemy.exposed}</span>` : ''}</div></section>`; }
function playerMarkup(state) { const { cultivator, combat } = state; return `<section class="player-unit"><div class="player-portrait">${illustration("cultivator")}</div><p>${realmName(cultivator.realmIndex)} · ${escapeHtml(cultivator.name)}</p><h2>问道修士</h2>${meter('气血', Math.max(0, combat.hp), combat.maxHp)}<div class="unit-status"><span>真气 ${combat.qi}</span>${combat.block ? `<span>护体 ${combat.block}</span>` : ''}</div></section>`; }
function combatCard(card, enabled) { const definition = SPELL_DEFS[card.spellId]; const school = SCHOOL_META[definition.school]; return `<button class="spell-card ${school.className}" data-action="play-card" data-instance-id="${card.id}" ${enabled ? '' : 'disabled'}><span class="spell-top"><span>${school.label}</span><b>${definition.cost}</b></span><span class="spell-illustration">${illustration(card.spellId)}</span><strong>${definition.name}</strong><small>${definition.role}</small><p>${definition.desc}</p></button>`; }

function combatView(state) {
  const { combat } = state; const event = state.expedition ? currentEvent(state.expedition) : null; const log = combat.log.slice(0, 6).map((entry) => `<li>${escapeHtml(entry)}</li>`).join('');
  return `<div class="game-shell combat-shell">${topbar(state, 'expedition')}<section class="combat-context-bar"><div><p class="eyebrow">${combat.kind === 'breakthrough' ? '独立突破战斗' : `历练事件 · ${event?.title || '战斗'}`}</p><h1>${combat.kind === 'breakthrough' ? '渡劫' : '神通交锋'}</h1></div>${button('return-sect', '返回宗门', '', 'quiet-command')}</section><section class="combat-stage"><div class="battle-world">${enemyMarkup(combat.enemy)}<div class="battle-thread"><span>境界 · ${realmName(state.cultivator.realmIndex)}</span><i></i><b>${combat.kind === 'breakthrough' ? '突破战斗' : '事件内战斗'}</b></div>${playerMarkup(state)}</div><section class="hand-zone"><div class="hand-heading"><div><p class="eyebrow">当前神通</p><h2>以真气出牌</h2></div><div class="combat-actions">${combat.kind === 'expedition' ? button('go-event', '查看事件', '', 'quiet-command') : ''}<button class="end-turn" data-action="end-turn">收势 <small>敌方回合</small></button></div></div><div class="hand-row">${combat.hand.map((card) => combatCard(card, combat.qi >= SPELL_DEFS[card.spellId].cost)).join('')}</div><div class="battle-log"><ul>${log}</ul></div></section></section></div>`;
}

export function render(state) {
  if (!state.cultivator) return welcomeView(state);
  if (state.view === 'sect') return sectView(state);
  if (state.view === 'library') return libraryView(state);
  if (state.view === 'cave') return caveView(state);
  if (state.view === 'alchemy') return alchemyView(state);
  if (state.view === 'forge') return forgeView(state);
  if (state.view === 'expedition') return expeditionView(state);
  if (state.view === 'event') return eventView(state);
  if (state.view === 'combat') return combatView(state);
  return sectView(state);
}
