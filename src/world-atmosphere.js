import * as T from 'three';
export function installAtmosphere(World){
 const build=World.prototype.buildForest,update=World.prototype.update;
 World.prototype.buildForest=function(route,events){build.call(this,route,events);if(this.painted)return;
  const colors={ancientArray:[0x9aa899,0x63867c],rainRidge:[0x91aab3,0x728e98],emberHollow:[0xb89c82,0xc38150],mirrorPeak:[0xbacdd7,0x8aaac0],skyAltar:[0x9cabc2,0xb2a1d0]};
  const [sky,glow]=colors[route.id]||[0xa9c3b4,0xa0c2a8];this.scene.background.set(sky);this.scene.fog=new T.Fog(sky,42,100);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.sin(a)*18,z=Math.cos(a)*25-5;
   if(route.id==='mirrorPeak'){const m=this.mesh(new T.ConeGeometry(3,8+i%3,5),0xdde8e8,x,3,z);m.rotation.y=a;}
   else if(route.id==='emberHollow'){this.rock(x,z,2);const m=this.mesh(new T.OctahedronGeometry(.7),glow,x,2,z);m.material.emissive=new T.Color(glow);m.material.emissiveIntensity=.6;}
   else {this.box(.8,4+i%3,.8,glow,x,2,z);this.mesh(new T.TorusGeometry(1,.06,6,24),glow,x,4.5,z);}
  }
 };
 World.prototype.update=function(dt,time){update.call(this,dt,time);if(!this.motes){const pos=new Float32Array(180);for(let i=0;i<60;i++){pos[i*3]=Math.sin(i*8.7)*25;pos[i*3+1]=.4+(i%9)*.4;pos[i*3+2]=Math.cos(i*3.7)*16;}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));this.motes=new T.Points(geo,new T.PointsMaterial({color:0xf6e7ad,size:.09,transparent:true,opacity:.65,depthWrite:false}));this.land.add(this.motes);}this.motes.rotation.y=Math.sin(time*.025)*.06;this.motes.position.y=Math.sin(time*.4)*.15;};
}
