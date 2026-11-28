import {SPELL_DEFS} from './data.js';
import './buildcraft-data.js';

import {COMBAT_STYLES} from './combat-styles.js';
export function installBuildcraft(overlay,game){
 function refresh(){if(game.state.view!=='cave'||overlay.hidden||overlay.querySelector('.style-selector'))return;const c=game.state.cultivator;if(!c)return;
  const section=document.createElement('section');section.className='style-selector';section.style.cssText='margin:20px 0;padding:20px;border:1px solid #91a477;background:#e6ebd6;color:#456547';const title=document.createElement('h2');title.textContent='修行路数 · 每场战斗锁定';section.append(title);
  const intro=document.createElement('p');intro.textContent='宗门内免费切换，不可在历练或战斗中改换。功法被动仍生效，路数在其基础上增加取舍。';section.append(intro);const summary=document.createElement('p');const cards=c.deck.map(x=>SPELL_DEFS[x.spellId]).filter(Boolean);summary.textContent='当前牌组 '+cards.length+' 张 · 攻击 '+cards.filter(x=>x.effects.some(e=>e.type==='damage')).length+' · 护体 '+cards.filter(x=>x.effects.some(e=>e.type==='block')).length+' · 恢复 '+cards.filter(x=>x.effects.some(e=>e.type==='heal')).length+' · 平均消耗 '+(cards.reduce((n,x)=>n+x.cost,0)/Math.max(cards.length,1)).toFixed(1)+' 真气。';section.append(summary);
  for(const [id,style]of Object.entries(COMBAT_STYLES)){const button=document.createElement('button');button.textContent=(c.combatStyle===id||!c.combatStyle&&id==='balanced'?'✓ ':'')+style.name+'：'+style.desc;button.style.cssText='display:block;width:100%;padding:12px;text-align:left;margin:8px 0;border:1px solid #91a477;background:#eff0dd;color:#456547';button.disabled=!!game.state.combat||!!game.state.expedition?.active;button.onclick=()=>{c.combatStyle=id;game.persist();section.remove();refresh();};section.append(button);}
  overlay.querySelector('.subpage-header')?.after(section);
 }
 new MutationObserver(r=>{if(r.some(x=>x.target===overlay))refresh();}).observe(overlay,{childList:true});
}
