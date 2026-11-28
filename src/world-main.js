import {installPaintedWorld} from './painted-world.js';
import {installGeneratedRegions} from './generated-regions.js';
import {installCharacterAnimation,installBattleCharacter} from './character-animation.js';
import './visual-unity.css';
import {installMentorship,installGuidance} from './mentorship.js';
import './mentorship.css';
import {bondsView,bondAction,dialogue} from './companions.js';
import {installDiscoveries,discover,discoveriesView} from './discoveries.js';
import {installSound} from './sound.js';
import {chronicleView,spendDay,chooseEnding} from './chronicle.js';
import {installAtmosphere} from './world-atmosphere.js';
import './chronicle.css';
import {installBattleResults,resultView} from './battle-results.js';
import {installCampaign,currentQuest,claimQuest} from './campaign.js';
import {campaignView} from './campaign-ui.js';
import {installRouteCosts} from './route-content.js';
import {installBuildcraft} from './buildcraft.js';
import {installHudEnhancements} from './hud-enhancements.js';
import {installBuildingTooltips} from './building-tooltips.js';
import {installPaintedSect} from './painted-sect.js';
import {installPaintedValley} from './painted-valley.js';
import './styles.css';
import './world.css';
import { validateSave } from './save-validation.js';
import { Game } from './game.js';
import { installBattleFeedback } from './battle-feedback.js';
import { installCombatControls } from './combat-controls.js';
import { render } from './render.js';
import { World, PLACES } from './world.js';
import { installTouchControls } from './touch-controls.js';
import { installArt } from './art.js';
import { installSceneBatching } from './scene-batching.js';
import { installExplorationControls } from './exploration-controls.js';
import './art.css';
installArt(World);
installSceneBatching(World);
installExplorationControls(World);
installBuildingTooltips(World);
installPaintedSect(World);
installPaintedValley(World);
installAtmosphere(World);
installPaintedWorld(World);
installGeneratedRegions(World);
installCharacterAnimation(World);
import { TRIAL_EVENTS, SAVE_KEY, EXPEDITIONS } from './data.js';
import { actualStats } from './systems/cultivator.js';
import { realmName, realmRequirement } from './systems/realm.js';

