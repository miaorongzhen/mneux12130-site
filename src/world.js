import * as T from 'three';
import { findPath } from './navigation.js';

export const PLACES = [
 {id:'hall',name:'宗门大殿',sub:'山门总览',x:0,z:-10,color:0x415d60},
 {id:'library',name:'藏经阁',sub:'功法 · 神通',x:-12,z:-3,color:0x416365},
 {id:'cave',name:'洞府',sub:'修行 · 牌组 · 突破',x:12,z:-3,color:0x536b62},
 {id:'alchemy',name:'炼丹阁',sub:'丹药 · 根基',x:-12,z:10,color:0x77604e},
 {id:'forge',name:'炼器阁',sub:'器谱 · 法器',x:12,z:10,color:0x565c69},
 {id:'gate',name:'青松谷',sub:'下山历练',x:0,z:19,color:0x547d6c}
];
export const EVENT_POSITIONS=[[-8,10],[7,2],[-7,-7],[8,-15],[0,-24]];
export class World {
 constructor(container,labels,onInteract){
  this.container=container;this.labels=labels;this.onInteract=onInteract;this.mode='sect';this.keys=new Set();this.enabled=true;this.colliders=[];this.anchors=[];this.target=null;
  this.scene=new T.Scene();this.scene.background=new T.Color('#b7c9c5');this.scene.fog=new T.Fog('#b7c9c5',48,115);
  this.camera=new T.OrthographicCamera(-30,30,22,-22,.1,180);
  this.renderer=new T.WebGLRenderer({antialias:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.setClearColor('#b7c9c5');container.append(this.renderer.domElement);
  this.scene.add(new T.HemisphereLight(0xe6f3ee,0x50645a,2.5));const sun=new T.DirectionalLight(0xffe6b8,3.1);sun.position.set(-18,32,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40});sun.shadow.bias=-.0005;this.scene.add(sun);
  this.land=new T.Group();this.scene.add(this.land);this.player=this.makePlayer();this.scene.add(this.player);const marker=new T.Mesh(new T.RingGeometry(.32,.4,32),new T.MeshBasicMaterial({color:0xf4df9f,depthTest:false,transparent:true,opacity:.8}));marker.rotation.x=-Math.PI/2;marker.position.y=.09;marker.renderOrder=10;this.player.add(marker);this.player.position.set(0,0,8);
  this.resize=()=>{let w=container.clientWidth,h=container.clientHeight;this.renderer.setSize(w,h);const span=w<700?26:23;this.camera.left=-span*w/h;this.camera.right=span*w/h;this.camera.top=span;this.camera.bottom=-span;this.camera.updateProjectionMatrix();};window.addEventListener('resize',this.resize);this.resize();
  window.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA'].includes(e.target.tagName))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();this.keys.add(e.key.toLowerCase());if(e.key.toLowerCase()==='e'&&!e.repeat&&this.enabled&&this.nearest)this.onInteract(this.nearest.id);});window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>this.keys.clear());
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);this.renderer.domElement.addEventListener('pointerdown',e=>{if(!this.enabled)return;const r=this.renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),this.camera);const p=new T.Vector3();ray.ray.intersectPlane(plane,p);this.navigateTo(p);});
  this.buildSect();let last=performance.now();const tick=now=>{const dt=Math.min((now-last)/1000,.05);last=now;if(!document.hidden){this.update(dt,now/1000);if(this.enabled||!this.renderedDisabled){this.renderer.render(this.scene,this.camera);this.renderedDisabled=!this.enabled;}}requestAnimationFrame(tick);};requestAnimationFrame(tick);
 }
 navigateTo(goal){this.path=findPath(this.player.position,goal,(x,z)=>this.blocked(x,z));this.target=this.path.shift()||null;}
 material(color){return new T.MeshStandardMaterial({color,roughness:.9});}
 mesh(geo,color,x=0,y=0,z=0,parent=this.land){const m=new T.Mesh(geo,this.material(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 box(w,h,d,color,x,y,z,parent){return this.mesh(new T.BoxGeometry(w,h,d),color,x,y,z,parent);}
 tree(x,z,scale=1){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(scale);this.land.add(g);this.mesh(new T.CylinderGeometry(.18,.28,3,7),0x74624b,0,1.5,0,g);for(let i=0;i<3;i++)this.mesh(new T.ConeGeometry(2-i*.35,3,7),[0x3b6260,0x466f68,0x557c70][i],0,3+i*.95,0,g);}
 rock(x,z,s=1){const m=this.mesh(new T.DodecahedronGeometry(s,0),0x85948a,x,s*.45,z);m.scale.y=.7;}
 label(id,title,sub,x,y,z){const el=document.createElement('button');el.className='place-label';el.innerHTML=`<strong>${title}</strong><small>${sub}</small>`;el.addEventListener('click',()=>{if(!this.enabled)return;const a=this.anchors.find(a=>a.id===id);if(this.player.position.distanceTo(new T.Vector3(a.x,0,a.z))<4.7)this.onInteract(id);else this.navigateTo(a,id);});this.labels.append(el);this.anchors.push({id,x,z,point:new T.Vector3(x,y,z),el});}
 clear(){this.land.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});this.land.clear();this.labels.replaceChildren();this.anchors=[];this.colliders=[];this.target=null;this.path=[];this.keys.clear();}
 building(p){const g=new T.Group();g.position.set(p.x,0,p.z);this.land.add(g);this.box(7,.6,5.5,0x89968b,0,.3,0,g);this.box(6,3.8,4.5,0xd6c7a4,0,2.5,0,g);this.box(6.4,.25,4.7,0x695847,0,4.3,0,g);
  const roof=this.mesh(new T.CylinderGeometry(0,5.2,2,4,1),p.color,0,5.3,0,g);roof.rotation.y=Math.PI/4;roof.scale.z=.8;
  this.box(.22,.2,5.9,0xa69f7c,0,6.35,0,g);this.box(1.3,2.7,.15,0x494c3f,0,1.85,2.3,g);for(const x of [-2.7,2.7]){this.box(.25,3.6,.25,0x765240,x,2.45,2.3,g);this.box(1,.9,.15,0x637c73,x*.59,2.9,2.31,g);}for(let i=0;i<3;i++)this.box(2.6,.2,1,0xaab1a0,0,.15+i*.17,3.4-i*.7,g);
  this.colliders.push({x:p.x,z:p.z,w:3.6,d:2.8});this.label(p.id,p.name,p.sub,p.x,7,p.z+4.8);
 }
 ground(forest=false){this.box(64,1,80,forest?0x819a7c:0x9da98d,0,-.6,-5);this.box(66,3,82,0x697c6b,0,-2.5,-5);for(let i=0;i<45;i++){const x=Math.sin(i*19.7)*31,z=Math.cos(i*7.1)*38-5;if(Math.abs(x)>22||z<-29){this.tree(x,z,.7+(i%5)*.16);if(i%3===0)this.rock(x+1.6,z+2,1.1);}}for(let i=0;i<9;i++){const m=this.mesh(new T.ConeGeometry(14+i%3*2,18+i%4*3,5),0x7c9890,Math.sin(i*3.5)*65,-1,-59-i%3*8);m.rotation.y=i;}}
 buildSect(){this.clear();this.mode='sect';this.ground();this.box(5,.08,41,0xc1bca1,0,.01,0);for(const z of [-3,10])this.box(25,.09,2.2,0xc1bca1,0,.02,z);for(let i=0;i<18;i++)this.box(4.3,.06,.09,0xa2a68f,0,.09,-19+i*2.2);this.mesh(new T.CylinderGeometry(3.7,4,.25,32),0x7f9287,0,.18,4);this.mesh(new T.TorusGeometry(3.3,.06,6,64),0xc5bc8a,0,.36,4).rotation.x=Math.PI/2;
  PLACES.filter(p=>p.id!=='gate').forEach(p=>this.building(p));
  for(const x of [-3,3]){this.box(.55,5,.55,0x6b5b47,x,2.5,19);this.box(1,.3,1,0xadb296,x,0,19);}this.box(7.8,.65,1.3,0x476861,0,5.1,19);this.label('gate','青松谷','下山历练 →',0,6,19);for(const x of [-6,6])for(const z of [3,14]){this.box(.35,1.5,.35,0x70634a,x,.75,z);this.box(.8,.9,.8,0xe2ba78,x,1.9,z);this.box(1,.15,1,0x4e655a,x,2.4,z);}this.player.position.set(0,0,8);
 }
 buildForest(route,events){this.clear();this.mode='forest';this.ground(true);for(let i=0;i<45;i++){const x=Math.sin(i*13)*22,z=Math.cos(i*9)*31-6;if(Math.abs(x)>12)this.tree(x,z,.8+i%4*.18);}for(let i=0;i<24;i++){const z=17-i*1.8,x=Math.sin(i*.6)*5;this.mesh(new T.CylinderGeometry(2.3,2.6,.12,7),0xb2ae8c,x,.01,z);}this.label('home','返回宗门','结束当前路线',0,3,18);
  route.eventIds.forEach((id,i)=>{const [x,z]=EVENT_POSITIONS[i];const ev=events[id];const done=i<route.eventIndex;this.mesh(new T.CylinderGeometry(1.6,1.8,.25,8),done?0x738a77:ev.kind==='combat'?0x9c7160:0xb0a276,x,.2,z);const crystal=this.mesh(new T.OctahedronGeometry(ev.kind==='combat'?1.2:.8),done?0x7f9889:ev.kind==='combat'?0xa45d4d:0xd3c587,x,1.6,z);crystal.rotation.z=.3;if(!done)this.label('event-'+i,ev.title,i===route.eventIndex?'当前事件 · 靠近交互':'沿山路继续探索',x,3.5,z);});this.player.position.set(0,0,14);
 }
 makePlayer(){const g=new T.Group();this.mesh(new T.ConeGeometry(.48,1.5,8),0xe8e5d1,0,.95,0,g);this.mesh(new T.SphereGeometry(.3,12,10),0xd7b994,0,1.93,0,g);this.mesh(new T.SphereGeometry(.32,12,10),0x303c36,0,2.12,-.05,g);this.mesh(new T.SphereGeometry(.15,8,8),0x303c36,0,2.4,-.05,g);this.box(.82,.17,.5,0x4c8883,0,1.15,0,g);this.box(.11,1.4,.13,0x5c7068,.34,1.15,-.28,g);const ring=this.mesh(new T.TorusGeometry(.65,.035,6,32),0xf4da8b,0,.08,0,g);ring.rotation.x=Math.PI/2;return g;}
 blocked(x,z){return Math.abs(x)>26||z>25||z<-32||this.colliders.some(c=>Math.abs(x-c.x)<c.w+.4&&Math.abs(z-c.z)<c.d+.4);}
 update(dt,time){if(this.enabled){let x=0,z=0;if(this.keys.has('w')||this.keys.has('arrowup'))z--;if(this.keys.has('s')||this.keys.has('arrowdown'))z++;if(this.keys.has('a')||this.keys.has('arrowleft'))x--;if(this.keys.has('d')||this.keys.has('arrowright'))x++;if(x||z){this.target=null;this.path=[];}else if(this.target){x=this.target.x-this.player.position.x;z=this.target.z-this.player.position.z;if(Math.hypot(x,z)<.18){this.target=this.path?.shift()||null;x=z=0;}}let len=Math.hypot(x,z);if(len){const step=this.target?Math.min(len,7*dt):7*dt;x=x/len*step;z=z/len*step;const p=this.player.position;if(!this.blocked(p.x+x,p.z))p.x+=x;if(!this.blocked(p.x,p.z+z))p.z+=z;this.player.rotation.y=Math.atan2(x,z);this.player.position.y=Math.sin(time*14)*.04;}}
  const p=this.player.position;const focus=new T.Vector3(p.x*.32,0,p.z*.38-2);this.camera.position.copy(focus).add(new T.Vector3(22,32,29));this.camera.lookAt(focus);this.camera.updateMatrixWorld();this.nearest=null;let distance=4.7;for(const a of this.anchors){const d=Math.hypot(a.x-p.x,a.z-p.z);if(d<distance){distance=d;this.nearest=a;}const v=a.point.clone().project(this.camera);a.el.style.left=`${(v.x*.5+.5)*this.container.clientWidth}px`;a.el.style.top=`${(-v.y*.5+.5)*this.container.clientHeight}px`;a.el.classList.toggle('near',d<4.7);a.el.style.display=v.z>1?'none':'';}
 }
}
