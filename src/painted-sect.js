import * as T from 'three';
import {illustration} from './illustrations.js';
// Coordinates are normalized against the actual painted image, not the old 3D map.
export const PAINTED_PLACES=[
 ['hall','宗门大殿','宗门总览',.59,.38],['forge','炼器阁','器谱 · 法器',.31,.43],
 ['alchemy','炼丹阁','炼丹 · 根基',.79,.45],['library','藏经阁','功法 · 神通',.31,.70],
 ['cave','洞府','修行 · 牌组',.77,.68],['gate','青松谷','下山历练',.43,.86]
];
const boundary=[[.29,.42],[.40,.37],[.65,.35],[.80,.43],[.80,.70],[.59,.77],[.49,.93],[.35,.93],[.35,.79],[.24,.74],[.24,.47]];
export const toWorld=(u,v)=>({x:(u-.5)*60,z:(v-.5)*36});
export function paintedWalkable(x,z){const u=x/60+.5,v=z/36+.5;let inside=false;for(let i=0,j=boundary.length-1;i<boundary.length;j=i++){const a=boundary[i],b=boundary[j];if((a[1]>v)!==(b[1]>v)&&u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
export function installPaintedSect(World){
 const build=World.prototype.buildSect,forest=World.prototype.buildForest,blocked=World.prototype.blocked,resizeMarker=Symbol('resize');
 function camera(world){const w=world.container.clientWidth,h=world.container.clientHeight,aspect=w/h;let width=62,height=width/aspect;if(height<38){height=38;width=height*aspect;}Object.assign(world.camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});world.camera.position.set(0,60,.001);world.camera.up.set(0,0,-1);world.camera.lookAt(0,0,0);world.camera.updateProjectionMatrix();world.camera.updateMatrixWorld();}
 function player(world,painted){world.player.children.forEach(o=>{o.visible=!painted;});if(world.paintedPlayer)world.paintedPlayer.visible=painted;}
 World.prototype.buildSect=function(){
  // Keep the old scene available as an automatic fallback if the asset fails.
  build.call(this);this.clear();this.mode='sect';this.painted=true;this.scene.fog=null;
  const texture=new T.TextureLoader().load('/art/sect-courtyard.webp',undefined,undefined,()=>{this.painted=false;build.call(this);player(this,false);this.scene.fog=new T.Fog('#b7c9c5',48,115);});texture.colorSpace=T.SRGBColorSpace;
  const plane=new T.Mesh(new T.PlaneGeometry(60,36),new T.MeshBasicMaterial({map:texture}));plane.rotation.x=-Math.PI/2;plane.position.y=-.1;this.land.add(plane);
  for(const [id,title,sub,u,v]of PAINTED_PLACES){const p=toWorld(u,v);this.label(id,title,sub,p.x,.2,p.z);}
  const p=toWorld(.45,.70);this.player.position.set(p.x,0,p.z);
  if(!this.paintedPlayer){const svg=illustration('cultivator').replace('<svg ','<svg width="100" height="110" xmlns="http://www.w3.org/2000/svg" ');const tex=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));tex.colorSpace=T.SRGBColorSpace;this.paintedPlayer=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthTest:false}));this.paintedPlayer.scale.set(1.35,1.8,1);this.paintedPlayer.renderOrder=5;this.scene.add(this.paintedPlayer);}
  player(this,true);camera(this);
  if(!this[resizeMarker]){window.addEventListener('resize',()=>{if(this.painted)camera(this);});this[resizeMarker]=true;}
 };
 World.prototype.buildForest=function(...args){this.painted=false;this.camera.up.set(0,1,0);this.scene.fog=new T.Fog('#b7c9c5',48,115);this.resize();forest.apply(this,args);player(this,false);};
 World.prototype.blocked=function(x,z){return this.painted?!paintedWalkable(x,z):blocked.call(this,x,z);};
 const update=World.prototype.update;
 World.prototype.update=function(dt,time){update.call(this,dt,time);if(!this.painted)return;camera(this);this.paintedPlayer.position.copy(this.player.position);this.paintedPlayer.position.y=1.1;
  for(const a of this.anchors){const v=a.point.clone().project(this.camera);a.el.style.left=(v.x*.5+.5)*this.container.clientWidth+'px';a.el.style.top=(-v.y*.5+.5)*this.container.clientHeight+'px';}
 };
}
