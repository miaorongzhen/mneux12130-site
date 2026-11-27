import './feedback.css';
export function installBattleFeedback(overlay,game){
 overlay.addEventListener('click',event=>{
  const action=event.target.closest('[data-action]')?.dataset.action;if(!['play-card','end-turn'].includes(action)||!game.state.combat)return;
  const before={enemy:game.state.combat.enemy.hp,player:game.state.combat.hp,block:game.state.combat.block};
  queueMicrotask(()=>{const c=game.state.combat;if(!c)return;const numbers=[['.enemy-unit',before.enemy-c.enemy.hp,'damage'],['.player-unit',before.player-c.hp,'damage'],['.player-unit',c.hp-before.player,'heal'],['.player-unit',c.block-before.block,'block']];
   for(const [selector,value,type] of numbers){if(value<=0)continue;const unit=overlay.querySelector(selector);if(!unit)continue;const el=document.createElement('span');el.className='combat-number '+type;el.textContent=(type==='damage'?'−':'+')+value+(type==='block'?' 护体':'');unit.append(el);unit.querySelector('.enemy-portrait,.player-portrait')?.classList.add(type==='damage'?'hit-flash':'guard-flash');setTimeout(()=>el.remove(),1100);}
  });
 },true);
}
