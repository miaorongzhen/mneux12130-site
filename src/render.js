import {
  BUILDINGS, CARD_DEFS, CULTIVATION_STYLES, DAO_STAGES, ENEMIES, EXPEDITIONS,
  LIBRARY_CARDS, LIBRARY_TECHNIQUES, SCHOOL_META, TECHNIQUE_DEFS, TRIAL_EVENTS
} from './data.js';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
  '&': '&#38;', '<': '&#60;', '>': '&#62;', "'": '&#39;', '"': '&#34;'
}[char]));

const stageFor = (profile) => [...DAO_STAGES].reverse().find((stage) => profile.daoPoints >= stage.threshold) || DAO_STAGES[0];
const cardDef = (card) => {
  const base = CARD_DEFS[card.cardId];
  if (!base || !card.level) return base;
  return { ...base, ...base.upgrade, effects: base.upgrade.effects };
};
const eventFor = (run) => {
  const expedition = EXPEDITIONS.find((entry) => entry.id === run.expedition.id) || EXPEDITIONS[0];
  const eventOrder = run.expedition.eventOrder?.length ? run.expedition.eventOrder : expedition.eventIds;
  return TRIAL_EVENTS[eventOrder[run.expedition.eventIndex]];
};

function button(action, label, attrs = '', className = 'text-button') {
  return `<button class="${className}" data-action="${action}" ${attrs}>${label}</button>`;
}

function topbar(profile, run, view, state) {
  const stage = stageFor(profile);
  const title = run ? `第 ${run.lifeNumber} 世 · ${run.realm}` : `道基 · ${stage.name}`;
  const resources = run
    ? `<span>灵石 <b>${run.spirit}</b></span><span>${run.styleName} <b>${run.deck.length}</b> 页</span>`
    : `<span>道基点 <b>${profile.daoPoints}</b></span>`;
  const canSect = Boolean(run && run.activity !== 'lifeResult');
  const canExpedition = Boolean(run && run.activity !== 'lifeResult' && (run.expedition.started || run.expedition.completed));
  return `<header class="topbar"><div class="brand"><span class="brand-seal">问</span><span><strong>凡骨问道</strong><small>${title}</small></span></div><nav class="main-nav-group" aria-label="当前区域">${canSect ? button('go-sect', '宗门', '', `main-nav ${view === 'sect' || BUILDINGS.some((building) => building.id === view) ? 'active' : ''}`) : ''}${canExpedition ? button('go-expedition', '历练', '', `main-nav ${view === 'expedition' || view === 'event' || view === 'combat' ? 'active' : ''}`) : ''}</nav><div class="top-resources">${resources}</div></header>`;
}

function notice(state) {
  return `<p class="notice ${state.notice ? 'visible' : ''}">${escapeHtml(state.notice || '')}</p>`;
}

function daoPanel(profile, compact = false) {
  const stage = stageFor(profile);
  const next = DAO_STAGES.find((entry) => entry.threshold > profile.daoPoints);
  return `<section class="dao-panel ${compact ? 'compact-panel' : ''}"><div class="panel-heading"><div><p class="eyebrow">道基档案</p><h2>${stage.name}</h2></div><span>${profile.daoPoints}${next ? ` / ${next.threshold}` : ' · 圆满'}</span></div><div class="dao-summary"><span class="dao-seal">道</span><div><strong>${stage.desc}</strong><p>${stage.bonus}</p></div></div><ol class="dao-steps">${DAO_STAGES.map((entry) => `<li class="${profile.daoPoints >= entry.threshold ? 'reached' : ''}"><b>${entry.name}</b><small>${entry.threshold}</small></li>`).join('')}</ol></section>`;
}

function entryView(state) {
  const { profile } = state;
  return `<div class="game-shell entry-shell">${topbar(profile, null, 'entry', state)}<section class="entry-hero"><img src="assets/scenes/courtyard.svg" alt="云海中的山门。"><div class="scene-shade"></div><div class="entry-copy"><p class="eyebrow">入世前 · 道基档案</p><h1>第 ${profile.records.lives + 1} 世</h1><p>进入后才会出现宗门。本页只保留下一世的入口，以及跨世留下的道基。</p></div></section>${notice(state)}<section class="entry-gates"><button class="entry-gate enter-gate" data-action="open-life-choice"><span class="gate-mark">世</span><span><strong>进入第 ${profile.records.lives + 1} 世</strong><small>从宗门弟子开始这一世修行</small></span><i>进入</i></button><button class="entry-gate dao-gate" data-action="open-dao"><span class="gate-mark">道</span><span><strong>道基</strong><small>${stageFor(profile).name} · ${profile.daoPoints} 点跨世记录</small></span><i>查看</i></button></section><section class="entry-grid"><aside class="entry-side">${daoPanel(profile, true)}${button('reset-profile', '重置道基', '', 'quiet-command')}</aside></section></div>`;
}

