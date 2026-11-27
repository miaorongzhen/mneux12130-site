// Bounded grid A*: no diagonal corner cutting, no dependency on rendering.
export function findPath(start, goal, blocked) {
 const key=(x,z)=>x+','+z, nodes=new Map(), open=[];
 const sx=Math.round(start.x),sz=Math.round(start.z);
 let gx=Math.round(Math.max(-25,Math.min(25,goal.x))),gz=Math.round(Math.max(-31,Math.min(24,goal.z)));
 if(blocked(gx,gz)){
  const candidates=[];for(let x=gx-5;x<=gx+5;x++)for(let z=gz-5;z<=gz+5;z++)if(!blocked(x,z))candidates.push({x,z,d:Math.hypot(x-goal.x,z-goal.z)});
  candidates.sort((a,b)=>a.d-b.d);if(!candidates.length)return [];({x:gx,z:gz}=candidates[0]);
 }
 const first={x:sx,z:sz,g:0,f:0,parent:null};open.push(first);nodes.set(key(sx,sz),first);
 while(open.length){open.sort((a,b)=>a.f-b.f);const n=open.shift();if(n.closed)continue;n.closed=true;
  if(n.x===gx&&n.z===gz){const path=[];for(let p=n;p.parent;p=p.parent)path.unshift({x:p.x,z:p.z});return path;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const x=n.x+dx,z=n.z+dz;if(blocked(x,z)||(dx&&dz&&(blocked(n.x+dx,n.z)||blocked(n.x,n.z+dz))))continue;
   const k=key(x,z),g=n.g+Math.hypot(dx,dz),old=nodes.get(k);if(old&&g>=old.g)continue;
   const v={x,z,g,f:g+Math.hypot(x-gx,z-gz),parent:n};nodes.set(k,v);open.push(v);
  }
 }
 return [];
}
