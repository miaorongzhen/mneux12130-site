import {test,expect} from '@playwright/test';
test('生产构建离线资产、战斗恢复和手机可访问',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));const failures=[];page.on('response',r=>{if(r.status()>=400)failures.push(r.url());});
 await page.goto('http://127.0.0.1:4176/');await page.locator('[data-world="begin"]').click();await expect(page.locator('.world-header')).toBeVisible();
 await page.evaluate(()=>{fanGu.state.cultivator.realmProgress=100;fanGu.persist();});
 await page.locator('[data-world="building"][data-id="cave"]').first().click();await page.locator('[data-action="breakthrough"]').click();await expect(page.locator('.hand-row')).toBeVisible();await page.reload();await expect(page.locator('.hand-row')).toBeVisible();
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'tests/production-mobile-battle.png',fullPage:true});expect(errors).toEqual([]);expect(failures).toEqual([]);
});
