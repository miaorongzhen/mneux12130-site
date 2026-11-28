import {currentQuest} from './campaign.js';
import './hud-enhancements.css';
import './quest-tooltip.css';
export function installHudEnhancements(hud,world,game){
 let noticeTimer;
 function refresh(){
  const c=game.state.cultivator;if(!c)return;
  const quest=hud.querySelector('.campaign-launch'),q=currentQuest(c);
  if(quest){
   quest.replaceChildren();quest.removeAttribute('title');quest.setAttribute('aria-label','宗门行记，悬停查看当前任务，点击打开详情');
   const caption=document.createElement('span');caption.className='quest-caption';caption.textContent='行记';
   const tooltip=document.createElement('span');tooltip.className='quest-waterfall';tooltip.id='quest-waterfall';tooltip.setAttribute('role','tooltip');
   const label=document.createElement('small');label.textContent='当前目标 · 宗门行记';
   const title=document.createElement('strong');title.textContent=q?.title||'前篇已完成';
   const detail=document.createElement('span');detail.textContent=q?(q.check(c)?'目标已达成，返回宗门领取奖励':q.text):'继续历练，整理你的构筑';
   const hint=document.createElement('em');hint.textContent='点击查看详情与历练路线';tooltip.append(label,title,detail,hint);quest.append(caption,tooltip);quest.setAttribute('aria-describedby',tooltip.id);
  }
  const notice=hud.querySelector('.world-notice');if(notice){notice.classList.remove('faded');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.classList.add('faded'),6500);notice.setAttribute('aria-live','polite');}
 }
 new MutationObserver(()=>refresh()).observe(hud,{childList:true});
 const travel=document.createElement('div');travel.className='travel-feedback';travel.hidden=true;document.body.append(travel);
 setInterval(()=>{const moving=world.enabled&&!!world.target&&!!game.state.cultivator;travel.hidden=!moving;if(!moving)return;const anchor=world.anchors.find(a=>a.id===world.pendingInteraction);const label='正在前往 '+(anchor?.el.querySelector('strong')?.textContent||'选定位置');if(travel.dataset.label!==label){travel.dataset.label=label;travel.replaceChildren();const text=document.createElement('span');text.textContent=label;const cancel=document.createElement('button');cancel.textContent='取消移动';cancel.onclick=()=>{world.target=null;world.path=[];world.pendingInteraction=null;travel.hidden=true;};travel.append(text,cancel);}},100);
 refresh();
}

