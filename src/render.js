import { CARD_DEFS, ENEMIES, EVENT, FACILITY_DEFS, NODE_META, SCHOOL_META } from './data.js';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
}[char]));

const facilityLevel = (level) => `第 ${level} 阶`;
const meter = (label, value, max, tone) => `
  <div class="meter ${tone}">
    <div class="meter-label"><span>${label}</span><strong>${value}/${max}</strong></div>
    <div class="meter-track"><i style="width:${Math.max(0, Math.min(100, Math.round((value / max) * 100)))}%"></i></div>
  </div>`;

function cardMarkup(cardId, instanceId, enabled = true, action = 'play-card') {
  const card = CARD_DEFS[cardId];
  const school = SCHOOL_META[card.school];
  return `
    <button class="spell-card ${school.className}" data-action="${action}" data-instance-id="${escapeHtml(instanceId)}" ${enabled ? '' : 'disabled'}>
      <span class="spell-top"><span class="spell-school">${school.name}</span><span class="spell-cost">${card.cost}</span></span>
      <span class="spell-illustration"><b>${card.mark}</b><i></i></span>
      <span class="spell-name">${card.name}</span>
      <span class="spell-text">${card.text}</span>
    </button>`;
}

function deckCardMarkup(cardId) {
  const card = CARD_DEFS[cardId];
  const school = SCHOOL_META[card.school];
  return `<div class="deck-row"><span class="deck-mark ${school.className}">${card.mark}</span><span>${card.name}</span><em>${school.label}</em></div>`;
}

function header(profile, run = null) {
  const recordText = run ? `第 ${run.stage + 1} 段历练` : `历练 ${profile.records.clears} 次圆满`;
  return `
    <header class="topbar">
      <a class="brand" href="#" data-action="abandon-run" ${run ? '' : 'aria-disabled="true"'}>
        <span class="brand-seal">问</span>
        <span><strong>凡骨问道</strong><small>${recordText}</small></span>
      </a>
      <div class="top-resources"><span>灵材 <b>${profile.materials}</b></span><span>门贡 <b>${profile.merit}</b></span></div>
    </header>`;
}

function facilityMarkup(profile, id) {
  const def = FACILITY_DEFS[id];
  const level = profile.facilities[id];
  const cost = def.costs[level];
  const ready = cost && profile.materials >= cost.materials && profile.merit >= cost.merit;
  const detail = cost ? `修缮：灵材 ${cost.materials} · 门贡 ${cost.merit}` : '已达当前极限';
  return `
    <article class="facility ${id}">
      <div class="facility-mark">${def.mark}</div>
      <div class="facility-copy"><div class="eyebrow">${facilityLevel(level)}</div><h3>${def.name}</h3><p>${def.desc}</p><small>${def.effect}</small></div>
      <button class="icon-command" data-action="upgrade-facility" data-id="${id}" title="修缮${def.name}" ${cost ? '' : 'disabled'} aria-label="修缮${def.name}">+</button>
      <footer class="facility-cost ${ready ? 'ready' : ''}">${detail}</footer>
    </article>`;
}

function hubView(state) {
  const { profile, notice } = state;
  const deckPreview = profile.deck.slice(0, 8).map(deckCardMarkup).join('');
  const journal = profile.journal.slice(0, 5).map((entry) => `<li>${escapeHtml(entry)}</li>`).join('');
  return `
    <div class="game-shell hub-shell">
      ${header(profile)}
      <section class="courtyard-hero">
        <img src="assets/scenes/courtyard.svg" alt="青岚宗外山洞府，药圃、藏经阁和演武台坐落在山间。">
        <div class="hero-shade"></div>
        <div class="hero-copy">
          <p class="eyebrow">青岚宗 · 外山洞府</p>
          <h1><span>雾未散尽，</span><span>正好问道。</span></h1>
          <p>修缮你的洞府，带着术法走入黑风岭。每一次选择，都让下次出山有些不同。</p>
          <button class="primary-command" data-action="start-run"><span>出山历练</span><i>黑风岭三节点</i></button>
        </div>
        <div class="hero-locations" aria-hidden="true"><span>药圃</span><span>藏经阁</span><span>演武台</span></div>
      </section>
      <p class="notice ${notice ? 'visible' : ''}">${escapeHtml(notice || '洞府里一切安静。')}</p>
      <section class="content-grid">
        <section class="main-column">
          <div class="section-heading"><div><p class="eyebrow">长线准备</p><h2>外山洞府</h2></div><span>三处设施，三种历练倾向</span></div>
          <div class="facility-grid">
            ${['herbGarden', 'library', 'trainingHall'].map((id) => facilityMarkup(profile, id)).join('')}
          </div>
          <section class="journey-brief">
            <div><p class="eyebrow">本次历练</p><h2>黑风岭</h2><p>古松坡遭遇妖狼，随后在静修、奇遇或残碑间择路，最后迎战赤月山魈。</p></div>
            <div class="route-preview"><span class="route-dot active">战</span><i></i><span class="route-dot">择</span><i></i><span class="route-dot boss">魈</span></div>
          </section>
        </section>
        <aside class="side-column">
          <section class="codex-panel"><div class="section-heading compact"><div><p class="eyebrow">术法录</p><h2>${profile.deck.length} 页</h2></div><span>本命卷册</span></div><div class="deck-list">${deckPreview}</div></section>
          <section class="journal-panel"><div class="section-heading compact"><div><p class="eyebrow">外山札记</p><h2>近事</h2></div></div><ol>${journal}</ol></section>
          <button class="quiet-command" data-action="reset-profile">重置洞府名册</button>
        </aside>
      </section>
    </div>`;
}

