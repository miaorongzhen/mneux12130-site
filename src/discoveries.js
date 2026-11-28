import * as T from 'three';
import {GENERATED_REGIONS,regionPoint} from './generated-regions.js';
import {addRealmProgress} from './systems/realm.js';
export const DISCOVERIES={
 pineValley:{name:'松下旧笺',mark:'笺',x:2,z:7,text:'一张被松脂封住的旧笺：“下山三年，见人间苦乐；归来一日，才知所修何道。”落款是年轻时的顾长老。',reward:{spirit:6,root:2}},
 ancientArray:{name:'断阵铜铃',mark:'铃',x:3,z:-2,text:'铜铃上刻着旧时守阵弟子的名字。阵法仍在运转，名字却无人记起。你把铜铃收好，决定带回山门。',reward:{ore:4}},
 rainRidge:{name:'听雨剑痕',mark:'痕',x:-2,z:6,text:'桥侧留着一排剑痕。最后一式没有斩下，而是收成一个小小的“归”字。陆衡也曾在这里迟疑。',reward:{spirit:8}},
 emberHollow:{name:'未熄的小炉',mark:'炉',x:3,z:5,text:'矿工把最后一块火石留给了村里的孩子。你用灵息重新点燃小炉，炉火映亮墙上稚拙的仙人画。',reward:{herb:4}},
 mirrorPeak:{name:'雪中无字碑',mark:'碑',x:-3,z:4,text:'碑面原本无字，指尖触上却浮现一句话：不必成为另一个人，才能走向远方。你静坐片刻，雪声渐远。',reward:{root:4}},
 skyAltar:{name:'祖师的残灯',mark:'灯',x:3,z:5,text:'残灯下留着半张山河图。宗门与村庄曾被同一条河连接，后来有人在图上画了一道墙。你把那条河记了下来。',reward:{spirit:12}}
};
export function discover(game){const route=game.state.expedition,c=game.state.cultivator,d=DISCOVERIES[route?.id];if(!d||!route.active||game.state.combat||game.state.battleResult)return null;c.discoveries??={};if(c.discoveries[route.id])return null;c.discoveries[route.id]=true;for(const[k,v]of Object.entries(d.reward))c.resources[k]+=v;addRealmProgress(c,15);game.state.notice='发现「'+d.name+'」：修为 +15，材料已收好。';game.persist();return d;}
export function discoveriesView(c){const ids=Object.keys(c.discoveries||{}).filter(id=>c.discoveries[id]&&DISCOVERIES[id]);return '<section class="bonds"><p class="overline">山河拾遗 · '+ids.length+' / 6</p><h2>路旁也有故事</h2><p>历练地图中可寻找支路上的金色标记。每处发现仅奖励一次，文字会永久保留在这里。</p>'+ids.map(id=>'<details><summary>'+DISCOVERIES[id].name+'</summary><p>'+DISCOVERIES[id].text+'</p></details>').join('')+'</section>';}
export function installDiscoveries(World,game){const build=World.prototype.buildForest;World.prototype.buildForest=function(route,events){build.call(this,route,events);const d=DISCOVERIES[route.id];if(!d||game.state.cultivator?.discoveries?.[route.id])return;
  // The painted valley follows a tight walkable spline: place its clue at an existing event clearing.
  const clue=GENERATED_REGIONS[route.id]?.points?.[0],p=clue?regionPoint(route.id,...clue):null;const x=p?p.x:route.id==='pineValley'?-3.6:d.x,z=p?p.z:route.id==='pineValley'?6.12:d.z;
  const ring=new T.Mesh(new T.RingGeometry(.65,.8,40),new T.MeshBasicMaterial({color:0xe6cb78,transparent:true,opacity:.8}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.09,z);this.land.add(ring);this.label('discovery',d.name,'山河拾遗 · 点击探查',x,.3,z);if(clue)this.anchors.at(-1).el.style.marginTop='68px';
 };}