let storage=null;try{storage=window.localStorage;storage.setItem('__probe','1');storage.removeItem('__probe');}catch{}
const safeText=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
installCampaign(Game);
installRouteCosts(Game);
installBattleResults(Game);
const game=new Game({storage});game.load();
const hud=document.querySelector('#hud'),overlay=document.querySelector('#overlay');
installBattleFeedback(overlay,game);
installBattleCharacter(overlay);
installCombatControls(overlay,game);
installBuildcraft(overlay,game);
installMentorship(overlay,game);
installGuidance(hud,game,showCampaign,openBuilding);
overlay.addEventListener('game-refresh',()=>update());
let panel=false,forestKey='',lastPrompt='',welcome=!game.state.cultivator;
installSound(storage);
installDiscoveries(World,game);
const world=new World(document.querySelector('#world'),document.querySelector('#labels'),interact);
export function renderingMetrics(){return {...world.land.userData.batching,drawCalls:world.renderer.info.render.calls,triangles:world.renderer.info.render.triangles};}
installTouchControls(world);
installHudEnhancements(hud,world,game);
window.fanGu=game;
function isForest(){return !!game.state.expedition?.active;}
function syncWorld(){const route=game.state.expedition;if(isForest()){const key=`${route.routeSeed}-${route.eventIndex}`;if(world.mode!=='forest'||key!==forestKey){const p=world.player.position.clone();const keep=world.mode==='forest';world.buildForest(route,TRIAL_EVENTS);if(keep)world.player.position.copy(p);forestKey=key;}}else if(world.mode!=='sect')world.buildSect();}
function showResult(){panel=true;world.enabled=false;world.keys.clear();world.target=null;overlay.hidden=false;overlay.replaceChildren(resultView(game.state.battleResult));}
function showPanel(){if(game.state.battleResult){showResult();return;}if(game.state.view==='campaign'){showCampaign();return;}panel=true;overlay.hidden=false;overlay.innerHTML=`<button class="close-panel" aria-label="返回探索">← 返回探索 <kbd>Esc</kbd></button><div id="panel-content">${render(game.state)}</div>`;world.enabled=false;world.keys.clear();world.target=null;}
function closePanel(){if(game.state.battleResult)return;if(game.state.view==='campaign')game.state.view=isForest()?'event':'sect';if(game.state.combat){game.state.view='combat';showPanel();return;}panel=false;overlay.hidden=true;overlay.replaceChildren();world.enabled=!welcome;world.keys.clear();update();}
function update(){if(game.state.battleResult){syncWorld();showResult();return;}if(!panel){overlay.hidden=true;overlay.replaceChildren();}syncWorld();const c=game.state.cultivator;world.enabled=!panel&&!welcome;
 if(!c){hud.innerHTML=`<div class="welcome-card"><div class="seal">问</div><p class="overline">一介凡骨 · 亦可问道</p><h1>凡骨问道</h1><p class="intro">山中无甲子，修行有归途。<br>走入宗门，开始属于你的修仙岁月。</p><button class="gold-button" data-world="begin">踏入山门 <span>→</span></button>${game.state.loadWarning?'<p class="recovery-warning">'+safeText(game.state.loadWarning)+'</p><button data-world="raw-save">导出原始存档</button>':''}<small>单机修士养成 · 斜俯视探索 · 神通卡牌战斗</small></div>`;return;}
 const stats=actualStats(c),route=game.state.expedition;
 hud.innerHTML=`<header class="world-header"><div class="world-brand"><span class="seal">问</span><div><b>凡骨问道</b><small>山中岁月 · 修士行记</small></div></div><nav><button data-world="sect" class="${!isForest()?'selected':''}">宗门</button><button data-world="valley" class="${isForest()?'selected':''}">青松谷</button><button data-world="help" aria-label="操作说明">操作说明</button></nav><div class="currency">灵石 <b>${c.resources.spirit}</b><span>${game.state.saveError||!storage?'存档不可用，请导出备份':'本地存档'}</span></div></header>
 <button class="campaign-launch" data-world="campaign">宗门行记 · ${currentQuest(c)?.title||'归山 · 自由游历'}</button><section class="location"><p>${isForest()?'山外历练 / 宗门试炼':'云山宗 / 外门道场'}</p><h1>${isForest()?(EXPEDITIONS.find(r=>r.id===route.id)?.title||'野外历练'):'云深不知处'}</h1><span>${isForest()?`历练进度 ${route.eventIndex} / ${route.eventIds.length} · 靠近标记触发事件`:'访经、炼丹、修行，而后下山问道。'}</span></section>
 <section class="player-card"><div class="avatar">修</div><div class="player-details"><div class="player-name">${safeText(c.name)}<span>${realmName(c.realmIndex)}</span></div><div class="world-meter"><i style="width:${c.hp/stats.maxHp*100}%"></i></div><small>气血 ${c.hp} / ${stats.maxHp} <span>修为 ${c.realmProgress} / ${realmRequirement(c.realmIndex)}</span></small></div><button data-world="building" data-id="cave" title="修士详情与牌组">☰</button></section>
 <div class="world-notice" role="status">${safeText(game.state.notice)||'风过松梢，山中又一日。'}</div>
 <div class="world-toolbar">${[['library','藏经阁'],['cave','洞府'],['alchemy','炼丹阁'],['forge','炼器阁']].map(([id,name])=>`<button data-world="building" data-id="${id}" ${isForest()?'disabled':''}>${name}</button>`).join('')}<button data-world="${isForest()?'sect':'valley'}" class="travel">${isForest()?'返回宗门':'下山历练'} ↗</button></div><div class="interaction" id="interaction"></div><div class="controls-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 移动 <span>·</span> <kbd>E</kbd> 交互 <span>·</span> 点击地面前往</div>`;
 if(panel)showPanel();
}
function showCampaign(){if(game.state.combat){game.state.view="combat";showPanel();return;}panel=true;game.state.view="campaign";world.enabled=false;world.keys.clear();world.target=null;overlay.hidden=false;overlay.innerHTML='<button class="close-panel">← 返回探索 <kbd>Esc</kbd></button>'+campaignView(game.state.cultivator)+chronicleView(game.state.cultivator)+bondsView(game.state.cultivator)+discoveriesView(game.state.cultivator);}
function beginValley(){if(game.state.combat){showPanel();return;}if(!isForest()){game.dispatch('start-expedition');forestKey='';}panel=false;overlay.hidden=true;world.enabled=true;update();}
function returnSect(){if(game.state.combat){if(!confirm('返回宗门将放弃当前战斗和历练路线，已获得成长保留。确定返回？'))return;}else if(isForest()&&!confirm('结束当前历练并返回宗门？已获得的成长会保留。'))return;game.dispatch('return-sect');panel=false;overlay.hidden=true;update();}
function openBuilding(id){if(isForest()||game.state.combat){game.state.notice='历练期间无法使用宗门建筑，请先返回宗门。';update();return;}game.dispatch('open-building',{id});if(id!=='hall')showPanel();update();}
function interact(id){if(id==='discovery'){const d=discover(game);if(d){const pos=world.player.position.clone();world.buildForest(game.state.expedition,TRIAL_EVENTS);world.player.position.copy(pos);panel=true;world.enabled=false;world.keys.clear();overlay.hidden=false;overlay.innerHTML='<button class="close-panel">← 返回探索</button><article class="chronicle"><p class="overline">山河拾遗</p><h1>'+d.name+'</h1><p>'+d.text+'</p><p>'+safeText(game.state.notice)+'</p></article>';}return;}if(id==='gate'){beginValley();return;}if(id==='home'){returnSect();return;}if(id.startsWith('event-')){const index=Number(id.slice(6));if(index!==game.state.expedition.eventIndex){game.state.notice='前方山路尚未通行，请先处理当前历练事件。';update();return;}game.dispatch('continue-expedition');showPanel();update();return;}openBuilding(id);}
hud.addEventListener('click',e=>{const b=e.target.closest('[data-world]');if(!b||b.disabled)return;switch(b.dataset.world){case 'raw-save':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([storage?.getItem(SAVE_KEY)||''],{type:'application/json'}));a.download='凡骨问道-原始存档.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);break;}case 'begin':if(game.state.loadWarning&&!confirm('原始数据将保留一份恢复副本，确定开始新修士？'))return;game.dispatch('begin-cultivation');welcome=false;update();break;case 'building':openBuilding(b.dataset.id);break;case 'valley':beginValley();break;case 'sect':returnSect();break;case 'help':showHelp();break;case 'campaign':showCampaign();break;}});
function showHelp(){panel=true;world.enabled=false;world.keys.clear();overlay.hidden=false;overlay.innerHTML=`<button class="close-panel">← 返回探索 <kbd>Esc</kbd></button><article class="help-card"><p class="overline">修行指南</p><h1>山路，亲自走一走。</h1><h2>探索</h2><p>WASD 或方向键移动，也可以点击地面前往。点击建筑或事件标签会自动走近并交互；按方向键或点击其他地面可取消。也可靠近后按 E。建筑实体不可穿越。</p><h2>养成</h2><p>藏经阁学习功法、神通；洞府整理至少四张神通牌组并发起突破；炼丹阁提升攻、防、血；炼器阁获取器谱、炼制和配置法器。底部快捷入口可免去重复跑腿。</p><h2>历练与战斗</h2><p>下山后按编号依次接近事件，按 E 查看选择或进入战斗。每回合用真气出牌，观察敌人下一式，点击“收势”进入敌方回合。数字键 1–9 对应当前从左到右的手牌；鼠标焦点不在按钮上时，空格可以收势。战斗状态栏可查看回合与牌堆数量，并展开完整战斗记录。战斗不能直接关闭，但可以返回宗门放弃本次历练。</p><h2>存档</h2><p>成长和战斗自动保存在当前浏览器，沿用旧版存档。清理浏览器数据会丢失进度；重要进度请用下方按钮备份。</p><button class="gold-button" data-backup>导出存档</button><label class="import-label">导入存档<input type="file" accept="application/json,.json" id="import-save"></label><p id="backup-status" role="status"></p></article>`;}
overlay.addEventListener('click',e=>{const bond=e.target.closest('[data-bond]');if(bond){if(bondAction(game,bond.dataset.bond,bond.dataset.id))showCampaign();return;}const life=e.target.closest('[data-life]');if(life){const ok=life.dataset.life==='ending'?chooseEnding(game,life.dataset.id):spendDay(game,life.dataset.life,life.dataset.id);if(ok){showCampaign();if(life.dataset.life==='talk'){const response=document.createElement('p');response.className='dialogue-response';response.setAttribute('role','status');response.textContent=dialogue(game.state.cultivator,life.dataset.id);overlay.querySelector('.chronicle').prepend(response);response.scrollIntoView({block:'center'});}}return;}if(e.target.closest('[data-result-continue]')){game.state.view=game.state.battleResult?.returnView||'sect';game.state.battleResult=null;game.persist();panel=game.state.view==='cave';update();return;}const command=e.target.closest('[data-campaign]');if(command&&!command.disabled){if(command.dataset.campaign==='claim'){claimQuest(game);showCampaign();}else if(command.dataset.campaign==='travel'){if(isForest()){alert('请先结束当前历练再选择新路线。');return;}game.dispatch('start-expedition',{id:command.dataset.route});panel=false;update();}return;}if(e.target.closest('.close-panel')){closePanel();return;}if(e.target.closest('[data-backup]')){const blob=new Blob([JSON.stringify({saveVersion:5,cultivator:game.state.cultivator,expedition:game.state.expedition,combat:game.state.combat,battleResult:game.state.battleResult||null},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='凡骨问道-存档.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return;}const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const {action,...payload}=b.dataset;if(action==='go-sect'||action==='return-sect'){returnSect();return;}if(action==='go-expedition'||action==='start-expedition'){beginValley();return;}const before=game.state.expedition?.eventIndex;const oldHp=game.state.combat?.enemy.hp;game.dispatch(action,payload);if(action==='open-building'&&game.state.view==='sect'){closePanel();return;}if(before!==game.state.expedition?.eventIndex||['sect','expedition'].includes(game.state.view)){panel=false;overlay.hidden=true;}update();if(game.state.combat&&action==='play-card'){const hit=game.state.combat.enemy.hp<oldHp;overlay.querySelector(hit?'.enemy-portrait':'.player-portrait')?.classList.add(hit?'hit-flash':'guard-flash');}});
overlay.addEventListener('change',async e=>{if(e.target.id!=='import-save')return;try{const save=JSON.parse(await e.target.files[0].text());validateSave(save);if(!confirm('导入将覆盖当前修士进度，是否继续？'))return;if(!storage)throw new Error('浏览器存储不可用');storage.setItem(SAVE_KEY,JSON.stringify(save));location.reload();}catch{document.querySelector('#backup-status').textContent='导入失败：请选择有效的第五版存档。';}});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel)closePanel();});
setInterval(()=>{const el=document.querySelector('#interaction');if(el){const prompt=world.nearest&&!panel&&!welcome?`<button id="interact-button"><kbd>E</kbd> ${world.nearest.el.querySelector('strong').textContent}</button>`:'';if(prompt!==lastPrompt){el.innerHTML=prompt;lastPrompt=prompt;el.querySelector('button')?.addEventListener('click',()=>world.nearest&&interact(world.nearest.id));}}const marker=document.querySelector('#map-player');if(marker){marker.style.left=`${50+world.player.position.x*2}%`;marker.style.top=`${48+world.player.position.z*1.3}%`;}},100);
update();if(game.state.combat)showPanel();
