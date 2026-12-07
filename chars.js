'use strict';
/* Original stylized characters drawn as SVG. They use generic cues only (hair, glasses, hats, clothes colors)
   and are not likenesses of any real person. Animations live in the CSS block named .ch in index.html. */
const CHARS={
  me:{skin:'#f1c9a0',hair:'#5a3a22',shirt:'#3b7dd8',pants:'#2f3b52',kind:'short'},
  legacy:{skin:'#efc29a',hair:'#c9ccd1',shirt:'#6b9a5b',pants:'#4a4a52',kind:'bald',extra:'cardigan'},
  luffy:{skin:'#f0c4a0',hair:'#2d2420',shirt:'#e9edf2',pants:'#38527a',kind:'short',extra:'sneakers'},
  zoro:{skin:'#e7b48c',hair:'#3a2418',shirt:'#c8423b',pants:'#3a3a40',kind:'curly'},
  nami:{skin:'#efc29a',hair:'#4a3a30',shirt:'#c9a46b',pants:'#4d4a45',kind:'bald',extra:'glasses'},
  sanji:{skin:'#e9bd94',hair:'#3a2f2a',shirt:'#f4f4f4',pants:'#4a4a4a',kind:'none',extra:'chef'},
  chopper:{skin:'#efc29a',hair:'#6a4a32',shirt:'#e08a2c',pants:'#7a8f4a',kind:'tall',extra:'stripes'},
  usopp:{skin:'#f0c8a6',hair:'#6b6b70',shirt:'#7d8fb0',pants:'#3d4a63',kind:'none',extra:'cap'},
  robin:{skin:'#efc6a2',hair:'#d9d2c0',shirt:'#c4b27a',pants:'#6b5a3a',kind:'short',extra:'safari'},
  vivi:{skin:'#e9bd94',hair:'#8a8a90',shirt:'#fbfbf4',pants:'#4d5a74',kind:'short',extra:'highbelt'}
};
function hairSVG(c){
  const h=c.hair;
  switch(c.kind){
    case 'short':return `<path d="M28 34 Q30 12 50 12 Q70 12 72 34 Q64 24 50 24 Q36 24 28 34Z" fill="${h}"/>`;
    case 'curly':return `<g fill="${h}"><circle cx="30" cy="30" r="12"/><circle cx="42" cy="18" r="13"/><circle cx="58" cy="18" r="13"/><circle cx="70" cy="30" r="12"/><circle cx="50" cy="24" r="13"/><circle cx="26" cy="44" r="8"/><circle cx="74" cy="44" r="8"/></g>`;
    case 'tall':return `<path d="M30 32 Q26 -6 50 -2 Q74 -6 70 32 Q62 20 50 20 Q38 20 30 32Z" fill="${h}"/>`;
    case 'bald':return `<path d="M27 38 Q26 30 31 28 Q31 34 33 38Z M73 38 Q74 30 69 28 Q69 34 67 38Z" fill="${h}"/>`;
    default:return '';
  }
}
function extraSVG(c){
  switch(c.extra){
    case 'glasses':return `<g fill="none" stroke="#2a2a2a" stroke-width="2"><circle cx="41" cy="40" r="6"/><circle cx="59" cy="40" r="6"/><path d="M47 40h6"/></g>`;
    case 'chef':return `<g fill="#fff" stroke="#d6d6d6"><rect x="32" y="8" width="36" height="14" rx="2"/><circle cx="36" cy="8" r="8"/><circle cx="50" cy="4" r="9"/><circle cx="64" cy="8" r="8"/></g><path d="M40 52 Q50 48 60 52 Q50 56 40 52Z" fill="#2a2420"/>`;
    case 'cap':return `<g fill="#4f5d7a"><path d="M28 30 Q30 10 50 10 Q70 10 72 30Z"/><rect x="26" y="28" width="48" height="5" rx="2"/></g>`;
    case 'safari':return `<g fill="#b59a5a"><ellipse cx="50" cy="26" rx="34" ry="6"/><path d="M32 26 Q34 6 50 6 Q66 6 68 26Z"/></g>`;
    case 'stripes':return `<g stroke="#f4d03f" stroke-width="3" opacity=".9"><path d="M30 78h40M30 90h40M30 102h40"/></g>`;
    case 'cardigan':return `<path d="M50 70v38" stroke="#46703c" stroke-width="3"/>`;
    case 'highbelt':return `<rect x="30" y="102" width="40" height="5" fill="#2a2a2a"/>`;
    case 'sneakers':return `<g fill="#fff" stroke="#bbb"><rect x="30" y="150" width="18" height="8" rx="4"/><rect x="52" y="150" width="18" height="8" rx="4"/></g>`;
    default:return '';
  }
}
function charSVG(id,cls=''){
  const c=CHARS[id]||CHARS.me;
  return `<svg class="ch ${cls}" viewBox="-10 -12 120 176" role="img" aria-hidden="true" focusable="false">
  <ellipse cx="50" cy="160" rx="30" ry="5" fill="#000" opacity=".2"/>
  <g class="ch-bob">
    <rect x="32" y="108" width="14" height="44" rx="6" fill="${c.pants}"/><rect x="54" y="108" width="14" height="44" rx="6" fill="${c.pants}"/>
    ${c.extra==='sneakers'?'':`<rect x="30" y="148" width="18" height="8" rx="4" fill="#2a2a2a"/><rect x="52" y="148" width="18" height="8" rx="4" fill="#2a2a2a"/>`}
    <g class="ch-arm ch-arm-l"><rect x="14" y="68" width="12" height="40" rx="6" fill="${c.shirt}"/><circle cx="20" cy="110" r="6" fill="${c.skin}"/></g>
    <g class="ch-arm ch-arm-r"><rect x="74" y="68" width="12" height="40" rx="6" fill="${c.shirt}"/><circle cx="80" cy="110" r="6" fill="${c.skin}"/></g>
    <rect x="26" y="64" width="48" height="52" rx="14" fill="${c.shirt}"/>
    ${extraSVG({extra:c.extra==='stripes'||c.extra==='cardigan'||c.extra==='highbelt'||c.extra==='sneakers'?c.extra:''})}
    <rect x="44" y="56" width="12" height="12" fill="${c.skin}"/>
    <circle cx="50" cy="38" r="22" fill="${c.skin}"/>
    ${hairSVG(c)}
    <g class="ch-eyes"><ellipse class="ch-eye" cx="42" cy="38" rx="2.6" ry="3.4" fill="#222"/><ellipse class="ch-eye" cx="58" cy="38" rx="2.6" ry="3.4" fill="#222"/></g>
    <path class="ch-mouth" d="M42 49 Q50 55 58 49" fill="none" stroke="#8a4a3a" stroke-width="2.4" stroke-linecap="round"/>
    ${['glasses','chef','cap','safari'].includes(c.extra)?extraSVG({extra:c.extra}):''}
  </g></svg>`;
}
/* Short celebration from any screen: the character jumps for about two seconds. */
function celebrateChar(id){
  try{
    if(typeof document==='undefined')return;
    document.querySelectorAll('.ch-cheer-layer').forEach(n=>n.remove());
    const n=document.createElement('div');n.className='ch-cheer-layer';n.setAttribute('aria-hidden','true');
    n.innerHTML=charSVG(id,'cheer');document.body.appendChild(n);
    setTimeout(()=>n.remove(),2100);
    document.querySelectorAll('.deck-chars .ch').forEach(s=>{s.classList.add('cheer');setTimeout(()=>s.classList.remove('cheer'),1800)});
  }catch(e){}
}
