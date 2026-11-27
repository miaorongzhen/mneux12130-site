import {test,expect} from '@playwright/test';
import {Game} from '../src/game.js';
import {SAVE_KEY} from '../src/data.js';
test('回合、牌堆、完整记录和数字键出牌',async({page})=>{
 let raw;const storage={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};const game=new Game({storage,random:()=>.3});game.beginCultivation();game.state.cultivator.realmProgress=100;game.startBreakthrough();await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:SAVE_KEY,value:raw});await page.goto('/');await expect(page.locator('.combat-summary')).toContainText('第 1 回合');await expect(page.locator('.combat-summary')).toContainText('抽牌堆');
 await page.getByRole('button',{name:'完整战斗记录',exact:true}).click();await expect(page.locator('.combat-history')).toBeVisible();
 const state=await page.evaluate(()=>({cards:fanGu.state.combat.hand.map(x=>x.id),index:fanGu.state.combat.hand.findIndex(x=>['basicStrike','lightStep','bodyGuard'].includes(x.spellId))}));await page.keyboard.press(String(state.index+1));expect(await page.evaluate(id=>fanGu.state.combat.hand.some(x=>x.id===id),state.cards[state.index])).toBeFalsy();await expect(page.locator('.combat-history')).toBeVisible();await page.screenshot({path:'tests/combat-controls.png'});
});
