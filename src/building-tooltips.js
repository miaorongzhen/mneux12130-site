const buildings=new Set(['hall','library','cave','alchemy','forge','gate']);
export function installBuildingTooltips(World){
 const label=World.prototype.label;
 World.prototype.label=function(id,title,sub,x,y,z){
  label.call(this,id,title,sub,x,y,z);
  if(!buildings.has(id))return;
  const a=this.anchors.at(-1),button=a.el;
  button.classList.add('building-hotspot');button.setAttribute('aria-label',title+'，'+sub+'，点击前往');
  const tooltip=document.createElement('span');tooltip.className='building-tooltip';tooltip.id='building-tip-'+id;tooltip.setAttribute('role','tooltip');
  while(button.firstChild)tooltip.append(button.firstChild);
  const hint=document.createElement('span');hint.className='tooltip-action';hint.textContent='点击前往 · 靠近后 E 交互';tooltip.append(hint);
  button.append(tooltip);button.setAttribute('aria-describedby',tooltip.id);
 };
}
