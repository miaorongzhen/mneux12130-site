import {SPELL_DEFS} from './data.js';
import {chronicle,PEOPLE} from './chronicle.js';

export const COMPANIONS={
 elder:{name:'顾长老',title:'一卷未寄的家书',requirement:'完成一次历练，交谈三次',ready:c=>c.records.expeditions>=1,spell:'stillMountain',line:'我也曾以为，守住山门便是守住所有人。后来发现，弟子下山时回头看见的灯，比山门更要紧。替我把这卷书带到更远的地方吧。',effect:'每回合开始获得 3 点护体'},
 healer:{name:'沈苓',title:'药庐的第一盏灯',requirement:'炼制并服用一枚丹药，交谈三次',ready:c=>Object.values(c.pillProgressByRealm||{}).some(r=>Object.values(r).some(x=>x.uses>0)),spell:'springRain',line:'你用仙家的丹方救了山下的人。药庐缺的从来不只是药材，还缺一个愿意留下来的人。此后你出远门，我会替你备好药囊。',effect:'每回合开始恢复 3 点气血'},
 swordsman:{name:'陆衡',title:'山门外的一场雪',requirement:'完成古阵遗址，交谈三次',ready:c=>c.campaign?.routes?.ancientArray>0,spell:'partingBlade',line:'我总以为走出山门就意味着背弃师门。看着你来回这么多次，才知道下山也是为了归来。下一段路，让我的剑陪你。',effect:'每场战斗开始使敌方获得 2 层破绽'}
};
Object.assign(SPELL_DEFS,{
 stillMountain:{id:'stillMountain',name:'不动山',school:'common',cost:2,mark:'山',role:'蓄势护体',minRealm:0,source:'顾长老赠书',desc:'获得180%防御+6护体，抽1张牌。',effects:[{type:'block',ratio:1.8,flat:6},{type:'draw',amount:1}]},
 springRain:{id:'springRain',name:'春雨生',school:'wood',cost:1,mark:'生',role:'疗愈过牌',minRealm:0,source:'沈苓药囊',desc:'恢复最大气血18%，抽1张牌。',effects:[{type:'heal',ratio:.18},{type:'draw',amount:1}]},
 partingBlade:{id:'partingBlade',name:'送君剑',school:'sword',cost:1,mark:'别',role:'破绽连击',minRealm:0,source:'陆衡赠剑',desc:'施加1层破绽，再造成90%攻击伤害。',effects:[{type:'expose',amount:1},{type:'damage',ratio:.9}]}
});
export function bonds(c){const p=chronicle(c);p.completedBonds=Array.isArray(p.completedBonds)?[...new Set(p.completedBonds.filter(id=>Object.hasOwn(COMPANIONS,id)))]:[];if(!p.completedBonds.includes(p.companion))p.companion=null;return p;}
export function bondAction(game,action,id){const c=game.state.cultivator;if(!c||game.state.combat||game.state.expedition?.active||game.state.battleResult)return false;const p=bonds(c),n=COMPANIONS[id];if(!n)return false;
 if(action==='bond'&&!p.completedBonds.includes(id)&&p.relations[id]>=3&&n.ready(c)){p.completedBonds.push(id);if(!c.learnedSpells.includes(n.spell)){c.learnedSpells.push(n.spell);c.reserve.push({id:n.spell+'-bond',spellId:n.spell});}p.day++;game.state.notice=n.name+'：'+n.line;}
 else if(action==='companion'&&p.completedBonds.includes(id)){p.companion=p.companion===id?null:id;game.state.notice=p.companion?n.name+'的信物已佩戴。每场战斗开始锁定效果。':'已收起同行信物。';}else return false;game.persist();return true;
}
export function dialogue(c,id){const p=bonds(c),n=PEOPLE[id];if(p.completedBonds.includes(id))return COMPANIONS[id].line;if(c.chronicle?.ending)return '山河终于安宁。往后的日子，我们慢慢走。';if(c.campaign?.routes?.emberHollow)return id==='elder'?'阵法的真相，你已经看见。我不会再阻止你问下去。':id==='healer'?'你带回的拓印证明村民没有说谎。我们终于可以一起想办法。':'护山阵也会伤人……我守着的，到底是什么？';if((p.relations[id]||0)>=2)return id==='elder'?'修行不只在洞府。下山看看，再回来告诉我你看见了什么。':id==='healer'?'下次煎药时，记得先温炉，再放灵草。心急会把救命的药熬苦。':'古阵第三次亮起时，别逞强。留一式护体，我等你回来。';return n.line;}
export function bondsView(c){const p=bonds(c);return '<section class="bonds"><p class="overline">故人 · 同行信物</p><h2>山路不必独行</h2><p>三次交谈后，完成故人的托付可获得专属神通与同行信物。可佩戴一件信物，战斗开始时锁定。</p><div class="people-grid">'+Object.entries(COMPANIONS).map(([id,n])=>{const done=p.completedBonds.includes(id),ready=(p.relations[id]||0)>=3&&n.ready(c);return '<article><small>'+n.name+' · 相知 '+(p.relations[id]||0)+'</small><h3>'+n.title+'</h3><p>'+dialogue(c,id)+'</p><p>'+n.requirement+'</p><small>信物：'+n.effect+'</small><button data-bond="'+(done?'companion':'bond')+'" data-id="'+id+'" '+(!done&&!ready?'disabled':'')+'>'+(done?(p.companion===id?'✓ 同行中 · 收起信物':'佩戴同行信物'):ready?'完成托付 · 领取神通':'尚未完成托付')+'</button></article>';}).join('')+'</div></section>';}
