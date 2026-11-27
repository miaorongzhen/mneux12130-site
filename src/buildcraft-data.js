import {SPELL_DEFS} from './data.js';
SPELL_DEFS.probeSword={id:'probeSword',name:'探隙剑',school:'sword',cost:1,mark:'隙',role:'先手破绽',minRealm:0,source:'剑道卷',desc:'造成40%攻击伤害，然后施加2层破绽。后续攻击消耗1层提高30%伤害，敌方行动后衰减1层。',effects:[{type:'damage',ratio:.4},{type:'expose',amount:2}]};
SPELL_DEFS.counterBlade={id:'counterBlade',name:'返锋式',school:'sword',cost:1,mark:'返',role:'护体转攻',minRealm:0,source:'剑道卷',desc:'造成35%攻击加当前护体80%的伤害，不消耗护体。先防守后施展收益更高。',effects:[{type:'damage',ratio:.35,blockRatio:.8}]};