function lifeChoiceView(state) {
  const { profile } = state;
  return `<div class="game-shell entry-shell">${topbar(profile, null, 'life-choice', state)}<section class="choice-heading"><p class="eyebrow">进入第 ${profile.records.lives + 1} 世</p><h1>选择修法</h1><p>选择只建立这一世的起点。进入后，宗门大殿会成为你的主空间。</p></section><div class="life-paths">${Object.values(CULTIVATION_STYLES).map((style) => `<button class="life-path ${style.className}" data-action="start-life" data-style="${style.id}"><span class="path-mark">${style.mark}</span><span><strong>以${style.name}进入第 ${profile.records.lives + 1} 世</strong><small>${style.title} · ${style.text}</small></span><i>进入宗门</i></button>`).join('')}</div>${button('go-entry', '返回入世前', '', 'quiet-command')}</div>`;
}

function buildingCard(building) {
  return `<button class="building-node ${building.className}" data-action="open-building" data-id="${building.id}"><span class="building-mark">${building.mark}</span><strong>${building.name}</strong><small>${building.desc}</small></button>`;
}

function runSnapshot(run) {
  const expedition = EXPEDITIONS.find((entry) => entry.id === run.expedition.id);
  return `<div class="snapshot-row"><span><b>${run.hp}/${run.maxHp}</b>气血</span><span><b>${run.spirit}</b>灵石</span><span><b>${run.deck.length}</b>牌组</span><span><b>${run.expedition.eventIndex}/${expedition.eventIds.length}</b>事件</span></div>`;
}

function sectView(state) {
  const { profile, run } = state;
  const expedition = EXPEDITIONS.find((entry) => entry.id === run.expedition.id);
  const expeditionButton = run.expedition.completed
    ? button('go-expedition', '查看已完成历练', '', 'primary-command')
    : button('go-expedition', run.expedition.started ? '返回当前历练' : '进入历练', '', 'primary-command');
  return `<div class="game-shell sect-shell">${topbar(profile, run, 'sect', state)}<section class="sect-scene"><img src="assets/scenes/courtyard.svg" alt="云海中的宗门山门与大殿。"><div class="scene-shade"></div><div class="sect-title"><p class="eyebrow">第 ${run.lifeNumber} 世 · 宗门</p><h1>宗门大殿</h1><p>从这里进入这一世的修行内容。各处职责分开，当前状态由洞府承接。</p></div><div class="sect-center-seal">门</div>${BUILDINGS.filter((building) => building.id !== 'hall').map(buildingCard).join('')}<button class="building-node hall center-building" data-action="open-building" data-id="hall"><span class="building-mark">殿</span><strong>宗门大殿</strong><small>当前所在 · 总览</small></button></section>${notice(state)}<section class="sect-lower"><main>${runSnapshot(run)}<section class="expedition-entrance"><div><p class="eyebrow">宗门外行动</p><h2>${expedition.title}</h2><p>${run.expedition.completed ? '完整历练已经完成，结果已记入修行记录。' : '历练由连续事件组成，事件进行期间随时可以返回宗门。'}</p></div>${expeditionButton}</section></main><aside>${daoPanel(profile, true)}<section class="run-record"><p class="eyebrow">修士状态</p><h2>${run.styleName} · ${run.realm}</h2><p>${run.technique}：${run.techniqueText}</p><button class="quiet-command" data-action="end-life">结束这一世</button></section></aside></section></div>`;
}

function subpageHeader(label, title, run) {
  return `<section class="subpage-header"><div><p class="eyebrow">第 ${run.lifeNumber} 世 · ${label}</p><h1>${title}</h1></div><p>${run.styleName} · ${run.realm}</p></section>`;
}

