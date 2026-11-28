export function objectives(id,c){
 const later={ember:['完成烬火谷，带回灵脉拓印',c.campaign?.routes?.emberHollow>0],golden:['在洞府突破至金丹',c.realmIndex>=2],mirror:['完成照心雪关，取得阵心钥匙',c.campaign?.routes?.mirrorPeak>0],homecoming:['完成归云阵心并选择灵脉归宿',!!c.chronicle?.ending]};if(later[id])return [later[id]];
 const pills=Object.values(c.pillProgressByRealm||{}).some(r=>Object.values(r).some(v=>v?.uses>0));
 return ({enroll:[['学习金身篇或锋芒篇',c.learnedTechniques.some(x=>['ironBody','sharpIntent'].includes(x))]],firstJourney:[['完整完成一次青松谷历练',c.records.expeditions>=1]],prepare:[['炼制并服用任意丹药',pills],['把青藤护元带入当前牌组',c.deck.some(x=>x.spellId==='rootWard')]],guardian:[['完成古阵遗址全部事件并战胜古卫',c.campaign?.routes?.ancientArray>0]],foundation:[['在洞府渡劫，成功进入筑基',c.realmIndex>=1]],rain:[['完成听雨岭全部事件并战胜剑客',c.campaign?.routes?.rainRidge>0]]})[id]||[];
}
