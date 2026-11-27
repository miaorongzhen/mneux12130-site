import './controls.css';
export function installTouchControls(world){
 const pad=document.createElement('div');pad.className='touch-controls';pad.setAttribute('aria-label','触屏方向控制');
 pad.innerHTML='<button data-key="w" aria-label="向前">↑</button><button data-key="a" aria-label="向左">←</button><button data-key="s" aria-label="向后">↓</button><button data-key="d" aria-label="向右">→</button>';
 document.body.append(pad);
 for(const b of pad.querySelectorAll('button')){const release=()=>world.keys.delete(b.dataset.key);b.addEventListener('pointerdown',e=>{if(!world.enabled)return;e.preventDefault();b.setPointerCapture(e.pointerId);world.keys.add(b.dataset.key);});b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);}
 const observer=new MutationObserver(()=>{pad.hidden=!world.enabled;});observer.observe(document.querySelector('#overlay'),{attributes:true,attributeFilter:['hidden']});
 pad.hidden=!world.enabled;document.querySelector('#hud').addEventListener('click',()=>{queueMicrotask(()=>{pad.hidden=!world.enabled;});});
}