function techniqueRow(run, techniqueId) {
  const technique = TECHNIQUE_DEFS[techniqueId];
  const known = run.learnedTechniques.includes(techniqueId);
  return `<article class="technique-row ${known ? 'known' : ''}"><span class="archive-mark">${technique.school === 'sword' ? '剑' : technique.school === 'wood' ? '木' : '功'}</span><div><strong>${technique.name}</strong><small>${technique.type} · ${technique.source}</small><p>${technique.text}</p></div>${known ? '<em>已掌握</em>' : button('learn-technique', '学习', `data-technique-id="${techniqueId}"`, 'small-command')}</article>`;
}

function libraryCard(run, entry) {
  const def = CARD_DEFS[entry.cardId];
  const known = run.collection.includes(entry.cardId);
  return `<article class="library-card ${entry.school} ${known ? 'known' : ''}"><div class="library-card-top"><span>${SCHOOL_META[entry.school].label}</span><b>${def.mark}</b></div><h3>${def.name}</h3><p>${def.text}</p><small>${entry.source}</small>${known ? '<em>已掌握</em>' : button('learn-card', '学习神通', `data-card-id="${entry.cardId}"`, 'small-command')}</article>`;
}

function libraryView(state) {
  const { profile, run } = state;
  const techniques = LIBRARY_TECHNIQUES.filter((entry) => entry.school === 'common' || entry.school === run.style);
  return `<div class="game-shell interior-shell">${topbar(profile, run, 'library', state)}${subpageHeader('藏经阁', '展示与学习', run)}${notice(state)}<section class="interior-grid"><main class="library-main"><section class="content-band"><div class="panel-heading"><div><p class="eyebrow">功法</p><h2>可学习的功法</h2></div><span>学习后由洞府承接整理</span></div><div class="technique-list">${techniques.map((entry) => techniqueRow(run, entry.techniqueId)).join('')}</div></section><section class="content-band"><div class="panel-heading"><div><p class="eyebrow">神通</p><h2>可学习的神通</h2></div><span>神通只在历练战斗中使用</span></div><div class="library-card-grid">${run ? run.style && LIBRARY_CARDS.filter((entry) => entry.school === 'common' || entry.school === run.style).map((entry) => libraryCard(run, entry)).join('') : ''}</div></section></main><aside>${runSnapshot(run)}${button('go-sect', '回到宗门大殿', '', 'quiet-command')}</aside></section></div>`;
}

function deckRow(run, card, target) {
  const def = cardDef(card);
  const school = SCHOOL_META[def.school];
  const action = target === 'reserve' ? 'move-card' : 'move-card';
  const destination = target === 'reserve' ? 'reserve' : 'deck';
  return `<article class="deck-manage-row"><span class="deck-mark ${school.className}">${def.mark}</span><div><strong>${def.name}</strong><small>${school.label} · ${def.role}</small></div>${button(action, target === 'reserve' ? '撤下' : '带入', `data-instance-id="${card.id}" data-target="${destination}"`, 'small-command')}</article>`;
}

function caveView(state) {
  const { profile, run } = state;
  const deck = run.deck.map((card) => deckRow(run, card, 'reserve')).join('');
  const reserve = run.reserve.map((card) => deckRow(run, card, 'deck')).join('');
  return `<div class="game-shell interior-shell">${topbar(profile, run, 'cave', state)}${subpageHeader('洞府', '修士状态与整理', run)}${notice(state)}<section class="cave-layout"><main><section class="status-band"><div class="status-portrait">${CULTIVATION_STYLES[run.style].mark}</div><div><p class="eyebrow">当前修士</p><h2>${run.styleName} · ${run.realm}</h2><p>${run.styleText}</p><div class="status-values"><span><b>${run.hp}/${run.maxHp}</b>气血</span><span><b>${run.spirit}</b>灵石</span><span><b>${run.learnedTechniques.length}</b>已掌握功法</span></div></div></div><section class="content-band"><div class="panel-heading"><div><p class="eyebrow">当前功法</p><h2>${run.learnedTechniques.map((id) => TECHNIQUE_DEFS[id]?.name).filter(Boolean).join(' · ')}</h2></div><span>功法由藏经阁学习</span></div><div class="active-techniques">${run.learnedTechniques.map((id) => techniqueRow(run, id)).join('')}</div></section></main><aside class="deck-manager"><div class="panel-heading"><div><p class="eyebrow">当前神通</p><h2>${run.deck.length} 页牌组</h2></div><span>至少保留 4 页</span></div><div class="deck-column"><h3>已整理入牌组</h3>${deck || '<p class="muted-copy">牌组为空。</p>'}</div><div class="deck-column"><h3>已学习待整理</h3>${reserve || '<p class="muted-copy">藏经阁尚无待整理神通。</p>'}</div><p class="muted-copy">洞府只管理当前配置；神通的抽牌与效果结算属于历练战斗。</p><button class="quiet-command" data-action="go-sect">回到宗门大殿</button></aside></section></div>`;
}

