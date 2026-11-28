import {test,expect} from '@playwright/test';
test('探索和养成闭环',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.locator('[data-world="begin"]').click();await expect(page.locator('.world-header')).toBeVisible();await page.screenshot({path:'tests/sect.png'});
 await page.locator('[data-world="building"][data-id="library"]').click();await expect(page.locator('.library-main')).toBeVisible();await page.locator('[data-action="learn-technique"][data-technique-id="ironBody"]').click();expect(await page.evaluate(()=>fanGu.state.cultivator.learnedTechniques.includes('ironBody'))).toBeTruthy();await page.keyboard.press('Escape');
 await page.locator('[data-world="valley"]').first().click();
 await page.waitForTimeout(200);await page.screenshot({path:"tests/forest.png"}); for(let i=0;i<5;i++){
  const label=page.locator('.place-label').filter({hasText:'当前事件'});await label.click();await expect(page.locator('#overlay')).toBeVisible({timeout:15000});
  if(await page.locator('[data-action="resolve-event"]').count())await page.locator('[data-action="resolve-event"]').first().click();
  else{await page.locator('[data-action="enter-event-combat"]').click();await expect(page.locator('.hand-row')).toBeVisible();await page.screenshot({path:'tests/battle.png'});await page.evaluate(()=>{fanGu.state.combat.enemy.hp=1;fanGu.state.combat.enemy.block=0;});for(let turn=0;turn<10&&await page.locator('.hand-row').count();turn++){const attack=page.locator('.spell-card:not([disabled])').filter({hasText:/基础剑诀|沉锋斩|踏云步/});if(await attack.count())await attack.first().click();else await page.locator('[data-action="end-turn"]').click();}}
  if(await page.locator('[data-result-continue]').count())await page.locator('[data-result-continue]').click();await expect(page.locator('#overlay')).toBeHidden();
 }
 expect(await page.evaluate(()=>fanGu.state.cultivator.records.expeditions)).toBe(1);await page.reload();await page.waitForFunction(()=>!!window.fanGu);expect(await page.evaluate(()=>fanGu.state.cultivator.records.expeditions)).toBe(1);
 for(const [id,selector] of [['alchemy','.alchemy-list'],['forge','.forge-layout']]){await page.locator('[data-world="building"][data-id="'+id+'"]').click();await expect(page.locator(selector)).toBeVisible();await page.keyboard.press('Escape');}
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'tests/mobile.png'});expect(errors).toEqual([]);
});
