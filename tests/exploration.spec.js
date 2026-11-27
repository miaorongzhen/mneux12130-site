import {test,expect} from '@playwright/test';
test('一次点击自动走近藏经阁，打开后停止移动',async({page})=>{
 await page.goto('/');await page.locator('[data-world="begin"]').click();await page.locator('.place-label').filter({hasText:'藏经阁'}).click();await expect(page.locator('.library-main')).toBeVisible({timeout:15000});await page.keyboard.press('Escape');await expect(page.locator('#overlay')).toBeHidden();await page.waitForTimeout(500);await expect(page.locator('#overlay')).toBeHidden();
});
test('手动移动取消自动交互',async({page})=>{
 await page.goto('/');await page.locator('[data-world="begin"]').click();await page.locator('.place-label').filter({hasText:'藏经阁'}).click();await page.keyboard.down('s');await page.waitForTimeout(400);await page.keyboard.up('s');await page.waitForTimeout(3000);await expect(page.locator('#overlay')).toBeHidden();
});
