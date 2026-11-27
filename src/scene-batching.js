import { Mesh, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Only immutable scenery is batched. Player, particles and UI stay independent.
export function batchScenery(root){
 root.updateMatrixWorld(true);
 const inverse=new Matrix4().copy(root.matrixWorld).invert(), buckets=new Map();
 root.traverse(o=>{
  if(!o.isMesh||Array.isArray(o.material))return;
  const m=o.material,key=[m.type,m.color?.getHex(),m.map?.uuid,m.side,m.roughness,m.metalness,m.transparent,m.opacity,o.castShadow,o.receiveShadow].join('|');
  if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o);
 });
 let before=0,after=0;
 for(const meshes of buckets.values()){
  before+=meshes.length;
  if(meshes.length<2){after+=meshes.length;continue;}
  const geos=meshes.map(m=>{const g=m.geometry.clone();g.applyMatrix4(new Matrix4().multiplyMatrices(inverse,m.matrixWorld));if(!g.index)return g;const flat=g.toNonIndexed();g.dispose();return flat;});
  // Preserve normals/UVs; all generated scenery has the same attribute schema.
  const merged=mergeGeometries(geos,false);geos.forEach(g=>g.dispose());
  if(!merged){after+=meshes.length;continue;}
  const material=meshes[0].material,combined=new Mesh(merged,material);
  combined.castShadow=meshes[0].castShadow;combined.receiveShadow=meshes[0].receiveShadow;
  const disposed=new Set();for(const m of meshes){m.removeFromParent();if(!disposed.has(m.geometry)){m.geometry.dispose();disposed.add(m.geometry);}if(m.material!==material&&!disposed.has(m.material)){m.material.dispose();disposed.add(m.material);}}
  root.add(combined);after++;
 }
 root.userData.batching={before,after};return root.userData.batching;
}

export function installSceneBatching(World){
 for(const name of ['buildSect','buildForest']){
  const build=World.prototype[name];World.prototype[name]=function(...args){build.apply(this,args);batchScenery(this.land);};
 }
}
