import { SAVE_VERSION, SPELL_DEFS, TRIAL_EVENTS, ENEMIES, EXPEDITIONS } from './data.js';
export function validateSave(save){
 const fail=()=>{throw new Error('存档结构损坏或版本不兼容');};
 if(!save||save.saveVersion!==SAVE_VERSION||!save.cultivator)fail();
 const c=save.cultivator;
 if(typeof c.name!=='string'||c.name.length>40||!Number.isSafeInteger(c.realmIndex)||c.realmIndex<0)fail();
 for(const k of ['deck','reserve','learnedTechniques','learnedSpells','blueprints','weaponResults','equippedWeapons'])if(!Array.isArray(c[k]))fail();
 if(c.deck.length<4||c.deck.some(x=>!x||!SPELL_DEFS[x.spellId]))fail();
 for(const r of ['spirit','herb','ore','root'])if(!Number.isFinite(c.resources?.[r])||c.resources[r]<0)fail();
 const route=save.expedition;if(route){if(!EXPEDITIONS.some(x=>x.id===route.id)||!Array.isArray(route.eventIds)||!route.eventIds.length||route.eventIds.some(id=>!TRIAL_EVENTS[id])||!Number.isInteger(route.eventIndex)||route.eventIndex<0||route.eventIndex>route.eventIds.length)fail();if(route.active&&route.eventIndex===route.eventIds.length)fail();}
 const b=save.combat;if(b){if(!['expedition','breakthrough'].includes(b.kind)||!b.enemy||!Array.isArray(b.enemy.intents)||!b.enemy.intents.length||!Number.isInteger(b.enemy.currentIntent))fail();for(const k of ['hp','maxHp','qi','block','turn'])if(!Number.isFinite(b[k]))fail();for(const k of ['hand','drawPile','discard'])if(!Array.isArray(b[k])||b[k].some(x=>!SPELL_DEFS[x?.spellId]))fail();if(b.kind==='expedition'&&(!route?.active||!ENEMIES[b.enemy.id]))fail();}
 return save;
}