function routeNode(type, active, complete) {
  const meta = NODE_META[type];
  return `<div class="journey-node ${active ? 'active' : ''} ${complete ? 'complete' : ''} ${type}"><span>${meta.mark}</span><small>${meta.label}</small></div>`;
}

function runMap(run) {
  const inChoice = run.phase === 'route' || run.phase === 'event';
  return `
    <div class="journey-map">
      ${routeNode('battle', run.stage === 0 && !inChoice, run.stage > 0)}<i></i>
      ${routeNode(run.nodeType === 'elite' ? 'elite' : run.nodeType === 'event' ? 'event' : 'rest', inChoice || run.stage === 1, run.stage > 1)}<i></i>
      ${routeNode('boss', run.stage === 2, run.phase === 'complete')}
    </div>`;
}

function enemyMarkup(enemy) {
  const intent = enemy.intents[enemy.currentIntent % enemy.intents.length];
  return `
    <section class="enemy-unit">
      <div class="enemy-intent"><small>下一式</small><strong>${intent.text}</strong></div>
      <div class="enemy-portrait ${enemy.id}"><span>${enemy.mark}</span><i></i><b></b></div>
      <div class="unit-name"><p>${enemy.title}</p><h2>${enemy.name}</h2></div>
      ${meter('气血', Math.max(0, enemy.hp), enemy.maxHp || enemy.hp, 'enemy')}
      <div class="unit-status">${enemy.block ? `<span>护体 ${enemy.block}</span>` : ''}${enemy.exposed ? `<span class="danger">破绽 ${enemy.exposed}</span>` : '<span class="muted">雾中窥伺</span>'}</div>
    </section>`;
}

function playerMarkup(run) {
  return `
    <section class="player-unit">
      <div class="player-portrait"><span>你</span><i></i><b></b></div>
      <div class="unit-name"><p>青岚宗外山弟子</p><h2>问道之人</h2></div>
      ${meter('气血', Math.max(0, run.hp), run.maxHp, 'player')}
      <div class="unit-status"><span>真气 ${run.qi}/${run.maxQi}</span>${run.block ? `<span>护体 ${run.block}</span>` : ''}${run.focus ? `<span class="focus">凝神 ${run.focus}</span>` : ''}${run.demon ? `<span class="danger">心魔 ${run.demon}</span>` : ''}</div>
    </section>`;
}

function combatView(state) {
  const { profile, run } = state;
  const hand = run.hand.map((instance) => cardMarkup(instance.cardId, instance.id, run.qi >= CARD_DEFS[instance.cardId].cost)).join('');
  const log = run.log.slice(0, 4).map((entry) => `<li class="${entry.tone || ''}">${escapeHtml(entry.text)}</li>`).join('');
  return `
    <div class="game-shell run-shell">
      ${header(profile, run)}
      <section class="run-hero">
        <img src="assets/scenes/ridge.svg" alt="黑风岭的夜色与残碑山道。">
        <div class="run-hero-copy"><p class="eyebrow">外山历练</p><h1>${run.nodeName}</h1>${runMap(run)}</div>
        <button class="abandon-button" data-action="abandon-run">折返洞府</button>
      </section>
      <section class="combat-stage">
        <div class="battle-world">
          ${enemyMarkup(run.enemy)}
          <div class="battle-thread"><span>山道</span><i></i><b>术法交锋</b></div>
          ${playerMarkup(run)}
        </div>
        <section class="hand-zone">
          <div class="hand-heading"><div><p class="eyebrow">手中术法</p><h2>以真气落子</h2></div><button class="end-turn" data-action="end-turn">收势 <small>敌方回合</small></button></div>
          <div class="hand-row">${hand}</div>
          <div class="battle-log"><p class="eyebrow">行迹</p><ul>${log}</ul></div>
        </section>
      </section>
    </div>`;
}

