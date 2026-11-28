import {test,expect} from '@playwright/test';
import {VALLEY_POINTS,valleyWalkable} from '../src/painted-valley.js';
import {toWorld} from '../src/painted-sect.js';
import {findPath} from '../src/navigation.js';
test('手绘山路五个事件均可达，溪流不可走',()=>{let start=toWorld(.47,.93);for(const [u,v]of VALLEY_POINTS){const goal=toWorld(u,v);expect(valleyWalkable(goal.x,goal.z)).toBeTruthy();const path=findPath(start,goal,(x,z)=>!valleyWalkable(x,z));expect(path.length).toBeGreaterThan(0);start=goal;}const stream=toWorld(.93,.55);expect(valleyWalkable(stream.x,stream.z)).toBeFalsy();});
test('山路背景加载、事件自动交互及结算回图',async({page})=>{const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await page.locator('[data-world="begin"]').click();await page.locator('[data-world="valley"]').first().click();await page.waitForTimeout(500);await page.screenshot({path:'tests/painted-valley.png'});await page.locator('.place-label').filter({hasText:'当前事件'}).click();await expect(page.locator('#overlay')).toBeVisible({timeout:15000});expect(errors).toEqual([]);});
