// Original vector artwork: scalable, local, and legible at card size.
const motifs={
 basicStrike:'<path d="M62 13 49 76 42 82 44 69Z" fill="#e3e4c6"/><path d="m31 70 30 6M44 77l-5 19"/>',
 heavyStrike:'<path d="M74 9 45 76 35 80 39 68Z" fill="#cfd9bd"/><path d="m29 68 30 13m-17-1-6 16M20 33Q42 15 76 25M19 44Q40 29 68 36"/>',
 bodyGuard:'<path d="M50 17 77 30 71 64Q67 80 50 91 31 79 28 63L23 30Z" fill="#bfd1ae"/><path d="m36 50 11 13 20-25M50 25v12"/>',
 qiCirculation:'<path d="M70 35A28 28 0 1 0 71 72M73 20l-3 18-17-4M35 63q17-28 32-12"/><circle cx="50" cy="56" r="7" fill="#d6c893"/>',
 lightStep:'<path d="M18 75Q45 54 81 63M21 85Q48 65 76 75M27 45q17-20 42-15l-16 17 11 8-29 7 11-14Z" fill="#bdcdb0"/>',
 meditate:'<path d="M50 78Q19 62 22 44q18 0 28 18 9-17 28-18 3 18-28 34ZM50 63Q33 41 50 22q18 20 0 41Z" fill="#aec8a5"/><path d="M25 86h50"/>',
 piercingLight:'<path d="m57 12-9 41 18-4-31 46 8-36-14 3Z" fill="#e4d6a2"/><path d="M24 27l9 8m38 40 8 9M18 58h12m42-26 8-8"/>',
 thunderCall:'<path d="m59 12-29 45 20-4-9 44 32-53-22 5Z" fill="#d8c78b"/><path d="M18 32q6-15 18-9m34 0q13-2 15 12"/>',
 cultivator:'<path d="M30 97 39 48h23l12 49Z" fill="#d8ddc1"/><path d="m39 48-15 23 15 5m23-28 16 23-15 5M36 64h30"/><circle cx="51" cy="34" r="12" fill="#d4b68d"/><path d="M38 33q0-22 23-12l3 14-8-9-18 7" fill="#38594c"/><circle cx="52" cy="18" r="5" fill="#38594c"/><path d="m71 26-5 56m-7-14 15 2"/>',
 pineWolf:'<path d="m18 82 8-29 15-13 5-20 12 14 16-12-3 24 14 21-10 17-23 12Z" fill="#91aa94"/><path d="m29 59 14 3m14-2 14-4-16 22-11-1M41 81l12 7 8-9"/>',
 stoneSpirit:'<path d="m20 94 5-39 17-10-8-20 15-12 19 9 1 24 12 15 3 32Z" fill="#a3b295"/><path d="m43 34 20 2M34 59l28 7-14 19m-23-30 15 18M64 66l17-5"/>',
 tribulation:'<path d="M13 48q-2-20 19-21 12-25 32-7 27-4 23 28Z" fill="#bbc5aa"/><path d="m57 39-24 29 20-4-9 32 27-43-20 5" fill="#d8c78b"/>'
};
export function illustration(id){return '<svg class="ink-art" viewBox="0 0 100 110" aria-hidden="true" fill="none" stroke="#526f58" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="55" r="39" stroke="#93a782" stroke-width=".7" opacity=".55"/><path d="M6 92Q32 78 53 91T96 87M3 101Q38 86 72 101" stroke="#96ad92" opacity=".4"/>'+(motifs[id]||motifs.cultivator)+'</svg>';}
