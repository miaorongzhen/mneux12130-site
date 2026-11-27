import {ENEMIES,TRIAL_EVENTS,EXPEDITIONS,SPELL_DEFS,TECHNIQUE_DEFS} from './data.js';
import {addRealmProgress} from './systems/realm.js';

// Additive content: old saves, spell IDs and the original valley remain valid.
ENEMIES.valleyGuardian={id:'valleyGuardian',name:'盘根古卫',title:'古阵遗址 · 守阵者',mark:'阵',hp:88,attack:12,reward:{spirit:15,cultivation:45,materials:{ore:4,root:2}},intents:[{type:'guard',value:14,text:'盘根护阵'},{type:'attack',value:15,text:'根刺穿岩'},{type:'attack',value:22,text:'古阵震荡'}]};
ENEMIES.mistSwordsman={id:'mistSwordsman',name:'雾隐剑客',title:'听雨岭 · 试剑者',mark:'剑',hp:110,attack:16,reward:{spirit:22,cultivation:45,materials:{root:3,herb:3}},intents:[{type:'attack',value:14,text:'听雨一剑'},{type:'guard',value:16,text:'藏锋'},{type:'attack',value:26,text:'拨云斩'}]};
SPELL_DEFS.rootWard={id:'rootWard',name:'青藤护元',school:'wood',cost:1,mark:'藤',role:'防守续航',minRealm:0,source:'宗门授业',desc:'获得100%防御的护体，并恢复最大生命的6%。',effects:[{type:'block',ratio:1},{type:'heal',ratio:.06}]};
SPELL_DEFS.rainSword={id:'rainSword',name:'听雨剑式',school:'sword',cost:2,mark:'雨',role:'进攻过牌',minRealm:1,source:'筑基授业',desc:'造成130%攻击伤害，并抽2张神通。',effects:[{type:'damage',ratio:1.3},{type:'draw',amount:2}]};
TRIAL_EVENTS.gatekeeper={id:'gatekeeper',title:'古阵守卫',mark:'阵',kind:'combat',enemy:'valleyGuardian',text:'宗门长老所言的古阵就在前方。守阵者缓缓起身：护体与蓄势交替，留意它的下一式，别把所有真气都用来进攻。'};
TRIAL_EVENTS.rainDuel={id:'rainDuel',title:'听雨试剑',mark:'剑',kind:'combat',enemy:'mistSwordsman',text:'雾中剑客以剑尖划出一道水痕。他先试探、再藏锋，第三式才是杀招。守住这一轮，方能见到归途。'};
TRIAL_EVENTS.prepareCamp={id:'prepareCamp',title:'守阵前夜',mark:'息',kind:'choice',text:'废弃营地里仍有宗门留下的药箱。你可以调息，也可以取走炼制材料。',choices:[{id:'rest',label:'调息备战',text:'恢复全部气血，并获得10修为。',effect:{heal:true,cultivation:10}},{id:'supply',label:'取用材料',text:'获得灵草3、矿石3。',effect:{materials:{herb:3,ore:3}}}]};
TRIAL_EVENTS.rainShrine={id:'rainShrine',title:'雨中残碑',mark:'碑',kind:'choice',text:'残碑上刻着“以守候势，以势破敌”。文字与你的筑基灵息相应。',choices:[{id:'insight',label:'参悟碑文',text:'获得30修为与6灵石。',effect:{cultivation:30,spirit:6}},{id:'restore',label:'温养经脉',text:'恢复全部气血，获得灵根3。',effect:{heal:true,materials:{root:3}}}]};
EXPEDITIONS.push({id:'ancientArray',title:'古阵遗址',mark:'阵',minRealm:0,unlockQuest:'firstJourney',length:5,eventPool:['herbGrove','ancientWell','pineWolfEvent','prepareCamp'],finalEvent:'gatekeeper',desc:'四个准备事件之后挑战盘根古卫。完成整条路线，取得入内门的凭证。'},{id:'rainRidge',title:'听雨岭',mark:'雨',minRealm:1,length:5,eventPool:['rainShrine','herbGrove','stoneSpiritEvent','prepareCamp'],finalEvent:'rainDuel',desc:'筑基后开放。带上新的功法神通，在岭上迎战雾隐剑客。'});