function unfinishedView(state, building) {
  const { profile, run } = state;
  const facility = run.facilities?.[building.id];
  return `<div class="game-shell interior-shell">${topbar(profile, run, building.id, state)}${subpageHeader(building.name, building.name, run)}${notice(state)}<section class="unfinished-page"><div class="unfinished-mark">${building.mark}</div><p class="eyebrow">独立设施域 · 内容暂未完善</p><h2>${building.name}</h2><p>${facility?.desc || building.desc}这里保留独立页面、设施状态和代码责任边界，不把未确定的玩法伪装成完成内容。</p><div class="facility-status"><span>状态 <b>${facility?.status || 'placeholder'}</b></span><span>使用次数 <b>${facility?.uses || 0}</b></span><span>责任域 <b>${facility?.domain || building.id}</b></span></div><button class="quiet-command" data-action="go-sect">回到宗门大殿</button></section></div>`;
}

function expeditionView(state) {
  const { profile, run } = state;
  const expedition = EXPEDITIONS.find((entry) => entry.id === run.expedition.id);
  const eventOrder = run.expedition.eventOrder?.length ? run.expedition.eventOrder : expedition.eventIds;
  return `<div class="game-shell expedition-shell">${topbar(profile, run, 'expedition', state)}${subpageHeader('历练', expedition.title, run)}${notice(state)}<section class="expedition-page"><div class="expedition-map-strip">${eventOrder.map((id, index) => { const event = TRIAL_EVENTS[id]; const done = index < run.expedition.eventIndex || run.expedition.completed; const current = index === run.expedition.eventIndex && !run.expedition.completed; return `<span class="event-step ${done ? 'done' : ''} ${current ? 'current' : ''}"><b>${event.mark}</b><small>${event.title}</small></span>`; }).join('')}</div><section class="expedition-detail"><div class="expedition-symbol">行</div><div><p class="eyebrow">连续事件 · ${run.expedition.eventIndex}/${eventOrder.length}</p><h2>${run.expedition.completed ? '历练已完成' : '当前历练仍在进行'}</h2><p>${expedition.text}</p></div>${run.expedition.completed ? button('go-sect', '返回宗门', '', 'primary-command') : button('start-expedition', run.expedition.started ? '继续当前事件' : '开始历练', `data-id="${expedition.id}"`, 'primary-command')}</section><button class="quiet-command" data-action="go-sect">随时返回宗门</button></section></div>`;
}

function eventView(state) {
  const { profile, run } = state;
  const event = eventFor(run);
  const eventAction = run.activity === 'combat'
    ? button('resume-combat', '返回战斗事件', '', 'primary-command')
    : event.kind === 'choice'
    ? `<div class="event-choices">${event.choices.map((choice) => `<button class="event-choice" data-action="resolve-event" data-choice-id="${choice.id}"><strong>${choice.label}</strong><small>${choice.text}</small></button>`).join('')}</div>`
    : button('enter-event-combat', '进入战斗事件', '', 'primary-command');
  return `<div class="game-shell expedition-shell">${topbar(profile, run, 'event', state)}${subpageHeader('历练事件', event.title, run)}${notice(state)}<section class="event-page"><div class="event-emblem">${event.mark}</div><p class="eyebrow">第 ${run.expedition.eventIndex + 1} 个事件</p><h2>${event.title}</h2><p class="event-text">${event.text}</p>${eventAction}<button class="quiet-command" data-action="go-sect">返回宗门，不结束历练</button></section></div>`;
}

function meter(label, value, max, tone) {
  const percent = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return `<div class="meter ${tone}"><div><span>${label}</span><b>${value}/${max}</b></div><i style="width:${percent}%"></i></div>`;
}

function enemyMarkup(enemy) {
  const intent = enemy.intents[enemy.currentIntent % enemy.intents.length];
  return `<section class="enemy-unit"><div class="enemy-intent"><small>下一式</small><strong>${intent.text}</strong></div><div class="enemy-portrait"><span>${enemy.mark}</span></div><p>${enemy.title}</p><h2>${enemy.name}</h2>${meter('气血', Math.max(0, enemy.hp), enemy.maxHp, 'enemy')}<div class="unit-status">${enemy.block ? `<span>护体 ${enemy.block}</span>` : ''}${enemy.exposed ? `<span class="danger">破绽 ${enemy.exposed}</span>` : ''}</div></section>`;
}

