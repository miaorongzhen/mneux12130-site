import * as T from 'three';

export function installExplorationControls(World){
 const navigate=World.prototype.navigateTo;
 World.prototype.navigateTo=function(goal,interactionId=null){
  this.pendingInteraction=interactionId;
  navigate.call(this,goal);
  if(!this.destination){this.destination=new T.Mesh(new T.RingGeometry(.5,.58,40),new T.MeshBasicMaterial({color:0xc2ab63,transparent:true,opacity:.85,depthWrite:false}));this.destination.rotation.x=-Math.PI/2;this.scene.add(this.destination);}
  const endpoint=this.path?.at(-1)||this.target;
  this.destination.visible=!!endpoint;
  if(endpoint)this.destination.position.set(endpoint.x,.13,endpoint.z);
 };
 const update=World.prototype.update;
 World.prototype.update=function(dt,time){
  const manual=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].some(k=>this.keys.has(k));
  if(manual||!this.enabled)this.pendingInteraction=null;
  update.call(this,dt,time);
  if(this.destination){this.destination.visible=this.enabled&&!!this.target;this.destination.scale.setScalar(1+Math.sin(time*4)*.08);}
  if(this.enabled&&this.pendingInteraction){const a=this.anchors.find(a=>a.id===this.pendingInteraction);if(!a){this.pendingInteraction=null;return;}
   if(Math.hypot(this.player.position.x-a.x,this.player.position.z-a.z)<3){const id=this.pendingInteraction;this.pendingInteraction=null;this.target=null;this.path=[];if(this.destination)this.destination.visible=false;this.onInteract(id);}
   else if(!this.target)this.pendingInteraction=null;
  }
 };
 const clear=World.prototype.clear;
 World.prototype.clear=function(){this.pendingInteraction=null;if(this.destination)this.destination.visible=false;clear.call(this);};
}
