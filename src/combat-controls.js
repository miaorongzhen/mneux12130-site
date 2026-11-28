import {COMBAT_STYLES} from './combat-styles.js';
import {SPELL_DEFS} from './data.js';
import './combat-controls.css';
export function installCombatControls(overlay,game){
 let historyOpen=false;
 function refresh(){
  const c=game.state.combat,hand=overlay.querySelector('.hand-heading');if(!c||!hand||overlay.hidden)return;
  overlay.querySelector('.combat-summary')?.remove();
  const summary=document.createElement('div');summary.className='combat-summary';summary.setAttribute('aria-label','战斗状态');
  for(const text of ['路数 '+(COMBAT_STYLES[c.style]?.name||'守正'),'第 '+c.turn+' 回合','真气 '+c.qi,'抽牌堆 '+c.drawPile.length,'弃牌堆 '+c.discard.length]){const item=document.createElement('span');item.textContent=text;summary.append(item);}
  if(c.companion){const item=document.createElement('span');item.textContent='同行信物 · '+({elder:'护身书',healer:'药囊',swordsman:'剑穗'}[c.companion]||'无');summary.append(item);}
  if(c.enemy.id==='skyAltarBoss'){const item=document.createElement('span');item.textContent=c.enemy.awakened?'阵心失序 · 攻势 +4':'半血后阵心失序 · 后续攻击 +4';summary.append(item);}
  const toggle=document.createElement('button');toggle.textContent=historyOpen?'收起记录':'完整战斗记录';toggle.setAttribute('aria-expanded',String(historyOpen));toggle.onclick=()=>{historyOpen=!historyOpen;refresh();};summary.append(toggle);hand.before(summary);
  overlay.querySelector('.combat-history')?.remove();if(historyOpen){const log=document.createElement('ol');log.className='combat-history';for(const line of c.log){const li=document.createElement('li');li.textContent=line;log.append(li);}summary.after(log);}
  overlay.querySelectorAll('.spell-card').forEach((card,i)=>{card.querySelector('.card-shortcut')?.remove();const key=document.createElement('span');key.className='card-shortcut';key.textContent=i<9?String(i+1):'';key.setAttribute('aria-hidden','true');card.append(key);const def=SPELL_DEFS[c.hand[i]?.spellId];if(def)card.setAttribute('aria-label',def.name+'，消耗'+def.cost+'真气，'+def.desc+(card.disabled?'，真气不足':''));});
 }
 new MutationObserver(records=>{if(records.some(r=>r.target===overlay))refresh();}).observe(overlay,{childList:true});
 window.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!game.state.combat||overlay.hidden||game.state.view!=='combat'||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
  if(/^[1-9]$/.test(e.key)){const card=overlay.querySelectorAll('.spell-card')[Number(e.key)-1];if(card&&!card.disabled){e.preventDefault();card.click();}}
  if(e.code==='Space'&&e.target===document.body){e.preventDefault();overlay.querySelector('[data-action="end-turn"]')?.click();}
 });
}
