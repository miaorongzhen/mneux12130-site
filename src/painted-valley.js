import * as T from 'three';
import {toWorld} from './painted-sect.js';
export const VALLEY_POINTS=[[.44,.88],[.36,.67],[.52,.53],[.38,.37],[.59,.23]];
const pathPoints=[[.48,.96],[.44,.88],[.30,.76],[.36,.67],[.53,.59],[.52,.53],[.38,.46],[.35,.40],[.38,.37],[.55,.30],[.60,.26],[.59,.23],[.59,.19]];
export function valleyWalkable(x,z){const p={x:x/60+.5,y:z/36+.5};
 for(let i=0;i<pathPoints.length-1;i++){const [ax,ay]=pathPoints[i],[bx,by]=pathPoints[i+1];const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((p.x-ax)*dx+(p.y-ay)*dy)/(dx*dx+dy*dy)));if(Math.hypot((p.x-ax-t*dx)*1.65,p.y-ay-t*dy)<.065)return true;}return false;}
export function installPaintedValley(World){
 const forest=World.prototype.buildForest,blocked=World.prototype.blocked;
 World.prototype.buildForest=function(route,events){
  this.paintedValley=false;forest.call(this,route,events);if(route.id!=='pineValley')return;
  this.clear();this.mode='forest';this.painted=true;this.paintedValley=true;this.scene.fog=null;
  const tex=new T.TextureLoader().load('/art/pine-valley.webp',undefined,undefined,()=>{this.paintedValley=false;forest.call(this,route,events);});tex.colorSpace=T.SRGBColorSpace;
  const plane=new T.Mesh(new T.PlaneGeometry(60,36),new T.MeshBasicMaterial({map:tex}));plane.rotation.x=-Math.PI/2;plane.position.y=-.1;this.land.add(plane);
  const home=toWorld(.48,.94);this.label('home','返回宗门','结束本次历练',home.x,.2,home.z);
  route.eventIds.forEach((id,i)=>{const [u,v]=VALLEY_POINTS[i],p=toWorld(u,v),ev=events[id];const done=i<route.eventIndex;const ring=new T.Mesh(new T.RingGeometry(.48,.65,32),new T.MeshBasicMaterial({color:done?0x88967b:i===route.eventIndex?0xd2ba6c:0x8fa084,transparent:true,opacity:.9}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,.04,p.z);this.land.add(ring);if(!done)this.label('event-'+i,ev.title,i===route.eventIndex?'当前事件 · 点击前往':'前方事件 · 沿山路继续',p.x,.2,p.z);});
  const spawn=toWorld(.47,.93);this.player.position.set(spawn.x,0,spawn.z);this.player.children.forEach(o=>o.visible=false);if(this.paintedPlayer)this.paintedPlayer.visible=true;
 };
 const sect=World.prototype.buildSect;World.prototype.buildSect=function(){this.paintedValley=false;sect.call(this);};
 World.prototype.blocked=function(x,z){return this.paintedValley?!valleyWalkable(x,z):blocked.call(this,x,z);};
}


