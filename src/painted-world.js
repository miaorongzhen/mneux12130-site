import * as T from 'three';
import {EVENT_POSITIONS} from './world.js';

export const REGION_ART={ancientArray:{paper:'#b9c8ad',leaf:'#6d8b72',accent:'#b6a77f',title:'古阵遗址'},rainRidge:{paper:'#b7cccb',leaf:'#648c87',accent:'#a7b8b1',title:'听雨岭'},emberHollow:{paper:'#cdbf9f',leaf:'#8d9270',accent:'#bf9672',title:'烬火谷'},mirrorPeak:{paper:'#d6e0db',leaf:'#8ca8a3',accent:'#b3c6c9',title:'照心雪关'},skyAltar:{paper:'#c6cbbd',leaf:'#82908c',accent:'#b6a6bf',title:'归云阵心'}};
export function makeRegionCanvas(id){
 const art=REGION_ART[id],c=document.createElement('canvas');c.width=1200;c.height=1400;const g=c.getContext('2d');let seed=107;const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const point=(x,z)=>[(x+30)*20,(z+35)*20];
 g.fillStyle=art.paper;g.fillRect(0,0,1200,1400);
 for(let i=0;i<18000;i++){g.fillStyle=rng()>.5?'#fff9e510':'#34564608';g.fillRect(rng()*1200,rng()*1400,1+rng()*5,1+rng()*3);}
 // Soft mountain silhouettes and a river frame the shared, readable route.
 for(let i=0;i<7;i++){g.fillStyle=i%2?'#6e8e7b18':'#f7f4dd24';g.beginPath();g.moveTo(-100,i*230);g.bezierCurveTo(250,i*230-330,600,i*230+180,1300,i*230-210);g.lineTo(1300,i*230+100);g.lineTo(-100,i*230+300);g.fill();}
 g.strokeStyle=id==='mirrorPeak'?'#b4cccf':'#83aaa0';g.lineWidth=54;g.lineCap='round';g.beginPath();g.moveTo(1040,1450);g.bezierCurveTo(970,1050,1110,700,990,-30);g.stroke();g.strokeStyle='#e4ecdb70';g.lineWidth=4;g.stroke();
 const points=[[0,18],...EVENT_POSITIONS];g.beginPath();points.forEach(([x,z],i)=>{const [u,v]=point(x,z);i?g.lineTo(u,v):g.moveTo(u,v);});g.strokeStyle='#6b806b30';g.lineWidth=106;g.stroke();g.strokeStyle='#e1d5ad';g.lineWidth=88;g.stroke();g.strokeStyle='#f6edcd75';g.lineWidth=65;g.stroke();
 for(let i=0;i<130;i++){const x=80+rng()*1040,y=40+rng()*1320;g.fillStyle='#5a746620';g.beginPath();g.ellipse(x,y+15,12+rng()*17,6+rng()*5,0,0,7);g.fill();g.strokeStyle='#71816a50';g.lineWidth=1;g.beginPath();g.moveTo(x,y+10);g.lineTo(x-4,y-4);g.moveTo(x,y+10);g.lineTo(x+7,y-8);g.stroke();}
 function tree(x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#38594922';g.beginPath();g.ellipse(12,17,48,14,-.2,0,7);g.fill();g.strokeStyle='#625f49';g.lineWidth=6;g.beginPath();g.moveTo(0,10);g.quadraticCurveTo(-8,-35,4,-88);g.stroke();for(let j=0;j<4;j++){g.fillStyle=j%2?art.leaf:'#91a184';g.strokeStyle='#42685770';g.lineWidth=1.5;g.beginPath();g.ellipse(Math.sin(j*3)*17,-38-j*17,44-j*5,20-j,Math.sin(j)*.15,0,7);g.fill();g.stroke();g.strokeStyle='#d8dec05c';g.beginPath();g.ellipse(Math.sin(j*3)*17-7,-42-j*17,28-j*3,10,0,3.2,5.8);g.stroke();}g.restore();}
 for(let i=0;i<76;i++){const x=(i%2?120:1050)+(rng()-.5)*170,y=100+rng()*1300;tree(x,y,.65+rng()*.8);}
 EVENT_POSITIONS.forEach(([x,z],i)=>{const [u,v]=point(x,z);g.fillStyle='#f2e6bc';g.strokeStyle='#7f8e71';g.lineWidth=2;g.beginPath();g.ellipse(u,v,63,31,0,0,7);g.fill();g.stroke();if(id==='ancientArray'||id==='skyAltar'){g.strokeStyle=art.accent;g.lineWidth=4;g.beginPath();g.ellipse(u,v,49,23,0,0,7);g.stroke();for(let k=0;k<6;k++){const a=k*Math.PI/3;g.fillStyle='#879b88';g.fillRect(u+Math.cos(a)*59-5,v+Math.sin(a)*30-22,10,22);}}else if(id==='mirrorPeak'){g.fillStyle='#f2f3e8';g.beginPath();g.moveTo(u-43,v-4);g.lineTo(u-14,v-52);g.lineTo(u+20,v-12);g.fill();}else{g.fillStyle='#929b80';g.beginPath();g.ellipse(u-27,v-7,24,12,-.4,0,7);g.fill();g.fillStyle=art.accent;g.fillRect(u+18,v-28,8,29);g.fillRect(u+9,v-34,26,8);}});
 for(let i=0;i<24;i++)tree(100+rng()*1000,70+rng()*1300,.45+rng()*.35);
 return c;
}
export function installPaintedWorld(World){const build=World.prototype.buildForest,blocked=World.prototype.blocked,update=World.prototype.update,sect=World.prototype.buildSect;
 function camera(w){const aspect=w.container.clientWidth/w.container.clientHeight;const h=Math.max(39,57/aspect),width=h*aspect,focus=Math.max(-12,Math.min(8,w.player.position.z*.5-3));Object.assign(w.camera,{left:-width/2,right:width/2,top:h/2,bottom:-h/2});w.camera.position.set(0,60,focus+.001);w.camera.up.set(0,0,-1);w.camera.lookAt(0,0,focus);w.camera.updateProjectionMatrix();w.camera.updateMatrixWorld();}
 World.prototype.buildSect=function(){this.regionPainted=false;sect.call(this);};
 World.prototype.buildForest=function(route,events){this.regionPainted=false;build.call(this,route,events);if(!REGION_ART[route.id])return;this.clear();this.mode='forest';this.painted=true;this.paintedValley=false;this.regionPainted=true;this.scene.fog=null;this.scene.background.set(REGION_ART[route.id].paper);
  const tex=new T.CanvasTexture(makeRegionCanvas(route.id));tex.colorSpace=T.SRGBColorSpace;const plane=new T.Mesh(new T.PlaneGeometry(60,70),new T.MeshBasicMaterial({map:tex}));plane.rotation.x=-Math.PI/2;plane.position.y=-.1;this.land.add(plane);this.label('home','返回宗门','结束当前历练',0,.2,18);
  route.eventIds.forEach((id,i)=>{if(i<route.eventIndex)return;const[x,z]=EVENT_POSITIONS[i];this.label('event-'+i,events[id].title,i===route.eventIndex?'当前事件 · 点击前往':'前方事件 · 沿山路继续',x,.2,z);});this.player.position.set(0,0,14);this.player.children.forEach(o=>o.visible=false);if(this.paintedPlayer)this.paintedPlayer.visible=true;camera(this);
 };
 World.prototype.blocked=function(x,z){return this.regionPainted?(Math.abs(x)>24||z>23||z<-30):blocked.call(this,x,z);};
 World.prototype.update=function(dt,time){update.call(this,dt,time);if(!this.regionPainted)return;camera(this);for(const a of this.anchors){const v=a.point.clone().project(this.camera);a.el.style.left=(v.x*.5+.5)*this.container.clientWidth+'px';a.el.style.top=(-v.y*.5+.5)*this.container.clientHeight+'px';}};
}
