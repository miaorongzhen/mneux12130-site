import {ENEMIES,TRIAL_EVENTS,EXPEDITIONS,SPELL_DEFS} from './data.js';
import {QUESTS,campaign} from './campaign.js';
import {addRealmProgress} from './systems/realm.js';
import {actualStats} from './systems/cultivator.js';

const chapters=[
 ['emberHollow','烬火谷','rain',1,'噬火山魈',138,17,'山下灯火','村落的地火正在熄灭。药师沈苓发现，每当宗门灵气高涨，村里的井水便愈发寒冷。','逆流灵脉','你沿矿井追查，发现地底灵气正被护山阵吸向云山宗。沈苓问：修行若只为长生，山下的人又该向谁求救？'],
 ['mirrorPeak','照心雪关','golden',2,'照心之影',165,20,'师兄拦路','陆衡等在雪关。他承认护山阵在抽取山下灵脉，但拆阵也会唤醒百年旧劫。他要你先证明自己能承担后果。','照心问道','雪中浮现初入山门的自己。你曾以为境界越高，困惑便越少。如今握住力量，必须回答力量应该用在哪里。'],
 ['skyAltar','归云阵心','mirror',2,'失序守山人',205,24,'重返旧山','沈苓安顿村民，陆衡疏散外门。你走入阵心：百年来守护宗门的愿望，已经变成不肯松手的执念。','百年回声','祖师的声音从阵中传来：我只愿给弟子一个不必流离的家。可一个家不该靠另一个家的枯萎来维持。']
];
for(const [id,title,unlockQuest,minRealm,name,hp,attack,t1,s1,t2,s2]of chapters){
 ENEMIES[id+'Boss']={id:id+'Boss',name,title:title+' · 灵脉之争',mark:'劫',hp,attack,reward:{spirit:32,cultivation:48,materials:{herb:4,ore:4,root:4}},intents:[{type:'attack',value:attack,text:'试探灵息'},{type:'guard',value:18,text:'收势凝元'},{type:'attack',value:attack+12,text:'灵潮倾落'}]};
 if(id==='emberHollow')ENEMIES[id+'Boss'].intents=[{type:'attack',value:16,text:'炉火扑面'},{type:'guard',value:10,text:'余烬收拢'},{type:'attack',value:32,text:'地火喷涌'}];
 if(id==='mirrorPeak')ENEMIES[id+'Boss'].intents=[{type:'guard',value:24,text:'冰镜映身'},{type:'attack',value:25,text:'照心一剑'},{type:'attack',value:18,text:'残影追击'}];
 if(id==='skyAltar')ENEMIES[id+'Boss'].intents=[{type:'attack',value:18,text:'守山旧誓'},{type:'guard',value:20,text:'聚拢灵脉'},{type:'attack',value:36,text:'百年灵潮'}];
 const scene=(key,label,text)=>{TRIAL_EVENTS[key]={id:key,title:label,text,mark:'缘',kind:'choice',choices:[{id:'insight',label:'驻足参悟',text:'获得30修为与8灵石。',effect:{cultivation:30,spirit:8}},{id:'aid',label:'疏通支脉，救助生灵',text:'恢复全部气血，获得灵草4、灵根3。',effect:{heal:true,materials:{herb:4,root:3}}}]};};
 scene(id+'Entrance',t1,s1);scene(id+'Truth',t2,s2);scene(id+'Return','归途有灯','你收起完整的灵脉拓印。山路尽头，仍有人点灯等你归来。答案还未明了，但你已不再独行。');
 TRIAL_EVENTS[id+'Battle']={id:id+'Battle',title:name,mark:'战',kind:'combat',enemy:id+'Boss',text:'对手先试探、再凝元，第三式最为猛烈。利用防守回合恢复与过牌，留出护体迎接灵潮。'};
 EXPEDITIONS.push({id,title,mark:'山',unlockQuest,minRealm,length:5,eventPool:[],orderedEvents:[id+'Entrance',id+'Truth','prepareCamp',id+'Battle',id+'Return'],desc:s1});
}
SPELL_DEFS.cloudReturn={id:'cloudReturn',name:'归云一剑',school:'sword',cost:2,mark:'归',role:'攻守兼备',minRealm:1,source:'山下灯火',desc:'造成160%攻击伤害，获得80%防御护体。',effects:[{type:'damage',ratio:1.6},{type:'block',ratio:.8}]};
QUESTS.push(
 {id:'ember',title:'七 · 山下灯火',text:'完成烬火谷，查清地火衰竭的真相。',hint:'行记 → 烬火谷',check:c=>campaign(c).routes.emberHollow>0,reward:{spirit:35,herb:6,ore:6},cultivation:45,spell:'cloudReturn'},
 {id:'golden',title:'八 · 丹心初成',text:'整备功法与法器，在洞府突破至金丹。',hint:'洞府 → 突破',check:c=>c.realmIndex>=2,reward:{spirit:40,herb:6,root:6}},
 {id:'mirror',title:'九 · 雪关照心',text:'完成照心雪关，从陆衡手中取得阵心钥匙。',hint:'行记 → 照心雪关',check:c=>campaign(c).routes.mirrorPeak>0,reward:{spirit:45,ore:6,root:6}},
 {id:'homecoming',title:'终 · 归山',text:'完成归云阵心，回到宗门，决定灵脉的归宿。',hint:'归云阵心 → 选择结局',check:c=>!!c.chronicle?.ending,reward:{spirit:60,herb:10,ore:10,root:10}}
);
export const ENDINGS={share:{title:'万家灯火',text:'你拆去抽取灵脉的主阵，重建连接村落与宗门的支脉。云山宗失去独占灵气的优势，却迎来愿意主动留下的人。沈苓在山门外开起药庐，陆衡教孩子们辨认星辰。你仍在修行，也终于知道为何修行。'},guard:{title:'长明守山',text:'你将金丹灵息接入阵心，代替山下灵脉承担护山之力。宗门与村庄都得以安宁，你则成为新一代守山人。陆衡每月带来山下的消息，沈苓送来四季不同的药茶。长生从此有了具体的重量。'}};
export function chronicle(c){if(!c.chronicle||typeof c.chronicle!=='object'||Array.isArray(c.chronicle))c.chronicle={};const p=c.chronicle;const count=v=>Math.max(0,Math.min(1000000,Math.floor(Number(v)||0)));p.day=Math.max(1,count(p.day));if(!p.relations||typeof p.relations!=='object'||Array.isArray(p.relations))p.relations={};for(const id of ['elder','healer','swordsman'])p.relations[id]=count(p.relations[id]);if(!['share','guard'].includes(p.ending))p.ending=null;return p;}
export function chooseEnding(game,id){const c=game.state.cultivator,p=chronicle(c);if(!ENDINGS[id]||!campaign(c).routes.skyAltar||p.ending||game.state.combat||game.state.expedition?.active)return false;p.ending=id;game.state.notice=ENDINGS[id].title+' · 第一部已完成，可继续游历。';game.persist();return true;}
export const PEOPLE={elder:{name:'顾长老',role:'宗门执教',line:'修为是走过的路，不会替你选择方向。',gift:{spirit:3}},healer:{name:'沈苓',role:'山下药师',line:'山上多一位仙人，但愿山下少一个病人。',gift:{herb:2}},swordsman:{name:'陆衡',role:'守山师兄',line:'你若找到另一条路，就带我看看。',gift:{ore:2}}};
export function spendDay(game,action,id){const c=game.state.cultivator;if(!c||game.state.combat||game.state.expedition?.active||game.state.battleResult)return false;const p=chronicle(c);if(action==='rest'){c.hp=actualStats(c).maxHp;addRealmProgress(c,12);game.state.notice='静修一日，恢复气血，获得12修为。';}else if(action==='talk'&&PEOPLE[id]){const n=PEOPLE[id];p.relations[id]=(p.relations[id]||0)+1;for(const [k,v]of Object.entries(n.gift))c.resources[k]+=v;game.state.notice=n.name+'：'+n.line;}else return false;p.day++;game.persist();return true;}
export function chronicleView(c){const p=chronicle(c),end=ENDINGS[p.ending];return '<section class="chronicle"><p class="overline">归山 · 第一部 / 山中第 '+p.day+' 日</p><h2>'+(end?end.title:'一介凡骨，亦可护住人间')+'</h2><p>'+(end?end.text:'护山阵的光照亮宗门，也投下山外的阴影。追寻灵脉的真相，在选择中找到自己的道。')+'</p><progress value="'+campaign(c).claimed.length+'" max="'+QUESTS.length+'"></progress>'+(campaign(c).routes.skyAltar&&!end?'<h3>灵脉的归宿 · 此选择将永久记入存档</h3>'+Object.entries(ENDINGS).map(([id,e])=>'<button data-life="ending" data-id="'+id+'">'+e.title+' · '+(id==='share'?'共享灵脉，重建宗门':'以自身灵息守护山河')+'</button>').join(''):'')+'<h3>山中生活</h3><button data-life="rest">静修一日 · 恢复气血 / 修为 +12</button><div class="people-grid">'+Object.entries(PEOPLE).map(([id,n])=>'<article><small>'+n.role+'</small><h3>'+n.name+'</h3><p>'+n.line+'</p><small>相知 '+(p.relations[id]||0)+'</small><button data-life="talk" data-id="'+id+'">闲谈一日 · '+(id==='elder'?'灵石 +3':id==='healer'?'灵草 +2':'矿石 +2')+'</button></article>').join('')+'</div></section>';}