export const QUESTS=[
 {id:'enroll',title:'一 · 入门授业',text:'去藏经阁学习金身篇或锋芒篇，为第一趟历练作准备。',hint:'藏经阁',check:c=>c.learnedTechniques.some(id=>['ironBody','sharpIntent'].includes(id)),reward:{spirit:8,herb:2},spell:'rootWard'},
 {id:'firstJourney',title:'二 · 初探青松',text:'完整走完一次青松谷历练，再回来向宗门复命。',hint:'下山 → 青松谷',check:c=>c.records.expeditions>=1,reward:{spirit:12,ore:3,root:3}},
 {id:'prepare',title:'三 · 炼养根基',text:'炼制并服用任意一枚丹药。返回洞府，把授予的青藤护元带入牌组。',hint:'炼丹阁 / 洞府',check:c=>Object.values(c.pillProgressByRealm||{}).some(r=>Object.values(r).some(v=>v?.uses>0))&&c.deck.some(x=>x.spellId==='rootWard'),reward:{spirit:10,herb:3}},
 {id:'guardian',title:'四 · 古阵凭证',text:'前往古阵遗址，击败盘根古卫并完成路线。',hint:'下山 → 古阵遗址',check:c=>c.campaign?.routes?.ancientArray>0,reward:{spirit:18,ore:4},cultivation:25},
 {id:'foundation',title:'五 · 叩问筑基',text:'修为圆满后在洞府发起渡劫。失败不会结束修行，可以重新准备。',hint:'洞府 → 突破',check:c=>c.realmIndex>=1,reward:{spirit:20,herb:5,root:5},spell:'rainSword'},
 {id:'rain',title:'六 · 听雨归来',text:'筑基后完成听雨岭路线，在雾隐剑客的三式间寻找攻守节奏。',hint:'下山 → 听雨岭',check:c=>c.campaign?.routes?.rainRidge>0,reward:{spirit:30,ore:5,root:5}}
];
export function campaign(c){return c.campaign??=( {claimed:[],routes:{}} );}
export function currentQuest(c){const p=campaign(c);return QUESTS.find(q=>!p.claimed.includes(q.id));}
export function claimQuest(game){const c=game.state.cultivator,q=currentQuest(c);if(!q||!q.check(c)||game.state.combat||game.state.expedition?.active)return false;const p=campaign(c);p.claimed.push(q.id);for(const [key,n]of Object.entries(q.reward))c.resources[key]+=n;if(q.cultivation)addRealmProgress(c,q.cultivation);if(q.spell&&!c.learnedSpells.includes(q.spell)){c.learnedSpells.push(q.spell);c.reserve.push({id:q.spell+'-quest',spellId:q.spell});}game.state.notice='完成「'+q.title+'」。奖励已领取'+(q.spell?'，新神通已放入收藏，请到洞府带入牌组。':'。');game.persist();return true;}
export function routeAvailable(c,route){return c.realmIndex>=(route.minRealm||0)&&(!route.unlockQuest||campaign(c).claimed.includes(route.unlockQuest));}
export function installCampaign(Game){
 const start=Game.prototype.startExpedition;Game.prototype.startExpedition=function(id){const def=EXPEDITIONS.find(r=>r.id===id)||EXPEDITIONS[0];if(!routeAvailable(this.state.cultivator,def)){this.state.notice='这条路线尚未开放，请先完成宗门任务或提升境界。';return;}start.call(this,def.id);};
 const finish=Game.prototype.finishEvent;Game.prototype.finishEvent=function(){const route=this.state.expedition,final=route&&route.eventIndex===route.eventIds.length-1;finish.call(this);if(final&&route.completed){const p=campaign(this.state.cultivator);p.routes[route.id]=(p.routes[route.id]||0)+1;this.persist();}};
}
