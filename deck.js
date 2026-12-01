'use strict';
let activeScreen='deck';
const crewMember=id=>CREW.find(c=>c.id===id)||CREW[0];
const crewName=c=>c.id==='legacy'?(S.cfg.mate||c.name):c.name;
const crewImage=c=>c.id==='legacy'?'assets/img/mate.webp':`assets/crew/${c.id}.webp`;
function newCrew(){return {selected:'legacy',unlocked:{legacy:true},recruited:{legacy:true},friendship:{},bondDays:{},events:[]}}
function normalizeCrew(raw){
  const c=newCrew();if(!raw||typeof raw!=='object')return c;
  for(const m of CREW){if(raw.unlocked?.[m.id]||raw.recruited?.[m.id])c.unlocked[m.id]=true;if(raw.recruited?.[m.id])c.recruited[m.id]=true;c.friendship[m.id]=bounded(raw.friendship?.[m.id],15000)}
  for(const [k,v] of Object.entries(raw.bondDays||{}))if(isDate(k)&&CREW.some(m=>m.id===v))c.bondDays[k]=v;
  if(c.recruited[raw.selected])c.selected=raw.selected;
  c.events=(Array.isArray(raw.events)?raw.events:[]).filter(e=>e&&CREW.some(m=>m.id===e.id)&&isDate(e.date)).slice(-100).map(e=>({id:e.id,date:e.date}));return c;
}
function crewAchievements(){
  const c={closed:0,workout:0,protein:0,water:0,arabic:0,studio:0,familyKids:0,goal:0},today=keyOf(new Date());
  for(const [k,d] of Object.entries(DD)){if(k>today)continue;const g=goals(d);if(d.closed)c.closed++;if(g.p)c.protein++;if(g.w)c.water++;
    for(const b of blocksFor(parse(k)))if(d.done[b.id]){if(b.id==='family')c.familyKids++;else if(c[b.id]!=null)c[b.id]++}
    c.familyKids+=d.acts.filter(a=>a.status==='done').length;
  }
  for(const [k,n] of Object.entries(ledger().cnt))if(k<=today)c.goal+=n;
  return c;
}
function syncCrew(){S.crew||=newCrew();const counts=crewAchievements();let changed=false;
  for(const c of CREW)if(!S.crew.unlocked[c.id]&&(counts[c.category]||0)>=c.target){S.crew.unlocked[c.id]=true;changed=true}
  if(changed)save();return counts;
}
function creditFriendship(k){
  if(k!==keyOf(new Date())||S.crew.bondDays[k]||dayXP(k)<=0)return;
  const id=S.crew.selected;S.crew.bondDays[k]=id;S.crew.friendship[id]=(S.crew.friendship[id]||0)+1;
}
function recruit(id){const c=CREW.find(c=>c.id===id);syncCrew();if(!c||!S.crew.unlocked[id]||S.crew.recruited[id])return false;
  S.crew.recruited[id]=true;S.crew.selected=id;S.crew.events.push({id,date:keyOf(new Date())});save();return true;
}
function switchMate(id){if(!CREW.some(c=>c.id===id)||!S.crew.recruited[id])return false;S.crew.selected=id;save();return true}
function screenRoute(id,focus=true){
  if(!['deck','tasks','kitchen','voyages','shipyard','settings'].includes(id))return;
  activeScreen=id;for(const el of document.querySelectorAll('[data-screen]'))el.hidden=el.dataset.screen!==id;
  for(const b of document.querySelectorAll('.bottom-nav [data-act=screen]')){if(b.dataset.v===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
  if(id==='voyages')requestAnimationFrame(drawMap);
  for(const v of document.querySelectorAll('video')){if(RM||v.closest('[hidden]'))v.pause();else v.play().catch(()=>{})}
  if(focus){window.scrollTo({top:0,behavior:'instant'});$('#appMain').focus({preventScroll:true})}
}
function nextAvailableQuest(){const dt=new Date(),k=keyOf(dt),d=DD[k];return blocksFor(dt).find(b=>!d?.done[b.id]&&lockAt(b,k)==null)||null}
function renderDeck(){
  if(!$('#captainsDeck'))return;
  const now=new Date(),ws=weekStart(now),st=weekStats(ws),boss=bossFor(ws),hp=Math.max(0,100-st.frac*100),mate=crewMember(S.crew.selected),next=nextAvailableQuest(),hull=weekHull(ws);
  const icon={workout:'workout',protein:'food',water:'water',arabic:'arabic',studio:'studio',family:'family',kids:'family',goal:'quote'};
  const label={workout:'אימונים',protein:'חלבון',water:'מים',arabic:'ערבית',studio:'סטודיו',family:'משפחה',kids:'ילדים',goal:'צעדים'};
  const tk=keyOf(now),later=blocksFor(now).find(b=>!DD[tk]?.done[b.id]&&lockAt(b,tk)!=null),sunk=hull===0;
  $('#hudHull').textContent=`גוף הספינה ${hull}%`;
  $('#captainsDeck').innerHTML=`<div class="deck-layout"><section class="captains-deck" aria-label="הקפטן והקצין הראשון על הסיפון"><div class="deck-sky"></div><h2 class="deck-heading">סיפון הקפטן</h2><img class="deck-ship" src="assets/img/${HULLIMG[S.eq.hull]||'ship-drift'}.webp" alt="הספינה שלך"><div class="deck-planks"></div><div class="deck-figures"><img src="assets/img/captain-${S.eq.hat}.webp" alt="הקפטן שלך"><img class="first-mate" data-mate="${mate.id}" src="${crewImage(mate)}" alt="${esc(crewName(mate))}, הקצין הראשון"></div><div class="deck-boss">${RM||st.beaten?`<img src="assets/img/boss-${boss.id}${st.beaten?'-defeated':''}.webp" alt="">`:`<video class="deck-boss-motion" autoplay muted loop playsinline preload="metadata" poster="assets/boss-${boss.id}-poster.jpg" aria-hidden="true"><source src="assets/boss-${boss.id}.webm" type="video/webm"><source src="assets/boss-${boss.id}.mp4" type="video/mp4"></video>`}<div class="deck-boss-label"><b>${boss.name}</b><progress max="100" value="${hp}" aria-label="נקודות החיים שנותרו לבוס"></progress><bdi>${Number(hp.toFixed(1))}/100 HP</bdi><br><small>${st.beaten?'הובס! ':''}פרס: ${sunk?150:300} XP · ${sunk?50:100} זהב</small></div></div><div class="deck-bubble"><b>${esc(crewName(mate))}</b><br>${st.beaten?'הצוות ניצח השבוע!':next?'המשימה הבאה מחכה. יוצאים לדרך?':'לכל צעד יש זמן. אני כאן איתך.'}</div></section><div class="deck-side"><section class="clay next-quest"><p class="eyebrow">${next?'המשימה הזמינה הבאה':'המשך המסע היום'}</p><h2>${next?esc(next.title):later?'המשימה הבאה נפתחת בהמשך':'המשימות הזמינות הושלמו'}</h2><p class="sub">${next?`${hm(next.t0)}–${hm(next.t1)} · ${next.xp} XP`:later?`${esc(later.title)} · פתיחה ב־${hm(lockAt(later,tk))}`:'אפשר לעדכן את המטבח, להתקדם במסע ארוך או לסגור את היומן.'}</p>${next?`<button class="btn sea" data-act="deckdone" data-id="${next.id}">${next.alt?'בחירת האימון':'השלמת המשימה'}</button>`:'<button class="btn sea" data-act="screen" data-v="tasks">למשימות היום</button>'}</section><section class="clay deck-guide"><p class="eyebrow">${esc(mate.role)} · ${S.crew.friendship[mate.id]||0} ימי חברות</p><h2>${esc(crewName(mate))} לצידך</h2><p>${esc(mate.line)}</p><div class="row-btns"><button class="btn soft small" data-act="guide">${mate.ability}</button><button class="btn soft small" data-act="screen" data-v="shipyard">החלפת קצין</button></div><button class="btn sea small" data-act="crewAI" ${busy.crew?'disabled':''}>${busy.crew?'מכין עצה…':'עצה אישית עם Gemini'}</button><p class="hint">בקשה זו משתפת רק שם דמות ומספרי התקדמות שבועיים, ללא יומן אישי.</p><div class="ai-answer" role="status">${esc(msgs.crew?.t||'')}</div></section></div></div><section class="clay weekly-panel"><div class="hd"><div><h2>שמונה כיוונים, מסע אחד</h2><p class="sub">התקדמות השבוע · ${dm(ws)}–${dm(addDays(ws,6))}</p></div></div><div class="weekly-categories">${MS.map(m=>`<div class="weekly-stat"><img src="assets/img/icon-${icon[m.id]}.webp" alt=""><b>${label[m.id]}</b><span><bdi>${st.c[m.id]}/${m.t}</bdi></span><progress max="${m.t}" value="${Math.min(m.t,st.c[m.id])}" aria-label="${esc(m.label)}"></progress></div>`).join('')}</div><div class="map-access"><button class="btn soft" data-act="screen" data-v="voyages">מפת המסע השבועית</button></div></section>`;
}
function renderCrew(){const counts=syncCrew();$('#crewRoster').innerHTML=`<div class="hd"><div><h2>הצוות שלך</h2><p class="sub">מגייסים בעזרת הישגים אמיתיים. קצין ראשון אחד בכל פעם; ההחלפה חופשית.</p></div></div><p class="hint">יום עם התקדמות מוסיף יום חברות אחד לקצין שנבחר. החלפת קצין וביטול פעולה לא מכפילים חברות. יכולות הצוות הן קיצורי דרך והכוונה; הן לא משנות XP או בריאות.</p><div class="crew-grid">${CREW.map(c=>{const unlocked=S.crew.unlocked[c.id],recruited=S.crew.recruited[c.id],selected=S.crew.selected===c.id,n=counts[c.category]||0;return `<article class="crew-card${selected?' selected':''}${unlocked?'':' locked'}"><img loading="lazy" src="${crewImage(c)}" alt="${esc(crewName(c))}"><h3>${esc(crewName(c))}</h3><p>${c.role}</p><p>${c.ability}</p><p class="requirement">${c.requirement}${!unlocked?` · ${n}/${c.target}`:''}</p>${!unlocked?`<progress value="${Math.min(n,c.target)}" max="${c.target}" aria-label="התקדמות לגיוס ${esc(c.name)}"></progress>`:''}<p>${S.crew.friendship[c.id]||0} ימי חברות</p>${selected?'<button class="btn soft" disabled>הקצין הראשון שלך</button>':recruited?`<button class="btn sea" data-act="selectmate" data-v="${c.id}">בחירה ללא עלות</button>`:unlocked?`<button class="btn sea" data-act="recruit" data-v="${c.id}">גיוס לצוות</button>`:'<button class="btn soft" disabled>ההישג עוד בדרך</button>'}</article>`}).join('')}</div>${S.crew.events.length?`<details class="crew-history"><summary>יומן גיוסים (${S.crew.events.length})</summary><ul>${S.crew.events.slice().reverse().map(e=>`<li>${esc(crewName(crewMember(e.id)))} הצטרף לצוות · ${dm(parse(e.date))}</li>`).join('')}</ul></details>`:''}`}
function showRecruitment(id){const c=crewMember(id),el=$('#recruitEvent');el.innerHTML=`<img src="${crewImage(c)}" alt=""><h2 id="recruitTitle">${esc(c.name)} על הסיפון!</h2><p>${esc(c.line)}</p><p>${c.requirement} — ההישג שלך פתח מקום חדש בצוות.</p><button class="btn sea" data-act="closerecruit">מפליגים יחד</button>`;el.showModal();el.querySelector('button').focus()}
async function askCrew(){if(busy.crew)return;const epoch=aiEpoch;const member=crewMember(S.crew.selected),st=weekStats(weekStart(new Date()));busy.crew=true;msgs.crew=null;renderDeck();
  try{const r=await gemini(`Write one brief supportive Hebrew suggestion in the friendly voice of ${member.name}, focused on ${member.role}. Weekly completed counts: ${JSON.stringify(st.c)}. Do not invent accomplishments, award points, recommend dieting or diagnose health. Suggest one optional small action. Return JSON {"advice":"one or two sentences"}.`,.6);msgs.crew={t:str(r?.advice,500)||member.line}}
  catch(e){if(e.name!=='AbortError')msgs.crew={t:e.message}}finally{if(epoch===aiEpoch){busy.crew=false;renderDeck()}}
}