function rewardView(state) {
  const { profile, run } = state;
  const cards = run.rewardChoices.map((cardId, index) => cardMarkup(cardId, cardId, true, 'pick-reward').replace(`data-instance-id="${cardId}"`, `data-card-id="${cardId}"`)).join('');
  return `
    <div class="game-shell run-shell">
      ${header(profile, run)}
      <section class="decision-scene">
        <img src="assets/scenes/ridge.svg" alt="月下黑风岭。">
        <div class="decision-copy"><p class="eyebrow">战后所得</p><h1>从残页中择一术法。</h1><p>它会立即加入本次历练，并在圆满归来后记入你的术法录。</p></div>
        <div class="reward-row">${cards}</div>
      </section>
    </div>`;
}

function routeView(state) {
  const { profile, run } = state;
  const choices = [
    ['rest', '灵泉静室', '息', `恢复气血。药圃当前会额外照拂 ${profile.facilities.herbGarden * 6} 点。`],
    ['event', '山门旧灯', '遇', '在一位守夜杂役与一枚血玉间作出选择。'],
    ['elite', '残碑幻境', '碑', '迎战残碑守影，提前取得更多灵材与门贡。']
  ];
  return `
    <div class="game-shell run-shell">
      ${header(profile, run)}
      <section class="decision-scene route-scene">
        <img src="assets/scenes/ridge.svg" alt="黑风岭岔开的三条山道。">
        <div class="decision-copy"><p class="eyebrow">山道分岔</p><h1>雾里只有一条路能走。</h1><p>决定你抵达首领前，留下些什么，又失去些什么。</p></div>
        <div class="route-choice-row">${choices.map(([id, title, mark, text]) => `
          <button class="route-choice ${id}" data-action="pick-route" data-type="${id}"><span>${mark}</span><strong>${title}</strong><small>${text}</small></button>`).join('')}</div>
      </section>
    </div>`;
}

function eventView(state) {
  const { profile, run } = state;
  return `
    <div class="game-shell run-shell">
      ${header(profile, run)}
      <section class="event-scene">
        <div class="event-lamp"><i></i><b>灯</b></div>
        <div class="event-copy"><p class="eyebrow">奇遇 · ${EVENT.title}</p><h1>${EVENT.body}</h1></div>
        <div class="event-choices">${EVENT.choices.map((choice) => `
          <button class="event-choice ${choice.type}" data-action="pick-event" data-id="${choice.id}"><strong>${choice.title}</strong><span>${choice.text}</span></button>`).join('')}</div>
      </section>
    </div>`;
}

function completeView(state) {
  const { profile, run } = state;
  const discoveries = run.discoveries.length ? run.discoveries.map((id) => CARD_DEFS[id].name).join('、') : '无新增术法';
  return `
    <div class="game-shell run-shell">
      ${header(profile, run)}
      <section class="outcome-scene complete">
        <p class="eyebrow">黑风岭已平</p><h1>你带着山雾与残页，回到洞府。</h1>
        <div class="outcome-loot"><span><b>${run.loot.materials}</b>灵材</span><span><b>${run.loot.merit}</b>门贡</span><span><b>${run.demon}</b>心魔残影</span></div>
        <p>本次新增术法：${discoveries}</p>
        <button class="primary-command" data-action="claim-run"><span>归入洞府</span><i>记录历练所得</i></button>
      </section>
    </div>`;
}

function defeatView(state) {
  const { profile, run } = state;
  return `
    <div class="game-shell run-shell">
      ${header(profile, run)}
      <section class="outcome-scene defeat">
        <p class="eyebrow">山雾压境</p><h1>这一程未能越过黑风岭。</h1>
        <p>你拖着伤体退回外山，洞府还在，术法还在。下一次出山，先改变准备，再面对同一条山道。</p>
        <button class="primary-command danger-command" data-action="dismiss-defeat"><span>回到洞府</span><i>保留洞府与术法录</i></button>
      </section>
    </div>`;
}

export function render(state) {
  if (state.view === 'hub') return hubView(state);
  if (state.run?.phase === 'reward') return rewardView(state);
  if (state.run?.phase === 'route') return routeView(state);
  if (state.run?.phase === 'event') return eventView(state);
  if (state.run?.phase === 'complete') return completeView(state);
  if (state.run?.phase === 'defeat') return defeatView(state);
  return combatView(state);
}