function playerMarkup(run) {
  return `<section class="player-unit"><div class="player-portrait"><span>${CULTIVATION_STYLES[run.style].mark}</span></div><p>${run.realm} · ${run.styleName}</p><h2>问道之人</h2>${meter('气血', Math.max(0, run.hp), run.maxHp, 'player')}<div class="unit-status"><span>真气 ${run.qi}/${run.maxQi}</span>${run.block ? `<span>护体 ${run.block}</span>` : ''}</div></section>`;
}

function combatCard(card, enabled) {
  const def = cardDef(card);
  const school = SCHOOL_META[def.school];
  return `<button class="spell-card ${school.className}" data-action="play-card" data-instance-id="${card.id}" ${enabled ? '' : 'disabled'}><span class="spell-top"><span>${school.name}</span><b>${def.cost}</b></span><span class="spell-illustration">${def.mark}</span><strong>${def.name}</strong><small>${def.role}</small><p>${def.text}</p></button>`;
}

function combatView(state) {
  const { profile, run } = state;
  const event = eventFor(run);
  const log = run.log.slice(0, 5).map((entry) => `<li class="${entry.tone}">${escapeHtml(entry.text)}</li>`).join('');
  return `<div class="game-shell combat-shell">${topbar(profile, run, 'combat', state)}<section class="combat-context-bar"><div><p class="eyebrow">历练事件 · ${event.title}</p><h1>神通交锋</h1></div>${button('go-sect', '返回宗门', '', 'quiet-command')}</section><section class="combat-stage"><div class="battle-world">${enemyMarkup(run.enemy)}<div class="battle-thread"><span>${run.technique}</span><i></i><b>事件内战斗</b></div>${playerMarkup(run)}</div><section class="hand-zone"><div class="hand-heading"><div><p class="eyebrow">当前神通</p><h2>以真气出牌</h2></div><div class="combat-actions">${button('go-event', '查看当前事件', '', 'quiet-command')}<button class="end-turn" data-action="end-turn">收势 <small>敌方回合</small></button></div></div><div class="hand-row">${run.hand.map((card) => combatCard(card, run.qi >= cardDef(card).cost)).join('')}</div><div class="battle-log"><ul>${log}</ul></div></section></section></div>`;
}

function lifeResultView(state) {
  const { profile, run } = state;
  return `<div class="game-shell entry-shell">${topbar(profile, run, 'lifeResult', state)}<section class="outcome-scene"><p class="eyebrow">这一世结算</p><h1>第 ${run.lifeNumber} 世结束</h1><p>${run.expedition.completed ? '你完整走完了青松谷历练。' : '这一世在宗门中收束，未完成完整历练。'}</p><div class="outcome-loot"><span><b>${run.daoGain}</b>道基点</span><span><b>${run.deck.length}</b>牌组</span><span><b>${run.spirit}</b>灵石</span></div><button class="primary-command" data-action="claim-life"><span>结束这一世</span><i>回到入世前</i></button></section></div>`;
}

export function render(state) {
  if (!state.run) {
    if (state.view === 'dao') return daoStandalone(state);
    if (state.view === 'life-choice') return lifeChoiceView(state);
    return entryView(state);
  }
  if (state.run.activity === 'lifeResult') return lifeResultView(state);
  if (state.view === 'sect') return sectView(state);
  if (state.view === 'hall') return sectView(state);
  if (state.view === 'library') return libraryView(state);
  if (state.view === 'cave') return caveView(state);
  if (state.view === 'alchemy') return unfinishedView(state, BUILDINGS.find((building) => building.id === 'alchemy'));
  if (state.view === 'forge') return unfinishedView(state, BUILDINGS.find((building) => building.id === 'forge'));
  if (state.view === 'expedition') return expeditionView(state);
  if (state.view === 'event') return eventView(state);
  if (state.view === 'combat') return combatView(state);
  return sectView(state);
}

function daoStandalone(state) {
  const { profile } = state;
  return `<div class="game-shell entry-shell">${topbar(profile, null, 'dao', state)}<section class="dao-page"><div><p class="eyebrow">入世前档案</p><h1>道基</h1></div>${daoPanel(profile)}${button('open-life-choice', '返回入世前', '', 'quiet-command')}</section></div>`;
}
