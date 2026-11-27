import {test,expect} from '@playwright/test';
import {Game} from '../src/game.js';
import {SPELL_DEFS,FORGE_RECIPE_RULES, SAVE_KEY} from '../src/data.js';
import {realmRequirement} from '../src/systems/realm.js';
import {actualStats} from '../src/systems/cultivator.js';
import {validateSave} from '../src/save-validation.js';
const setup=()=>{const values=new Map();const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};const g=new Game({storage,random:()=>.3});g.beginCultivation();return g;};
function win(g){g.state.combat.enemy.hp=1;g.state.combat.enemy.block=0;for(let i=0;i<10&&g.state.combat;i++){const card=g.state.combat.hand.find(c=>SPELL_DEFS[c.spellId].cost<=g.state.combat.qi&&SPELL_DEFS[c.spellId].effects.some(e=>e.type==='damage'));if(card)g.playCard(card.id);else g.endTurn();}}
test('学习、牌组底限、丹药上限、器谱炼制及装备',()=>{
 const g=setup(),c=g.state.cultivator;g.learnSpell('heavyStrike');expect(c.reserve.some(x=>x.spellId==='heavyStrike')).toBeTruthy();g.moveCard(c.reserve[0].id,'deck');expect(c.deck.length).toBe(7);for(const card of [...c.deck])g.moveCard(card.id,'reserve');expect(c.deck.length).toBe(4);
 c.resources={spirit:9999,herb:9999,ore:9999,root:9999};for(let i=0;i<100;i++)g.craftPill('attackPill');const attack=actualStats(c).attack;g.craftPill('attackPill');expect(actualStats(c).attack).toBe(attack);
 const recipe=FORGE_RECIPE_RULES.find(x=>x.minRealm===0);g.acquireBlueprint(recipe.id);expect(c.blueprints.length).toBe(1);const bp=c.blueprints[0];g.forgeWeapon(bp.id);g.forgeWeapon(bp.id);expect(c.weaponResults.length).toBe(1);g.toggleWeapon(c.weaponResults[0].id);expect(c.equippedWeapons.length).toBe(1);g.toggleWeapon(c.weaponResults[0].id);expect(c.equippedWeapons.length).toBe(0);
});
test('突破成功和失败后果、战败返宗',()=>{
 const g=setup(),c=g.state.cultivator;c.realmProgress=realmRequirement(0);g.startBreakthrough();expect(g.state.combat.kind).toBe('breakthrough');win(g);expect(c.realmIndex).toBe(1);expect(c.records.breakthroughs).toBe(1);
 c.realmProgress=realmRequirement(1);g.startBreakthrough();g.loseCombat();expect(c.realmIndex).toBe(1);expect(c.permanentPenalty.failures).toBe(1);expect(g.state.view).toBe('cave');
 g.startExpedition();while(g.currentEvent()?.kind==='choice')g.resolveEvent(g.currentEvent().choices[0].id);if(g.currentEvent()){g.enterEventCombat();g.loseCombat();expect(g.state.expedition).toBeNull();expect(g.state.view).toBe('sect');}
});
test('进行中战斗和存档重载、损坏导入拒绝、存储满额不崩溃',()=>{
 const g=setup();g.state.cultivator.realmProgress=realmRequirement(0);g.startBreakthrough();const save=JSON.parse(g.storage.getItem(SAVE_KEY));expect(validateSave(save)).toBe(save);const loaded=new Game({storage:g.storage});loaded.load();expect(loaded.state.view).toBe('combat');expect(loaded.state.combat.hand).toEqual(g.state.combat.hand);
 const broken=structuredClone(save);broken.combat.hand=[{spellId:'nonexistent'}];expect(()=>validateSave(broken)).toThrow();const broken2=structuredClone(save);broken2.cultivator.learnedSpells={};expect(()=>validateSave(broken2)).toThrow();
 const failed=new Game({storage:{getItem:()=>null,setItem:()=>{throw Error('quota');}}});expect(()=>failed.beginCultivation()).not.toThrow();expect(failed.state.saveError).toBeTruthy();
});
test('无存储环境明确提示且仍可游玩',async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('blocked');};});await page.goto('/');await page.locator('[data-world="begin"]').click();await expect(page.locator('.currency')).toContainText('存档不可用');await page.locator('[data-world="building"][data-id="library"]').click();await expect(page.locator('.library-main')).toBeVisible();
});
