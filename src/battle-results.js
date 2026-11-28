import {actualStats} from './systems/cultivator.js';
import {realmName,realmRequirement} from './systems/realm.js';
import {currentQuest} from './campaign.js';
import './battle-results.css';
const snapshot=c=>({realm:c.realmIndex,progress:c.realmProgress,resources:{...c.resources},stats:actualStats(c)});
export function installBattleResults(Game){
 for(const [method,won]of [['finishCombat',true],['loseCombat',false]]){
  const original=Game.prototype[method];Game.prototype[method]=function(){
   if(!this.state.combat)return;
   const battle=this.state.combat,before=snapshot(this.state.cultivator);
   original.call(this);const c=this.state.cultivator,q=currentQuest(c);
   this.state.battleResult={returnView:this.state.view,won,kind:battle.kind,enemy:battle.enemy.name,turns:battle.turn,before,after:snapshot(c),quest:q?{title:q.title,ready:q.check(c)}:null};this.persist();
  };
 }
 const load=Game.prototype.load;Game.prototype.load=function(){load.call(this);return this.state;};
}
export function resultView(result){
 const el=document.createElement('article');el.className='battle-result';
 function text(tag,value){const n=document.createElement(tag);n.textContent=value;el.append(n);return n;}
 text('small',result.kind==='breakthrough'?'境界渡劫':'历练交锋');text('h1',result.won?(result.kind==='breakthrough'?'破境成功':'战斗胜利'):(result.kind==='breakthrough'?'渡劫未成':'暂退宗门'));
 text('p',result.enemy+' · '+result.turns+' 回合');
 const {before,after}=result;
 if(before.realm!==after.realm){text('h2',realmName(before.realm)+' → '+realmName(after.realm));for(const [key,label]of [['maxHp','最大气血'],['attack','攻击'],['defense','防御']])text('p',label+'：'+before.stats[key]+' → '+after.stats[key]);}
 else text('p','本境修为：'+before.progress+' → '+after.progress+' / '+realmRequirement(after.realm)+(after.progress>=realmRequirement(after.realm)?' · 已可突破':''));
 let rewards=false;for(const [key,label]of Object.entries({spirit:'灵石',herb:'灵草',ore:'矿石',root:'灵根'})){const gain=after.resources[key]-before.resources[key];if(gain>0){text('p',label+' +'+gain);rewards=true;}}
 if(!result.won)text('p',result.kind==='breakthrough'?'境界未变，已承受元气大伤；到洞府检查属性并重新准备。':'本次路线结束，之前获得的资源和成长保留。');
 else if(!rewards&&result.kind!=='breakthrough')text('p','本场无额外材料。');
 if(result.quest)text('p',result.quest.title+'：'+(result.quest.ready?'目标已达成，可回宗门复命':'继续推进中'));
 text('small','结算已记录，继续不会重复发放奖励。');const button=text('button',after.realm!==before.realm?'返回洞府查看成长':'继续');button.dataset.resultContinue='true';return el;
}

