import {ENEMIES,TRIAL_EVENTS,EXPEDITIONS} from './data.js';
import './campaign.js';

ENEMIES.arraySentinel={id:'arraySentinel',name:'巡阵铜傀',title:'古阵遗址 · 阵眼巡卫',mark:'傀',hp:60,attack:10,reward:{spirit:9,cultivation:22,materials:{ore:3}},intents:[{type:'guard',value:16,text:'铜甲闭合'},{type:'attack',value:13,text:'横戈'},{type:'attack',value:17,text:'阵光刺'}]};
ENEMIES.rainCrane={id:'rainCrane',name:'惊雨灵鹤',title:'听雨岭 · 山涧灵兽',mark:'鹤',hp:66,attack:12,reward:{spirit:10,cultivation:24,materials:{herb:3,root:1}},intents:[{type:'attack',value:10,text:'掠水'},{type:'attack',value:16,text:'穿雨'},{type:'guard',value:9,text:'敛羽'}]};

TRIAL_EVENTS.arrayEntrance={id:'arrayEntrance',title:'断碑寻阵',mark:'碑',kind:'choice',text:'断碑记着三句残言：“铜甲合时留余力，根刺起时护周身，阵光落后见生门。”你把它们记在心里，随后发现碑座下有一处暗格。',choices:[{id:'study',label:'辨认阵纹',text:'获得18修为与矿石2。',effect:{cultivation:18,materials:{ore:2}}},{id:'cache',label:'开启暗格',text:'获得8灵石与灵根2。',effect:{spirit:8,materials:{root:2}}}]};
TRIAL_EVENTS.arraySentinelEvent={id:'arraySentinelEvent',title:'铜傀巡阵',mark:'战',kind:'combat',enemy:'arraySentinel',text:'铜傀先合拢甲片，再挥戈连击。护体会吸收伤害；你可以利用它防守的回合抽牌或恢复，为之后的连续攻击留出余地。'};
TRIAL_EVENTS.arrayBarrier={id:'arrayBarrier',title:'锁灵石门',mark:'门',kind:'choice',text:'石门上的阵纹已经黯淡。消耗灵石可以温和解开；也可以徒手拆去阵角，留下有限的材料。两条路都能继续前行。',choices:[{id:'pay',label:'投入6灵石解阵',text:'消耗6灵石，获得24修为、矿石4。',cost:{spirit:6},effect:{cultivation:24,materials:{ore:4}}},{id:'dismantle',label:'拆去松动阵角',text:'不消耗灵石，获得10修为、矿石1。',effect:{cultivation:10,materials:{ore:1}}}]};
TRIAL_EVENTS.rainFerry={id:'rainFerry',title:'雾涧渡口',mark:'渡',kind:'choice',text:'渡口无人，青石上却放着一只系绳药篓。篓旁的木牌写着：“后来者可取所需，亦可留下灵石补济。”',choices:[{id:'trade',label:'留下8灵石换药',text:'消耗8灵石，恢复气血，获得灵草5、灵根2。',cost:{spirit:8},effect:{heal:true,materials:{herb:5,root:2}}},{id:'meditate',label:'沿岸静坐听雨',text:'不取药篓，获得20修为并恢复气血。',effect:{heal:true,cultivation:20}}]};
TRIAL_EVENTS.rainCraneEvent={id:'rainCraneEvent',title:'灵鹤惊渡',mark:'战',kind:'combat',enemy:'rainCrane',text:'惊雨灵鹤掠过浅滩，前两式接连袭来，第三式收羽防守。先稳住气血，再利用它敛羽的间隙恢复与过牌。'};
TRIAL_EVENTS.rainShelter={id:'rainShelter',title:'山亭借火',mark:'亭',kind:'choice',text:'试剑前的一座小亭里留着温热茶水。亭柱上刻着“第三剑来时，留一式护身”。你可以安稳调息，也可收集亭外被雨水冲出的矿料。',choices:[{id:'tea',label:'饮茶调息',text:'恢复全部气血，获得10修为。',effect:{heal:true,cultivation:10}},{id:'ore',label:'收取冲出的矿料',text:'获得矿石5与灵石5，不恢复气血。',effect:{spirit:5,materials:{ore:5}}}]};

Object.assign(EXPEDITIONS.find(r=>r.id==='ancientArray'),{orderedEvents:['arrayEntrance','arraySentinelEvent','arrayBarrier','prepareCamp','gatekeeper'],desc:'断碑辨阵 → 铜傀巡卫 → 锁灵石门 → 营地整备 → 盘根古卫。灵石解阵或徒手拆阵，由你决定。'});
Object.assign(EXPEDITIONS.find(r=>r.id==='rainRidge'),{orderedEvents:['rainFerry','rainCraneEvent','rainShrine','rainShelter','rainDuel'],desc:'雾涧渡口 → 惊雨灵鹤 → 雨中残碑 → 山亭整备 → 雾隐剑客。筑基后开放的独立五事件试炼。'});

export function installRouteCosts(Game){
 const resolve=Game.prototype.resolveEvent;
 Game.prototype.resolveEvent=function(choiceId){
  const event=this.currentEvent(),choice=event?.choices?.find(c=>c.id===choiceId);
  if(choice?.cost){if(this.state.combat||!this.state.expedition?.active)return;
   if(!this.canPay(choice.cost)){this.state.notice='灵石不足，无法采用这个办法；可以选择不消耗资源的方案。';return;}
   this.pay(choice.cost);
  }
  resolve.call(this,choiceId);
 };
}
