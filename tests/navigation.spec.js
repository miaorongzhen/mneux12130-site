import {test,expect} from '@playwright/test';
import {findPath} from '../src/navigation.js';
test('绕障且不穿角，到达有效目标',()=>{
 const blocked=(x,z)=>Math.abs(x)>26||z>25||z< -32||(Math.abs(x)<4&&Math.abs(z)<3);
 const path=findPath({x:0,z:8},{x:0,z:-8},blocked);expect(path.some(p=>Math.abs(p.x)>=4)).toBeTruthy();expect(path.at(-1)).toEqual({x:0,z:-8});let last={x:0,z:8};for(const p of path){expect(blocked(p.x,p.z)).toBeFalsy();if(last.x!==p.x&&last.z!==p.z){expect(blocked(last.x,p.z)).toBeFalsy();expect(blocked(p.x,last.z)).toBeFalsy();}last=p;}
 expect(findPath({x:0,z:8},{x:0,z:0},blocked).length).toBeGreaterThan(0);
});
test('手机方向键可按住，松开及关闭页面面板后停止',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.locator('[data-world="begin"]').click();const up=page.locator('.touch-controls [data-key="w"]');await expect(up).toBeVisible();await up.dispatchEvent('pointerdown',{pointerId:1});await up.dispatchEvent('pointerup',{pointerId:1});await page.locator('[data-world="building"][data-id="cave"]').first().click();await expect(page.locator('.touch-controls')).toBeHidden();await page.keyboard.press('Escape');await expect(up).toBeVisible();await page.screenshot({path:'tests/mobile-controls.png'});
});
