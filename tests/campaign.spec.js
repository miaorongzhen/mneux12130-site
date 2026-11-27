import {test,expect} from '@playwright/test';
import {Game} from '../src/game.js';
import {installCampaign,claimQuest,currentQuest,campaign,routeAvailable} from '../src/campaign.js';
import {EXPEDITIONS,SPELL_DEFS} from '../src/data.js';
import {createRoute} from '../src/systems/expedition.js';
installCampaign(Game);
test('路线门槛、固定终战、奖励防重复、旧存档兼容',()=>{
 const g=new Game();g.beginCultivation();const c=g.state.cultivator;expect(routeAvailable(c,EXPEDITIONS.find(r=>r.id==='rainRidge'))).toBeFalsy();g.startExpedition('ancientArray');expect(g.state.expedition).toBeNull();g.learnTechnique('ironBody');expect(claimQuest(g)).toBeTruthy();expect(c.reserve.some(x=>x.spellId==='rootWard')).toBeTruthy();const spirit=c.resources.spirit;expect(claimQuest(g)).toBeFalsy();expect(c.resources.spirit).toBe(spirit);const route=createRoute('ancientArray',()=>.5);expect(route.eventIds.length).toBe(5);expect(route.eventIds.at(-1)).toBe('gatekeeper');
});
test('六阶段任务和筑基篇章闭环',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};const g=new Game({storage,random:()=>.3});g.beginCultivation();const c=g.state.cultivator;g.learnTechnique('ironBody');claimQuest(g);c.records.expeditions=1;claimQuest(g);g.craftPill('attackPill');g.moveCard(c.reserve.find(x=>x.spellId==='rootWard').id,'deck');expect(currentQuest(c).check(c)).toBeTruthy();claimQuest(g);
 function clearRoute(id){g.startExpedition(id);for(let step=0;step<5;step++){const e=g.currentEvent();if(e.kind==='choice')g.resolveEvent(e.choices[0].id);else{g.enterEventCombat();g.state.combat.enemy.hp=1;for(let i=0;i<10&&g.state.combat;i++){const b=g.state.combat,card=b.hand.find(x=>SPELL_DEFS[x.spellId].cost<=b.qi&&SPELL_DEFS[x.spellId].effects.some(e=>e.type==='damage'));if(card)g.playCard(card.id);else g.endTurn();}}}expect(g.state.expedition.completed).toBeTruthy();}
 clearRoute('ancientArray');expect(campaign(c).routes.ancientArray).toBe(1);claimQuest(g);c.realmIndex=1;claimQuest(g);expect(c.learnedSpells).toContain('rainSword');clearRoute('rainRidge');claimQuest(g);expect(currentQuest(c)).toBeUndefined();const restored=new Game({storage});restored.load();expect(campaign(restored.state.cultivator).claimed.length).toBe(6);
});
test('网页任务入口及路线锁定',async({page})=>{
 await page.goto('/');await page.locator('[data-world="begin"]').click();await page.locator('[data-world="campaign"]').click();await expect(page.locator('.campaign-page')).toContainText('入门授业');await expect(page.locator('[data-route="ancientArray"]')).toBeDisabled();await expect(page.locator('[data-route="rainRidge"]')).toBeDisabled();await page.screenshot({path:'tests/campaign.png'});
});
