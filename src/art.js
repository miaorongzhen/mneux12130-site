import * as T from 'three';

// All assets are original procedural geometry and seeded canvas textures.
// No remote textures, generated backdrop, or third-party model license required.
const palette={wood:0x655c48,stone:0xa9b3a5,wall:0xe4e0c9,roof:0x486e68,jade:0x789d8b};
export function installArt(World){
 const P=World.prototype;
 P.makePlayer=function(){const g=new T.Group(),body=new T.Group();g.add(body);g.userData.body=body;
  this.mesh(new T.CylinderGeometry(.28,.55,1.25,12),0xe4e5cf,0,.9,0,body);
  this.mesh(new T.CylinderGeometry(.32,.36,.65,10),0x6b9688,0,1.42,0,body);
  for(const side of [-1,1]){const sleeve=this.mesh(new T.ConeGeometry(.23,.85,9),0xd8ddc6,side*.43,1.12,0,body);sleeve.rotation.z=side*.25;this.mesh(new T.SphereGeometry(.12,8,6),0xcfb38b,side*.5,.72,.03,body);}
  for(const side of [-1,1]){const leg=new T.Group();leg.position.set(side*.19,.65,0);this.mesh(new T.CylinderGeometry(.11,.12,.5,7),0x9da994,0,-.23,0,leg);this.box(.23,.13,.38,0x40574e,0,-.52,.06,leg);g.add(leg);g.userData[side<0?'leftLeg':'rightLeg']=leg;}
  this.mesh(new T.SphereGeometry(.285,14,10),0xd7be96,0,1.98,.01,body);const hair=this.mesh(new T.SphereGeometry(.3,14,10),0x354e46,0,2.1,-.05,body);hair.scale.y=.77;this.mesh(new T.SphereGeometry(.14,9,7),0x354e46,0,2.35,-.07,body);this.beam([-.24,2.33,-.07],[.25,2.33,-.07],.025,0xb9b786,body);
  this.box(.7,.1,.57,0xb3ac7b,0,1.16,0,body);this.box(.11,1.25,.13,0x45695d,.35,1.33,-.3,body);this.box(.44,.06,.17,0xc5b984,.35,1.85,-.3,body);
  const ring=this.mesh(new T.TorusGeometry(.65,.024,5,40),0xc9b879,0,.08,0,g);ring.rotation.x=Math.PI/2;return g;
 };
 const clear=P.clear;P.clear=function(){if(this.motes){this.motes.geometry.dispose();this.motes.material.dispose();this.motes=null;}clear.call(this);};
 const update=P.update;
 P.update=function(dt,time){const prev=this.player.position.clone();update.call(this,dt,time);const moving=this.player.position.distanceToSquared(prev)>.00001;const u=this.player.userData;if(u.body){const step=moving?Math.sin(time*11)*.42:0;u.leftLeg.rotation.x=step;u.rightLeg.rotation.x=-step;u.body.rotation.z=moving?Math.sin(time*11)*.025:0;u.body.position.y=moving?Math.abs(Math.sin(time*11))*.045:Math.sin(time*1.7)*.015;}
  if(this.motes){const a=this.motes.geometry.attributes.position;for(let i=0;i<a.count;i++){a.array[i*3]+=.012*dt*Math.sin(time+i);a.array[i*3+1]+=.05*dt;if(a.array[i*3+1]>5)a.array[i*3+1]=.4;}a.needsUpdate=true;}
 };
 const forest=P.buildForest;
 P.buildForest=function(route,events){forest.call(this,route,events);
  // Replace generic encounter crystals with in-world landmarks. Keep the same anchors and rules.
  for(const [i,id] of route.eventIds.entries()){const x=[-8,7,-7,8,0][i],z=[10,2,-7,-15,-24][i];const ev=events[id];const crystal=this.land.children.find(o=>o.geometry?.type==='OctahedronGeometry'&&o.position.x===x&&o.position.z===z);if(crystal){this.land.remove(crystal);crystal.geometry.dispose();crystal.material.dispose();}
   const g=new T.Group();g.position.set(x,0,z);this.land.add(g);
   if(id==='ancientWell'){this.mesh(new T.CylinderGeometry(.85,.95,1,12,true),0x9eaa94,0,.55,0,g);this.mesh(new T.CylinderGeometry(.64,.64,.05,18),0x537f75,0,.15,0,g);this.mesh(new T.TorusGeometry(.86,.13,5,18),0xb4bba3,0,1.1,0,g).rotation.x=Math.PI/2;}
   else if(id==='herbGrove'){for(let j=0;j<9;j++){const px=Math.sin(j*4)*1.15,pz=Math.cos(j*7)*1.1;this.mesh(new T.ConeGeometry(.25,.75,5),0x638b61,px,.5,pz,g);this.mesh(new T.SphereGeometry(.11,6,5),0xd4c59b,px,.95,pz,g);}}
   else if(id==='brokenBlueprint'){this.box(1.2,.35,.8,0x717e69,0,.35,0,g);this.box(.7,.07,.5,0xd7cf9f,0,.58,0,g);this.mesh(new T.TorusGeometry(.65,.14,5,9),0x819080,0,.6,-.7,g).rotation.x=Math.PI/2;}
   else if(ev.kind==='combat'){if(id==='pineWolfEvent'){const b=this.mesh(new T.SphereGeometry(.65,9,6),0x687e75,0,.95,0,g);b.scale.set(.6,.7,1.3);this.mesh(new T.ConeGeometry(.4,.8,5),0x778f80,0,1.25,.8,g).rotation.x=Math.PI/2;for(const a of [-1,1])for(const b of [-1,1])this.box(.13,.6,.15,0x566e63,a*.27,.4,b*.5,g);for(const a of [-1,1])this.mesh(new T.ConeGeometry(.14,.4,4),0x5e766a,a*.24,1.7,.7,g);}else if(id==='stoneSpiritEvent'){this.mesh(new T.DodecahedronGeometry(.9),0x829583,0,1.1,0,g);this.mesh(new T.DodecahedronGeometry(.48),0xa1ae92,0,2.2,0,g);this.box(.6,.08,.12,0xd7c68b,0,2.24,.42,g);}else{const person=this.makePlayer();person.scale.setScalar(1.08);g.add(person);}}
   else{for(let j=0;j<3;j++)this.mesh(new T.DodecahedronGeometry(.45),0xb3bba3,j*.6-.6,.4,Math.sin(j),g);this.box(.17,1.6,.17,0x7a8b6a,1,1,-.3,g);this.box(.85,.6,.12,0xc0c4a3,1,1.5,-.3,g);}
  }
  // Decorative creek stays east of the encounter route; it is not a new gameplay obstacle.
  for(let i=0;i<18;i++){const z=22-i*3,x=14+Math.sin(i*.5)*1.8;const water=this.mesh(new T.CylinderGeometry(1.7,1.8,.05,12),0x7faaa0,x,-.015,z);water.material.roughness=.35;water.material.metalness=.15;if(i%2===0)this.rock(x+1.8,z,.7);}
  const points=[];for(let i=0;i<65;i++)points.push(Math.sin(i*19)*24,.5+(i%11)*.35,Math.cos(i*13)*27);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));this.motes=new T.Points(geo,new T.PointsMaterial({color:0xe7e6b5,size:.06,transparent:true,opacity:.6,depthWrite:false}));this.land.add(this.motes);
 };
 P.texture=function(kind){
  this.artTextures??=new Map();if(this.artTextures.has(kind))return this.artTextures.get(kind);
  const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');let seed=83;
  const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  ctx.fillStyle=kind==='grass'?'#99ac92':kind==='stone'?'#c5c7b3':kind==='wall'?'#e0deca':'#55776f';ctx.fillRect(0,0,256,256);
  for(let i=0;i<4500;i++){ctx.fillStyle=rng()>.5?'rgba(255,255,230,.05)':'rgba(32,66,47,.035)';const x=rng()*256,y=rng()*256;ctx.fillRect(x,y,1+rng()*4,1+rng()*3);}
  if(kind==='stone'){ctx.strokeStyle='#8f9f8a';ctx.lineWidth=1.4;for(let y=0;y<=256;y+=64){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke();for(let x=(y%128?32:0);x<256;x+=64){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+64);ctx.stroke();}}for(let i=0;i<70;i++){ctx.fillStyle='#91a17d45';ctx.fillRect(rng()*256,Math.floor(rng()*4)*64,2+rng()*9,2+rng()*4);}}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(kind==='grass'?12:2,kind==='grass'?14:2);tex.anisotropy=4;this.artTextures.set(kind,tex);return tex;
 };
 const mesh=P.mesh;
 P.mesh=function(geo,color,x=0,y=0,z=0,parent=this.land){const m=mesh.call(this,geo,color,x,y,z,parent);if(color===0xe4e0c9)m.material.map=this.texture('wall');return m;};
 P.beam=function(a,b,r,color,parent=this.land){const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);const m=this.mesh(new T.CylinderGeometry(r,r,d.length(),6),color,0,0,0,parent);m.position.copy(av).add(bv).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;};
 P.roof=function(parent,w,d,y,color=palette.roof){
  for(const sign of [-1,1]){
   const vertices=[],indices=[],nx=12,nz=8;
   for(let iz=0;iz<=nz;iz++)for(let ix=0;ix<=nx;ix++){const t=iz/nz,x=(ix/nx-.5)*w,z=sign*t*d/2;const edge=Math.pow(Math.abs(x)/(w/2),6);vertices.push(x,y+1.5*(1-t)*(1-t)+.36*Math.pow(t,7)+.25*edge*t,z);}
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1;indices.push(a,c,b,b,c,c+1);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();const roof=this.mesh(geo,color,0,0,0,parent);roof.material.side=T.DoubleSide;
   for(let i=0;i<=24;i++){const x=(i/24-.5)*w;const pts=[];for(let j=0;j<=8;j++){const t=j/8;pts.push(new T.Vector3(x,y+1.5*(1-t)**2+.36*t**7+.25*(Math.abs(x)/(w/2))**6*t+.025,sign*t*d/2));}const tube=new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.025,3,false);this.mesh(tube,i%3?0x68867a:0x80988a,0,0,0,parent);}
   const pts=[];for(let i=0;i<=12;i++){const x=(i/12-.5)*w;pts.push(new T.Vector3(x,y+.36+.25*(Math.abs(x)/(w/2))**6,sign*d/2));}this.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),18,.09,5,false),0x688a7c,0,0,0,parent);
  }
  this.beam([-w*.52,y+1.55,0],[w*.52,y+1.55,0],.11,0x819b88,parent);
 };
 P.tree=function(x,z,scale=1){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(scale);this.land.add(g);this.beam([0,0,0],[.3,4.7,.2],.19,0x6d7057,g);for(let i=0;i<5;i++){const a=i*2.4,px=Math.cos(a)*(1.1+i*.12),pz=Math.sin(a)*1.3,py=2.5+i*.55;this.beam([.15,py-.8,0],[px,py,pz],.08,0x6d7057,g);for(let k=0;k<3;k++){const m=this.mesh(new T.IcosahedronGeometry(1.05,1),[0x527c70,0x668c78,0x739981][(i+k)%3],px+(k-1)*.6,py+.22*k,pz,g);m.scale.set(1.35,.38,1.15);}}};
 P.bamboo=function(x,z){for(let i=0;i<5;i++){const bx=x+Math.sin(i*7)*.65,bz=z+Math.cos(i*5)*.6,h=3+i%3*.65;this.mesh(new T.CylinderGeometry(.045,.07,h,5),0x728d5c,bx,h/2,bz);for(let j=1;j<5;j++){const y=h*j/5;this.mesh(new T.TorusGeometry(.069,.012,3,6),0xa5b48b,bx,y,bz).rotation.x=Math.PI/2;for(let k=0;k<2;k++){const side=k?1:-1;const leaf=this.mesh(new T.SphereGeometry(.45,5,4),0x718e68,bx+side*.32,y+.2,bz+.1*j);leaf.scale.set(1,.07,.28);leaf.rotation.z=side*.5;}}}};
 P.building=function(p){const g=new T.Group();g.position.set(p.x,0,p.z);this.land.add(g);const tall=p.id==='hall'||p.id==='library',h=tall?4.4:3.6;
  this.box(7.4,.4,5.7,0xa6b3a5,0,.2,0,g);this.box(6.7,.22,5.1,0xc6c9b5,0,.51,0,g);this.box(6.1,h,4.3,palette.wall,0,.65+h/2,0,g);
  for(const x of [-2.85,0,2.85])for(const z of [-2.25,2.25])this.box(.22,h+.2,.22,palette.wood,x,.65+h/2,z,g);
  for(const y of [.75,h+.5])this.box(6.5,.19,4.65,palette.wood,0,y,0,g);
  this.box(1.3,2.5,.12,0x52665a,0,1.9,2.2,g);for(const x of [-.59,.59])this.box(.08,2.45,.14,0x9e9e7d,x,1.92,2.3,g);for(const x of [-.16,.16])this.mesh(new T.TorusGeometry(.075,.012,4,10),0xd4b877,x,1.9,2.31,g);
  for(const x of [-1.9,1.9]){this.box(1.12,1.6,.12,0x637c6a,x,2.65,2.23,g);for(let j=0;j<5;j++)this.box(.035,1.65,.05,0xb6b291,x-.5+j*.25,2.65,2.32,g);for(let j=0;j<4;j++)this.box(1.12,.04,.05,0xb6b291,x,1.95+j*.45,2.32,g);}
  this.box(1.9,.5,.16,0x3c5c53,0,h+.14,2.4,g);
  this.roof(g,8.2,6.5,h+.65,palette.roof);
  if(p.id==='library'){this.box(4.8,1.4,3.2,palette.wall,0,h+1.7,-.3,g);this.roof(g,6.1,4.4,h+2.45,0x52776e);for(const x of [-1.5,0,1.5])this.box(.75,.6,.09,0x6b8775,x,h+1.8,1.34,g);}
  if(p.id==='hall'){for(const x of [-3,3]){this.box(.24,3.2,.24,palette.wood,x,1.9,3.1,g);this.box(.65,1,.65,0xdfd2a2,x,3.2,3.1,g);}this.roof(g,7.7,2.5,3.9,0x53796f);}
  for(let i=0;i<4;i++)this.box(2.7,.14,1.3,0xc4c9b6,0,.12+i*.14,3.65-i*.37,g);
  for(const x of [-3.1,3.1]){this.box(.7,.5,.8,0x879a80,x,.4,3.1,g);this.mesh(new T.SphereGeometry(.5,7,6),0x77966b,x,.94,3.1,g);}
  if(p.id==='alchemy'){this.mesh(new T.SphereGeometry(.78,12,8),0x72867a,-4.7,1.1,1.1,g);this.mesh(new T.CylinderGeometry(.65,.7,.25,12),0xb1a77b,-4.7,1.7,1.1,g);this.mesh(new T.ConeGeometry(.7,.55,10),0x58766c,-4.7,2.04,1.1,g);for(let i=0;i<3;i++)this.box(.15,.65,.15,palette.wood,-4.7+Math.cos(i*2.1)*.5,.45,1.1+Math.sin(i*2.1)*.5,g);}
  if(p.id==='forge'){this.box(1.25,.4,.8,0x566c68,4.5,1,1,g);this.box(.65,.8,.6,0x818b78,4.5,.4,1,g);}
  this.colliders.push({x:p.x,z:p.z,w:3.6,d:2.8});this.label(p.id,p.name,p.sub,p.x,h+3,p.z+4.8);
 };
 const ground=P.ground;
 P.ground=function(forest=false){ground.call(this,forest);const base=this.land.children[0];base.material.color.set(0xffffff);base.material.map=this.texture('grass');for(let i=0;i<38;i++){const x=Math.sin(i*12.4)*28,z=Math.cos(i*8.3)*29-3;if(Math.abs(x)>20||z<-22){this.rock(x,z,.65+i%4*.3);if(i%3===0)this.bamboo(x+1,z+1);}}
  for(let i=0;i<85;i++){const x=Math.sin(i*18.8)*27,z=Math.cos(i*3.9)*28;if(Math.abs(x)<18&&z>-18&&z<19)continue;const blade=this.mesh(new T.ConeGeometry(.12,.6,3),i%3?0x849d73:0xa9b080,x,.25,z);blade.rotation.z=Math.sin(i)*.3;}
 };
 const sect=P.buildSect;
 P.buildSect=function(){sect.call(this);this.land.traverse(o=>{if(o.isMesh&&o.material.color.getHex()===0xc1bca1){o.material.color.set(0xffffff);o.material.map=this.texture('stone');}});
  // Garden walls frame the courtyard without changing the traversable bounds.
  for(const x of [-22,22]){this.box(.38,1.5,49,0xe4e0c9,x,.75,-2);this.box(.72,.2,49.5,0x5a7b6c,x,1.6,-2);for(let j=0;j<7;j++)this.box(.55,1.9,.55,0xb3bca8,x,.95,-24+j*7);}
  this.box(44,1.7,.4,0xe4e0c9,0,.85,-24);this.box(45,.2,.8,0x5a7b6c,0,1.8,-24);
  for(const [x,z] of [[-6,-13],[7,-13],[-18,4],[18,5],[-7,15],[7,18]]){this.rock(x,z,1);this.tree(x+.8,z-.6,.73);this.bamboo(x-1,z+1);}
  // Sunken jade pond and lotus leaves, outside the main footpath.
  const pond=this.mesh(new T.CylinderGeometry(3.2,3.3,.12,40),0x739f96,-9,.05,-15);pond.material.metalness=.2;pond.material.roughness=.3;
  for(let i=0;i<13;i++){const a=i*2.4,r=2.5+Math.sin(i)*.3;this.rock(-9+Math.cos(a)*r,-15+Math.sin(a)*r,.45);}
  for(let i=0;i<7;i++){const leaf=this.mesh(new T.CylinderGeometry(.32,.32,.025,14),0x86a77b,-9+Math.sin(i*4)*2,.14,-15+Math.cos(i*3)*2);if(i%3===0)this.mesh(new T.SphereGeometry(.15,6,4),0xe0c7b3,leaf.position.x,.27,leaf.position.z);}
  const gate=new T.Group();gate.position.set(0,0,19);this.land.add(gate);this.roof(gate,8.2,2.4,5.35,0x4e766b);
 };
}
